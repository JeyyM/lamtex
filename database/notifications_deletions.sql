-- ============================================================================
-- DELETE / ARCHIVE NOTIFICATIONS
-- ----------------------------------------------------------------------------
-- In-app bell notifications when records are deleted or archived:
--   * Orders — executive deletes → agent; agent deletes → all executives
--   * Products / materials — executive deletes → all warehouse; warehouse → executives
--   * PR / PO — executive deletes → creator; creator deletes → executives
--   * IBR — executive deletes → creator + both branches; creator → executives + both branches
--   * Customers — agent add/delete → executives; executive delete → assigned agent
--   * Suppliers — any delete → all executives except the deleter (when executive)
--
-- Idempotent: safe to re-run. Run this whole script, THEN:
--   NOTIFY pgrst, 'reload schema';
-- ============================================================================

-- ── Shared helpers ───────────────────────────────────────────────────────────

CREATE OR REPLACE FUNCTION public._notify_insert(
  p_user_id UUID,
  p_title TEXT,
  p_message TEXT,
  p_action_url TEXT,
  p_action_label TEXT,
  p_branch_id UUID,
  p_metadata JSONB,
  p_event_type TEXT,
  p_category notification_category DEFAULT 'System'::notification_category,
  p_urgent BOOLEAN DEFAULT false
)
RETURNS INTEGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  IF p_user_id IS NULL THEN
    RETURN 0;
  END IF;
  INSERT INTO notifications (
    user_id, category, title, message, urgent,
    action_url, action_label, branch_id, metadata, event_type
  ) VALUES (
    p_user_id, p_category, p_title, p_message, p_urgent,
    p_action_url, p_action_label, p_branch_id, p_metadata, p_event_type
  );
  RETURN 1;
END;
$$;

CREATE OR REPLACE FUNCTION public._notify_all_executives(
  p_title TEXT,
  p_message TEXT,
  p_action_url TEXT,
  p_action_label TEXT,
  p_branch_id UUID,
  p_metadata JSONB,
  p_event_type TEXT,
  p_exclude_auth_user_id UUID DEFAULT NULL,
  p_urgent BOOLEAN DEFAULT false
)
RETURNS INTEGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  recipient UUID;
  inserted INT := 0;
BEGIN
  FOR recipient IN
    SELECT e.auth_user_id
    FROM employees e
    WHERE e.user_role = 'Executive'::user_role
      AND e.auth_user_id IS NOT NULL
      AND e.status = 'active'::employee_status
      AND (p_exclude_auth_user_id IS NULL OR e.auth_user_id IS DISTINCT FROM p_exclude_auth_user_id)
  LOOP
    inserted := inserted + public._notify_insert(
      recipient, p_title, p_message, p_action_url, p_action_label,
      p_branch_id, p_metadata, p_event_type, 'System'::notification_category, p_urgent
    );
  END LOOP;
  RETURN inserted;
END;
$$;

CREATE OR REPLACE FUNCTION public._notify_all_warehouse(
  p_title TEXT,
  p_message TEXT,
  p_action_url TEXT,
  p_action_label TEXT,
  p_branch_id UUID,
  p_metadata JSONB,
  p_event_type TEXT,
  p_urgent BOOLEAN DEFAULT false
)
RETURNS INTEGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  recipient UUID;
  inserted INT := 0;
BEGIN
  FOR recipient IN
    SELECT e.auth_user_id
    FROM employees e
    WHERE e.user_role = 'Warehouse'::user_role
      AND e.auth_user_id IS NOT NULL
      AND e.status = 'active'::employee_status
  LOOP
    inserted := inserted + public._notify_insert(
      recipient, p_title, p_message, p_action_url, p_action_label,
      COALESCE(p_branch_id, e.branch_id), p_metadata, p_event_type,
      'Inventory'::notification_category, p_urgent
    );
  END LOOP;
  RETURN inserted;
END;
$$;

