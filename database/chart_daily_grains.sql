-- ============================================================================
-- SECTION 28: Chart daily grains
--
-- Pre-grouped daily totals for the dashboards and reports. Pages still read
-- the source tables until a shadow diff against these functions is clean.
--
-- One row per day (not per month) because the date picker is a rolling window.
-- Status and payment status stay on the sales row so executive, agent, and
-- finance formulas are filters at read time, not three copies of the money.
--
--   executive  Approved, Scheduled, Loading, Packed, Ready, In Transit,
--              Delivered, Completed
--   agent      everything except Draft, Cancelled, Rejected
--   finance    executive list plus Partially Fulfilled
--
-- Collected is amount_paid when it is > 0, otherwise total_amount.
-- Agent is orders.agent_id, otherwise the customer's assigned agent.
-- Product cost is NOT stored. Read functions multiply units by the current
-- product_variants.cost_price, which is what the charts do today.
-- Soft-deleted orders and customers are left out. Distinct-customer counts
-- and commissions are not in these grains.
--
-- Security: authenticated can SELECT. They cannot insert, update, delete,
-- recompute, or rebuild. Triggers run as the function owner and are the only
-- writer on the live path. service_role may recompute one day or rebuild a
-- range. search_path is pinned to public, and the triggers write only these
-- grains.
--
-- Run this file in the Supabase SQL editor on a database that already has
-- the rest of the schema, then: NOTIFY pgrst, 'reload schema';
-- The same statements are folded into database/schema.sql.
-- ============================================================================

-- ── Tables ──────────────────────────────────────────────────────────────────

