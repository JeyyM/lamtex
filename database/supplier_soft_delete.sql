-- ============================================================================
-- SUPPLIER SOFT DELETE
-- ----------------------------------------------------------------------------
-- Adds a delete action for suppliers:
--   * Soft delete — the row is KEPT (hidden from lists/stats via RLS) so PO
--     history stays intact and it can be restored by clearing deleted_at.
--   * Allowed for anyone with supplier page access, or an executive, enforced
--     by a SECURITY DEFINER RPC. Available regardless of status.
--
-- NOTE: `suppliers` has no updated_at column, so only deleted_at is set.
-- Idempotent: safe to re-run. Run this whole script, THEN:
--   NOTIFY pgrst, 'reload schema';
-- ============================================================================

-- 1) Soft-delete marker ------------------------------------------------------
ALTER TABLE public.suppliers ADD COLUMN IF NOT EXISTS deleted_at TIMESTAMPTZ;
CREATE INDEX IF NOT EXISTS idx_suppliers_deleted_at ON public.suppliers(deleted_at);

-- 2) Hide soft-deleted suppliers from all authenticated reads ----------------
DROP POLICY IF EXISTS auth_select_suppliers ON public.suppliers;
CREATE POLICY auth_select_suppliers ON public.suppliers
  FOR SELECT USING (auth.uid() IS NOT NULL AND deleted_at IS NULL);

-- 3) Soft-delete RPC (supplier page access or executive) --------------------
CREATE OR REPLACE FUNCTION public.delete_supplier(p_supplier_id UUID)
RETURNS VOID
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_uid  UUID := auth.uid();
  v_emp  UUID;
  v_page BOOLEAN;
BEGIN
  IF v_uid IS NULL THEN
    RAISE EXCEPTION 'Not authenticated' USING ERRCODE = '42501';
  END IF;
  IF p_supplier_id IS NULL THEN
    RAISE EXCEPTION 'Supplier id is required' USING ERRCODE = '22004';
  END IF;

  IF NOT public.is_executive() THEN
    v_emp := public.current_employee_id();
    IF v_emp IS NULL THEN
      RAISE EXCEPTION 'You do not have permission to delete suppliers' USING ERRCODE = '42501';
    END IF;

    -- Fail-open default (TRUE) when no explicit row exists, matching the app's
    -- supplier permission resolver; an explicit FALSE denies.
    SELECT (permissions->>'pageAccess')::boolean
      INTO v_page
    FROM public.employee_supplier_permissions
    WHERE employee_id = v_emp;

    IF NOT COALESCE(v_page, TRUE) THEN
      RAISE EXCEPTION 'You do not have permission to delete suppliers' USING ERRCODE = '42501';
    END IF;
  END IF;

  UPDATE public.suppliers
     SET deleted_at = NOW()
   WHERE id = p_supplier_id AND deleted_at IS NULL;
END;
$$;

REVOKE ALL ON FUNCTION public.delete_supplier(UUID) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.delete_supplier(UUID) TO authenticated;

NOTIFY pgrst, 'reload schema';