CREATE OR REPLACE FUNCTION public._notify_ibr_both_branches_staff(
  p_ibr_id UUID,
  p_title TEXT,
  p_message TEXT,
  p_event_type TEXT,
  p_metadata JSONB,
  p_requesting_branch_id UUID,
  p_fulfilling_branch_id UUID
)
RETURNS INTEGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  inserted INT := 0;
BEGIN
  inserted := inserted + ibr_notify_warehouse_branch(
    p_requesting_branch_id, p_title, p_message, p_ibr_id, p_event_type, p_metadata,
    'System'::notification_category, false
  );
  inserted := inserted + ibr_notify_warehouse_branch(
    p_fulfilling_branch_id, p_title, p_message, p_ibr_id, p_event_type, p_metadata,
    'System'::notification_category, false
  );
  inserted := inserted + ibr_notify_logistics_branch(
    p_requesting_branch_id, p_title, p_message, p_ibr_id, p_event_type, p_metadata,
    'System'::notification_category, false
  );
  inserted := inserted + ibr_notify_logistics_branch(
    p_fulfilling_branch_id, p_title, p_message, p_ibr_id, p_event_type, p_metadata,
    'System'::notification_category, false
  );
  RETURN inserted;
END;
$$;

-- ── 1) Orders ────────────────────────────────────────────────────────────────

CREATE OR REPLACE FUNCTION public.notify_order_deleted(
  p_order_id UUID,
  p_deleted_by_role TEXT,
  p_deleted_by TEXT DEFAULT NULL
)
RETURNS INTEGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  o RECORD;
  agent_uid UUID;
  branch_name TEXT;
  msg TEXT;
  meta JSONB;
  inserted INT := 0;
  role_norm TEXT := lower(trim(COALESCE(p_deleted_by_role, '')));
BEGIN
  SELECT * INTO o FROM orders WHERE id = p_order_id;
  IF NOT FOUND THEN
    RETURN 0;
  END IF;

  SELECT name INTO branch_name FROM branches WHERE id = o.branch_id;

  msg := format(
    'Order %s for %s was deleted%s',
    o.order_number,
    COALESCE(o.customer_name, 'Unknown customer'),
    CASE WHEN p_deleted_by IS NOT NULL AND trim(p_deleted_by) <> ''
      THEN format(' by %s', p_deleted_by) ELSE '' END
  );

  meta := jsonb_build_object(
    'orderId', o.id,
    'orderNumber', o.order_number,
    'customerName', o.customer_name,
    'agentName', o.agent_name,
    'branchName', branch_name,
    'deletedBy', p_deleted_by,
    'deletedByRole', p_deleted_by_role,
    'totalAmount', o.total_amount
  );

  IF role_norm = 'executive' THEN
    IF o.agent_id IS NOT NULL THEN
      SELECT e.auth_user_id INTO agent_uid
      FROM employees e
      WHERE e.id = o.agent_id
        AND e.status = 'active'::employee_status
        AND e.auth_user_id IS NOT NULL;
      inserted := inserted + public._notify_insert(
        agent_uid,
        'Order deleted',
        msg,
        '/orders/' || o.id::text,
        'View order',
        o.branch_id,
        meta,
        'order_deleted_by_executive',
        'System'::notification_category,
        true
      );
    END IF;
  ELSE
    inserted := inserted + public._notify_all_executives(
      'Order deleted by agent',
      msg,
      '/orders/' || o.id::text,
      'View order',
      o.branch_id,
      meta,
      'order_deleted_by_agent',
      NULL,
      false
    );
  END IF;

  RETURN inserted;
END;
$$;

-- ── 2) Inventory (products / materials / categories) ───────────────────────

CREATE OR REPLACE FUNCTION public.notify_inventory_deleted(
  p_entity_type TEXT,
  p_entity_id UUID,
  p_entity_name TEXT,
  p_deleted_by_role TEXT,
  p_deleted_by TEXT DEFAULT NULL,
  p_branch_id UUID DEFAULT NULL,
  p_action_url TEXT DEFAULT NULL
)
RETURNS INTEGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  type_label TEXT;
  msg TEXT;
  meta JSONB;
  inserted INT := 0;
  role_norm TEXT := lower(trim(COALESCE(p_deleted_by_role, '')));
  action_url TEXT := COALESCE(NULLIF(trim(p_action_url), ''), '/products');
