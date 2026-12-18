# Page usage report

Surveyed 12/11/2026, 8:45:20 PM against http://localhost:3000, signed in as executive@lamtex.com, branch Manila.
Each mean is 5 measured runs after 1 discarded warmup. Wall time starts at navigation or the role switch and stops when no “Loading…” text is visible and Supabase has been quiet for 1200 ms (open cap 45s, all-time cap 90s). A star on a run means it hit that cap.
The all-time figure is the refetch after every visible date control on that page was set to All time. It is not a second cold navigation. “no refetch” means that click started no Supabase calls, so it is not counted as a load. Pages with no date control have no all-time row.
Role overviews other than Executive are opened with the role switch and are timed only after that overview’s own tables respond. A reload returns the session to Executive.
Page calls leave out the repeated shell reads (employee, role, permissions, notifications, branches).
API calls are Supabase REST and storage requests. Auth token calls are omitted. Record ids in filters are written as `{id}`. “Capped” means a response came back with at least 1,000 rows, which is the usual PostgREST page size, so the page may be missing rows.
This run saves each read and reuses that copy for 2 minutes. The mean is those later loads. The first load of each page is listed separately and is not in the mean. Refresh, save, delete, and logout drop the saved copies. Notifications, chat, and RPC calls are never saved. The earlier numbers, from loads that always downloaded, are still in usage_report.md.

Retried 12/11/2026, 8:52:22 PM: Orders, Agent analytics.
## Summary

| Page | Path | How opened | Mean open | Calls | Page calls | Transfer | All-time refetch | All-time calls |
| --- | --- | --- | ---: | ---: | ---: | ---: | ---: | ---: |
| Orders | /orders | reload | 922 ms | 2.0 | 0.0 | 47.9 KB | 1.33 s | 0.0 |
| Agent analytics | /agents | reload | 877 ms | 2.0 | 0.0 | 47.9 KB | 1.29 s | 0.0 |
| Finance | /finance | reload | 1.29 s | 6.0 | 4.0 | 47.9 KB | no refetch | 0 |
| Logistics | /logistics | reload | 1.17 s | 2.4 | 0.0 | 48.0 KB | no refetch | 0 |
| Products | /products | reload | 963 ms | 12.0 | 10.0 | 208.9 KB | — | — |
| Executive overview | / | reload | 1.57 s | 4.0 | 2.0 | 47.9 KB | 950 ms | 1.0 |
| Warehouse | /warehouse | reload | 895 ms | 2.0 | 0.0 | 47.9 KB | — | — |
| Reports | /reports | reload | 1.26 s | 6.6 | 4.6 | 75.4 KB | 867 ms | 2.0 |
| Audit log | /audit | reload | 846 ms | 2.0 | 0.0 | 47.9 KB | — | — |
| Purchase requests | /purchase-requests | reload | 842 ms | 2.0 | 0.0 | 47.9 KB | — | — |
| Settings | /settings | reload | 755 ms | 2.0 | 0.0 | 47.9 KB | — | — |

## Pages

## Executive overview

Path `/`. Role Executive. Opened by reload.
Date controls set to All time: Last 30 days.

### Default filters, first download

This first load is not in the mean. Wall time **1.50 s**, 17 Supabase calls, 61.7 KB.

### All time, first download

This first load is not in the mean. Wall time **1.15 s**, 9 Supabase calls, 632.2 KB.

### Default filters

Mean wall time **1.57 s** (min 1.12 s, max 2.40 s). Runs: 1.12 s (43 saved), 2.40 s (43 saved), 1.42 s (43 saved), 1.41 s (43 saved), 1.49 s (43 saved).
Mean Supabase calls **4.0**. Mean transfer **47.9 KB**.

| Calls/run | Mean time | Mean size | Rows | Capped | Status | API call | Select |
| ---: | ---: | ---: | ---: | --- | --- | --- | --- |
| 2.0 | 407 ms | 2 B | — | no | 200 | POST rpc/process_newly_overdue_orders?body={} | — |
| 1.0 | 553 ms | 47.9 KB | 50 | no | 200 | GET notifications?limit=50&order=created_at.desc&user_id=eq.{id} | id,user_id,category,title,message,urgent,read,action_url,action_label,branch_id,metadata,event_type,created_at |
| 1.0 | 530 ms | 5 B | 1 | no | 200 | POST rpc/my_access_revoked?body={} | — |

