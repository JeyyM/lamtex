-- ============================================================================
-- overhaul_reseed_purchasing.sql
-- Production requests, purchase orders, and inter-branch requests after
-- `overhaul_wipe.sql` + `overhaul_reseed.sql`.
--
-- All dates fall in the last 90 days. Status mix is intentional.
-- Uses existing catalog, warehouse managers, suppliers, and materials.
-- Does not create employees, products, or suppliers.
--
-- Run in: Supabase SQL Editor AFTER overhaul_reseed.sql.
-- ============================================================================

SELECT setseed(0.20261);

-- ============================================================================
-- PHASE P1: PRODUCTION REQUESTS (per branch, status variety)
-- ============================================================================
DO $p1$
DECLARE
  r_br RECORD;
  v_pr_id UUID;
  v_pid UUID;
  v_vid UUID;
  v_wm TEXT;
  v_dt DATE;
  v_st TEXT;
  v_qty NUMERIC;
  v_seq INT;
  v_n INT := 0;
  v_statuses TEXT[] := ARRAY[
    'Draft', 'Requested', 'Rejected', 'Accepted', 'In Progress', 'Completed', 'Cancelled',
    'Completed', 'In Progress', 'Requested'
  ];
BEGIN
  FOR r_br IN
    SELECT id, code, name FROM branches WHERE code IN ('MNL','CEB','BTG','QZN') ORDER BY code
  LOOP
    SELECT e.employee_name INTO v_wm
    FROM employees e
    WHERE e.branch_id = r_br.id AND e.role = 'Warehouse Manager' AND e.status = 'active'
    ORDER BY e.employee_id
    LIMIT 1;
    IF v_wm IS NULL THEN
      v_wm := r_br.name || ' Warehouse';
    END IF;

    FOR v_seq IN 1 .. array_length(v_statuses, 1) LOOP
      v_st := v_statuses[v_seq];
      v_dt := CURRENT_DATE - (3 + ((v_seq - 1) * 8) + (random() * 6)::INT);
      IF v_dt < CURRENT_DATE - 89 THEN v_dt := CURRENT_DATE - (10 + v_seq); END IF;

      SELECT pv.product_id, pv.id INTO v_pid, v_vid
      FROM product_variants pv
      JOIN products p ON p.id = pv.product_id
      WHERE pv.status = 'Active'
        AND (pv.branch = r_br.name OR p.branch = r_br.name)
      ORDER BY random()
      LIMIT 1;

      IF v_vid IS NULL THEN
        SELECT pv.product_id, pv.id INTO v_pid, v_vid
        FROM product_variants pv
        WHERE pv.status = 'Active'
        ORDER BY random()
        LIMIT 1;
      END IF;
      IF v_vid IS NULL THEN CONTINUE; END IF;

      v_qty := 40 + v_seq * 15 + (random() * 30)::INT;

      INSERT INTO production_requests (
        pr_number, branch_id, status, request_date, expected_completion_date,
        notes, created_by, created_by_employee_id,
        submitted_by, submitted_at,
        accepted_by, accepted_at, rejected_by, rejection_reason,
        created_at, updated_at
      ) VALUES (
        'PR-OH-' || r_br.code || '-' || lpad(v_seq::TEXT, 3, '0'),
        r_br.id, v_st, v_dt,
        CASE WHEN v_st IN ('Completed') THEN v_dt + 10
             WHEN v_st IN ('Draft','Requested','Rejected','Cancelled') THEN v_dt + 14
             ELSE v_dt + 12 END,
        'Overhaul seed PR — ' || v_st,
        v_wm,
        (SELECT id FROM employees WHERE employee_name = v_wm AND branch_id = r_br.id LIMIT 1),
        CASE WHEN v_st = 'Draft' THEN NULL ELSE v_wm END,
        CASE WHEN v_st = 'Draft' THEN NULL ELSE v_dt::TIMESTAMPTZ + INTERVAL '3 hours' END,
        CASE WHEN v_st IN ('Accepted','In Progress','Completed') THEN 'Executive' ELSE NULL END,
        CASE WHEN v_st IN ('Accepted','In Progress','Completed') THEN v_dt::TIMESTAMPTZ + INTERVAL '1 day' ELSE NULL END,
        CASE WHEN v_st = 'Rejected' THEN 'Executive' ELSE NULL END,
        CASE WHEN v_st = 'Rejected' THEN 'Capacity / materials (seed)' ELSE NULL END,
        v_dt::TIMESTAMPTZ + INTERVAL '2 hours',
        v_dt::TIMESTAMPTZ + INTERVAL '6 hours'
      ) RETURNING id INTO v_pr_id;

      INSERT INTO production_request_items (
        request_id, product_id, product_variant_id, quantity, quantity_completed
      ) VALUES (
        v_pr_id, v_pid, v_vid, v_qty,
        CASE
          WHEN v_st = 'Completed' THEN v_qty
          WHEN v_st = 'In Progress' THEN round(v_qty * 0.45, 2)
          ELSE 0
        END
      );

      INSERT INTO production_request_logs (request_id, action, performed_by, description, created_at)
      VALUES (v_pr_id, 'created', v_wm, 'PR created (overhaul seed)', v_dt::TIMESTAMPTZ + INTERVAL '2 hours');

      v_n := v_n + 1;
    END LOOP;
  END LOOP;
  RAISE NOTICE 'Purchasing P1: inserted % production requests', v_n;
