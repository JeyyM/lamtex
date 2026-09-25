# Cursor Restore — Lamtex ERP
**Created:** Aug 14, 2025 (session handoff doc)  
**Purpose:** Give the next Cursor AI full project context — goals, architecture, conventions, recent work, and how to continue safely.

---

## 1. What this project is

**Lamtex** is a multi-branch **ERP/CRM** for a Philippine PVC/plastic pipe manufacturer-distributor (Lamtex). It manages the full operational chain:

- Raw material procurement → production → finished goods inventory  
- Sales orders → logistics/dispatch → delivery  
- Invoicing, payment proofs, commissions, finance  
- Customers, suppliers, employees, inter-branch transfers  
- Internal chat, notifications, agent analytics, reports  

**Branches (canonical names):** Manila (NCR), Cebu (Visayas), Batangas (Calabarzon), Quezon — plus **Executive** (cross-branch).

**Dashboard roles (`user_role` enum):** Executive, Warehouse, Logistics, Agent, Driver.

The app is a **React SPA** backed by **Supabase** (Postgres + Auth + RLS + Realtime). A separate **Express notify server** (`server/`) sends emails and handles link-preview proxying. Frontend deploys on **Vercel**; notify service on **Render** (`https://lamtex-notify.onrender.com`).

---

## 2. Tech stack

| Layer | Stack |
|-------|--------|
| Frontend | React 19, TypeScript 5.8, Vite 6, Tailwind 4, react-router-dom 7 |
| UI | Lucide icons, Motion (`motion/react`), Recharts |
| State | `AppContext` (`src/store/AppContext.tsx`) — session, role, branch, permissions, audit log |
| Backend | Supabase JS client (`src/lib/supabase.ts`, `cache: 'no-store'`) |
| Email / API | Express in `server/app.ts`, Resend, Vercel cron (`api/cron/`) |
| DB | PostgreSQL via Supabase; canonical bootstrap: `database/schema.sql` |

**Run locally:** `npm run dev` (Vite on :3000 + notify server via concurrently).

---

## 3. How we work (rules for AI agents)

### 3.1 Schema sync (CRITICAL — always applied)

**Rule file:** `.cursor/rules/schema-sync.mdc`

Whenever anything touches the database:

1. Write a **migration file** under `database/foo.sql` (idempotent, safe to re-run).
2. **Also fold the same change into `database/schema.sql`** in the matching section.
3. Use idempotent syntax: `IF NOT EXISTS`, `CREATE OR REPLACE`, `DROP POLICY IF EXISTS`, etc.
4. **Do NOT delete** migration files after folding — they are used for live Supabase runs.
5. After running SQL in Supabase: `NOTIFY pgrst, 'reload schema';`

`database/schema.sql` is the consolidated bootstrap (~72 tables, ~120 enums, hundreds of RPCs). It is **not** a substitute for running individual migrations on production — user runs migration files in Supabase SQL editor.

### 3.2 Code style (user preferences)

