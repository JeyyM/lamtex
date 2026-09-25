# Lamtex ERP — Feature list

Inventory of what the live system does today. Grouped the way staff use it. Forecasts are built but hidden. Online collection (GCash / cards) is not live. The public catalogue site is a separate frontend on the same product database.

**Who uses it:** Executive, Agent, Warehouse, Logistics, Driver. Permissions are per employee, not locked to a job title. Executives can simulate another role and switch branch (including All branches).

**Where it runs:** Manila, Cebu, Batangas, Quezon. Responsive for phone, tablet, and desktop. Unlimited user accounts.

---

## 1. Role dashboards

Each role opens to a home screen with that job’s numbers and next actions.

- **Executive** — Revenue, pending order and procurement approvals, outstanding / overdue receivables, commission release, low stock, on-time delivery, average order value, pending sales approvals.
- **Agent** — Personal orders, customers, follow-ups, pending commissions.
- **Warehouse** — Catalog in scope, stockouts, low stock, incoming POs, orders and inter-branch requests to fulfill, active PRs and POs, critical inventory alerts.
- **Logistics** — Trips, trucks, and deliveries that need dispatch or are on the road.
- **Driver** — Assigned trips and stops (phone-friendly).

---

## 2. Orders

Full sales order from create through delivery.

- Directory with search, status, payment, urgency, date filters, Excel export.
- Create / edit orders: customer, agent, branch, line items, quantities, discounts, required date, urgency (Low / Medium / High / Critical).
- Delivery type: Truck, Ship, Pickup.
- Payment terms: COD, 15–90 days, Custom. Payment method Online / Offline.
- **Status flow:** Draft → Pending → Approved → Scheduled → Loading → Packed → Ready → In Transit → Delivered / Partially Fulfilled → Completed. Also Cancelled and Rejected.
- **Payment status:** Unbilled, Invoiced, Partially Paid, Paid, Overdue, On Credit.
- Approvals (executive), resubmit after reject.
- Scheduling, trip assignment, warehouse loading / packed, in-transit, record delivered quantities (including partial).
- Location / map on the order (customer pin).
- Proofs: payment, delivery, and other documents.
- Activity log, customer status email, commission amounts on proofs.
- Per-employee order permissions (page, create, customer setup, agent/branch, payment visibility, approvals, scheduling, loading, deliveries, cancel, summary, documents, commission release, activity log, export, delete). Staff without payment access see quantities only, not prices.

---

## 3. Customers

- Directory by branch; search; assigned agent.
- Customer file: contact, credit limit / utilization, order history, map address.
- Create and edit customer records.
- Agent assignment and territory-style ownership.

---

## 4. Customer portal (no staff login)

Token links, no ERP account required.

- **Order page** (`/order/:token`) — order summary, line items, discounts, contacts, status. Printable.
- **Payment page** (`/pay/:token`) — payment-link UI (methods / fees). Live gateway collection is not turned on.
- **Payment success** and **receipt** pages.

---

## 5. Products

Shared catalogue for sales and warehouse.

- Categories directory → category → product family → variants (sizes / options, each with stock and price).
- Specs, images, shipping / trucking dimensions, bulk discounts.
- Stock, reorder points, safety stock, adjustments, branch transfers.
- Bill of materials (BOM) on variants; production-request history on the family.
- Selling price vs production cost; revenue / units-sold KPIs (permission-gated).
- Variant comparison table and chart.
- Excel export; activity log.
- Catalog visibility flags for the public site.
- Permissions: page, stock, payment data, categories, export, create/edit, price change, statistics, activity log, PR history, delete.

---

## 6. Raw materials

- Categories, directory, material detail.
- Stock, reorder, costs, specs, supplier links, price history.
- Consumption charts and linked finished goods.
- Purchase-order history on the material.
- Archive (not hard-delete) when the material is on POs.
- Permissions: page, stock, payment data, categories, export, create/edit, PO history, analytics, delete.

---

## 7. Warehouse

Hub: inventory, schedule, loading, movements. Also Production Requests, Purchase Orders, Inter-branch Requests.

- **Inventory** — On-hand vs reorder for products and materials; warehouse-manager catalog scoping.
- **Requests & schedule** — PR / PO calendars and queues.
- **Orders & loading** — Load orders and trips; packed / ready.
- **Movements** — Stock in, stock out, adjustments (traceable history).
- Stockouts and low-stock alerts.

### Production requests