CREATE TABLE IF NOT EXISTS public.sales_daily_agent (
  order_date      DATE NOT NULL,
  branch_id       UUID,
  agent_id        UUID,
  status          order_status NOT NULL,
  payment_status  payment_status NOT NULL,
  order_count     BIGINT NOT NULL,
  gross_sales     NUMERIC NOT NULL,
  collected       NUMERIC NOT NULL,
  balance_due     NUMERIC NOT NULL,
  discount_amount NUMERIC NOT NULL,
  refreshed_at    TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS public.sales_daily_product (
  order_date   DATE NOT NULL,
  branch_id    UUID,
  agent_id     UUID,
  product_id   UUID,
  variant_id   UUID,
  status       order_status NOT NULL,
  units        BIGINT NOT NULL,
  line_total   NUMERIC NOT NULL,
  refreshed_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS public.logistics_daily (
  scheduled_date   DATE NOT NULL,
  branch_id        UUID,
  completed_count  BIGINT NOT NULL,
  delayed_count    BIGINT NOT NULL,
  failed_count     BIGINT NOT NULL,
  trip_count       BIGINT NOT NULL,
  refreshed_at     TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS public.customer_signups_daily (
  signup_date  DATE NOT NULL,
  branch_id    UUID,
  signup_count BIGINT NOT NULL,
  refreshed_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Sentinel uuid is index-only. Columns still store NULL. Queries use
-- IS NOT DISTINCT FROM, never the sentinel value.
CREATE UNIQUE INDEX IF NOT EXISTS uq_sales_daily_agent
  ON public.sales_daily_agent (
    order_date,
    (COALESCE(branch_id, '00000000-0000-0000-0000-000000000000'::uuid)),
    (COALESCE(agent_id, '00000000-0000-0000-0000-000000000000'::uuid)),
    status,
    payment_status
  );

CREATE UNIQUE INDEX IF NOT EXISTS uq_sales_daily_product
  ON public.sales_daily_product (
    order_date,
    (COALESCE(branch_id, '00000000-0000-0000-0000-000000000000'::uuid)),
    (COALESCE(agent_id, '00000000-0000-0000-0000-000000000000'::uuid)),
    (COALESCE(product_id, '00000000-0000-0000-0000-000000000000'::uuid)),
    (COALESCE(variant_id, '00000000-0000-0000-0000-000000000000'::uuid)),
    status
  );

CREATE UNIQUE INDEX IF NOT EXISTS uq_logistics_daily
  ON public.logistics_daily (
    scheduled_date,
    (COALESCE(branch_id, '00000000-0000-0000-0000-000000000000'::uuid))
  );

CREATE UNIQUE INDEX IF NOT EXISTS uq_customer_signups_daily
  ON public.customer_signups_daily (
    signup_date,
    (COALESCE(branch_id, '00000000-0000-0000-0000-000000000000'::uuid))
  );

CREATE INDEX IF NOT EXISTS idx_sales_daily_agent_date_branch
  ON public.sales_daily_agent (order_date, branch_id);
CREATE INDEX IF NOT EXISTS idx_sales_daily_product_date_branch
  ON public.sales_daily_product (order_date, branch_id);
CREATE INDEX IF NOT EXISTS idx_sales_daily_product_variant
  ON public.sales_daily_product (variant_id);
CREATE INDEX IF NOT EXISTS idx_logistics_daily_date_branch
  ON public.logistics_daily (scheduled_date, branch_id);
CREATE INDEX IF NOT EXISTS idx_customer_signups_daily_date_branch
  ON public.customer_signups_daily (signup_date, branch_id);

CREATE INDEX IF NOT EXISTS idx_customers_signup_utc
  ON public.customers (((created_at AT TIME ZONE 'UTC')::date));

COMMENT ON TABLE public.sales_daily_agent IS
  'Daily order totals by branch, agent, status, and payment status. Cache for charts. Do not write from the client.';
COMMENT ON TABLE public.sales_daily_product IS
  'Daily line totals by branch, agent, product, variant, and order status. Cost is joined live from product_variants.cost_price.';
COMMENT ON TABLE public.logistics_daily IS
  'Daily trip counts by scheduled_date. On-time percent is completed / (completed + delayed + failed).';
COMMENT ON TABLE public.customer_signups_daily IS
  'Daily customer signups. signup_date is the UTC date of created_at, matching the first 10 characters of the API timestamp.';

-- ── Status filter shared by the read functions ─────────────────────────────

CREATE OR REPLACE FUNCTION public.lamtex_grain_status_ok(p_status order_status, p_basis text)
RETURNS boolean
LANGUAGE sql
IMMUTABLE
PARALLEL SAFE
SET search_path = public
AS $$
  SELECT CASE lower(btrim(COALESCE(p_basis, '')))
    WHEN 'executive' THEN p_status = ANY (ARRAY[
      'Approved', 'Scheduled', 'Loading', 'Packed', 'Ready',
      'In Transit', 'Delivered', 'Completed'
    ]::order_status[])
    WHEN 'agent' THEN p_status <> ALL (ARRAY[
      'Draft', 'Cancelled', 'Rejected'
    ]::order_status[])
    WHEN 'finance' THEN p_status = ANY (ARRAY[
      'Approved', 'Scheduled', 'Loading', 'Packed', 'Ready',
      'In Transit', 'Partially Fulfilled', 'Delivered', 'Completed'
    ]::order_status[])
    ELSE FALSE
  END;
$$;

-- ── Replace one day, or a range when called by the rebuild ─────────────────
-- p_all_branches false + p_branch null refreshes only rows with a null branch.
-- p_all_branches true refreshes every branch in the date range.

CREATE OR REPLACE FUNCTION public.lamtex_replace_sales(
  p_from date,
  p_to date,
  p_branch uuid,
  p_all_branches boolean
)
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  IF p_from IS NULL OR p_to IS NULL OR p_to < p_from THEN
    RETURN;
  END IF;

  PERFORM pg_advisory_xact_lock(4815162342);

  DELETE FROM public.sales_daily_agent g
  WHERE g.order_date BETWEEN p_from AND p_to
    AND (p_all_branches OR g.branch_id IS NOT DISTINCT FROM p_branch);

  DELETE FROM public.sales_daily_product g
  WHERE g.order_date BETWEEN p_from AND p_to
    AND (p_all_branches OR g.branch_id IS NOT DISTINCT FROM p_branch);

  INSERT INTO public.sales_daily_agent (
    order_date, branch_id, agent_id, status, payment_status,
    order_count, gross_sales, collected, balance_due, discount_amount
  )
  SELECT
    o.order_date,
    o.branch_id,
    COALESCE(o.agent_id, cu.assigned_agent_id),
    o.status,
    o.payment_status,
    COUNT(*)::bigint,
    COALESCE(SUM(o.total_amount), 0),
    COALESCE(SUM(
      CASE
        WHEN COALESCE(o.amount_paid, 0) > 0 THEN o.amount_paid
        ELSE COALESCE(o.total_amount, 0)
      END
    ), 0),
    COALESCE(SUM(o.balance_due), 0),
    COALESCE(SUM(o.discount_amount), 0)
  FROM public.orders o
  LEFT JOIN public.customers cu ON cu.id = o.customer_id
  WHERE o.deleted_at IS NULL
    AND o.order_date BETWEEN p_from AND p_to
    AND (p_all_branches OR o.branch_id IS NOT DISTINCT FROM p_branch)
  GROUP BY
    o.order_date,
    o.branch_id,
    COALESCE(o.agent_id, cu.assigned_agent_id),
    o.status,
    o.payment_status;

  INSERT INTO public.sales_daily_product (
    order_date, branch_id, agent_id, product_id, variant_id, status,
    units, line_total
  )
  SELECT
    o.order_date,
    o.branch_id,
    COALESCE(o.agent_id, cu.assigned_agent_id),
    pv.product_id,
    li.variant_id,
    o.status,
    COALESCE(SUM(li.quantity), 0)::bigint,
    COALESCE(SUM(li.line_total), 0)
  FROM public.order_line_items li
  JOIN public.orders o ON o.id = li.order_id
  LEFT JOIN public.customers cu ON cu.id = o.customer_id
  LEFT JOIN public.product_variants pv ON pv.id = li.variant_id
  WHERE o.deleted_at IS NULL
    AND o.order_date BETWEEN p_from AND p_to
    AND (p_all_branches OR o.branch_id IS NOT DISTINCT FROM p_branch)
  GROUP BY
    o.order_date,
    o.branch_id,
    COALESCE(o.agent_id, cu.assigned_agent_id),
    pv.product_id,
    li.variant_id,
    o.status;
END;
$$;

CREATE OR REPLACE FUNCTION public.lamtex_replace_logistics(
  p_from date,
  p_to date,
  p_branch uuid,
  p_all_branches boolean
)
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  IF p_from IS NULL OR p_to IS NULL OR p_to < p_from THEN
    RETURN;
  END IF;

  PERFORM pg_advisory_xact_lock(4815162342);

  DELETE FROM public.logistics_daily g
  WHERE g.scheduled_date BETWEEN p_from AND p_to
    AND (p_all_branches OR g.branch_id IS NOT DISTINCT FROM p_branch);

  INSERT INTO public.logistics_daily (
    scheduled_date, branch_id,
    completed_count, delayed_count, failed_count, trip_count
  )
  SELECT
    t.scheduled_date,
    t.branch_id,
    COUNT(*) FILTER (WHERE t.status = 'Completed')::bigint,
    COUNT(*) FILTER (WHERE t.status = 'Delayed')::bigint,
    COUNT(*) FILTER (WHERE t.status = 'Failed')::bigint,
    COUNT(*)::bigint
  FROM public.trips t
  WHERE t.scheduled_date BETWEEN p_from AND p_to
    AND (p_all_branches OR t.branch_id IS NOT DISTINCT FROM p_branch)
  GROUP BY t.scheduled_date, t.branch_id;
END;
$$;

CREATE OR REPLACE FUNCTION public.lamtex_replace_signups(
  p_from date,
  p_to date,
  p_branch uuid,
  p_all_branches boolean
)
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  IF p_from IS NULL OR p_to IS NULL OR p_to < p_from THEN
    RETURN;
  END IF;

  PERFORM pg_advisory_xact_lock(4815162342);

  DELETE FROM public.customer_signups_daily g
  WHERE g.signup_date BETWEEN p_from AND p_to
    AND (p_all_branches OR g.branch_id IS NOT DISTINCT FROM p_branch);

  INSERT INTO public.customer_signups_daily (signup_date, branch_id, signup_count)
  SELECT
    (c.created_at AT TIME ZONE 'UTC')::date,
    c.branch_id,
    COUNT(*)::bigint
  FROM public.customers c
  WHERE c.deleted_at IS NULL
    AND (c.created_at AT TIME ZONE 'UTC')::date BETWEEN p_from AND p_to
    AND (p_all_branches OR c.branch_id IS NOT DISTINCT FROM p_branch)
  GROUP BY 1, 2;
END;
$$;

-- One calendar day. p_branch null means the null-branch bucket only.
CREATE OR REPLACE FUNCTION public.lamtex_refresh_sales_day(p_date date, p_branch uuid)
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  PERFORM public.lamtex_replace_sales(p_date, p_date, p_branch, false);
END;
$$;

CREATE OR REPLACE FUNCTION public.lamtex_refresh_logistics_day(p_date date, p_branch uuid)
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  PERFORM public.lamtex_replace_logistics(p_date, p_date, p_branch, false);
END;
$$;

CREATE OR REPLACE FUNCTION public.lamtex_refresh_signups_day(p_date date, p_branch uuid)
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  PERFORM public.lamtex_replace_signups(p_date, p_date, p_branch, false);
END;
$$;

CREATE OR REPLACE FUNCTION public.lamtex_rebuild_chart_grains(p_from date, p_to date)
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  IF p_from IS NULL OR p_to IS NULL THEN
    RAISE EXCEPTION 'p_from and p_to are required';
  END IF;
  IF p_to < p_from THEN
    RAISE EXCEPTION 'p_to must be on or after p_from';
  END IF;
  IF p_to - p_from > 8000 THEN
    RAISE EXCEPTION 'chart grain rebuild range is too wide';
  END IF;

  PERFORM public.lamtex_replace_sales(p_from, p_to, NULL, true);
  PERFORM public.lamtex_replace_logistics(p_from, p_to, NULL, true);
  PERFORM public.lamtex_replace_signups(p_from, p_to, NULL, true);
END;
$$;

-- ── Triggers ────────────────────────────────────────────────────────────────
-- Statement-level so a bulk update refreshes each affected day once.
-- They never update orders, trips, or customers.

CREATE OR REPLACE FUNCTION public.lamtex_grain_orders_insert()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  r record;
BEGIN
  FOR r IN
    SELECT DISTINCT n.order_date AS d, n.branch_id AS b FROM new_rows n
  LOOP
    PERFORM public.lamtex_refresh_sales_day(r.d, r.b);
  END LOOP;
  RETURN NULL;
END;
$$;

CREATE OR REPLACE FUNCTION public.lamtex_grain_orders_delete()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  r record;
BEGIN
  FOR r IN
    SELECT DISTINCT o.order_date AS d, o.branch_id AS b FROM old_rows o
  LOOP
    PERFORM public.lamtex_refresh_sales_day(r.d, r.b);
  END LOOP;
  RETURN NULL;
END;
$$;

CREATE OR REPLACE FUNCTION public.lamtex_grain_orders_update()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  r record;
BEGIN
  FOR r IN
    SELECT DISTINCT s.d, s.b
    FROM (
      SELECT o.order_date AS d, o.branch_id AS b
      FROM old_rows o
      JOIN new_rows n ON n.id = o.id
      WHERE o.order_date IS DISTINCT FROM n.order_date
         OR o.branch_id IS DISTINCT FROM n.branch_id
         OR o.agent_id IS DISTINCT FROM n.agent_id
         OR o.customer_id IS DISTINCT FROM n.customer_id
         OR o.status IS DISTINCT FROM n.status
         OR o.payment_status IS DISTINCT FROM n.payment_status
         OR o.total_amount IS DISTINCT FROM n.total_amount
         OR o.amount_paid IS DISTINCT FROM n.amount_paid
         OR o.balance_due IS DISTINCT FROM n.balance_due
         OR o.discount_amount IS DISTINCT FROM n.discount_amount
         OR o.deleted_at IS DISTINCT FROM n.deleted_at
      UNION
      SELECT n.order_date, n.branch_id
      FROM new_rows n
      JOIN old_rows o ON o.id = n.id
      WHERE o.order_date IS DISTINCT FROM n.order_date
         OR o.branch_id IS DISTINCT FROM n.branch_id
         OR o.agent_id IS DISTINCT FROM n.agent_id
         OR o.customer_id IS DISTINCT FROM n.customer_id
         OR o.status IS DISTINCT FROM n.status
         OR o.payment_status IS DISTINCT FROM n.payment_status
         OR o.total_amount IS DISTINCT FROM n.total_amount
         OR o.amount_paid IS DISTINCT FROM n.amount_paid
         OR o.balance_due IS DISTINCT FROM n.balance_due
         OR o.discount_amount IS DISTINCT FROM n.discount_amount
         OR o.deleted_at IS DISTINCT FROM n.deleted_at
    ) s
  LOOP
    PERFORM public.lamtex_refresh_sales_day(r.d, r.b);
  END LOOP;
  RETURN NULL;
END;
$$;

CREATE OR REPLACE FUNCTION public.lamtex_grain_lines_insert()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  r record;
BEGIN
  FOR r IN
    SELECT DISTINCT o.order_date AS d, o.branch_id AS b
    FROM new_rows n
    JOIN public.orders o ON o.id = n.order_id
  LOOP
    PERFORM public.lamtex_refresh_sales_day(r.d, r.b);
  END LOOP;
  RETURN NULL;
END;
$$;

CREATE OR REPLACE FUNCTION public.lamtex_grain_lines_delete()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  r record;
BEGIN
  FOR r IN
    SELECT DISTINCT o.order_date AS d, o.branch_id AS b
    FROM old_rows n
    JOIN public.orders o ON o.id = n.order_id
  LOOP
    PERFORM public.lamtex_refresh_sales_day(r.d, r.b);
  END LOOP;
  RETURN NULL;
END;
$$;

CREATE OR REPLACE FUNCTION public.lamtex_grain_lines_update()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  r record;
BEGIN
  FOR r IN
    SELECT DISTINCT o.order_date AS d, o.branch_id AS b
    FROM (
      SELECT n.order_id
      FROM old_rows n
      JOIN new_rows c ON c.id = n.id
      WHERE n.quantity IS DISTINCT FROM c.quantity
         OR n.line_total IS DISTINCT FROM c.line_total
         OR n.variant_id IS DISTINCT FROM c.variant_id
         OR n.order_id IS DISTINCT FROM c.order_id
      UNION
      SELECT c.order_id
      FROM new_rows c
      JOIN old_rows n ON n.id = c.id
      WHERE n.quantity IS DISTINCT FROM c.quantity
         OR n.line_total IS DISTINCT FROM c.line_total
         OR n.variant_id IS DISTINCT FROM c.variant_id
         OR n.order_id IS DISTINCT FROM c.order_id
    ) changed
    JOIN public.orders o ON o.id = changed.order_id
  LOOP
    PERFORM public.lamtex_refresh_sales_day(r.d, r.b);
  END LOOP;
  RETURN NULL;
END;
$$;

CREATE OR REPLACE FUNCTION public.lamtex_grain_trips_insert()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  r record;
BEGIN
  FOR r IN
    SELECT DISTINCT n.scheduled_date AS d, n.branch_id AS b FROM new_rows n
  LOOP
    PERFORM public.lamtex_refresh_logistics_day(r.d, r.b);
  END LOOP;
  RETURN NULL;
END;
$$;

CREATE OR REPLACE FUNCTION public.lamtex_grain_trips_delete()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  r record;
BEGIN
  FOR r IN
    SELECT DISTINCT o.scheduled_date AS d, o.branch_id AS b FROM old_rows o
  LOOP
    PERFORM public.lamtex_refresh_logistics_day(r.d, r.b);
  END LOOP;
  RETURN NULL;
END;
$$;

CREATE OR REPLACE FUNCTION public.lamtex_grain_trips_update()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  r record;
BEGIN
  FOR r IN
    SELECT DISTINCT s.d, s.b
    FROM (
      SELECT o.scheduled_date AS d, o.branch_id AS b
      FROM old_rows o
      JOIN new_rows n ON n.id = o.id
      WHERE o.scheduled_date IS DISTINCT FROM n.scheduled_date
         OR o.branch_id IS DISTINCT FROM n.branch_id
         OR o.status IS DISTINCT FROM n.status
      UNION
      SELECT n.scheduled_date, n.branch_id
      FROM new_rows n
      JOIN old_rows o ON o.id = n.id
      WHERE o.scheduled_date IS DISTINCT FROM n.scheduled_date
         OR o.branch_id IS DISTINCT FROM n.branch_id
         OR o.status IS DISTINCT FROM n.status
    ) s
  LOOP
    PERFORM public.lamtex_refresh_logistics_day(r.d, r.b);
  END LOOP;
  RETURN NULL;
END;
$$;

CREATE OR REPLACE FUNCTION public.lamtex_grain_customers_insert()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  r record;
BEGIN
  FOR r IN
    SELECT DISTINCT (n.created_at AT TIME ZONE 'UTC')::date AS d, n.branch_id AS b
    FROM new_rows n
  LOOP
    PERFORM public.lamtex_refresh_signups_day(r.d, r.b);
  END LOOP;
  RETURN NULL;
END;
$$;

CREATE OR REPLACE FUNCTION public.lamtex_grain_customers_delete()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  r record;
BEGIN
  FOR r IN
    SELECT DISTINCT (o.created_at AT TIME ZONE 'UTC')::date AS d, o.branch_id AS b
    FROM old_rows o
  LOOP
    PERFORM public.lamtex_refresh_signups_day(r.d, r.b);
  END LOOP;
  RETURN NULL;
END;
$$;

CREATE OR REPLACE FUNCTION public.lamtex_grain_customers_update()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  r record;
BEGIN
  FOR r IN
    SELECT DISTINCT s.d, s.b
    FROM (
      SELECT (o.created_at AT TIME ZONE 'UTC')::date AS d, o.branch_id AS b
      FROM old_rows o
      JOIN new_rows n ON n.id = o.id
      WHERE o.created_at IS DISTINCT FROM n.created_at
         OR o.branch_id IS DISTINCT FROM n.branch_id
         OR o.deleted_at IS DISTINCT FROM n.deleted_at
      UNION
      SELECT (n.created_at AT TIME ZONE 'UTC')::date, n.branch_id
      FROM new_rows n
      JOIN old_rows o ON o.id = n.id
      WHERE o.created_at IS DISTINCT FROM n.created_at
         OR o.branch_id IS DISTINCT FROM n.branch_id
         OR o.deleted_at IS DISTINCT FROM n.deleted_at
    ) s
    WHERE s.d IS NOT NULL
  LOOP
    PERFORM public.lamtex_refresh_signups_day(r.d, r.b);
  END LOOP;

  -- Orders with no agent of their own follow the customer's assigned agent.
  FOR r IN
    SELECT DISTINCT o.order_date AS d, o.branch_id AS b
    FROM public.orders o
    JOIN new_rows n ON n.id = o.customer_id
    JOIN old_rows prev ON prev.id = n.id
    WHERE o.deleted_at IS NULL
      AND o.agent_id IS NULL
      AND n.assigned_agent_id IS DISTINCT FROM prev.assigned_agent_id
  LOOP
    PERFORM public.lamtex_refresh_sales_day(r.d, r.b);
  END LOOP;

  RETURN NULL;
END;
$$;

-- Moving a variant to another product changes the stored product_id.
-- Cost edits do not: cost is read live from product_variants.
CREATE OR REPLACE FUNCTION public.lamtex_grain_variant_product_id()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  r record;
BEGIN
  IF NEW.product_id IS NOT DISTINCT FROM OLD.product_id THEN
    RETURN NEW;
  END IF;

  FOR r IN
    SELECT DISTINCT o.order_date AS d, o.branch_id AS b
    FROM public.order_line_items li
    JOIN public.orders o ON o.id = li.order_id
    WHERE li.variant_id = NEW.id
      AND o.deleted_at IS NULL
  LOOP
    PERFORM public.lamtex_refresh_sales_day(r.d, r.b);
  END LOOP;
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS trg_grain_orders_insert ON public.orders;
CREATE TRIGGER trg_grain_orders_insert
  AFTER INSERT ON public.orders
  REFERENCING NEW TABLE AS new_rows
  FOR EACH STATEMENT
  EXECUTE FUNCTION public.lamtex_grain_orders_insert();

DROP TRIGGER IF EXISTS trg_grain_orders_delete ON public.orders;
CREATE TRIGGER trg_grain_orders_delete
  AFTER DELETE ON public.orders
  REFERENCING OLD TABLE AS old_rows
  FOR EACH STATEMENT
  EXECUTE FUNCTION public.lamtex_grain_orders_delete();

DROP TRIGGER IF EXISTS trg_grain_orders_update ON public.orders;
CREATE TRIGGER trg_grain_orders_update
  AFTER UPDATE ON public.orders
  REFERENCING OLD TABLE AS old_rows NEW TABLE AS new_rows
  FOR EACH STATEMENT
  EXECUTE FUNCTION public.lamtex_grain_orders_update();

DROP TRIGGER IF EXISTS trg_grain_lines_insert ON public.order_line_items;
CREATE TRIGGER trg_grain_lines_insert
  AFTER INSERT ON public.order_line_items
  REFERENCING NEW TABLE AS new_rows
  FOR EACH STATEMENT
  EXECUTE FUNCTION public.lamtex_grain_lines_insert();

DROP TRIGGER IF EXISTS trg_grain_lines_delete ON public.order_line_items;
CREATE TRIGGER trg_grain_lines_delete
  AFTER DELETE ON public.order_line_items
  REFERENCING OLD TABLE AS old_rows
  FOR EACH STATEMENT
  EXECUTE FUNCTION public.lamtex_grain_lines_delete();

DROP TRIGGER IF EXISTS trg_grain_lines_update ON public.order_line_items;
CREATE TRIGGER trg_grain_lines_update
  AFTER UPDATE ON public.order_line_items
  REFERENCING OLD TABLE AS old_rows NEW TABLE AS new_rows
  FOR EACH STATEMENT
  EXECUTE FUNCTION public.lamtex_grain_lines_update();

DROP TRIGGER IF EXISTS trg_grain_trips_insert ON public.trips;
CREATE TRIGGER trg_grain_trips_insert
  AFTER INSERT ON public.trips
  REFERENCING NEW TABLE AS new_rows
  FOR EACH STATEMENT
  EXECUTE FUNCTION public.lamtex_grain_trips_insert();

DROP TRIGGER IF EXISTS trg_grain_trips_delete ON public.trips;
CREATE TRIGGER trg_grain_trips_delete
  AFTER DELETE ON public.trips
  REFERENCING OLD TABLE AS old_rows
  FOR EACH STATEMENT
  EXECUTE FUNCTION public.lamtex_grain_trips_delete();

DROP TRIGGER IF EXISTS trg_grain_trips_update ON public.trips;
CREATE TRIGGER trg_grain_trips_update
  AFTER UPDATE ON public.trips
  REFERENCING OLD TABLE AS old_rows NEW TABLE AS new_rows
  FOR EACH STATEMENT
  EXECUTE FUNCTION public.lamtex_grain_trips_update();

DROP TRIGGER IF EXISTS trg_grain_customers_insert ON public.customers;
CREATE TRIGGER trg_grain_customers_insert
  AFTER INSERT ON public.customers
  REFERENCING NEW TABLE AS new_rows
  FOR EACH STATEMENT
  EXECUTE FUNCTION public.lamtex_grain_customers_insert();

DROP TRIGGER IF EXISTS trg_grain_customers_delete ON public.customers;
CREATE TRIGGER trg_grain_customers_delete
  AFTER DELETE ON public.customers
  REFERENCING OLD TABLE AS old_rows
  FOR EACH STATEMENT
  EXECUTE FUNCTION public.lamtex_grain_customers_delete();

DROP TRIGGER IF EXISTS trg_grain_customers_update ON public.customers;
CREATE TRIGGER trg_grain_customers_update
  AFTER UPDATE ON public.customers
  REFERENCING OLD TABLE AS old_rows NEW TABLE AS new_rows
  FOR EACH STATEMENT
  EXECUTE FUNCTION public.lamtex_grain_customers_update();

DROP TRIGGER IF EXISTS trg_grain_variant_product_id ON public.product_variants;
CREATE TRIGGER trg_grain_variant_product_id
  AFTER UPDATE OF product_id ON public.product_variants
  FOR EACH ROW
  EXECUTE FUNCTION public.lamtex_grain_variant_product_id();

-- ── Read functions (SECURITY INVOKER: the caller's RLS applies) ────────────
-- p_to is inclusive. p_branch null means every branch.
-- p_bucket null picks day when the window is 31 days or shorter, otherwise month.

CREATE OR REPLACE FUNCTION public.sales_series(
  p_from date,
  p_to date,
  p_branch uuid DEFAULT NULL,
  p_bucket text DEFAULT NULL,
  p_basis text DEFAULT 'executive'
)
RETURNS TABLE (
  bucket date,
  gross_sales numeric,
  collected numeric,
  order_count bigint,
  balance_due numeric,
  discount_amount numeric
)
LANGUAGE plpgsql
STABLE
SECURITY INVOKER
SET search_path = public
AS $$
DECLARE
  v_basis text := lower(btrim(COALESCE(p_basis, '')));
  v_bucket text := lower(btrim(COALESCE(p_bucket, '')));
BEGIN
  IF p_from IS NULL OR p_to IS NULL THEN
    RAISE EXCEPTION 'p_from and p_to are required';
  END IF;
  IF v_basis NOT IN ('executive', 'agent', 'finance') THEN
    RAISE EXCEPTION 'p_basis must be executive, agent, or finance';
  END IF;
  IF v_bucket = '' THEN
    v_bucket := CASE WHEN (p_to - p_from) <= 30 THEN 'day' ELSE 'month' END;
  END IF;
  IF v_bucket NOT IN ('day', 'month') THEN
    RAISE EXCEPTION 'p_bucket must be day or month';
  END IF;

  RETURN QUERY
  SELECT
    CASE
      WHEN v_bucket = 'day' THEN g.order_date
      ELSE date_trunc('month', g.order_date)::date
    END AS bucket,
    SUM(g.gross_sales) AS gross_sales,
    SUM(g.collected) AS collected,
    SUM(g.order_count)::bigint AS order_count,
    SUM(g.balance_due) AS balance_due,
    SUM(g.discount_amount) AS discount_amount
  FROM public.sales_daily_agent g
  WHERE g.order_date BETWEEN p_from AND p_to
    AND (p_branch IS NULL OR g.branch_id = p_branch)
    AND public.lamtex_grain_status_ok(g.status, v_basis)
  GROUP BY 1
  ORDER BY 1;
END;
$$;

CREATE OR REPLACE FUNCTION public.product_totals(
  p_from date,
  p_to date,
  p_branch uuid DEFAULT NULL,
  p_basis text DEFAULT 'executive'
)
RETURNS TABLE (
  product_id uuid,
  units bigint,
  line_total numeric,
  cost numeric
)
LANGUAGE plpgsql
STABLE
SECURITY INVOKER
SET search_path = public
AS $$
DECLARE
  v_basis text := lower(btrim(COALESCE(p_basis, '')));
BEGIN
  IF p_from IS NULL OR p_to IS NULL THEN
    RAISE EXCEPTION 'p_from and p_to are required';
  END IF;
  IF v_basis NOT IN ('executive', 'agent', 'finance') THEN
    RAISE EXCEPTION 'p_basis must be executive, agent, or finance';
  END IF;

  RETURN QUERY
  SELECT
    g.product_id,
    SUM(g.units)::bigint AS units,
    SUM(g.line_total) AS line_total,
    SUM(g.units * COALESCE(pv.cost_price, 0)) AS cost
  FROM public.sales_daily_product g
  LEFT JOIN public.product_variants pv ON pv.id = g.variant_id
  WHERE g.order_date BETWEEN p_from AND p_to
    AND (p_branch IS NULL OR g.branch_id = p_branch)
    AND public.lamtex_grain_status_ok(g.status, v_basis)
  GROUP BY g.product_id
  ORDER BY SUM(g.line_total) DESC;
END;
$$;

CREATE OR REPLACE FUNCTION public.agent_line_profit(
  p_from date,
  p_to date,
  p_branch uuid DEFAULT NULL,
  p_basis text DEFAULT 'agent'
)
RETURNS TABLE (
  agent_id uuid,
  line_total numeric,
  cost numeric,
  profit numeric
)
LANGUAGE plpgsql
STABLE
SECURITY INVOKER
SET search_path = public
AS $$
DECLARE
  v_basis text := lower(btrim(COALESCE(p_basis, '')));
BEGIN
  IF p_from IS NULL OR p_to IS NULL THEN
    RAISE EXCEPTION 'p_from and p_to are required';
  END IF;
  IF v_basis NOT IN ('executive', 'agent', 'finance') THEN
    RAISE EXCEPTION 'p_basis must be executive, agent, or finance';
  END IF;

  RETURN QUERY
  SELECT
    g.agent_id,
    SUM(g.line_total) AS line_total,
    SUM(g.units * COALESCE(pv.cost_price, 0)) AS cost,
    SUM(g.line_total) - SUM(g.units * COALESCE(pv.cost_price, 0)) AS profit
  FROM public.sales_daily_product g
  LEFT JOIN public.product_variants pv ON pv.id = g.variant_id
  WHERE g.agent_id IS NOT NULL
    AND g.order_date BETWEEN p_from AND p_to
    AND (p_branch IS NULL OR g.branch_id = p_branch)
    AND public.lamtex_grain_status_ok(g.status, v_basis)
  GROUP BY g.agent_id
  ORDER BY 4 DESC;
END;
$$;

CREATE OR REPLACE FUNCTION public.logistics_series(
  p_from date,
  p_to date,
  p_branch uuid DEFAULT NULL,
  p_bucket text DEFAULT NULL
)
RETURNS TABLE (
  bucket date,
  completed_count bigint,
  delayed_count bigint,
  failed_count bigint,
  trip_count bigint
)
LANGUAGE plpgsql
STABLE
SECURITY INVOKER
SET search_path = public
AS $$
DECLARE
  v_bucket text := lower(btrim(COALESCE(p_bucket, '')));
BEGIN
  IF p_from IS NULL OR p_to IS NULL THEN
    RAISE EXCEPTION 'p_from and p_to are required';
  END IF;
  IF v_bucket = '' THEN
    v_bucket := CASE WHEN (p_to - p_from) <= 30 THEN 'day' ELSE 'month' END;
  END IF;
  IF v_bucket NOT IN ('day', 'month') THEN
    RAISE EXCEPTION 'p_bucket must be day or month';
  END IF;

  RETURN QUERY
  SELECT
    CASE
      WHEN v_bucket = 'day' THEN g.scheduled_date
      ELSE date_trunc('month', g.scheduled_date)::date
    END AS bucket,
    SUM(g.completed_count)::bigint AS completed_count,
    SUM(g.delayed_count)::bigint AS delayed_count,
    SUM(g.failed_count)::bigint AS failed_count,
    SUM(g.trip_count)::bigint AS trip_count
  FROM public.logistics_daily g
  WHERE g.scheduled_date BETWEEN p_from AND p_to
    AND (p_branch IS NULL OR g.branch_id = p_branch)
  GROUP BY 1
  ORDER BY 1;
END;
$$;

CREATE OR REPLACE FUNCTION public.customer_signups_series(
  p_from date,
  p_to date,
  p_branch uuid DEFAULT NULL,
  p_bucket text DEFAULT NULL
)
RETURNS TABLE (
  bucket date,
  signup_count bigint
)
LANGUAGE plpgsql
STABLE
SECURITY INVOKER
SET search_path = public
AS $$
DECLARE
  v_bucket text := lower(btrim(COALESCE(p_bucket, '')));
BEGIN
  IF p_from IS NULL OR p_to IS NULL THEN
    RAISE EXCEPTION 'p_from and p_to are required';
  END IF;
  IF v_bucket = '' THEN
    v_bucket := CASE WHEN (p_to - p_from) <= 30 THEN 'day' ELSE 'month' END;
  END IF;
  IF v_bucket NOT IN ('day', 'month') THEN
    RAISE EXCEPTION 'p_bucket must be day or month';
  END IF;

  RETURN QUERY
  SELECT
    CASE
      WHEN v_bucket = 'day' THEN g.signup_date
      ELSE date_trunc('month', g.signup_date)::date
    END AS bucket,
    SUM(g.signup_count)::bigint AS signup_count
  FROM public.customer_signups_daily g
  WHERE g.signup_date BETWEEN p_from AND p_to
    AND (p_branch IS NULL OR g.branch_id = p_branch)
  GROUP BY 1
  ORDER BY 1;
END;
$$;

-- ── Privileges ──────────────────────────────────────────────────────────────
-- Read functions: any logged-in user.
-- Recompute and rebuild: service_role only. Triggers write by running as
-- the function owner, so a logged-in user does not need EXECUTE on them.
-- Trigger functions return trigger, so PostgREST does not expose them.

REVOKE ALL ON FUNCTION public.lamtex_grain_status_ok(order_status, text) FROM PUBLIC;
REVOKE ALL ON FUNCTION public.lamtex_grain_status_ok(order_status, text) FROM anon;
GRANT EXECUTE ON FUNCTION public.lamtex_grain_status_ok(order_status, text) TO authenticated, service_role;

REVOKE ALL ON FUNCTION public.lamtex_replace_sales(date, date, uuid, boolean) FROM PUBLIC;
REVOKE ALL ON FUNCTION public.lamtex_replace_sales(date, date, uuid, boolean) FROM anon, authenticated;
REVOKE ALL ON FUNCTION public.lamtex_replace_logistics(date, date, uuid, boolean) FROM PUBLIC;
REVOKE ALL ON FUNCTION public.lamtex_replace_logistics(date, date, uuid, boolean) FROM anon, authenticated;
REVOKE ALL ON FUNCTION public.lamtex_replace_signups(date, date, uuid, boolean) FROM PUBLIC;
REVOKE ALL ON FUNCTION public.lamtex_replace_signups(date, date, uuid, boolean) FROM anon, authenticated;
GRANT EXECUTE ON FUNCTION public.lamtex_replace_sales(date, date, uuid, boolean) TO service_role;
GRANT EXECUTE ON FUNCTION public.lamtex_replace_logistics(date, date, uuid, boolean) TO service_role;
GRANT EXECUTE ON FUNCTION public.lamtex_replace_signups(date, date, uuid, boolean) TO service_role;

REVOKE ALL ON FUNCTION public.lamtex_refresh_sales_day(date, uuid) FROM PUBLIC;
REVOKE ALL ON FUNCTION public.lamtex_refresh_sales_day(date, uuid) FROM anon, authenticated;
REVOKE ALL ON FUNCTION public.lamtex_refresh_logistics_day(date, uuid) FROM PUBLIC;
REVOKE ALL ON FUNCTION public.lamtex_refresh_logistics_day(date, uuid) FROM anon, authenticated;
REVOKE ALL ON FUNCTION public.lamtex_refresh_signups_day(date, uuid) FROM PUBLIC;
REVOKE ALL ON FUNCTION public.lamtex_refresh_signups_day(date, uuid) FROM anon, authenticated;
GRANT EXECUTE ON FUNCTION public.lamtex_refresh_sales_day(date, uuid) TO service_role;
GRANT EXECUTE ON FUNCTION public.lamtex_refresh_logistics_day(date, uuid) TO service_role;
GRANT EXECUTE ON FUNCTION public.lamtex_refresh_signups_day(date, uuid) TO service_role;

REVOKE ALL ON FUNCTION public.lamtex_rebuild_chart_grains(date, date) FROM PUBLIC;
REVOKE ALL ON FUNCTION public.lamtex_rebuild_chart_grains(date, date) FROM anon, authenticated;
GRANT EXECUTE ON FUNCTION public.lamtex_rebuild_chart_grains(date, date) TO service_role;

REVOKE ALL ON FUNCTION public.sales_series(date, date, uuid, text, text) FROM PUBLIC;
REVOKE ALL ON FUNCTION public.sales_series(date, date, uuid, text, text) FROM anon;
GRANT EXECUTE ON FUNCTION public.sales_series(date, date, uuid, text, text) TO authenticated, service_role;

REVOKE ALL ON FUNCTION public.product_totals(date, date, uuid, text) FROM PUBLIC;
REVOKE ALL ON FUNCTION public.product_totals(date, date, uuid, text) FROM anon;
GRANT EXECUTE ON FUNCTION public.product_totals(date, date, uuid, text) TO authenticated, service_role;

REVOKE ALL ON FUNCTION public.agent_line_profit(date, date, uuid, text) FROM PUBLIC;
REVOKE ALL ON FUNCTION public.agent_line_profit(date, date, uuid, text) FROM anon;
GRANT EXECUTE ON FUNCTION public.agent_line_profit(date, date, uuid, text) TO authenticated, service_role;

REVOKE ALL ON FUNCTION public.logistics_series(date, date, uuid, text) FROM PUBLIC;
REVOKE ALL ON FUNCTION public.logistics_series(date, date, uuid, text) FROM anon;
GRANT EXECUTE ON FUNCTION public.logistics_series(date, date, uuid, text) TO authenticated, service_role;

REVOKE ALL ON FUNCTION public.customer_signups_series(date, date, uuid, text) FROM PUBLIC;
REVOKE ALL ON FUNCTION public.customer_signups_series(date, date, uuid, text) FROM anon;
GRANT EXECUTE ON FUNCTION public.customer_signups_series(date, date, uuid, text) TO authenticated, service_role;

-- The role that writes the source row must be allowed to fire the trigger.
-- Calling one of these outside a trigger fails; they return trigger.
REVOKE ALL ON FUNCTION public.lamtex_grain_orders_insert() FROM PUBLIC, anon;
REVOKE ALL ON FUNCTION public.lamtex_grain_orders_delete() FROM PUBLIC, anon;
REVOKE ALL ON FUNCTION public.lamtex_grain_orders_update() FROM PUBLIC, anon;
REVOKE ALL ON FUNCTION public.lamtex_grain_lines_insert() FROM PUBLIC, anon;
REVOKE ALL ON FUNCTION public.lamtex_grain_lines_delete() FROM PUBLIC, anon;
REVOKE ALL ON FUNCTION public.lamtex_grain_lines_update() FROM PUBLIC, anon;
REVOKE ALL ON FUNCTION public.lamtex_grain_trips_insert() FROM PUBLIC, anon;
REVOKE ALL ON FUNCTION public.lamtex_grain_trips_delete() FROM PUBLIC, anon;
REVOKE ALL ON FUNCTION public.lamtex_grain_trips_update() FROM PUBLIC, anon;
REVOKE ALL ON FUNCTION public.lamtex_grain_customers_insert() FROM PUBLIC, anon;
REVOKE ALL ON FUNCTION public.lamtex_grain_customers_delete() FROM PUBLIC, anon;
REVOKE ALL ON FUNCTION public.lamtex_grain_customers_update() FROM PUBLIC, anon;
REVOKE ALL ON FUNCTION public.lamtex_grain_variant_product_id() FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.lamtex_grain_orders_insert() TO authenticated, service_role;
GRANT EXECUTE ON FUNCTION public.lamtex_grain_orders_delete() TO authenticated, service_role;
GRANT EXECUTE ON FUNCTION public.lamtex_grain_orders_update() TO authenticated, service_role;
GRANT EXECUTE ON FUNCTION public.lamtex_grain_lines_insert() TO authenticated, service_role;
GRANT EXECUTE ON FUNCTION public.lamtex_grain_lines_delete() TO authenticated, service_role;
GRANT EXECUTE ON FUNCTION public.lamtex_grain_lines_update() TO authenticated, service_role;
GRANT EXECUTE ON FUNCTION public.lamtex_grain_trips_insert() TO authenticated, service_role;
GRANT EXECUTE ON FUNCTION public.lamtex_grain_trips_delete() TO authenticated, service_role;
GRANT EXECUTE ON FUNCTION public.lamtex_grain_trips_update() TO authenticated, service_role;
GRANT EXECUTE ON FUNCTION public.lamtex_grain_customers_insert() TO authenticated, service_role;
GRANT EXECUTE ON FUNCTION public.lamtex_grain_customers_delete() TO authenticated, service_role;
GRANT EXECUTE ON FUNCTION public.lamtex_grain_customers_update() TO authenticated, service_role;
GRANT EXECUTE ON FUNCTION public.lamtex_grain_variant_product_id() TO authenticated, service_role;

-- Logged-in users can read the grains. They cannot write them.
-- Drop the write policies the section 26 loop would otherwise leave behind
-- on a database where these tables already existed.
DO $$
DECLARE
  tbl text;
BEGIN
  FOREACH tbl IN ARRAY ARRAY[
    'sales_daily_agent',
    'sales_daily_product',
    'logistics_daily',
    'customer_signups_daily'
  ]
  LOOP
    EXECUTE format('ALTER TABLE public.%I ENABLE ROW LEVEL SECURITY', tbl);
    EXECUTE format('DROP POLICY IF EXISTS %I ON public.%I', 'auth_select_' || tbl, tbl);
    EXECUTE format('DROP POLICY IF EXISTS %I ON public.%I', 'auth_insert_' || tbl, tbl);
    EXECUTE format('DROP POLICY IF EXISTS %I ON public.%I', 'auth_update_' || tbl, tbl);
    EXECUTE format('DROP POLICY IF EXISTS %I ON public.%I', 'auth_delete_' || tbl, tbl);
    EXECUTE format(
      'CREATE POLICY %I ON public.%I FOR SELECT TO authenticated USING (auth.uid() IS NOT NULL)',
      'auth_select_' || tbl, tbl
    );
    EXECUTE format('REVOKE ALL ON TABLE public.%I FROM PUBLIC', tbl);
    EXECUTE format('REVOKE ALL ON TABLE public.%I FROM anon', tbl);
    EXECUTE format('REVOKE ALL ON TABLE public.%I FROM authenticated', tbl);
    EXECUTE format('GRANT SELECT ON TABLE public.%I TO authenticated', tbl);
  END LOOP;
END $$;

-- Fill the grains from the rows already in the database.
DO $$
DECLARE
  v_from date;
  v_to date;
BEGIN
  SELECT min(d), max(d)
    INTO v_from, v_to
  FROM (
    SELECT order_date AS d FROM public.orders
    UNION ALL
    SELECT scheduled_date FROM public.trips
    UNION ALL
    SELECT (created_at AT TIME ZONE 'UTC')::date FROM public.customers
  ) s;

  IF v_from IS NULL OR v_to IS NULL THEN
    RETURN;
  END IF;

  PERFORM public.lamtex_rebuild_chart_grains(v_from, v_to);
END $$;

NOTIFY pgrst, 'reload schema';
