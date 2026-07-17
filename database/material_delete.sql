-- ============================================================================
-- RAW MATERIAL DELETION PERMISSION
-- ----------------------------------------------------------------------------
-- Introduces a dedicated `deletion` raw-materials permission. New warehouse
-- workers receive it automatically via the Warehouse role default template;
-- this backfills the flag for EXISTING warehouse workers.
--
-- Raw materials are not protected by a deny-delete trigger, so deletion
-- continues to run client-side under blanket RLS. Materials referenced on
-- purchase-order lines are archived (status = 'Discontinued') instead of
-- hard-deleted so historical records/receipts stay intact — this migration
-- only manages the permission flag.
--
-- Only existing permission rows are updated (we never fabricate a row, which
-- would over-grant other material permissions via the fill-missing-as-granted rule).
-- Idempotent: safe to re-run.
-- ============================================================================

UPDATE public.employee_material_permissions p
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
           WHERE r.employee_id = e.id AND r.user_role = 'Warehouse'
         )
      OR (
           NOT EXISTS (SELECT 1 FROM public.employee_user_roles r WHERE r.employee_id = e.id)
           AND (e.user_role = 'Warehouse' OR e.role = 'Warehouse Manager')
         )
 );