- Create, submit / resubmit, approve / reject, cancel.
- Start production, complete, record output; BOM consumption deducts materials.
- Permissions: page, create, approve, fulfill.

### Purchase orders

- Supplier POs: create, submit, approve / reject / confirm, cancel.
- Receive quantities (including partial).
- Delivery and payment proofs; record payments.
- Activity log.
- Permissions: page, create, approve, documents, activity log, receive, record payments.

### Inter-branch requests

- Ask another Lamtex site for stock; shipment quantities.
- Approve / reject; schedule; in transit; loading / packed / ready; receive; complete.
- Delivery proofs; activity log.
- Permissions: page, create, approve, schedule, documents, activity log, loading, delivery.

---

## 8. Logistics and trips

- **Schedule & tracking** — Dispatch board: assign truck and driver, trip status.
- **Fleet** — Vehicles by branch; truck detail (assignments, capacity, trips).
- **Route planning** — Stops on Google Maps; waypoint order (trip optimization).
- Trip board (`/trips`) when permitted.
- Partial deliveries, delay reporting, line-level shipment quantities.
- Driver view of assigned trips and maps.

---

## 9. Suppliers

- Directory and search.
- Supplier file: contact, terms, map address, POs against that vendor.
- Create and edit.

---

## 10. Finance

Not customer invoicing. Collections, credit, and commissions.

- **Outstanding orders** — Delivered orders still awaiting payment; overdue flagged; search; date range; Excel export.
- **Customer credit** — Outstanding / overdue by account; adjust credit limit.
- **Commission release** — Cash payment proofs waiting for payout; mark proof or all proofs on an order as paid.
- Daily overdue processing (cron) and overdue notifications.
- Permissions: page (outstanding + credit); separate toggle for commissions.

---

## 11. People (employees)

- Directory by branch and role; search.
- Employee file:
  - Overview, contact, employment, compensation, bank, government IDs.
  - Customers and orders (agents); trip history (drivers / logistics); PO & PR and catalog access (warehouse).
  - Skills and training, documents (upload), company assets, activity.
  - **Access** — per-module permission checkboxes and dashboard roles (an employee can hold more than one).
- Create employee + login account.
- Audit log page (who changed what).

---

## 12. Agent analytics

- **Overview** — Team sales, order counts, leaderboard, branch comparison, quotas.
- **Trends / performance** — Drill-down on volume, value, trend.
- Excel export of the active tab.

---

## 13. Reports

Date range and branch (this branch or all). Excel export.

- **Overview** — Revenue, gross profit / margin, orders, AOV, on-time collection, outstanding AR, on-time delivery, commissions; revenue and order trend chart.
- **Sales** — Order and revenue detail.
- **Agents** — Sales by agent.
- **Products** — What sold and in what volume.
- **Inventory** — Stock position and movement.

Forecasts page exists in code but is **not in the menu**.

---

## 14. Internal operations

### Chat

- Direct and group conversations; realtime.
- Attachments, images, link previews, emoji, reactions, reply, edit, delete.
- Pin, add/remove members, leave group.

### Notifications

- In-app inbox (bell) and optional email (dozens of event types: orders, approvals, stock, trips, POs, PRs, IBR, overdue, commissions).
- Per-person preferences: in-app vs email, by event.

### Settings

- Company profile per branch.
- Addresses / locations and map pins.
- Social links.
- Notification preferences.
- Payment profiles tab (marked work in progress).

---

## 15. Platform

- Login with email / password (Supabase Auth).
- Branch selector; executives can view All.
- Role simulate (executive) or dashboard-role picker (multi-role staff).
- Soft-delete / archive patterns on operational records.
- Row-level security in the database (branch and role isolation).
- Image and document storage (products, proofs, employee docs).
- Excel exports on directories and reports.
- Mobile-responsive ERP (no separate native app).

---

## 16. Public product catalogue (website)

Landing, products, and projects pages, fed from the ERP catalogue so stock and SKUs stay in sync. Documented in the quotation and screenshots. Database read access for the public catalogue exists; the marketing site is not inside this ERP app.

---

## Not in the live product (called out on purpose)

- **Statistical forecasting** — page hidden; quoted as a later add-on when data is reliable.
- **Live online payment collection** (GCash / cards / BIR-ready checkout) — payment *links* exist; collecting money through a gateway is not on.
- **Native iOS / Android app** — phone browser only.
- **Large new modules** beyond the list above — scoped as extra work.
