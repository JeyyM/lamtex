-- ============================================================================
-- SOFT DELETE FOR PRODUCTION REQUESTS, PURCHASE ORDERS, INTER-BRANCH REQUESTS
-- ----------------------------------------------------------------------------
-- Each of these documents becomes soft-deletable:
--   * The row is KEPT (hidden from lists/stats via RLS) so history/audit stay
--     intact and a delete can be reversed by clearing deleted_at.
--   * Deletion is allowed ONLY for the creator or an executive, enforced by a
--     SECURITY DEFINER RPC. Available regardless of status.
--
-- Creator identity:
--   * production_requests — created_by_auth_user_id / created_by_employee_id
--     (already captured on create).
--   * purchase_orders     — new created_by_auth_user_id, with submitted_by_*
--     as a fallback for POs created before this column existed.
--   * inter_branch_requests — new created_by_auth_user_id.
-- Rows created before these columns existed have NULL creator ids, so only an
-- executive can delete them (safe default).
--
-- Idempotent: safe to re-run. Run this whole script, THEN:
--   NOTIFY pgrst, 'reload schema';
-- ============================================================================

-- 1) Columns -----------------------------------------------------------------
ALTER TABLE public.production_requests   ADD COLUMN IF NOT EXISTS deleted_at TIMESTAMPTZ;
ALTER TABLE public.purchase_orders       ADD COLUMN IF NOT EXISTS deleted_at TIMESTAMPTZ;
ALTER TABLE public.purchase_orders       ADD COLUMN IF NOT EXISTS created_by_auth_user_id UUID;
ALTER TABLE public.inter_branch_requests ADD COLUMN IF NOT EXISTS deleted_at TIMESTAMPTZ;
ALTER TABLE public.inter_branch_requests ADD COLUMN IF NOT EXISTS created_by_auth_user_id UUID;

CREATE INDEX IF NOT EXISTS idx_production_requests_deleted_at   ON public.production_requests(deleted_at);
CREATE INDEX IF NOT EXISTS idx_purchase_orders_deleted_at       ON public.purchase_orders(deleted_at);
CREATE INDEX IF NOT EXISTS idx_inter_branch_requests_deleted_at ON public.inter_branch_requests(deleted_at);

-- 2) Hide soft-deleted rows from all authenticated reads --------------------
-- Replaces the permissive blanket SELECT policies created by the global RLS loop.
DROP POLICY IF EXISTS auth_select_production_requests ON public.production_requests;
CREATE POLICY auth_select_production_requests ON public.production_requests
  FOR SELECT USING (auth.uid() IS NOT NULL AND deleted_at IS NULL);

DROP POLICY IF EXISTS auth_select_purchase_orders ON public.purchase_orders;
CREATE POLICY auth_select_purchase_orders ON public.purchase_orders
  FOR SELECT USING (auth.uid() IS NOT NULL AND deleted_at IS NULL);

DROP POLICY IF EXISTS auth_select_inter_branch_requests ON public.inter_branch_requests;
CREATE POLICY auth_select_inter_branch_requests ON public.inter_branch_requests
  FOR SELECT USING (auth.uid() IS NOT NULL AND deleted_at IS NULL);

-- 3) Soft-delete RPCs (creator-or-executive) --------------------------------
CREATE OR REPLACE FUNCTION public.delete_production_request(p_request_id UUID)
RETURNS VOID
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_uid          UUID := auth.uid();
  v_emp          UUID;
  v_created_auth UUID;
  v_created_emp  UUID;