### All time

Mean wall time **950 ms** (min 847 ms, max 1.05 s). Runs: 978 ms, 930 ms, 847 ms, 1.05 s, 940 ms.
Mean Supabase calls **1.0**. Mean transfer **2 B**.

| Calls/run | Mean time | Mean size | Rows | Capped | Status | API call | Select |
| ---: | ---: | ---: | ---: | --- | --- | --- | --- |
| 1.0 | 332 ms | 2 B | — | no | 200 | POST rpc/process_newly_overdue_orders?body={} | — |

## Orders

Path `/orders`. Role Executive. Opened by reload.
Date controls set to All time: Last 30 days.

### Default filters, first download

This first load is not in the mean. Wall time **2.05 s**, 5 Supabase calls, 48.0 KB.

### All time, first download

This first load is not in the mean. Wall time **4.10 s**, 9 Supabase calls, 378.1 KB.

### Default filters

Mean wall time **922 ms** (min 728 ms, max 1.19 s). Runs: 760 ms (7 saved), 1.17 s (7 saved), 769 ms (7 saved), 1.19 s (7 saved), 728 ms (7 saved).
Mean Supabase calls **2.0**. Mean transfer **47.9 KB**.

| Calls/run | Mean time | Mean size | Rows | Capped | Status | API call | Select |
| ---: | ---: | ---: | ---: | --- | --- | --- | --- |
| 1.0 | 391 ms | 5 B | 1 | no | 200 | POST rpc/my_access_revoked?body={} | — |
| 1.0 | 330 ms | 47.9 KB | 50 | no | 200 | GET notifications?limit=50&order=created_at.desc&user_id=eq.{id} | id,user_id,category,title,message,urgent,read,action_url,action_label,branch_id,metadata,event_type,created_at |

### All time

Mean wall time **1.33 s** (min 1.32 s, max 1.34 s). Runs: 1.32 s (11 saved), 1.33 s (11 saved), 1.32 s (11 saved), 1.32 s (11 saved), 1.34 s (11 saved).
Mean Supabase calls **0.0**. Mean transfer **0 B**.

| Calls/run | Mean time | Mean size | Rows | Capped | Status | API call | Select |
| ---: | ---: | ---: | ---: | --- | --- | --- | --- |
| 0 | — | — | — | no | — | No Supabase data calls | — |

## Products

Path `/products`. Role Executive. Opened by reload.

### Default filters, first download

This first load is not in the mean. Wall time **2.36 s**, 14 Supabase calls, 239.3 KB.

### Default filters

Mean wall time **963 ms** (min 852 ms, max 1.19 s). Runs: 924 ms (6 saved), 975 ms (6 saved), 873 ms (6 saved), 1.19 s (5 saved), 852 ms (5 saved).
Mean Supabase calls **12.0**. Mean transfer **208.9 KB**.

| Calls/run | Mean time | Mean size | Rows | Capped | Status | API call | Select |
| ---: | ---: | ---: | ---: | --- | --- | --- | --- |
| 1.0 | 360 ms | 47.9 KB | 50 | no | 200 | GET notifications?limit=50&order=created_at.desc&user_id=eq.{id} | id,user_id,category,title,message,urgent,read,action_url,action_label,branch_id,metadata,event_type,created_at |
| 1.0 | 355 ms | 5 B | 1 | no | 200 | POST rpc/my_access_revoked?body={} | — |
| 1.0 | 1 ms | 61.2 KB | — | no | 200 | GET storage/object/public/images/product-images/garden-hose.webp | — |
| 1.0 | 0 ms | 9.0 KB | — | no | 200 | GET storage/object/public/images/product-images/ball-valve.webp | — |
| 1.0 | 0 ms | 4.6 KB | — | no | 200 | GET storage/object/public/images/product-images/junction-box.webp | — |
| 1.0 | 0 ms | 8.8 KB | — | no | 200 | GET storage/object/public/images/product-images/sanitary-pipe.webp | — |
| 1.0 | 0 ms | 5.8 KB | — | no | 200 | GET storage/object/public/images/product-images/coupling.webp | — |
| 1.0 | 0 ms | 3.8 KB | — | no | 200 | GET storage/object/public/images/product-images/tee-pipe.webp | — |
| 1.0 | 0 ms | 13.5 KB | — | no | 200 | GET storage/object/public/images/product-images/electric-conduit-pipe.webp | — |
| 1.0 | 0 ms | 22.1 KB | — | no | 200 | GET storage/object/public/images/product-images/pressure-line-pipe.webp | — |
| 1.0 | 0 ms | 29.0 KB | — | no | 200 | GET storage/object/public/images/product-images/in-house-pipe.webp | — |
| 1.0 | 0 ms | 3.3 KB | — | no | 200 | GET storage/object/public/images/product-images/elbow-pipe.webp | — |

