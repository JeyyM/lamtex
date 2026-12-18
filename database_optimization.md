# Database optimization plan

The grain tables and read functions are in `database/chart_daily_grains.sql` and section 28 of `database/schema.sql`. Pages still read the source tables. Switch a page only after its shadow diff is clean.

Goal: pages that show totals, charts, and rankings should read **pre-grouped rows** instead of downloading every order and line item and summing them in the browser. Detail pages (one order, one trip, one chat) stay on live rows.

Live database stays the source of truth. `database/schema.sql` is the bootstrap copy of that shape. The migration and section 28 are the same statements.

---

## 1. How the database is used today

| Area | Main tables | Who reads them | How |
|------|-------------|----------------|-----|
| Structure | all of `database/schema.sql` | app via PostgREST | live queries |
| Orders | `orders`, `order_line_items`, `order_proof_documents` | Orders list, order detail, dashboards, reports, finance, agent analytics | mostly raw rows, summed in TypeScript |
| Catalog | `products`, `product_variants`, `product_variant_stock`, categories | Products, warehouse, order picker | live rows; family totals (`total_stock`, `total_revenue`) are already stored on `products` |
| Materials | `raw_materials`, `material_stock`, BOM, movements | Raw materials, warehouse, production | live rows |
| Purchasing | production requests, purchase orders, inter-branch requests | those pages + executive approval queues | live rows, small limits on the queues |
| Logistics | `trips`, `vehicles`, `delivery_tracking`, `delay_exceptions` | Logistics, executive on-time | live rows |
| Finance | `orders` balances, `payment_transactions`, proofs, `receivables` | Finance, executive KPIs, reports | every open order is pulled, then overdue is decided in JS |
| People | `employees` plus HR satellite tables | Employees, permissions | one employee = many small queries; fine |
| Chat / notifications | chat tables, `notifications` | Chats, bell | live, and should stay live |
| Snapshots that already exist | `branch_performance`, `agent_performance_snapshots`, `executive_kpi_snapshots` | **nothing in `src/`** | written by the data overhaul, never read by the app |

The app does not use SQL `GROUP BY` for the numbers users stare at. The grouping happens after the rows arrive.

---

## 2. Where load and database usage come from

These are the paths that download far more than the screen shows.

### Reports (`src/lib/reportsData.ts`)

`fetchReportsBundle` is the heaviest call in the app. One Reports open does all of this in parallel:

- a full executive dashboard
- a full agent-analytics bundle
- a **second** agent-analytics bundle when a branch is selected (branch view plus all-branches view)
- finance metrics
- then a second wave (`fetchReportsEnhancements`) of pipeline, on-time, discount, margins, cycle time, and customer lists

Several of those functions each scan `orders` or `order_line_items` for the same date window. The same peso total is computed more than once per page view.

### Agent analytics (`src/lib/agentAnalytics.ts`)

`fetchRevenueRows` pages through **every order** in the period (500 at a time), including a customer embed, then buckets by agent and month in JavaScript. Profit, commissions, and the previous period repeat that pattern.

### Executive dashboard (`src/lib/executiveDashboard.ts`)

About fifteen queries per load. The expensive ones pull rows and fold them in the client:

- 6-month revenue trend: every qualifying order’s `order_date` and `total_amount`
- branch breakdown: orders again, once per branch concern
- top products MTD: up to **1,000** line items with nested product joins, then a JS ranking
- top agents MTD: up to 1,000 orders, then a JS ranking
- finance metrics: every order with `balance_due > 0`, then due-date math in JS

Approval queues (pending orders, PR, PO, IBR) are already limited. Those stay live.

### Finance (`src/lib/financeData.ts`)

`fetchFinanceMetrics` and `fetchOutstandingOrders` transfer every open balance so the browser can decide “overdue.” That decision already has a database function (`process_newly_overdue_orders`, used by the daily cron). The page still redoes the sum itself.

### Orders list (`src/pages/OrdersPage.tsx`)