BEGIN
  type_label := CASE lower(trim(COALESCE(p_entity_type, '')))
    WHEN 'product_variant' THEN 'Product variant'
    WHEN 'product_family' THEN 'Product family'
    WHEN 'product_category' THEN 'Product category'
    WHEN 'raw_material' THEN 'Raw material'
    WHEN 'material_category' THEN 'Material category'
    ELSE 'Catalog item'
  END;

  msg := format(
    '%s "%s" was deleted%s',
    type_label,
    COALESCE(p_entity_name, 'Unknown'),
    CASE WHEN p_deleted_by IS NOT NULL AND trim(p_deleted_by) <> ''
      THEN format(' by %s', p_deleted_by) ELSE '' END
  );

  meta := jsonb_build_object(
    'entityType', p_entity_type,
    'entityId', p_entity_id,
    'entityName', p_entity_name,
    'deletedBy', p_deleted_by,
    'deletedByRole', p_deleted_by_role
  );

  IF role_norm = 'executive' THEN
    inserted := inserted + public._notify_all_warehouse(
      type_label || ' deleted',
      msg,
      action_url,
      'View catalog',
      p_branch_id,
      meta,
      'inventory_deleted_by_executive',
      false
    );
  ELSE
    inserted := inserted + public._notify_all_executives(
      type_label || ' deleted by warehouse',
      msg,
      action_url,
      'View catalog',
      p_branch_id,
      meta,
      'inventory_deleted_by_warehouse',
      NULL,
      false
    );
  END IF;

  RETURN inserted;
END;
$$;

-- ── 3) Production requests ───────────────────────────────────────────────────

CREATE OR REPLACE FUNCTION public.notify_production_request_deleted(
  p_request_id UUID,
  p_deleted_by_role TEXT,
  p_deleted_by TEXT DEFAULT NULL
)
RETURNS INTEGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  pr RECORD;
  branch_name TEXT;
  creator_uid UUID;
  msg TEXT;
  meta JSONB;
  inserted INT := 0;
  role_norm TEXT := lower(trim(COALESCE(p_deleted_by_role, '')));
BEGIN
  SELECT * INTO pr FROM production_requests WHERE id = p_request_id;
  IF NOT FOUND THEN RETURN 0; END IF;

  SELECT name INTO branch_name FROM branches WHERE id = pr.branch_id;

  creator_uid := pr.created_by_auth_user_id;
  IF creator_uid IS NULL AND pr.created_by_employee_id IS NOT NULL THEN
    SELECT e.auth_user_id INTO creator_uid
    FROM employees e
    WHERE e.id = pr.created_by_employee_id
      AND e.auth_user_id IS NOT NULL
      AND e.status = 'active'::employee_status;
  END IF;

  msg := format(
    'Production request %s was deleted%s',
    pr.pr_number,
    CASE WHEN p_deleted_by IS NOT NULL AND trim(p_deleted_by) <> ''
      THEN format(' by %s', p_deleted_by) ELSE '' END
  );

  meta := jsonb_build_object(
    'productionRequestId', pr.id,
    'prNumber', pr.pr_number,
    'branchName', branch_name,
    'deletedBy', p_deleted_by,
    'deletedByRole', p_deleted_by_role
  );

  IF role_norm = 'executive' THEN
    inserted := inserted + public._notify_insert(
      creator_uid,
      'Production request deleted',
      msg,
      '/production-requests/' || pr.id::text,
      'View request',
      pr.branch_id,
      meta,
      'production_request_deleted_by_executive',
      'System'::notification_category,
      true
    );
  ELSE
    inserted := inserted + public._notify_all_executives(
      'Production request deleted',
      msg,
      '/production-requests/' || pr.id::text,
      'View request',
      pr.branch_id,
      meta,
      'production_request_deleted_by_creator',
      creator_uid,
      false
    );
  END IF;

  RETURN inserted;
END;
$$;

-- ── 4) Purchase orders ───────────────────────────────────────────────────────

CREATE OR REPLACE FUNCTION public.notify_purchase_order_deleted(
  p_order_id UUID,
  p_deleted_by_role TEXT,
  p_deleted_by TEXT DEFAULT NULL
)
RETURNS INTEGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  po RECORD;
  branch_name TEXT;
  creator_uid UUID;
  msg TEXT;
  meta JSONB;
  inserted INT := 0;
  role_norm TEXT := lower(trim(COALESCE(p_deleted_by_role, '')));