## Logistics

Path `/logistics`. Role Executive. Opened by reload.
Date controls set to All time: Last 365 days.

### Default filters, first download

This first load is not in the mean. Wall time **4.43 s**, 19 Supabase calls, 478.9 KB.

### All time, first download

No Supabase calls started, and no saved response was reused.

### Default filters

Mean wall time **1.17 s** (min 1.04 s, max 1.32 s). Runs: 1.32 s (30 saved), 1.11 s (30 saved), 1.04 s (29 saved), 1.31 s (27 saved), 1.08 s (29 saved).
Mean Supabase calls **2.4**. Mean transfer **48.0 KB**.

| Calls/run | Mean time | Mean size | Rows | Capped | Status | API call | Select |
| ---: | ---: | ---: | ---: | --- | --- | --- | --- |
| 1.0 | 358 ms | 47.9 KB | 50 | no | 200 | GET notifications?limit=50&order=created_at.desc&user_id=eq.{id} | id,user_id,category,title,message,urgent,read,action_url,action_label,branch_id,metadata,event_type,created_at |
| 1.0 | 353 ms | 5 B | 1 | no | 200 | POST rpc/my_access_revoked?body={} | — |
| 0.2 | 322 ms | 310 B | 4 | no | 200 | GET branches?is_active=eq.true&order=name.asc | id,name,code |
| 0.2 | 240 ms | 156 B | 1 | no | 200 | GET employees?auth_user_id=eq.{id} | id,employee_name,user_role,role,branches(name) |

### All time

The date control was set to All time and no new Supabase calls started.

## Warehouse

Path `/warehouse`. Role Executive. Opened by reload.

### Default filters, first download

This first load is not in the mean. Wall time **3.15 s**, 10 Supabase calls, 80.9 KB.

### Default filters

Mean wall time **895 ms** (min 758 ms, max 1.09 s). Runs: 1.05 s (18 saved), 1.09 s (18 saved), 767 ms (18 saved), 758 ms (18 saved), 806 ms (18 saved).
Mean Supabase calls **2.0**. Mean transfer **47.9 KB**.

| Calls/run | Mean time | Mean size | Rows | Capped | Status | API call | Select |
| ---: | ---: | ---: | ---: | --- | --- | --- | --- |
| 1.0 | 339 ms | 5 B | 1 | no | 200 | POST rpc/my_access_revoked?body={} | — |
| 1.0 | 338 ms | 47.9 KB | 50 | no | 200 | GET notifications?limit=50&order=created_at.desc&user_id=eq.{id} | id,user_id,category,title,message,urgent,read,action_url,action_label,branch_id,metadata,event_type,created_at |

## Finance

Path `/finance`. Role Executive. Opened by reload.
Date controls set to All time: Last 30 days.

### Default filters, first download

This first load is not in the mean. Wall time **9.53 s**, 33 Supabase calls, 1.09 MB.

### All time, first download

No Supabase calls started, and no saved response was reused.

### Default filters

Mean wall time **1.29 s** (min 1.15 s, max 1.51 s). Runs: 1.29 s (54 saved), 1.17 s (34 saved), 1.33 s (34 saved), 1.51 s (34 saved), 1.15 s (34 saved).
Mean Supabase calls **6.0**. Mean transfer **47.9 KB**.