The list loads **every order for the branch and date filter**, then paginates in the UI, then makes a second call for line-discount aggregates. The table only shows one page.

### Silent cap

PostgREST returns at most 1,000 rows unless the client pages. `fetchTopProductsMTD` stops at `.limit(1000)`. A busy month can rank the wrong products. Pre-grouping removes that cap for totals.

---

## 3. Time is the main filter

Almost every list and chart shares one picker, defined in `src/lib/datePeriodQuery.ts` and `getPeriodRange` in `src/lib/agentAnalytics.ts`.

| Preset | Window | Moves every day? |
|--------|--------|------------------|
| Today | that calendar date | yes |
| Last 7 days | today and the 6 days before | yes |
| Last 30 days | today and the 29 days before | yes |
| Last 180 days | rolling | yes |
| Last 365 days | rolling | yes |
| YTD | 1 Jan through today | yes, end date |
| Custom | any two dates | no |
| All time | no bounds on lists; reports treats it as `2020-01-01` through today | end date |

The label “month” in code is **last 30 days**, not the calendar month. “Last 180 days” is not six calendar months.

Changing the picker refetches the page. Changing the branch refetches it again. Comparison tiles also fetch the **previous window of the same length** (prior 7 days, prior 30 days, prior YTD, and so on). One chart view is two date ranges.

The executive dashboard does **not** use this picker. It always uses the calendar month for “MTD” and the last six calendar months for the revenue trend. Those are just two more `from`/`to` pairs on the same daily rows.

### Which clock each chart uses

Charts must keep the date column they use today. Mixing them changes the shape of the line.

| Chart | Where | Date column | How points are drawn today |
|-------|--------|-------------|----------------------------|
| Reports sales, average order value | `fetchSalesMonthlySeries` | `orders.order_date` | every order in the range, then one point per calendar month |
| Reports product / category trend | line items joined to orders | `orders.order_date` | same monthly slots |
| Reports on-time | trips | `trips.scheduled_date` | monthly slots |
| Agent analytics revenue | `fetchRevenueRows` / `fetchDailyRevenueTrend` | `orders.order_date` | **one point per day when the range is 31 days or shorter; one point per calendar month otherwise** |
| Agent analytics new customers | `customers.created_at` | timestamp, sliced to `YYYY-MM-DD` | same day-vs-month rule |
| Executive revenue trend | `fetchRevenueTrend` | `orders.order_date` | six calendar months, fixed |
| Executive top products / agents | MTD helpers | `orders.order_date` | one ranking for the calendar month, not a line |
| Warehouse movements | `warehouseMovementsData.ts` | `orders.order_date` or `purchase_orders.order_date` | always monthly slots; “all time” is the last 12 months |
| Commission earned | proofs on orders in the range | `orders.order_date` | a total, not a daily line |
| Commission paid out | proof `commission_paid_at` | payout timestamp | a total for the **payout** window, not the order date |

Quotas stay monthly (`branch_sales_targets.period` is `YYYY-MM`). The chart draws the quota as a month step and the revenue line from orders. Only the revenue side is pre-grouped.

### What the browser does with those rows

For a short range, agent analytics downloads every order in the window, then walks every day and filters that array again (`dailyRevRows.filter(r => r.date === date)`). For a long range it downloads every order and folds them into months in JavaScript. Reports does the monthly fold even for “Today”, so a one-day filter still pulls every order that shares that calendar month only if they fall in the day — it still transfers the orders, not the points.

“All time” on reports is the worst case: every revenue order since 2020, so the client can emit about a dozen month points.

Several lists download the whole table and apply the picker in the browser with `inDatePeriodRange`:

- inter-branch requests (`created_at`)
- purchase orders (`order_date`)
- production requests (`request_date`)

The date never reaches the database. Those lists should pass `from`/`to` into the query and page the result. They do not need a chart grain.

### Why the stored grain is one day