END;
$p1$;

-- ============================================================================
-- PHASE P2: PURCHASE ORDERS (supplier spend, payment mix)
-- ============================================================================
DO $p2$
DECLARE
  r_br RECORD;
  v_po_id UUID;
  v_sup UUID;
  v_mat UUID;
  v_uom TEXT;
  v_price NUMERIC;
  v_qty NUMERIC;
  v_recv NUMERIC;
  v_wm TEXT;
  v_dt DATE;
  v_st TEXT;
  v_pay TEXT;
  v_seq INT;
  v_n INT := 0;
  v_line NUMERIC;
  v_statuses TEXT[] := ARRAY[
    'Draft', 'Requested', 'Rejected', 'Confirmed', 'Partially Received',
    'Received', 'Completed', 'Cancelled', 'Completed', 'Confirmed'
  ];
BEGIN
  FOR r_br IN
    SELECT id, code, name FROM branches WHERE code IN ('MNL','CEB','BTG','QZN') ORDER BY code
  LOOP
    SELECT e.employee_name INTO v_wm
    FROM employees e
    WHERE e.branch_id = r_br.id AND e.role = 'Warehouse Manager' AND e.status = 'active'
    ORDER BY e.employee_id LIMIT 1;
    IF v_wm IS NULL THEN v_wm := r_br.name || ' Procurement'; END IF;

    SELECT s.id INTO v_sup
    FROM suppliers s
    JOIN supplier_branches sb ON sb.supplier_id = s.id AND sb.branch_id = r_br.id
    WHERE s.status = 'Active'
    ORDER BY random() LIMIT 1;
    IF v_sup IS NULL THEN
      SELECT id INTO v_sup FROM suppliers WHERE status = 'Active' ORDER BY random() LIMIT 1;
    END IF;
    IF v_sup IS NULL THEN
      RAISE NOTICE 'Purchasing P2: no supplier for % — skip POs', r_br.code;
      CONTINUE;
    END IF;

    FOR v_seq IN 1 .. array_length(v_statuses, 1) LOOP
      v_st := v_statuses[v_seq];
      v_dt := CURRENT_DATE - (2 + ((v_seq - 1) * 7) + (random() * 5)::INT);
      IF v_dt < CURRENT_DATE - 89 THEN v_dt := CURRENT_DATE - (8 + v_seq); END IF;

      v_pay := CASE v_st
        WHEN 'Completed' THEN (ARRAY['Paid','Paid','Partially Paid'])[1 + (random() * 2)::INT]
        WHEN 'Received' THEN (ARRAY['Paid','Partially Paid','Unpaid'])[1 + (random() * 2)::INT]
        WHEN 'Partially Received' THEN 'Partially Paid'
        WHEN 'Cancelled' THEN 'Unpaid'
        WHEN 'Rejected' THEN 'Unpaid'
        ELSE 'Unpaid'
      END;

      SELECT rm.id, COALESCE(rm.unit_of_measure::TEXT, 'kg'), COALESCE(rm.cost_per_unit, 85)
      INTO v_mat, v_uom, v_price
      FROM raw_materials rm
      WHERE rm.status = 'Active'
        AND (
          EXISTS (SELECT 1 FROM material_stock ms WHERE ms.material_id = rm.id AND ms.branch_id = r_br.id)
          OR EXISTS (SELECT 1 FROM supplier_materials sm WHERE sm.material_id = rm.id AND sm.supplier_id = v_sup)
        )
      ORDER BY random() LIMIT 1;
      IF v_mat IS NULL THEN
        SELECT id, COALESCE(unit_of_measure::TEXT, 'kg'), COALESCE(cost_per_unit, 85)
        INTO v_mat, v_uom, v_price
        FROM raw_materials WHERE status = 'Active' ORDER BY random() LIMIT 1;
      END IF;
      IF v_mat IS NULL THEN CONTINUE; END IF;

      v_qty := 200 + v_seq * 40 + (random() * 80)::INT;
      v_recv := CASE
        WHEN v_st IN ('Received','Completed') THEN v_qty
        WHEN v_st = 'Partially Received' THEN round(v_qty * 0.5, 2)
        ELSE 0
      END;
      v_line := round(v_qty * v_price, 2);

      INSERT INTO purchase_orders (
        po_number, branch_id, supplier_id, status, order_date, expected_delivery_date, actual_delivery_date,
        total_amount, currency, notes, created_by,
        payment_status, amount_paid, payment_due_date,
        created_at, updated_at
      ) VALUES (
        'PO-OH-' || r_br.code || '-' || lpad(v_seq::TEXT, 3, '0'),
        r_br.id, v_sup, v_st, v_dt,
        v_dt + 10,
        CASE WHEN v_st IN ('Received','Completed','Partially Received') THEN v_dt + 8 ELSE NULL END,
        v_line, 'PHP',
        'Overhaul seed PO — ' || v_st,
        v_wm,
        v_pay,
        CASE v_pay
          WHEN 'Paid' THEN v_line
          WHEN 'Partially Paid' THEN round(v_line * 0.4, 2)
          ELSE 0
        END,
        v_dt + 30,
        v_dt::TIMESTAMPTZ + INTERVAL '4 hours',
        v_dt::TIMESTAMPTZ + INTERVAL '8 hours'
      ) RETURNING id INTO v_po_id;

      INSERT INTO purchase_order_items (
        order_id, material_id, quantity_ordered, quantity_received, unit_price, unit_of_measure
      ) VALUES (v_po_id, v_mat, v_qty, v_recv, v_price, v_uom);

      INSERT INTO purchase_order_logs (order_id, action, performed_by, description, created_at)
      VALUES (v_po_id, 'created', v_wm, 'PO created (overhaul seed)', v_dt::TIMESTAMPTZ + INTERVAL '4 hours');

      IF v_pay IN ('Paid','Partially Paid') THEN
        INSERT INTO purchase_order_proof_documents (
          purchase_order_id, type, file_name, file_url, uploaded_by, status,
          title, payment_cash_amount, uploaded_at
        ) VALUES (
          v_po_id, 'payment',
          'po-pay-' || v_po_id::TEXT || '.pdf',
          '/seed/po-payment/' || v_po_id::TEXT || '.pdf',
          v_wm, 'verified',
          'Supplier payment (seed)',
          CASE v_pay WHEN 'Paid' THEN v_line ELSE round(v_line * 0.4, 2) END,
          (v_dt + 9)::TIMESTAMPTZ + INTERVAL '11 hours'
        );
      END IF;

      v_n := v_n + 1;
    END LOOP;
  END LOOP;
  RAISE NOTICE 'Purchasing P2: inserted % purchase orders', v_n;