| Calls/run | Mean time | Mean size | Rows | Capped | Status | API call | Select |
| ---: | ---: | ---: | ---: | --- | --- | --- | --- |
| 4.0 | 326 ms | 2 B | — | no | 200 | POST rpc/process_newly_overdue_orders?body={} | — |
| 1.0 | 333 ms | 5 B | 1 | no | 200 | POST rpc/my_access_revoked?body={} | — |
| 1.0 | 331 ms | 47.9 KB | 50 | no | 200 | GET notifications?limit=50&order=created_at.desc&user_id=eq.{id} | id,user_id,category,title,message,urgent,read,action_url,action_label,branch_id,metadata,event_type,created_at |

### All time

The date control was set to All time and no new Supabase calls started.

## Agent analytics

Path `/agents`. Role Executive. Opened by reload.
Date controls set to All time: Last 30 days.

### Default filters, first download

This first load is not in the mean. Wall time **2.36 s**, 17 Supabase calls, 53.6 KB.

### All time, first download

This first load is not in the mean. Wall time **9.94 s**, 40 Supabase calls, 1.49 MB.

### Default filters

Mean wall time **877 ms** (min 701 ms, max 1.02 s). Runs: 701 ms (32 saved), 1.02 s (32 saved), 902 ms (32 saved), 954 ms (32 saved), 812 ms (32 saved).
Mean Supabase calls **2.0**. Mean transfer **47.9 KB**.

| Calls/run | Mean time | Mean size | Rows | Capped | Status | API call | Select |
| ---: | ---: | ---: | ---: | --- | --- | --- | --- |
| 1.0 | 295 ms | 47.9 KB | 50 | no | 200 | GET notifications?limit=50&order=created_at.desc&user_id=eq.{id} | id,user_id,category,title,message,urgent,read,action_url,action_label,branch_id,metadata,event_type,created_at |
| 1.0 | 291 ms | 5 B | 1 | no | 200 | POST rpc/my_access_revoked?body={} | — |

### All time

Mean wall time **1.29 s** (min 1.21 s, max 1.40 s). Runs: 1.38 s (46 saved), 1.40 s (46 saved), 1.23 s (46 saved), 1.23 s (46 saved), 1.21 s (46 saved).
Mean Supabase calls **0.0**. Mean transfer **0 B**.

| Calls/run | Mean time | Mean size | Rows | Capped | Status | API call | Select |
| ---: | ---: | ---: | ---: | --- | --- | --- | --- |
| 0 | — | — | — | no | — | No Supabase data calls | — |

## Reports

Path `/reports`. Role Executive. Opened by reload.
Date controls set to All time: Last 180 days.

### Default filters, first download

This first load is not in the mean. Wall time **10.6 s**, 90 Supabase calls, 3.34 MB.

### All time, first download

This first load is not in the mean. Wall time **3.75 s**, 31 Supabase calls, 1.81 MB.

### Default filters

Mean wall time **1.26 s** (min 1.17 s, max 1.42 s). Runs: 1.31 s (246 saved), 1.21 s (258 saved), 1.17 s (258 saved), 1.42 s (259 saved), 1.20 s (259 saved).
Mean Supabase calls **6.6**. Mean transfer **75.4 KB**.

| Calls/run | Mean time | Mean size | Rows | Capped | Status | API call | Select |
| ---: | ---: | ---: | ---: | --- | --- | --- | --- |
| 4.0 | 298 ms | 2 B | — | no | 200 | POST rpc/process_newly_overdue_orders?body={} | — |
| 1.0 | 296 ms | 5 B | 1 | no | 200 | POST rpc/my_access_revoked?body={} | — |
| 1.0 | 296 ms | 47.9 KB | 50 | no | 200 | GET notifications?limit=50&order=created_at.desc&user_id=eq.{id} | id,user_id,category,title,message,urgent,read,action_url,action_label,branch_id,metadata,event_type,created_at |
| 0.2 | 370 ms | 137.3 KB | 728 | no | 200 | GET order_proof_documents?type=eq.payment | payment_cash_amount,payment_credit_amount,payment_adjustment,notes,commission_paid_at,orders(customers(client_type)) |
| 0.2 | 363 ms | 0 B | — | no | 200 | HEAD order_proof_documents?status=eq.pending&type=eq.payment | id |
| 0.2 | 361 ms | 2 B | — | no | 200 | GET payment_transactions?paid_at=gte.2026-11-30T16:00:00.000Z&paid_at=lt.2026-12-31T16:00:00.000Z&status=eq.completed | total_paid,paid_at,status |