Monthly snapshots cannot answer “last 7 days” or a custom range that starts on the 12th. The windows roll. A day row can be summed into any of them:

- Today = 1 row
- Last 7 days = 7 rows
- Last 30 days = 30 rows
- Last 180 / 365 = that many rows
- YTD = days since 1 Jan
- All time on a chart = sum of days into month points, from the first stored day through today
- Previous period = the same sum with `from`/`to` shifted back

Four branches times a few dozen agents times ~400 days is still a small table next to scanning every order on each filter change.

Chart points are chosen **after** the day rows come back, with the rule the agent analytics page already uses:

- range length ≤ 31 days → one chart point per day
- longer ranges, including all-time → one chart point per calendar month

Reports sales charts currently always use months, including for Today. After the switch, reports uses the same day-vs-month rule so a 7-day filter draws 7 points instead of a single month bucket built from raw orders. The test sheet records today’s monthly number and the new daily series so we can see the intentional change in point count, while the **total** for the range stays the same.

### Read shape for every chart

One function per series, always `(branch_id or null, from, to)`:

- `sales_series` → points already bucketed (day or month) with revenue, order count, collected
- `product_series` → same, plus units and cost, optional product or category filter
- `trip_series` → on-time / delayed / failed by `scheduled_date`
- `new_customer_series` → count by the date the app already slices from `created_at`

The page does not download orders to draw the line. Rankings (top products, top agents) are the same function grouped by product or agent over `from`/`to`, returning the top rows only.

Branch switch is a filter on those rows. It does not rescan `orders`.

---

## 4. What to pre-group

Store **daily grains** keyed by the business date the chart already uses. Pages pass the picker `from`/`to` (and the previous window) and sum those days.

Do not snapshot “current pending approvals” or chat. Those must be the live row.

### Grain A — sales by day, branch, and agent

One row per `(order_date, branch_id, agent_id)`:

- order count
- gross sales (`total_amount`)
- collected (`amount_paid`, with the same rule the app uses today: paid amount when `amount_paid > 0`, otherwise order total)
- balance due
- discount weighted by gross
- overdue order count and overdue balance, using the same status list the dashboards use now

Feeds: executive revenue trend, branch breakdown, top agents, agent analytics revenue, reports sales series.

Distinct customer counts do not add across days. Keep a separate daily set of `(order_date, branch_id, agent_id, customer_id)` or compute distinct customers with one grouped query over `orders` (that query returns a few dozen rows, not every order).

### Grain B — sales by day, branch, product, and variant

One row per `(order_date, branch_id, product_id, variant_id)`:

- units
- line revenue
- line cost (quantity × variant `cost_price` at the time the line was saved; if cost is only on the variant today, record the cost used by the current JS so the first version matches the screen)

Feeds: top products, product report, category margins, product monthly series.

### Grain C — finance position per branch

One current row per branch, refreshed when an order’s money columns change and once a day with the overdue cron:

- outstanding balance
- overdue balance and count
- collected this month
- pending payment-proof count
- pending and paid commission totals

Feeds: executive finance tiles and the finance header. The outstanding **list** (who owes what) stays a live query, with a server-side page size.

### Grain D — logistics day per branch

One row per `(trip_date, branch_id)`:

- trip count
- on-time, delayed, failed
- orders delivered

Feeds: executive logistics tile and the reports on-time chart. The trip board stays live.

### What we will not pre-group in the first pass

- Order detail, proofs, portal, chat, notifications
- Warehouse stock on hand (already one row per variant × branch)
- Employee HR tabs
- Approval queues

`branch_performance`, `agent_performance_snapshots`, and `executive_kpi_snapshots` are monthly blobs the UI does not read. The new grains replace that idea. Those three tables stay until the new grains are proven, then they can be dropped in a later cleanup. Do not point the UI at them as-is: their columns do not match the formulas in the TypeScript.

---

## 5. Every writer that can change a total

Yes. Before any grain table exists, the writers are the checklist. A screen that updates `orders` and does not refresh that day will leave the chart on the old number.

