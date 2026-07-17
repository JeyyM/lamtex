-- ============================================================================
-- ORDER SOFT DELETE
-- ----------------------------------------------------------------------------
-- Changes order "deletion" from a hard DELETE to a soft delete:
--   * The order row is KEPT so the customer's receipt / portal link keeps
--     working (get_public_order_summary is SECURITY DEFINER → bypasses RLS).
--   * The order is hidden from every staff list, dashboard, and statistic by
--     replacing the blanket SELECT RLS policy on `orders` with one that filters
--     out `deleted_at IS NOT NULL`.
--
-- Deletion is still permission-gated (order `deletion` permission; executives
-- always allowed) and available regardless of order status.
--
-- Idempotent: safe to re-run. Run this whole script, THEN:
--   NOTIFY pgrst, 'reload schema';
-- ============================================================================

-- 1) Soft-delete marker ------------------------------------------------------
ALTER TABLE public.orders ADD COLUMN IF NOT EXISTS deleted_at TIMESTAMPTZ;
CREATE INDEX IF NOT EXISTS idx_orders_deleted_at ON public.orders(deleted_at);

-- 2) Hide soft-deleted orders from all authenticated reads -------------------
-- Replaces the permissive blanket SELECT policy (auth_select_orders) created by
-- the global RLS loop. Because RLS policies are OR-combined, we must REPLACE the
-- blanket policy rather than add a second one.
DROP POLICY IF EXISTS auth_select_orders ON public.orders;
CREATE POLICY auth_select_orders ON public.orders
  FOR SELECT USING (auth.uid() IS NOT NULL AND deleted_at IS NULL);

-- 3) Keep the agent revenue rollup view free of deleted orders --------------
-- Views owned by postgres bypass RLS, so filter explicitly here.
-- DROP first: CREATE OR REPLACE cannot reorder/rename existing view columns,
-- and older deployments have a different column order.
DROP VIEW IF EXISTS public.agent_revenue_by_period;
CREATE VIEW public.agent_revenue_by_period AS
SELECT
  COALESCE(o.agent_id, cu.assigned_agent_id)             AS agent_id,
  COALESCE(o.agent_name, e.employee_name)               AS agent_name,
  o.branch_id                                           AS branch_id,
  EXTRACT(YEAR  FROM o.order_date)::INT                 AS year,
  EXTRACT(MONTH FROM o.order_date)::INT                 AS month,
  COUNT(*)                                              AS order_count,
  COALESCE(SUM(CASE
    WHEN COALESCE(o.amount_paid, 0) > 0 THEN o.amount_paid
    ELSE COALESCE(o.total_amount, 0)
  END), 0)                                             AS revenue,
  COALESCE(SUM(o.total_amount), 0)                      AS gross_sales,
  COALESCE(SUM(o.amount_paid), 0)                       AS amount_paid,
  COALESCE(SUM(o.balance_due), 0)                       AS balance_due,
  COALESCE(AVG(NULLIF(o.discount_percent, 0)), 0)       AS avg_discount_percent,
  COUNT(DISTINCT o.customer_id)                         AS distinct_customers,
  COUNT(*) FILTER (WHERE o.payment_status = 'Overdue')  AS overdue_orders,
  COALESCE(SUM(o.balance_due) FILTER
    (WHERE o.payment_status = 'Overdue'), 0)            AS overdue_balance
FROM orders o
LEFT JOIN customers cu ON cu.id = o.customer_id
LEFT JOIN employees e  ON e.id  = COALESCE(o.agent_id, cu.assigned_agent_id)
WHERE o.status NOT IN ('Cancelled', 'Rejected', 'Draft')
  AND o.deleted_at IS NULL
  AND COALESCE(o.agent_id, cu.assigned_agent_id) IS NOT NULL
GROUP BY
  COALESCE(o.agent_id, cu.assigned_agent_id),
  COALESCE(o.agent_name, e.employee_name),
  o.branch_id,
  EXTRACT(YEAR  FROM o.order_date),
  EXTRACT(MONTH FROM o.order_date);

GRANT SELECT ON public.agent_revenue_by_period TO authenticated;

-- 4) Soft-delete RPC (replaces the hard-delete version) ---------------------
CREATE OR REPLACE FUNCTION public.delete_order(p_order_id UUID)
RETURNS VOID
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_emp UUID;
  v_can BOOLEAN;
BEGIN
  IF auth.uid() IS NULL THEN
    RAISE EXCEPTION 'Not authenticated' USING ERRCODE = '42501';
  END IF;

  IF p_order_id IS NULL THEN
    RAISE EXCEPTION 'Order id is required' USING ERRCODE = '22004';
  END IF;

  IF public.is_executive() THEN
    v_can := TRUE;
  ELSE
    v_emp := public.current_employee_id();
    IF v_emp IS NULL THEN
      RAISE EXCEPTION 'No employee profile for current user' USING ERRCODE = '42501';
    END IF;

    SELECT COALESCE((p.permissions->>'deletion')::boolean, FALSE)
      INTO v_can
    FROM public.employee_order_permissions p
    WHERE p.employee_id = v_emp;

    v_can := COALESCE(v_can, FALSE);
  END IF;

  IF NOT v_can THEN
    RAISE EXCEPTION 'You do not have permission to delete orders'
      USING ERRCODE = '42501';
  END IF;

  -- Detach from any active trips so logistics load stays correct.
  UPDATE public.trips
     SET order_ids = array_remove(order_ids, p_order_id),
         updated_at = NOW()
   WHERE p_order_id = ANY(order_ids);

  -- Soft delete: keep the row for the customer receipt, hide it from staff.
  UPDATE public.orders
     SET deleted_at = NOW(),
         updated_at = NOW()
   WHERE id = p_order_id
     AND deleted_at IS NULL;
END;
$$;

REVOKE ALL ON FUNCTION public.delete_order(UUID) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.delete_order(UUID) TO authenticated;

NOTIFY pgrst, 'reload schema';
