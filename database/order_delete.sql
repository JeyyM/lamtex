-- ============================================================================
-- ORDER DELETION
-- ----------------------------------------------------------------------------
-- Adds a permission-gated, server-side hard delete for orders.
--
-- Orders (and their financial children) are protected by the
-- `deny_authenticated_delete` BEFORE DELETE trigger, so the ONLY sanctioned way
-- to remove an order is through this SECURITY DEFINER RPC. The function runs as
-- its owner (postgres), which the deny trigger explicitly allows, and the FK
-- cascades handle line items, invoices, proofs, logs, and portals.
--
-- Authorization (enforced in the DB, not just the UI):
--   * Executives may always delete.
--   * Everyone else needs the `deletion` flag in employee_order_permissions.
--
-- Idempotent: safe to re-run.
-- ============================================================================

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

  -- Executives always allowed; otherwise require the explicit deletion grant.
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

  -- Detach from any trips (order_ids is an array reference, not an FK).
  UPDATE public.trips
     SET order_ids = array_remove(order_ids, p_order_id),
         updated_at = NOW()
   WHERE p_order_id = ANY(order_ids);

  -- FK cascades remove line items, invoices, proofs, logs, portals, etc.
  DELETE FROM public.orders WHERE id = p_order_id;
END;
$$;

REVOKE ALL ON FUNCTION public.delete_order(UUID) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.delete_order(UUID) TO authenticated;

-- ----------------------------------------------------------------------------
-- Backfill: grant the deletion permission to existing agents.
-- New agents receive it automatically via the Agent role default template.
-- Only existing permission rows are updated (we never fabricate a row, which
-- would over-grant other order permissions via the fill-missing-as-granted rule).
-- ----------------------------------------------------------------------------
UPDATE public.employee_order_permissions p
   SET permissions = jsonb_set(
         COALESCE(p.permissions, '{}'::jsonb),
         '{deletion}',
         'true'::jsonb,
         true
       ),
       updated_at = NOW()
 WHERE p.employee_id IN (
   SELECT e.id
   FROM public.employees e
   WHERE EXISTS (
           SELECT 1 FROM public.employee_user_roles r
           WHERE r.employee_id = e.id AND r.user_role = 'Agent'
         )
      OR (
           NOT EXISTS (SELECT 1 FROM public.employee_user_roles r WHERE r.employee_id = e.id)
           AND (e.user_role = 'Agent' OR e.role = 'Sales Agent')
         )
 );

NOTIFY pgrst, 'reload schema';