The refresh itself is a **database trigger** on the source tables, not a function call inside each React file. The SQL editor, the overdue cron, and a future page then stay consistent even if someone forgets the app call. The list below is what we exercise in the write-through test so a trigger that ignores one column still gets caught.

### Must move a daily grain

| What changes | Where the app writes it | Grain |
|--------------|-------------------------|--------|
| New order | `createDraftOrder.ts`, `CreateOrderModal.tsx` | sales day for `order_date` |
| Edit order header (totals, status, dates, agent, branch, payment) | `OrderDetailPage.tsx` (save, approve, reject, cancel, resubmit) | that `order_date`; if the date, branch, or agent changes, the old day and the new day |
| Status only | `WarehousePage.tsx`, `TripDetailsModal.tsx`, `logisticsScheduling.ts`, `orderTripDelay.ts` | that day, because cancelled / rejected / draft drop out of revenue |
| Mark overdue | `financeData.ts` fallback update, and `process_newly_overdue_orders` from Finance load and `api/cron/overdue-payments.ts` | finance position and any overdue count on that day |
| Record or edit payment | `financeMutations.ts` (`amount_paid`, `balance_due`, `payment_status`), `orderProofPayments.ts` | sales day collected total, and commission-paid day when `commission_paid_at` is set |
| Replace line items | `OrderDetailPage.tsx`, `CreateOrderModal.tsx` (delete all lines, insert new) | product day for each variant |
| Ship / deliver quantities | `OrderDetailPage.tsx`, `TripDetailsModal.tsx` | product day only if units or line revenue change; quantity shipped alone does not |
| Soft-delete order | `OrderDetailPage.tsx` via `delete_order` | remove that order from its day |
| New or edited customer | `CustomerFormPage.tsx` insert and update | new-customer day from `created_at` (insert only; editing a customer does not move the chart) |
| Delete customer | `CustomerDetailPage.tsx` via `delete_customer` | that customer’s created day, if the row is archived out of the chart |
| Trip create, reschedule, complete, delay, delete | `logisticsScheduling.ts`, `orderTripDelay.ts` (`delay_exceptions`), `deletePolicy.ts` | logistics day for `scheduled_date`; reschedule updates both dates |

### Writes that do not feed these charts

They stay as they are. A trigger on `orders` will ignore them.

- Notifications and the `notify_*` RPCs
- Chat messages, participants, reactions
- Product and material stock adjustments (`productVariantStock.ts`, `rawMaterialStock.ts`)
- Purchase orders, production requests, inter-branch requests, and their logs (list filters only; no sales grain in the first pass)
- Employee, supplier, quota, and company-settings edits
- Order logs, stock movement history rows, and portal reads

### Rule for a new writer later

Any new `insert`, `update`, or `delete` on `orders`, `order_line_items`, `order_proof_documents`, `customers`, or `trips` is covered by the trigger. The test list in this section gets one new row when that screen is added, and the write-through check runs for it.

---

## 6. Security of the new totals

The daily rows are still company financials: revenue, balances, agent performance, and customer counts. They must not be easier to read or forge than `orders` is today. Existing tables stay on their current policies. The new objects are tighter.

### Who can read

- Row-level security is on from the moment the table is created.
- `anon` and `PUBLIC` get no privileges. The catalogue, the customer portal, and any unauthenticated request cannot select these rows.
- `authenticated` may `SELECT` only. That matches the app today, where any signed-in user can read orders. These tables do not add a new public path.
- A later branch-scoped read policy can be added on the grains without rewriting them. Do not ship them with a policy that is wider than `orders`.

### Who can write

