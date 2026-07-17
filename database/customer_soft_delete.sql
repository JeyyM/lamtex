-- ============================================================================
-- CUSTOMER SOFT DELETE
-- ----------------------------------------------------------------------------
-- Adds a delete action for customers:
--   * Soft delete — the row is KEPT (hidden from lists/stats via RLS) so order
--     history and receipts stay intact and it can be restored by clearing
--     deleted_at.
--   * Allowed ONLY for the customer's assigned agent or an executive, enforced
--     by a SECURITY DEFINER RPC. Available regardless of status.
--
-- Idempotent: safe to re-run. Run this whole script, THEN:
--   NOTIFY pgrst, 'reload schema';
-- ============================================================================

-- 1) Soft-delete marker ------------------------------------------------------
ALTER TABLE public.customers ADD COLUMN IF NOT EXISTS deleted_at TIMESTAMPTZ;
CREATE INDEX IF NOT EXISTS idx_customers_deleted_at ON public.customers(deleted_at);

-- 2) Hide soft-deleted customers from all authenticated reads ----------------
DROP POLICY IF EXISTS auth_select_customers ON public.customers;
CREATE POLICY auth_select_customers ON public.customers
  FOR SELECT USING (auth.uid() IS NOT NULL AND deleted_at IS NULL);

-- 3) Soft-delete RPC (assigned-agent-or-executive) --------------------------
CREATE OR REPLACE FUNCTION public.delete_customer(p_customer_id UUID)
RETURNS VOID
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_uid   UUID := auth.uid();
  v_emp   UUID;
  v_agent UUID;
BEGIN
  IF v_uid IS NULL THEN
    RAISE EXCEPTION 'Not authenticated' USING ERRCODE = '42501';
  END IF;
  IF p_customer_id IS NULL THEN
    RAISE EXCEPTION 'Customer id is required' USING ERRCODE = '22004';
  END IF;

  SELECT assigned_agent_id
    INTO v_agent
  FROM public.customers
  WHERE id = p_customer_id;
  IF NOT FOUND THEN
    RETURN;
  END IF;

  v_emp := public.current_employee_id();

  IF NOT (
    public.is_executive()
    OR (v_agent IS NOT NULL AND v_agent = v_emp)
  ) THEN
    RAISE EXCEPTION 'Only the assigned agent or an executive can delete this customer'
      USING ERRCODE = '42501';
  END IF;

  UPDATE public.customers
     SET deleted_at = NOW(), updated_at = NOW()
   WHERE id = p_customer_id AND deleted_at IS NULL;
END;
$$;

REVOKE ALL ON FUNCTION public.delete_customer(UUID) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.delete_customer(UUID) TO authenticated;

NOTIFY pgrst, 'reload schema';