BEGIN
  IF v_uid IS NULL THEN
    RAISE EXCEPTION 'Not authenticated' USING ERRCODE = '42501';
  END IF;
  IF p_request_id IS NULL THEN
    RAISE EXCEPTION 'Request id is required' USING ERRCODE = '22004';
  END IF;

  SELECT created_by_auth_user_id, created_by_employee_id
    INTO v_created_auth, v_created_emp
  FROM public.production_requests
  WHERE id = p_request_id;
  IF NOT FOUND THEN
    RETURN;
  END IF;

  v_emp := public.current_employee_id();

  IF NOT (
    public.is_executive()
    OR (v_created_auth IS NOT NULL AND v_created_auth = v_uid)
    OR (v_created_emp  IS NOT NULL AND v_created_emp  = v_emp)
  ) THEN
    RAISE EXCEPTION 'Only the creator or an executive can delete this production request'
      USING ERRCODE = '42501';
  END IF;

  UPDATE public.production_requests
     SET deleted_at = NOW(), updated_at = NOW()
   WHERE id = p_request_id AND deleted_at IS NULL;
END;
$$;

CREATE OR REPLACE FUNCTION public.delete_purchase_order(p_order_id UUID)
RETURNS VOID
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_uid            UUID := auth.uid();
  v_emp            UUID;
  v_created_auth   UUID;
  v_submitted_auth UUID;
  v_submitted_emp  UUID;
BEGIN
  IF v_uid IS NULL THEN
    RAISE EXCEPTION 'Not authenticated' USING ERRCODE = '42501';
  END IF;
  IF p_order_id IS NULL THEN
    RAISE EXCEPTION 'Order id is required' USING ERRCODE = '22004';
  END IF;

  SELECT created_by_auth_user_id, submitted_by_auth_user_id, submitted_by_employee_id
    INTO v_created_auth, v_submitted_auth, v_submitted_emp
  FROM public.purchase_orders
  WHERE id = p_order_id;
  IF NOT FOUND THEN
    RETURN;
  END IF;

  v_emp := public.current_employee_id();

  IF NOT (
    public.is_executive()
    OR (v_created_auth   IS NOT NULL AND v_created_auth   = v_uid)
    OR (v_submitted_auth IS NOT NULL AND v_submitted_auth = v_uid)
    OR (v_submitted_emp  IS NOT NULL AND v_submitted_emp  = v_emp)
  ) THEN
    RAISE EXCEPTION 'Only the creator or an executive can delete this purchase order'
      USING ERRCODE = '42501';
  END IF;

  UPDATE public.purchase_orders
     SET deleted_at = NOW(), updated_at = NOW()
   WHERE id = p_order_id AND deleted_at IS NULL;
END;
$$;

CREATE OR REPLACE FUNCTION public.delete_inter_branch_request(p_request_id UUID)
RETURNS VOID
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_uid          UUID := auth.uid();
  v_created_auth UUID;
BEGIN
  IF v_uid IS NULL THEN
    RAISE EXCEPTION 'Not authenticated' USING ERRCODE = '42501';
  END IF;
  IF p_request_id IS NULL THEN
    RAISE EXCEPTION 'Request id is required' USING ERRCODE = '22004';
  END IF;

  SELECT created_by_auth_user_id
    INTO v_created_auth
  FROM public.inter_branch_requests
  WHERE id = p_request_id;
  IF NOT FOUND THEN
    RETURN;
  END IF;

  IF NOT (
    public.is_executive()
    OR (v_created_auth IS NOT NULL AND v_created_auth = v_uid)
  ) THEN
    RAISE EXCEPTION 'Only the creator or an executive can delete this inter-branch request'
      USING ERRCODE = '42501';
  END IF;

  UPDATE public.inter_branch_requests
     SET deleted_at = NOW(), updated_at = NOW()
   WHERE id = p_request_id AND deleted_at IS NULL;
END;
$$;

REVOKE ALL ON FUNCTION public.delete_production_request(UUID)   FROM PUBLIC;
REVOKE ALL ON FUNCTION public.delete_purchase_order(UUID)       FROM PUBLIC;
REVOKE ALL ON FUNCTION public.delete_inter_branch_request(UUID) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.delete_production_request(UUID)   TO authenticated;
GRANT EXECUTE ON FUNCTION public.delete_purchase_order(UUID)       TO authenticated;
GRANT EXECUTE ON FUNCTION public.delete_inter_branch_request(UUID) TO authenticated;

NOTIFY pgrst, 'reload schema';