END;
$p2$;

-- ============================================================================
-- PHASE P3: INTER-BRANCH REQUESTS (all 4 branches, status variety)
-- ============================================================================
DO $p3$
DECLARE
  r RECORD;
  v_ibr UUID;
  v_req UUID;
  v_ful UUID;
  v_mat UUID;
  v_pid UUID;
  v_vid UUID;
  v_dt TIMESTAMPTZ;
  v_n INT := 0;
BEGIN
  FOR r IN
    SELECT * FROM (VALUES
      ('MNL', 'CEB', 'Draft',               'product',      40, 0, 0),
      ('MNL', 'BTG', 'Pending',             'raw_material', 300, 0, 0),
      ('MNL', 'QZN', 'Approved',            'product',      72, 0, 0),
      ('MNL', 'CEB', 'Rejected',            'raw_material', 180, 0, 0),
      ('CEB', 'MNL', 'Scheduled',           'product',      88, 0, 0),
      ('CEB', 'BTG', 'In Transit',          'raw_material', 420, 420, 0),
      ('CEB', 'QZN', 'Delivered',           'product',      64, 64, 64),
      ('BTG', 'MNL', 'Completed',           'raw_material', 250, 250, 250),
      ('BTG', 'CEB', 'Partially Fulfilled', 'product',      96, 96, 50),
      ('BTG', 'QZN', 'Cancelled',           'raw_material', 120, 0, 0),
      ('QZN', 'MNL', 'Pending',             'product',      36, 0, 0),
      ('QZN', 'CEB', 'In Transit',          'raw_material', 200, 200, 0),
      ('QZN', 'BTG', 'Completed',           'product',      48, 48, 48)
    ) AS t(req_code, ful_code, st, kind, qty, shipped, delivered)
  LOOP
    SELECT id INTO v_req FROM branches WHERE code = r.req_code LIMIT 1;
    SELECT id INTO v_ful FROM branches WHERE code = r.ful_code LIMIT 1;
    IF v_req IS NULL OR v_ful IS NULL THEN CONTINUE; END IF;

    v_dt := (CURRENT_DATE - (8 + (v_n * 5) % 70))::TIMESTAMP + TIME '10:00';

    INSERT INTO inter_branch_requests (
      ibr_number, requesting_branch_id, fulfilling_branch_id, status, notes, created_by,
      submitted_at, approved_by, approved_at, rejected_by, rejection_reason,
      cancelled_by, cancelled_at, fulfilled_by, fulfilled_at,
      scheduled_departure_date, created_at, updated_at
    ) VALUES (
      'IBR-OH-' || r.req_code || '-' || r.ful_code || '-' || lpad((v_n + 1)::TEXT, 2, '0'),
      v_req, v_ful, r.st,
      r.req_code || ' → ' || r.ful_code || ' overhaul seed',
      r.req_code || ' Logistics',
      CASE WHEN r.st = 'Draft' THEN NULL ELSE v_dt + INTERVAL '2 hours' END,
      CASE WHEN r.st IN ('Approved','Scheduled','In Transit','Delivered','Partially Fulfilled','Completed') THEN 'Executive' ELSE NULL END,
      CASE WHEN r.st IN ('Approved','Scheduled','In Transit','Delivered','Partially Fulfilled','Completed') THEN v_dt + INTERVAL '1 day' ELSE NULL END,
      CASE WHEN r.st = 'Rejected' THEN 'Executive' ELSE NULL END,
      CASE WHEN r.st = 'Rejected' THEN 'Stock not available (seed)' ELSE NULL END,
      CASE WHEN r.st = 'Cancelled' THEN r.req_code || ' Logistics' ELSE NULL END,
      CASE WHEN r.st = 'Cancelled' THEN v_dt + INTERVAL '6 hours' ELSE NULL END,
      CASE WHEN r.st IN ('Delivered','Completed','Partially Fulfilled') THEN r.ful_code || ' Warehouse' ELSE NULL END,
      CASE WHEN r.st IN ('Delivered','Completed','Partially Fulfilled') THEN v_dt + INTERVAL '5 days' ELSE NULL END,
      CASE WHEN r.st IN ('Scheduled','In Transit','Delivered','Partially Fulfilled','Completed') THEN (v_dt + INTERVAL '3 days')::DATE ELSE NULL END,
      v_dt, v_dt + INTERVAL '1 day'
    ) RETURNING id INTO v_ibr;

    IF r.kind = 'raw_material' THEN
      SELECT rm.id INTO v_mat
      FROM raw_materials rm
      WHERE rm.status = 'Active'
      ORDER BY random() LIMIT 1;
      IF v_mat IS NULL THEN CONTINUE; END IF;
      INSERT INTO inter_branch_request_items (
        request_id, line_kind, raw_material_id, quantity, quantity_shipped, quantity_delivered
      ) VALUES (v_ibr, 'raw_material', v_mat, r.qty, r.shipped, r.delivered);
    ELSE
      SELECT pv.product_id, pv.id INTO v_pid, v_vid
      FROM product_variants pv
      WHERE pv.status = 'Active'
      ORDER BY random() LIMIT 1;
      IF v_vid IS NULL THEN CONTINUE; END IF;
      INSERT INTO inter_branch_request_items (
        request_id, line_kind, product_id, product_variant_id, quantity, quantity_shipped, quantity_delivered
      ) VALUES (v_ibr, 'product', v_pid, v_vid, r.qty, r.shipped, r.delivered);
    END IF;

    INSERT INTO inter_branch_request_logs (inter_branch_request_id, action, performed_by, description, created_at)
    VALUES (v_ibr, 'created', r.req_code || ' Logistics', 'IBR created (overhaul seed)', v_dt);

    v_n := v_n + 1;
  END LOOP;
  RAISE NOTICE 'Purchasing P3: inserted % inter-branch requests', v_n;
END;
$p3$;