BEGIN
  SELECT * INTO po FROM purchase_orders WHERE id = p_order_id;
  IF NOT FOUND THEN RETURN 0; END IF;

  SELECT name INTO branch_name FROM branches WHERE id = po.branch_id;

  creator_uid := po.created_by_auth_user_id;
  IF creator_uid IS NULL THEN
    creator_uid := po.submitted_by_auth_user_id;
  END IF;
  IF creator_uid IS NULL AND po.submitted_by_employee_id IS NOT NULL THEN
    SELECT e.auth_user_id INTO creator_uid
    FROM employees e
    WHERE e.id = po.submitted_by_employee_id
      AND e.auth_user_id IS NOT NULL
      AND e.status = 'active'::employee_status;
  END IF;

  msg := format(
    'Purchase order %s was deleted%s',
    po.po_number,
    CASE WHEN p_deleted_by IS NOT NULL AND trim(p_deleted_by) <> ''
      THEN format(' by %s', p_deleted_by) ELSE '' END
  );

  meta := jsonb_build_object(
    'purchaseOrderId', po.id,
    'poNumber', po.po_number,
    'branchName', branch_name,
    'deletedBy', p_deleted_by,
    'deletedByRole', p_deleted_by_role
  );

  IF role_norm = 'executive' THEN
    inserted := inserted + public._notify_insert(
      creator_uid,
      'Purchase order deleted',
      msg,
      '/purchase-orders/' || po.id::text,
      'View PO',
      po.branch_id,
      meta,
      'purchase_order_deleted_by_executive',
      'System'::notification_category,
      true
    );
  ELSE
    inserted := inserted + public._notify_all_executives(
      'Purchase order deleted',
      msg,
      '/purchase-orders/' || po.id::text,
      'View PO',
      po.branch_id,
      meta,
      'purchase_order_deleted_by_creator',
      creator_uid,
      false
    );
  END IF;

  RETURN inserted;
END;
$$;

-- ── 5) Inter-branch requests ─────────────────────────────────────────────────

CREATE OR REPLACE FUNCTION public.notify_inter_branch_request_deleted(
  p_request_id UUID,
  p_deleted_by_role TEXT,
  p_deleted_by TEXT DEFAULT NULL
)
RETURNS INTEGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  ibr RECORD;
  req_name TEXT;
  ful_name TEXT;
  creator_uid UUID;
  msg TEXT;
  meta JSONB;
  inserted INT := 0;
  role_norm TEXT := lower(trim(COALESCE(p_deleted_by_role, '')));
BEGIN
  SELECT * INTO ibr FROM inter_branch_requests WHERE id = p_request_id;
  IF NOT FOUND THEN RETURN 0; END IF;

  SELECT name INTO req_name FROM branches WHERE id = ibr.requesting_branch_id;
  SELECT name INTO ful_name FROM branches WHERE id = ibr.fulfilling_branch_id;

  creator_uid := ibr.created_by_auth_user_id;
  IF creator_uid IS NULL THEN
    creator_uid := resolve_ibr_submitter_auth_user_id(p_request_id);
  END IF;

  msg := format(
    'Inter-branch request %s was deleted%s — %s → %s',
    ibr.ibr_number,
    CASE WHEN p_deleted_by IS NOT NULL AND trim(p_deleted_by) <> ''
      THEN format(' by %s', p_deleted_by) ELSE '' END,
    COALESCE(req_name, 'Requesting branch'),
    COALESCE(ful_name, 'Fulfilling branch')
  );

  meta := jsonb_build_object(
    'interBranchRequestId', ibr.id,
    'ibrNumber', ibr.ibr_number,
    'requestingBranchId', ibr.requesting_branch_id,
    'fulfillingBranchId', ibr.fulfilling_branch_id,
    'requestingBranchName', req_name,
    'fulfillingBranchName', ful_name,
    'deletedBy', p_deleted_by,
    'deletedByRole', p_deleted_by_role
  );

  IF role_norm = 'executive' THEN
    inserted := inserted + public._notify_insert(
      creator_uid,
      'Inter-branch request deleted',
      msg,
      '/inter-branch-requests/' || ibr.id::text,
      'View IBR',
      ibr.requesting_branch_id,
      meta,
      'inter_branch_request_deleted_by_executive',
      'System'::notification_category,
      true
    );
  ELSE
    inserted := inserted + public._notify_all_executives(
      'Inter-branch request deleted',
      msg,
      '/inter-branch-requests/' || ibr.id::text,
      'View IBR',
      ibr.requesting_branch_id,
      meta,
      'inter_branch_request_deleted_by_creator',
      creator_uid,
      false
    );
  END IF;

  inserted := inserted + public._notify_ibr_both_branches_staff(
    ibr.id,
    'Inter-branch request deleted',
    msg,
    CASE WHEN role_norm = 'executive'
      THEN 'inter_branch_request_deleted_by_executive'
      ELSE 'inter_branch_request_deleted_by_creator'
    END,
    meta,
    ibr.requesting_branch_id,
    ibr.fulfilling_branch_id
  );

  RETURN inserted;