### All time

Mean wall time **867 ms** (min 703 ms, max 1.09 s). Runs: 703 ms, 865 ms, 840 ms, 836 ms, 1.09 s.
Mean Supabase calls **2.0**. Mean transfer **4 B**.

| Calls/run | Mean time | Mean size | Rows | Capped | Status | API call | Select |
| ---: | ---: | ---: | ---: | --- | --- | --- | --- |
| 2.0 | 421 ms | 2 B | — | no | 200 | POST rpc/process_newly_overdue_orders?body={} | — |

## Settings

Path `/settings`. Role Executive. Opened by reload.

### Default filters, first download

This first load is not in the mean. Wall time **1.42 s**, 3 Supabase calls, 48.1 KB.

### Default filters

Mean wall time **755 ms** (min 588 ms, max 940 ms). Runs: 840 ms (3 saved), 658 ms (3 saved), 940 ms (3 saved), 588 ms (3 saved), 751 ms (3 saved).
Mean Supabase calls **2.0**. Mean transfer **47.9 KB**.

| Calls/run | Mean time | Mean size | Rows | Capped | Status | API call | Select |
| ---: | ---: | ---: | ---: | --- | --- | --- | --- |
| 1.0 | 321 ms | 47.9 KB | 50 | no | 200 | GET notifications?limit=50&order=created_at.desc&user_id=eq.{id} | id,user_id,category,title,message,urgent,read,action_url,action_label,branch_id,metadata,event_type,created_at |
| 1.0 | 315 ms | 5 B | 1 | no | 200 | POST rpc/my_access_revoked?body={} | — |

## Audit log

Path `/audit`. Role Executive. Opened by reload.

### Default filters, first download

This first load is not in the mean. Wall time **691 ms**, 2 Supabase calls, 47.9 KB.

### Default filters

Mean wall time **846 ms** (min 590 ms, max 1.25 s). Runs: 590 ms (2 saved), 779 ms (2 saved), 942 ms (2 saved), 1.25 s (2 saved), 667 ms (2 saved).
Mean Supabase calls **2.0**. Mean transfer **47.9 KB**.

| Calls/run | Mean time | Mean size | Rows | Capped | Status | API call | Select |
| ---: | ---: | ---: | ---: | --- | --- | --- | --- |
| 1.0 | 362 ms | 47.9 KB | 50 | no | 200 | GET notifications?limit=50&order=created_at.desc&user_id=eq.{id} | id,user_id,category,title,message,urgent,read,action_url,action_label,branch_id,metadata,event_type,created_at |
| 1.0 | 340 ms | 5 B | 1 | no | 200 | POST rpc/my_access_revoked?body={} | — |

## Purchase requests

Path `/purchase-requests`. Role Executive. Opened by reload.

### Default filters, first download

This first load is not in the mean. Wall time **1.03 s**, 2 Supabase calls, 47.9 KB.

### Default filters

Mean wall time **842 ms** (min 668 ms, max 1.03 s). Runs: 759 ms (2 saved), 1.03 s (2 saved), 668 ms (2 saved), 1.00 s (2 saved), 754 ms (2 saved).
Mean Supabase calls **2.0**. Mean transfer **47.9 KB**.

| Calls/run | Mean time | Mean size | Rows | Capped | Status | API call | Select |
| ---: | ---: | ---: | ---: | --- | --- | --- | --- |
| 1.0 | 354 ms | 47.9 KB | 50 | no | 200 | GET notifications?limit=50&order=created_at.desc&user_id=eq.{id} | id,user_id,category,title,message,urgent,read,action_url,action_label,branch_id,metadata,event_type,created_at |
| 1.0 | 354 ms | 5 B | 1 | no | 200 | POST rpc/my_access_revoked?body={} | — |