- No `INSERT`, `UPDATE`, or `DELETE` policy for `anon` or `authenticated`. A signed-in user cannot plant a fake revenue day from the browser.
- The only writer is the trigger function. It is `SECURITY DEFINER` and `search_path` locked to `public`. `authenticated` is granted `EXECUTE` so a normal order save can fire it; the function returns `trigger` and cannot be called as a query. The recompute and rebuild functions are not granted to `authenticated`.
- The full rebuild (backfill after a wipe or a formula change) is granted to `service_role` only. The overdue cron already holds that key and already checks `CRON_SECRET`. There is no new HTTP route for rebuild.
- The browser keeps using the anon key plus the user session. `SUPABASE_SERVICE_ROLE_KEY` stays server-side. Nothing in this work adds a `VITE_` variable.

### What is stored

- Ids, dates, counts, and money totals only. No customer names, emails, phones, proof file URLs, government ids, or message text.
- Agent and product names are joined at read time from `employees` and `products`, under those tables' existing policies.
- Soft-deleted orders (`deleted_at` set) are left out inside the trigger. The trigger can see rows the user cannot, so the filter is explicit, not left to row-level security on `orders`.

### What the trigger must not do

- It does not update `orders`, `order_line_items`, payments, or trips. That avoids a loop and avoids a path that bypasses the app's permission checks.
- It does not send email or insert notifications.
- Read functions that the pages call run as the signed-in user (`SECURITY INVOKER`), so they cannot bypass row-level security to pull raw orders the user is not allowed to see.

### Checks before a page is switched

- As `anon`: `select` on each grain table and `execute` on the rebuild function both fail.
- As a normal signed-in user: `select` succeeds, `insert` into a grain table fails, and calling the rebuild function fails.
- As `service_role`: rebuild of one day succeeds.
- A direct `update` of a grain row from the SQL editor, then a refresh of the app, must not stick. The next real order write, or a one-day rebuild, puts the true total back. Users have no grant that would let that fake row be written from the client.

---

## 7. How it will be done

### Step 1 — Write the formulas down before any table

Copy the exact filters from the TypeScript into a short SQL comment block:

- revenue statuses (cancelled, rejected, and draft are out)
- “collected” = `amount_paid` when it is above zero, else `total_amount`
- overdue = payment status Overdue, or due date before today on the statuses finance already treats as overdue
- MTD bounds are calendar dates in local grouping, matching `order_date` (date, not timestamp)
- Picker windows are the rolling ranges in section 3, plus the previous window of equal length
- `customers.created_at` is sliced to the first 10 characters the way the chart does today (do not convert that to a different timezone in the first version)
- Commission paid uses `commission_paid_at`; commission earned uses `order_date`

If two screens disagree today, the plan follows the executive dashboard formula for calendar MTD and the agent-analytics formula for rolling ranges. That disagreement, if any, is recorded in this file before cutover.

### Step 2 — Aggregate functions first, tables second

Add SQL functions that return the grouped rows for a date range and optional branch. Example shape: `sales_daily(from, to, branch_id)` returns Grain A. They run as the signed-in user (`SECURITY INVOKER`), with `EXECUTE` granted to `authenticated` only.

Pages switch to those functions while the function still reads `orders` and `order_line_items` with `GROUP BY`. Row transfer drops immediately. Numbers are easier to prove because both sides read the same tables.

### Step 3 — Fill physical daily tables from those functions

Tables such as `sales_daily_agent` and `sales_daily_product`, plus a refresh function, created with the grants in section 6 in the same script:

- rebuild a date range (used after the data overhaul and for backfill), callable by `service_role` only
- upsert one day when an order or line is inserted, updated, or soft-deleted, via the definer trigger only

Soft-deleted orders (`deleted_at`) are excluded inside the trigger.

`process_newly_overdue_orders` updates `orders.payment_status`. That update fires the same order trigger, so the overdue cron does not need its own grain call. It keeps using `CRON_SECRET` and the service role. No new public URL.

### Step 4 — Point read paths at the grains, one screen at a time

Order:

1. Executive revenue trend, branch breakdown, top agents, top products, logistics tile, finance tiles
2. Agent analytics revenue and profit charts
3. Reports bundle, and delete the duplicate executive + double agent-analytics fetch once the grains cover those charts
4. Orders list: `range()` of one page from the server, count query for the pager, discount totals only for the ids on that page