END;
$$;

-- ── 6) Customers ─────────────────────────────────────────────────────────────

CREATE OR REPLACE FUNCTION public.notify_customer_created(
  p_customer_id UUID,
  p_created_by TEXT DEFAULT NULL
)
RETURNS INTEGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  c RECORD;
  branch_name TEXT;
  agent_name TEXT;
  msg TEXT;
  meta JSONB;
BEGIN
  SELECT * INTO c FROM customers WHERE id = p_customer_id;
  IF NOT FOUND THEN RETURN 0; END IF;

  SELECT name INTO branch_name FROM branches WHERE id = c.branch_id;
  IF c.assigned_agent_id IS NOT NULL THEN
    SELECT e.employee_name INTO agent_name FROM employees e WHERE e.id = c.assigned_agent_id;
  END IF;

  msg := format(
    'New customer "%s" was added%s',
    COALESCE(c.name, 'Unknown'),
    CASE WHEN p_created_by IS NOT NULL AND trim(p_created_by) <> ''
      THEN format(' by %s', p_created_by) ELSE '' END
  );

  meta := jsonb_build_object(
    'customerId', c.id,
    'customerName', c.name,
    'branchName', branch_name,
    'assignedAgentName', agent_name,
    'createdBy', p_created_by
  );

  RETURN public._notify_all_executives(
    'New customer added',
    msg,
    '/customers/' || c.id::text,
    'View customer',
    c.branch_id,
    meta,
    'customer_created_by_agent',
    NULL,
    false
  );
END;
$$;

CREATE OR REPLACE FUNCTION public.notify_customer_deleted(
  p_customer_id UUID,
  p_deleted_by_role TEXT,
  p_deleted_by TEXT DEFAULT NULL
)
RETURNS INTEGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  c RECORD;
  branch_name TEXT;
  agent_uid UUID;
  msg TEXT;
  meta JSONB;
  inserted INT := 0;
  role_norm TEXT := lower(trim(COALESCE(p_deleted_by_role, '')));
BEGIN
  SELECT * INTO c FROM customers WHERE id = p_customer_id;
  IF NOT FOUND THEN RETURN 0; END IF;

  SELECT name INTO branch_name FROM branches WHERE id = c.branch_id;

  msg := format(
    'Customer "%s" was deleted%s',
    COALESCE(c.name, 'Unknown'),
    CASE WHEN p_deleted_by IS NOT NULL AND trim(p_deleted_by) <> ''
      THEN format(' by %s', p_deleted_by) ELSE '' END
  );

  meta := jsonb_build_object(
    'customerId', c.id,
    'customerName', c.name,
    'branchName', branch_name,
    'deletedBy', p_deleted_by,
    'deletedByRole', p_deleted_by_role
  );

  IF role_norm = 'executive' THEN
    IF c.assigned_agent_id IS NOT NULL THEN
      SELECT e.auth_user_id INTO agent_uid
      FROM employees e
      WHERE e.id = c.assigned_agent_id
        AND e.auth_user_id IS NOT NULL
        AND e.status = 'active'::employee_status;
      inserted := inserted + public._notify_insert(
        agent_uid,
        'Customer deleted',
        msg,
        '/customers',
        'View customers',
        c.branch_id,
        meta,
        'customer_deleted_by_executive',
        'System'::notification_category,
        true
      );
    END IF;
  ELSE
    inserted := inserted + public._notify_all_executives(
      'Customer deleted by agent',
      msg,
      '/customers',
      'View customers',
      c.branch_id,
      meta,
      'customer_deleted_by_agent',
      NULL,
      false
    );
  END IF;

  RETURN inserted;
