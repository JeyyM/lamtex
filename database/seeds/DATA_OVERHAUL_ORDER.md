# Data overhaul — wipe order, then seed order

**Purpose:** Replace thin / recently unused data with a full mix of statuses and dates so dashboards, reports, and agent analytics no longer end in a flat line.

**When:** After a database backup (Postgres dump + `auth` dump + `images` bucket). See the backup notes from the overhaul planning chat.

**How to run today:** the SQL already exists.

1. `database/seeds/overhaul_preflight_check.sql` (read-only)
2. `database/seeds/overhaul_wipe.sql` (single transaction)
3. `database/seeds/overhaul_reseed.sql` (customers, orders, trips, finance, snapshots)

This file documents **why** those scripts delete and insert in that sequence, plus the extra tables if you later overhaul purchasing / catalog too.

---

## 1. What the graphs actually need

Reports, executive KPIs, and agent analytics read **order dates**. This overhaul seeds the **last 90 days** so month and quarter charts are dense. Year view will look empty before that window (by design).

---

## 2. Do not wipe these (logins and catalog)

Leave these unless you have a separate plan to recreate Auth users and the product catalogue:

| Keep | Why |
|------|-----|
| `branches` | Every other table hangs off Manila / Cebu / Batangas / Quezon |
| `employees` + `employee_user_roles` + permission JSON tables | Login. A `BEFORE DELETE` trigger also **blocks** employee delete if `agent_commissions` still exist |
| `auth.users` | Supabase Auth; not in `public` |
| `products`, `product_variants`, `product_categories` | Line items and BOM |
| `raw_materials`, `material_categories` | BOM, POs, stock |
| `product_variant_raw_materials` (BOM) | Consumption rows for warehouse movements |
| `product_variant_stock`, `material_stock` | Current warehouse numbers (wipe script leaves these) |
| `vehicles` | Trips attach here; wipe only **clears** `current_trip_id` |
| `agent_targets`, `branch_sales_targets`, quota history | Analytics denominators |
| Company settings / addresses / social | Settings page |
| Chat tables | Optional; not required for graphs |

---

## 3. Foreign-key traps (why order matters)

Delete **children before parents**. These loops will fail a naive `DELETE FROM orders`:

| Trap | What to do first |
|------|------------------|
| `vehicles.current_trip_id` → `trips` | `UPDATE vehicles SET current_trip_id = NULL` then delete trips |
| `inter_branch_requests.linked_trip_id` ↔ `trips.inter_branch_request_id` | Null both sides, then delete trips, then IBRs |
| `orders.invoice_id` → `invoices` and invoices → orders | `UPDATE orders SET invoice_id = NULL` then delete invoices / payments |
| `purchase_orders.inter_branch_request_id` ↔ `inter_branch_requests.linked_purchase_order_id` | Null both, then delete PO/PR children, then IBR, then PO/PR |
| `production_request_items` → variants **ON DELETE RESTRICT** | Delete PR items (or whole PRs) **before** any catalog delete |
| `inter_branch_request_items` → products/materials **RESTRICT** | Delete IBR items before catalog |
| `production_request_orders` → orders | Cascades when orders go, or delete explicitly |
| Employee hard-delete | Wipe `agent_commissions` first; still prefer **not** deleting employees |

SQL Editor as `postgres` / service role bypasses RLS. Authenticated app users cannot `DELETE` most tables (`deny_authenticated_delete`). Run wipe/reseed in the **Dashboard SQL Editor**.

---

## 4. Remove (wipe) order

Go **top to bottom**. Indent = child of the table above.

### Layer A — operational demo data (what `overhaul_wipe.sql` does)

This is the right layer for “graphs look fuller.” Catalog, staff, trucks, and stock **stay**.

1. **Trips and logistics children**
   - `warehouse_readiness`
   - `delivery_tracking`
   - `delay_exceptions`
   - `shipments`
   - `trip_history`
   - `UPDATE vehicles` → clear `current_trip_id`, reset status to Available
   - `trips`

2. **Warehouse tied to orders**
   - `order_fulfillment` (cascades `loading_details`)
   - `pod_collections`

3. **Finance**
   - `collection_payment_links`
   - `receivables` (cascades `collection_notes`, `collection_payment_records`)
   - `payment_transactions` (cascades `digital_receipts`)
   - `payment_links`
   - `UPDATE orders SET invoice_id = NULL`
   - `invoices`

4. **Ledgers and snapshots**
   - `material_consumption` (full wipe; reseed rebuilds from BOM × lines)
   - `agent_performance_snapshots`
   - `agent_commissions`
   - `warehouse_alerts` where `related_order_id IS NOT NULL`
   - `agent_alerts` where `related_order IS NOT NULL`

5. **Orders**
   - `DELETE FROM orders`  
     Cascades: `order_line_items`, `order_logs`, `order_proof_documents`, `order_customer_portals`, `production_request_orders`

6. **Customers**
   - `customer_assignments`
   - `DELETE FROM customers`  
     Cascades: `customer_notes`, `customer_tasks`, `customer_activities`, `customer_buying_patterns`

### Layer B — purchasing / IBR (not in the current wipe)

Do this **only** if warehouse PO / PR / IBR lists should also be rebuilt. Do it **before** Layer A step 5 if those rows still point at orders.

