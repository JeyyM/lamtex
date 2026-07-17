-- ============================================================================
-- EMPLOYEE ACCESS CONTROL (revoke access + delete)
-- ----------------------------------------------------------------------------
-- Two executive-only actions on an employee:
--   * Revoke access (reversible) — blocks the employee from signing in without
--     touching their record. Restoring clears the flag.
--   * Delete (soft) — hides the employee from the directory and every list via
--     RLS and also revokes access. The row is KEPT so history / commission
--     records stay intact and it can be restored by clearing deleted_at.
-- Both are enforced by SECURITY DEFINER RPCs (executive-only, never yourself).
-- Soft delete is an UPDATE, so the BEFORE DELETE commission-guard trigger does
-- not fire.
--
-- Idempotent: safe to re-run. Run this whole script, THEN:
--   NOTIFY pgrst, 'reload schema';
-- ============================================================================

-- 1) Columns -----------------------------------------------------------------
ALTER TABLE public.employees ADD COLUMN IF NOT EXISTS access_revoked BOOLEAN NOT NULL DEFAULT FALSE;
ALTER TABLE public.employees ADD COLUMN IF NOT EXISTS deleted_at TIMESTAMPTZ;
CREATE INDEX IF NOT EXISTS idx_employees_deleted_at ON public.employees(deleted_at);

-- 2) Hide soft-deleted employees from all authenticated reads ----------------
-- Revoked-but-not-deleted employees stay visible in the directory (so they can
-- be restored); only deleted_at hides the row. Must run AFTER the blanket RLS
-- loop that creates auth_select_employees.
DROP POLICY IF EXISTS auth_select_employees ON public.employees;
CREATE POLICY auth_select_employees ON public.employees
  FOR SELECT USING (auth.uid() IS NOT NULL AND deleted_at IS NULL);

-- 3) Login gate: is the caller blocked? -------------------------------------
-- SECURITY DEFINER so it can read the caller's own row even once deleted_at
-- hides it from normal RLS reads.
CREATE OR REPLACE FUNCTION public.my_access_revoked()
RETURNS BOOLEAN
LANGUAGE sql
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1
    FROM public.employees
    WHERE auth_user_id = auth.uid()
      AND (access_revoked IS TRUE OR deleted_at IS NOT NULL)
  );
$$;

REVOKE ALL ON FUNCTION public.my_access_revoked() FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.my_access_revoked() TO authenticated;

-- 4) Revoke / restore access (executive-only, never yourself) ----------------
CREATE OR REPLACE FUNCTION public.set_employee_access(p_employee_id UUID, p_revoked BOOLEAN)
RETURNS VOID
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_uid UUID := auth.uid();
  v_me  UUID;
BEGIN
  IF v_uid IS NULL THEN
    RAISE EXCEPTION 'Not authenticated' USING ERRCODE = '42501';
  END IF;
  IF p_employee_id IS NULL THEN
    RAISE EXCEPTION 'Employee id is required' USING ERRCODE = '22004';
  END IF;
  IF NOT public.is_executive() THEN
    RAISE EXCEPTION 'Only an executive can change employee access' USING ERRCODE = '42501';
  END IF;

  v_me := public.current_employee_id();
  IF v_me IS NOT NULL AND v_me = p_employee_id THEN
    RAISE EXCEPTION 'You cannot change your own access' USING ERRCODE = '42501';
  END IF;

  UPDATE public.employees
     SET access_revoked = COALESCE(p_revoked, FALSE),
         updated_at = NOW()
   WHERE id = p_employee_id;
END;
$$;

REVOKE ALL ON FUNCTION public.set_employee_access(UUID, BOOLEAN) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.set_employee_access(UUID, BOOLEAN) TO authenticated;

-- 5) Delete employee (soft; executive-only, never yourself) ------------------
CREATE OR REPLACE FUNCTION public.delete_employee(p_employee_id UUID)
RETURNS VOID
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_uid UUID := auth.uid();
  v_me  UUID;
BEGIN
  IF v_uid IS NULL THEN
    RAISE EXCEPTION 'Not authenticated' USING ERRCODE = '42501';
  END IF;
  IF p_employee_id IS NULL THEN
    RAISE EXCEPTION 'Employee id is required' USING ERRCODE = '22004';
  END IF;
  IF NOT public.is_executive() THEN
    RAISE EXCEPTION 'Only an executive can delete employees' USING ERRCODE = '42501';
  END IF;

  v_me := public.current_employee_id();
  IF v_me IS NOT NULL AND v_me = p_employee_id THEN
    RAISE EXCEPTION 'You cannot delete your own account' USING ERRCODE = '42501';
  END IF;

  -- Soft delete + revoke access: the row is hidden from lists and the person can
  -- no longer sign in. Kept for history / commission records.
  UPDATE public.employees
     SET deleted_at = COALESCE(deleted_at, NOW()),
         access_revoked = TRUE,
         updated_at = NOW()
   WHERE id = p_employee_id;
END;
$$;

REVOKE ALL ON FUNCTION public.delete_employee(UUID) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.delete_employee(UUID) TO authenticated;

NOTIFY pgrst, 'reload schema';