END;
$$;

-- ── 7) Suppliers ─────────────────────────────────────────────────────────────

CREATE OR REPLACE FUNCTION public.notify_supplier_deleted(
  p_supplier_id UUID,
  p_deleted_by TEXT DEFAULT NULL,
  p_deleted_by_is_executive BOOLEAN DEFAULT false
)
RETURNS INTEGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  s RECORD;
  msg TEXT;
  meta JSONB;
  exclude_uid UUID := NULL;
BEGIN
  SELECT * INTO s FROM suppliers WHERE id = p_supplier_id;
  IF NOT FOUND THEN RETURN 0; END IF;

  IF COALESCE(p_deleted_by_is_executive, false) THEN
    exclude_uid := auth.uid();
  END IF;

  msg := format(
    'Supplier "%s" was deleted%s',
    COALESCE(s.name, 'Unknown'),
    CASE WHEN p_deleted_by IS NOT NULL AND trim(p_deleted_by) <> ''
      THEN format(' by %s', p_deleted_by) ELSE '' END
  );

  meta := jsonb_build_object(
    'supplierId', s.id,
    'supplierName', s.name,
    'deletedBy', p_deleted_by,
    'deletedByIsExecutive', COALESCE(p_deleted_by_is_executive, false)
  );

  RETURN public._notify_all_executives(
    'Supplier deleted',
    msg,
    '/suppliers',
    'View suppliers',
    NULL,
    meta,
    'supplier_deleted',
    exclude_uid,
    false
  );
END;
$$;

-- ── Grants ───────────────────────────────────────────────────────────────────

REVOKE ALL ON FUNCTION public._notify_insert(UUID, TEXT, TEXT, TEXT, TEXT, UUID, JSONB, TEXT, notification_category, BOOLEAN) FROM PUBLIC;
REVOKE ALL ON FUNCTION public._notify_all_executives(TEXT, TEXT, TEXT, TEXT, UUID, JSONB, TEXT, UUID, BOOLEAN) FROM PUBLIC;
REVOKE ALL ON FUNCTION public._notify_all_warehouse(TEXT, TEXT, TEXT, TEXT, UUID, JSONB, TEXT, BOOLEAN) FROM PUBLIC;
REVOKE ALL ON FUNCTION public._notify_ibr_both_branches_staff(UUID, TEXT, TEXT, TEXT, JSONB, UUID, UUID) FROM PUBLIC;

GRANT EXECUTE ON FUNCTION public.notify_order_deleted(UUID, TEXT, TEXT) TO authenticated;
GRANT EXECUTE ON FUNCTION public.notify_inventory_deleted(TEXT, UUID, TEXT, TEXT, TEXT, UUID, TEXT) TO authenticated;
GRANT EXECUTE ON FUNCTION public.notify_production_request_deleted(UUID, TEXT, TEXT) TO authenticated;
GRANT EXECUTE ON FUNCTION public.notify_purchase_order_deleted(UUID, TEXT, TEXT) TO authenticated;
GRANT EXECUTE ON FUNCTION public.notify_inter_branch_request_deleted(UUID, TEXT, TEXT) TO authenticated;
GRANT EXECUTE ON FUNCTION public.notify_customer_created(UUID, TEXT) TO authenticated;
GRANT EXECUTE ON FUNCTION public.notify_customer_deleted(UUID, TEXT, TEXT) TO authenticated;
GRANT EXECUTE ON FUNCTION public.notify_supplier_deleted(UUID, TEXT, BOOLEAN) TO authenticated;

NOTIFY pgrst, 'reload schema';