Each switch is a read-path change. Writes stay on `orders` and `order_line_items`.

### Step 5 — Indexes only where a live list still scans

After the grains exist, add indexes that match the remaining live filters, for example `(branch_id, order_date)` on `orders` and `(order_id)` already used by line items. Indexes are not a substitute for the grains.

---

## 8. How correctness is tested

A number on screen after the change must match the number the current TypeScript would compute for the same branch and dates.

### A. SQL fixture (before any UI change)

In the SQL editor, against a copy or a transaction that rolls back:

1. Insert a tiny known set: two branches, two agents, a handful of orders across two months, one cancelled, one overdue, one partial payment, two line items with known cost.
2. Run the new function.
3. Compare to a hand-calculated expected table (order count, gross, collected, units, line revenue, overdue).

This is the definition of “correct.” If the fixture fails, the page is not switched.

### B. Shadow compare on the live project (read-only)

For the real data, run the current page logic and the new function for:

- each of the four branches
- all-branches
- Today, last 7 days, last 30 days, YTD, and a custom range that starts mid-month
- the previous window of equal length for last 7 and last 30
- the executive calendar month and the six calendar months behind it (the executive page does not use the picker)

Record a diff sheet: metric, branch, period, old value, new value. Allowed difference is **0.01 pesos** for money (rounding) and **0** for counts.

Metrics that must be on that sheet:

- range total for Today, last 7 days, last 30 days, and YTD (revenue and order count)
- the same totals for the previous window
- chart points: one per day when the range is 31 days or shorter, one per calendar month otherwise, and those points sum to the range total
- executive calendar-month revenue and the six-month trend
- top 5 products and top 5 agents inside the selected range
- outstanding and overdue totals
- on-time trip count for last 30 days, using `scheduled_date`

### C. UI check after a screen is switched

With `npm run dev`, sign in as `executive@lamtex.com` and, for Manila and one other branch:

- Executive overview shows the same headline figures as the diff sheet
- Changing the branch selector changes the figures
- On Reports and Agent Analytics, switching Today → last 7 days → last 30 days → YTD changes the chart and the range total matches the diff sheet. Last 30 days is a rolling window, so it is not required to equal the executive calendar-month tile
- Orders list page 2 is a different set of rows than page 1, and the total count matches a `count` on `orders` for that branch and date filter
- Open one order from the list and confirm its total still comes from the order row, not from the daily grain

### D. Write-through check

Change one order’s `total_amount` in the SQL editor (then put it back). Refresh the executive trend. The month that contains that `order_date` moves by that amount. If it does not, the refresh trigger or the rebuild function is wrong and the screen stays on the old query.

### E. Access check

Run the four checks in section 6 (anon denied, signed-in user can read and cannot write, service role can rebuild, a hand-edited grain row does not survive the next real write). A page is not switched while any of those fail.

### F. What “done” means for a phase

A phase is done when the diff sheet is clean, the access check passes, the UI check above passes, and the reports page no longer calls `fetchExecutiveDashboard` and `fetchAgentAnalyticsBundle` for numbers the grains already return.

---

## 9. Order of work when implementation starts

1. Formula notes, the writer checklist in section 5, the access rules in section 6, and the SQL fixture.
2. `GROUP BY` functions (`SECURITY INVOKER`, `authenticated` only), shadow diff on live data, no UI change.
3. Executive dashboard reads the functions.
4. Daily tables + refresh, shadow diff again (function over raw rows vs function over the table).
5. Agent analytics, then reports. Each chart reads `from`/`to` on the daily grain and buckets to day or month with the rule in section 3. Purchase orders, production requests, and inter-branch requests pass that same `from`/`to` into the query instead of filtering the full list in the browser.
6. Orders list paging.
7. Only then consider dropping the unused snapshot tables.

Warehouse stock screens and chat are out of this sequence.