- **Minimize scope** — smallest correct diff; don't refactor unrelated code.
- **Match existing conventions** — read surrounding files before adding code.
- **Reuse components** — extend existing abstractions (`DeleteRecordSection`, `ModalPortal`, permission hooks).
- **Don't commit unless asked** — user has explicit git commit rules.
- **Don't create markdown docs unless asked** — this file is an exception (user requested it).
- **Run commands yourself** — real environment with shell access; don't give up after one failure.
- **Code citations** in chat use format: ` ```startLine:endLine:filepath ` on its own line.

### 3.3 Permission pattern

- Module permissions live in `src/lib/permissions/*Permissions.ts`.
- Employee overrides in `employee*Permissions.ts`; defaults in `roleDefaultPermissions.ts`.
- Hooks: `useOrderPermissions()`, `useProductPermissions()`, etc.
- **Executives always bypass** module checks via `isExecutiveUser` in `AppContext`.
- **Destructive actions default to `false`** in employee permission JSON; role defaults grant specific keys (e.g. Agent → `orders.deletion`, Warehouse → `products.deletion`, `materials.deletion`).
- **Real enforcement is server-side:** `SECURITY DEFINER` RPCs + RLS, not just UI hiding.

### 3.4 Soft delete pattern

Used for orders, customers, suppliers, PR/PO/IBR, employees:

- Add `deleted_at TIMESTAMPTZ` column + index.
- Replace blanket `auth_select_*` RLS policy: `auth.uid() IS NOT NULL AND deleted_at IS NULL`.
- Delete = `UPDATE ... SET deleted_at = NOW()` via permission-gated RPC.
- Records kept for history/receipts/audit; hidden from lists/stats.
- Views owned by `postgres` bypass RLS — add explicit `deleted_at IS NULL` in view WHERE clauses.

**Archive (products/materials):** set `status = 'Discontinued'` (+ `is_hidden` for variants). Hidden from lists/counts; still on historical order lines.

### 3.5 Notifications pattern

- **In-app:** `INSERT INTO notifications` via `SECURITY DEFINER` RPCs in `database/notifications_*.sql`.
- **TypeScript:** `src/lib/notifications/notificationsData.ts` calls `supabase.rpc(...)`, then `window.dispatchEvent(new Event('lamtex:notifications-refresh'))`.
- **Catalog:** `src/lib/notifications/notificationCatalog.ts` — settings UI toggles per `event_type`.
- **Multiple executives:** loop all active `employees` where `user_role = 'Executive'` and `auth_user_id IS NOT NULL`.
- **Dedup:** use `array_agg(DISTINCT auth_user_id)` when combining executives + submitter.
- **`notifications.user_id`** = `employees.auth_user_id` (Supabase Auth UUID), not employee row id.
- **Email:** optional second channel via `notifyFetch('/api/notifications/...')` to Render server.
- **Prefs trigger:** `trg_notifications_respect_in_app_preferences` can suppress rows if user disabled event type.

### 3.6 Modal / animation pattern

- Shared motion: `src/components/ui/modalMotion.ts`
- Portal wrapper: `src/components/ui/ModalPortal.tsx` (supports `drawerFromRight` for notifications drawer)
- Body scroll lock + Escape key in modals

### 3.7 Shared delete UI

- `src/components/shared/DeleteRecordSection.tsx` — danger zone card + type-`DELETE` confirmation modal.
- Used on order, customer, supplier, PR, PO, IBR detail pages; employee delete uses it too.

---

## 4. Repository layout (key paths)

```
Lamtex/
├── database/
│   ├── schema.sql              ← canonical DB bootstrap (KEEP IN SYNC)
│   ├── *.sql                   ← per-feature migrations (run on Supabase)
│   └── notifications_*.sql     ← in-app notification RPCs
├── server/
│   ├── app.ts                  ← notify API, link preview proxy, email routes
│   └── email/                  ← HTML email templates
├── api/cron/                   ← Vercel cron (e.g. overdue payments)
├── src/
│   ├── App.tsx                 ← routes
│   ├── store/AppContext.tsx    ← auth, role, permissions, profile hydrate
│   ├── lib/
│   │   ├── supabase.ts
│   │   ├── permissions/        ← permission defs + hooks
│   │   ├── notifications/      ← notificationsData.ts, catalog, prefs
│   │   ├── deletePolicy.ts     ← void proofs, archive helpers
│   │   └── orderCustomerPortal.ts
│   ├── components/
│   │   ├── shared/DeleteRecordSection.tsx
│   │   ├── layout/Topbar.tsx, Sidebar.tsx, NotificationsDrawer.tsx
│   │   └── ui/ModalPortal.tsx
│   └── pages/                  ← one page per major module
├── context/                    ← older feature docs (many modules documented here)
├── security_audit.md           ← comprehensive security checklist
├── security_fixes_report.md    ← what was fixed vs deferred
└── .cursor/rules/schema-sync.mdc
```

---

## 5. Major modules & routes

| Module | List route | Detail / notes |
|--------|-----------|----------------|
| Orders | `/orders` | `/orders/:id` — soft delete, proofs, fulfillment, portal |
| Products | `/products` | category → family → variants |
| Raw materials | `/materials` | category → material detail |
| Production requests | `/production-requests` | creator-or-exec soft delete |
| Purchase orders | `/purchase-orders` | proofs, payments, soft delete |
| Inter-branch requests | `/inter-branch-requests` | both-branch workflow, soft delete |
| Customers | `/customers` | agent-assigned, soft delete |
| Suppliers | `/suppliers` | soft delete |
| Employees | `/employees` | revoke access + soft delete (exec only) |
| Logistics / Trips | `/logistics`, `/trips` | scheduling, driver assignment |
| Warehouse | `/warehouse` | loading, stock adjustments |
| Finance | `/finance` | commissions, payment proofs |
| Chats | `/chats` | realtime, link previews via proxy |
| Settings | `/settings` | branch-scoped company settings |
| Public (no login) | `/order/:token` | customer order portal |

Role-based dashboards: Executive, Agent, Warehouse, Logistics, Driver — see `Sidebar.tsx` for `roles` arrays per nav item.

---

## 6. Security work (completed vs deferred)

See **`security_audit.md`** (full checklist) and **`security_fixes_report.md`** (session report).

### Done (high level)
- Stronger customer order portal tokens (`src/lib/secureToken.ts`)
- DB-side rate limiting for public order RPCs (`database/public_order_rate_limit.sql`)
- Notify API auth via Supabase JWT when `SUPABASE_URL` + `SUPABASE_ANON_KEY` set on Render
- SSRF mitigation for link preview (`server/app.ts`, blocks internal IPs)
- Security headers in `vercel.json`
- RLS self-escalation guards (`database/rls_self_escalation_guard.sql`, employee access control)
- Link preview image proxy (`/api/link-preview-image`, `server/lib/ogImage.ts`)

### Intentionally left as-is (user decision)
- **All notification emails → one dev inbox** (`NOTIFICATIONS_EMAIL_OVERRIDE` in notify server)
- **Login page pre-filled credentials** (`LoginPage.tsx` — quick account select panel for dev)

### Env vars (important)
- `.env` / Vercel: `VITE_SUPABASE_URL`, `VITE_SUPABASE_ANON_KEY`, `CRON_SECRET`, etc.
- Render notify: `SUPABASE_URL`, `SUPABASE_ANON_KEY` for auth; Resend for email
- User changed `CRON_SECRET` in Vercel to match `.env` — must stay in sync

---

## 7. Deletion & archive systems (recent major work)

This was a multi-session effort. Pattern: **hide from lists/stats, keep records for history**.

### 7.1 Orders — soft delete
- **Migration:** `database/order_soft_delete.sql` (replaces hard delete)
- **RPC:** `delete_order(p_order_id)` — permission: `orders.deletion` or executive
- **RLS:** `auth_select_orders` filters `deleted_at IS NULL`
- **View:** `agent_revenue_by_period` also filters deleted orders (DROP + CREATE required on column changes)
- **UI:** bottom danger zone on `OrderDetailPage.tsx`, type DELETE to confirm
- **Customer receipt:** portal link still works (public RPCs are SECURITY DEFINER)
- **Notify:** executive deletes → agent; agent deletes → all executives (`database/notifications_deletions.sql`)

### 7.2 Products
- **Permission:** `products.deletion` — Warehouse default + employee toggle
- **Variants:** archive `Discontinued` + `is_hidden`; hard delete if no order lines
- **Families:** deletable only when **no non-Discontinued variants** remain; archive if on order lines
- **Categories:** hard delete moves families to **Uncategorized**; Uncategorized cannot be deleted
- **Lists:** filter `Discontinued` from counts/grids/stats
- **Migrations:** `database/product_delete.sql` (permission backfill)
- **Notify:** exec → all warehouse; warehouse → all executives

### 7.3 Raw materials
- **Permission:** `materials.deletion` — Warehouse default
- **Archive:** `Discontinued` status; hidden from lists/alerts/stats
- **Migration:** `database/material_delete.sql`

### 7.4 Production requests / Purchase orders / Inter-branch requests
- **Migration:** `database/pr_po_ibr_soft_delete.sql`
- **Columns:** `deleted_at`; PO/IBR also `created_by_auth_user_id`
- **RPCs:** `delete_production_request`, `delete_purchase_order`, `delete_inter_branch_request`
- **Who:** creator OR executive only; any status
- **UI:** `DeleteRecordSection` on detail pages
- **Notify:** exec → creator; creator → executives; IBR also notifies warehouse+logistics at **both branches**

### 7.5 Customers
- **Migration:** `database/customer_soft_delete.sql`
- **RPC:** `delete_customer` — assigned agent OR executive
- **UI:** `CustomerDetailPage.tsx`
- **Notify:** agent add/delete → executives; executive delete → assigned agent

### 7.6 Suppliers
- **Migration:** `database/supplier_soft_delete.sql`
- **RPC:** `delete_supplier` — supplier page access OR executive
- **Caveat:** no denormalized supplier name on POs — deleted supplier shows blank in joins
- **Notify:** all executives except deleting executive

### 7.7 Employees
- **Migration:** `database/employee_access_control.sql`
- **Revoke access:** `access_revoked` flag + `set_employee_access` RPC — blocks login, reversible
- **Delete:** soft delete + revoke via `delete_employee` RPC — executive only, not self
- **Login gate:** `my_access_revoked()` RPC checked in `LoginPage.tsx` and `AppContext.tsx`
- **UI:** App Access card + Delete on `EmployeeDetailPage.tsx` (exec only, not self)
- **Note:** hard DELETE still blocked by commission trigger; soft delete is UPDATE so trigger doesn't fire

### 7.8 Payment voiding (orders — pre-existing, not new)
- **Not a delete** — voids payment **proofs**, not payments directly
- **Migration:** `database/delete_policy_immutability.sql` — `proof_status` value `voided`
- **Code:** `voidOrderProofDocument` in `src/lib/deletePolicy.ts`
- **UI:** Order detail proofs → Void/Remove; recalculates `amount_paid` via `syncOrderPaymentsFromProofs`
- Same pattern for PO proofs in `purchaseOrderProofPayments.ts`

---

## 8. Delete notification migration

**File:** `database/notifications_deletions.sql` (folded into `schema.sql` section 24n-vi)

RPCs: `notify_order_deleted`, `notify_inventory_deleted`, `notify_production_request_deleted`, `notify_purchase_order_deleted`, `notify_inter_branch_request_deleted`, `notify_customer_created`, `notify_customer_deleted`, `notify_supplier_deleted`

TypeScript wrappers at bottom of `notificationsData.ts`. Wired into all delete/create handlers listed above.

---

## 9. SQL migrations to run on Supabase (if not yet applied)

Run each file in Supabase SQL editor, then `NOTIFY pgrst, 'reload schema';`

**Recommended order for deletion/notification session work:**

1. `database/order_soft_delete.sql`
2. `database/product_delete.sql`
3. `database/material_delete.sql`
4. `database/pr_po_ibr_soft_delete.sql`
5. `database/customer_soft_delete.sql`
6. `database/supplier_soft_delete.sql`
7. `database/employee_access_control.sql`
8. `database/notifications_deletions.sql`

**Also needed if not run earlier:**
- `database/delete_policy_immutability.sql` (proof voiding)
- `database/public_order_rate_limit.sql` (+ `_refine.sql`, `_found_fix.sql` if errors)
- `database/chat_last_message_sender.sql`
- Security-related: `database/rls_self_escalation_guard.sql`, `database/employee_access_control.sql`

**Superseded:** `database/order_delete.sql` (hard delete) — replaced by `order_soft_delete.sql`.

---

## 10. Other recent UI/feature work (context)

- **Modal animations:** centralized in `modalMotion.ts` / `ModalPortal.tsx`
- **Notifications drawer:** slide from right (`drawerFromRight`), always mounted for exit animation
- **Chat:** first name in list preview (`chatDisplay.ts`, `chat_last_message_sender.sql` trigger)
- **Link preview images:** server proxy fixes hotlinking (`/api/link-preview-image`)
- **Order customer portal:** better error copy, retry on rate limit
- **Finance:** commission release on order detail; PO proof payments mirror order proofs
- **Employee permissions UI:** toggles for order/product/material deletion keys

---

## 11. Git / uncommitted state (as of handoff)

Many files modified/untracked across deletion work — **not necessarily committed**. Check `git status` before assuming what's deployed. User prefers explicit commit requests only.

Typical touched areas:
- `database/*.sql`, `database/schema.sql`
- `src/pages/*DetailPage.tsx`, permission files, `DeleteRecordSection.tsx`
- `src/lib/notifications/*`, `AppContext.tsx`, `LoginPage.tsx`

---

## 12. Known gotchas for next AI

1. **`CREATE OR REPLACE VIEW` cannot rename columns** — use `DROP VIEW IF EXISTS` then `CREATE VIEW` (hit on `agent_revenue_by_period` during order soft delete).

2. **Blanket RLS policies** — a global loop creates `auth_select_*` with `auth.uid() IS NOT NULL`. Soft-delete migrations must **DROP and replace** with `deleted_at IS NULL` filter. Must run **after** blanket loop in schema.sql ordering.

3. **Views bypass RLS** when owned by postgres — filter soft-deleted rows explicitly in view SQL.

4. **`order_delete.sql` vs soft delete** — UI calls `delete_order` RPC which now soft-deletes.

5. **Product family deletion guard** — count only variants where `status != 'Discontinued'`.

6. **IBR delete notifications** — both requesting AND fulfilling branch warehouse + logistics staff always notified, in addition to exec/creator routing.

7. **Supplier delete** — executives who delete are excluded from notification; other executives still notified.

8. **Employee revoke** — revoked employees still visible in directory with "No access" badge; only `deleted_at` hides from directory.

9. **TypeScript** — `npm run lint` (`tsc --noEmit`) may have pre-existing errors unrelated to current work.

10. **Supabase in browser** — `supabase` is not global in production builds; use app code or RPCs for testing.

11. **Multiple executives** — always fan-out; never assume single executive user.

12. **Customer create notification** — only when **agent** creates (not executive); requires `.insert().select('id').single()` to get new id.

---

## 13. Pending / not yet done (as of this handoff)

- Employee delete/revoke notifications (not requested in notification session)
- "No access" badge on employees **directory list** (only on detail page hero — user may want list too)
- Email notifications for delete events (only in-app bell implemented)
- Remove login credential pre-fill before production
- Remove `NOTIFICATIONS_EMAIL_OVERRIDE` before production
- Forecasts page hidden (`ForecastsPage` commented out in App.tsx)
- Any items still open in `security_audit.md` not marked fixed in `security_fixes_report.md`

---

## 14. How to resume work

1. Read this file + `.cursor/rules/schema-sync.mdc`.
2. Run `git status` and `git diff` to see actual tree state vs this doc.
3. Ask user which SQL migrations they've already run on Supabase.
4. For any DB change: migration file + `schema.sql` sync in same edit batch.
5. For delete/notify features: follow RPC + RLS + UI + `notificationsData.ts` + catalog entry pattern.
6. Test with dev login panel (`LoginPage.tsx`) — default password `Lamtex@2026`, executive + branch accounts.
7. Check Render notify logs if email/auth issues (`https://lamtex-notify.onrender.com`).

---

## 15. Related docs (older but useful)

| File | Contents |
|------|----------|
| `security_audit.md` | Full security checklist |
| `security_fixes_report.md` | Fixed vs deferred security items |
| `COMPLETE_FEATURE_OVERVIEW.md` | Feature inventory (some parts outdated — says "mock data" but app uses Supabase live) |
| `context/*.md` | Per-feature implementation notes (warehouse, logistics, orders, chat, etc.) |
| `specs/specs.md`, `specs/agents.md` | Product specs |

---

## 16. Conversation transcript

Full prior agent conversation (modal animations → security → deletions → notifications):

`C:\Users\asus\.cursor\projects\c-Users-asus-Desktop-Lamtex\agent-transcripts\c8db5923-8655-443b-b36a-b5df7a8ac1e4\c8db5923-8655-443b-b36a-b5df7a8ac1e4.jsonl`

Search keywords: `soft delete`, `DeleteRecordSection`, `notifications_deletions`, `employee_access_control`, `order_soft_delete`, `voidOrderProofDocument`.

---

*End of restore document. Update this file when major architectural decisions or migration batches change.*