1. Null IBR ↔ trip and IBR ↔ PO/PR FKs
2. `inter_branch_delivery_proofs`, `inter_branch_request_logs`, `inter_branch_request_items`
3. `grn_items`, `goods_receipt_notes`
4. `purchase_order_proof_documents`, `purchase_order_receipts`, `purchase_order_logs`, `purchase_order_items`
5. `purchase_requests`, `purchase_requisitions` (PO FK is `ON DELETE SET NULL`)
6. `production_request_logs`, `production_request_items`, `production_request_orders`
7. `inter_branch_requests`
8. `purchase_orders`, `production_requests`
9. Optional: `product_stock_movements`, `material_stock_movements`, `material_batches`, `warehouse_stock_movements`, `production_batches` (dated rows fill warehouse Movement charts)
10. Optional: `notifications` (bell will refill as people use the app)

### Layer C — catalog (almost never)

Only if you are replacing every SKU. Reverse of insert Layer 2 below. **RESTRICT** FKs mean Layer B must be empty first.

---

## 5. Add (seed) order

Parents first. **Stamp historical `created_at` / dates** on every transactional row or the flat line comes back.

### Layer 1 — already in the live DB (preflight)

Confirm with `overhaul_preflight_check.sql`:

1. Branches `MNL`, `CEB`, `BTG`, `QZN` with names Manila / Cebu / Batangas / Quezon
2. Active Sales Agents (customers attach here)
3. Active Truck Drivers + vehicles with weight/volume (trips)
4. Active `product_variants` per branch + BOM rows
5. Raw materials with `cost_per_unit` (consumption cost)

Then `overhaul_reseed.sql`:

| Phase | What | Why this order |
|-------|------|----------------|
| 0 | `employee_compensation` for agents missing a rate | Commissions skip agents with no rate |
| 1 | `customers` + `customer_assignments` | Orders need a customer and agent |
| 2 | `orders` + `order_line_items` | Spread 24 months; status + payment mix |
| 3 | `material_consumption` | Needs lines × BOM; do not decrement live stock |
| 4 | `trips`, `trip_history`, `delivery_tracking` | Needs logistics-active orders + drivers + trucks |
| 5 | `invoices`, `receivables`, delivery proofs | Needs delivered/completed orders |
| 6 | Recompute customer aggregates | Counts / YTD / outstanding |
| 7 | `agent_performance_snapshots` | Monthly series for analytics |
| 8 | `agent_commissions` | Ledger from paid amounts |

### Layer 2 — catalog (only if you rebuild products/materials)

1. `product_categories` → `products` → `product_variants` → bulk discounts, BOM (`product_variant_raw_materials`)
2. `material_categories` → `raw_materials` → `supplier_materials`
3. `suppliers` + `supplier_branches` (can sit beside catalog)
4. `product_variant_stock` / `material_stock` per branch (healthy / low / critical mix)

### Layer 3 — purchasing / warehouse variety (after catalog + employees)

Status mix so lists are not all Draft:

1. `production_requests` + items + logs (Draft, Requested, In Progress, Completed, Rejected)
2. `purchase_orders` + items + logs + proofs (Draft → Received, payment Unpaid / Partial / Paid)
3. `inter_branch_requests` + items + logs (Pending, In Transit, Delivered, Rejected) **after** both branches exist
4. Dated `material_stock_movements` / `product_stock_movements` if Movement charts should span months
5. Optional GRNs after received POs

Link IBR → trip only after trips exist (or create IBR trips in this layer).

---

## 6. Status mix (so screens are not one color)

Use **all** of these; weight terminals higher for older months.

**Orders** (`order_status`): Draft, Pending, Approved, Scheduled, Loading, Packed, Ready, In Transit, Delivered, Partially Fulfilled, Completed, Cancelled, Rejected.

**Payments** (`payment_status`): Unbilled, Invoiced, Partially Paid, Paid, Overdue, On Credit.

**Customers:** mostly Active; some Dormant / Inactive so CRM filters work.

**Trips:** Pending, in-progress, Completed, Delayed — match the order’s logistics status.

**PO / PR / IBR:** include open **and** closed, plus at least one Rejected / Cancelled per branch.

Reseed already biases: ~70% orders terminal; recent weeks more Loading / In Transit / Pending.

---

## 7. Suggested runbook

1. Backup (or rely on Supabase Pro daily backup).
2. Run `overhaul_preflight_check.sql`. All four branches should be **OK**.
3. Run `overhaul_wipe.sql`. Verify counts are 0 for customers, orders, trips, POs, PRs, IBRs.
4. Run `overhaul_reseed.sql` (long). Dates are the **last 90 days**.
5. Run `overhaul_reseed_purchasing.sql` (PRs, POs, IBRs, last 90 days).
6. Spot-check: Executive dashboard, Reports (this month / last 3 months), Agent Analytics, Finance Outstanding + Commissions, Logistics, Warehouse PRs/POs, Inter-branch, one order with map.

Do **not** re-run `overhaul_reseed.sql` on top of existing customers/orders; wipe first.

---

## 8. File map

| File | Role |
|------|------|
| `database/seeds/overhaul_preflight_check.sql` | Readiness |
| `database/seeds/overhaul_wipe.sql` | Layer A + purchasing deletes |
| `database/seeds/overhaul_reseed.sql` | Customers, orders, trips, finance, commissions (90 days) |
| `database/seeds/overhaul_reseed_purchasing.sql` | Production requests, purchase orders, IBRs (90 days) |
