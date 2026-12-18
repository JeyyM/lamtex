# Page usage report

Surveyed 12/11/2026, 9:29:30 PM against http://localhost:3000, signed in as executive@lamtex.com, branch Manila.
Each mean is 5 measured runs after 1 discarded warmup. Wall time starts at navigation or the role switch and stops when no “Loading…” text is visible and Supabase has been quiet for 1200 ms (open cap 45s, all-time cap 90s). A star on a run means it hit that cap.
The all-time figure is the refetch after every visible date control on that page was set to All time. It is not a second cold navigation. “no refetch” means that click started no Supabase calls, so it is not counted as a load. Pages with no date control have no all-time row.
Role overviews other than Executive are opened with the role switch and are timed only after that overview’s own tables respond. A reload returns the session to Executive.
Page calls leave out the repeated shell reads (employee, role, permissions, notifications, branches).
API calls are Supabase REST and storage requests. Auth token calls are omitted. Record ids in filters are written as `{id}`. “Capped” means a response came back with at least 1,000 rows, which is the usual PostgREST page size, so the page may be missing rows.
This run shows the saved screen, then always asks the server again. The clock stops only after that recheck is quiet, so the mean is the fresh answer, not the moment the saved numbers first appear. Permission tables, the branch list, and the signed-in employee can be reused for five minutes. Other reads are downloaded again. The always-download numbers remain in usage_report.md. The two-minute reuse numbers remain in usage_report_cache.md.

## Summary

| Page | Path | How opened | Mean open | Calls | Page calls | Transfer | All-time refetch | All-time calls |
| --- | --- | --- | ---: | ---: | ---: | ---: | ---: | ---: |
| Reports | /reports | reload | 11.7 s | 133.4 | 129.0 | 5.30 MB | 11.7 s | 132.0 |
| Agent analytics | /agents | reload | 2.64 s | 17.0 | 14.0 | 53.6 KB | 11.2 s | 46.0 |
| Finance | /finance | reload | 9.43 s | 31.0 | 29.0 | 1.09 MB | no refetch | 0 |
| Agent overview | / | role switch | 2.37 s | 22.2 | 21.0 | 47.1 KB | 5.89 s | 37.2 |
| Customer detail | /customers/8b646f4a-7336-4aa5-bc09-2adb2b8b7f89 | reload | 4.80 s | 20.0 | 16.0 | 68.3 KB | — | — |
| Logistics | /logistics | reload | 4.48 s | 30.0 | 26.0 | 518.8 KB | no refetch | 0 |
| Order detail | /orders/1873337f-288e-4282-8660-e773b10e1e10 | reload | 4.35 s | 19.0 | 17.0 | 79.3 KB | — | — |
| Orders | /orders | reload | 1.51 s | 4.0 | 2.0 | 47.9 KB | 4.12 s | 10.0 |
| Inter-branch request detail | /inter-branch-requests/064c5a2d-9ac0-4522-81e9-758e490af878 | reload | 3.66 s | 15.0 | 13.0 | 50.8 KB | — | — |
| Chats | /chats | reload | 3.40 s | 17.0 | 11.0 | 83.9 KB | — | — |
| Warehouse overview | / | role switch | 1.86 s | 21.0 | 21.0 | 351.3 KB | 3.30 s | 0.6 |
| Warehouse | /warehouse | reload | 3.10 s | 16.0 | 14.0 | 113.8 KB | — | — |
| Employee detail | /employees/0a443ceb-5405-4b20-93ac-449703316147 | reload | 3.07 s | 37.0 | 31.0 | 153.7 KB | — | — |
| Trips | /trips | reload | 2.86 s | 12.0 | 10.0 | 502.1 KB | — | — |
| Product category | /products/category/m-hdpe-pipes | reload | 2.28 s | 11.0 | 9.0 | 142.2 KB | — | — |
| Employees | /employees | reload | 2.24 s | 28.0 | 24.0 | 618.0 KB | — | — |
| Raw materials | /materials | reload | 2.00 s | 14.8 | 12.8 | 405.2 KB | — | — |
| Purchase order detail | /purchase-orders/698225a5-c8e5-4c05-91f4-18c9c2c6bc2c | reload | 1.98 s | 15.0 | 13.0 | 174.4 KB | — | — |
| Customers | /customers | reload | 1.94 s | 8.0 | 4.0 | 334.4 KB | — | — |
| Production request detail | /production-requests/efb1e21c-dc09-4c16-90cb-cf010dd2c42a | reload | 1.76 s | 8.0 | 6.0 | 50.6 KB | — | — |
| Suppliers | /suppliers | reload | 1.68 s | 5.0 | 3.0 | 210.2 KB | — | — |
| Executive overview | / | reload | 2.39 s | 24.0 | 22.0 | 334.4 KB | 1.67 s | 21.0 |
| Material category | /materials/category/m-pvc-resin | reload | 1.58 s | 9.0 | 7.0 | 218.4 KB | — | — |
| Material detail | /materials/045b9b6f-0818-4653-9bed-c0e15d402ffe | reload | 1.44 s | 11.0 | 9.0 | 120.1 KB | — | — |
| Products | /products | reload | 1.40 s | 16.0 | 14.0 | 269.6 KB | — | — |
| Settings | /settings | reload | 1.37 s | 3.0 | 1.0 | 48.1 KB | — | — |
| Supplier detail | /suppliers/358a72da-1f4d-4f36-b37d-b2c9788d5e1c | reload | 1.37 s | 6.0 | 4.0 | 52.4 KB | — | — |
| Production requests | /production-requests | reload | 1.36 s | 4.0 | 2.0 | 88.9 KB | no refetch | 0 |
| Inter-branch requests | /inter-branch-requests | reload | 1.35 s | 4.0 | 2.0 | 59.7 KB | no refetch | 0 |
| Logistics overview | / | role switch | 792 ms | 7.4 | 7.0 | 378.8 KB | 1.30 s | 5.0 |
| Purchase orders | /purchase-orders | reload | 1.30 s | 4.0 | 2.0 | 142.2 KB | no refetch | 0 |
| Driver overview | / | role switch | 1.17 s | 3.2 | 2.0 | 9.7 KB | no refetch | 0 |
| Product family | /products/category/m-pressure-line/family/024dff19-6f86-4348-90aa-40b977a3f6f5 | reload | 2.51 s | 11.0 | 8.6 | 170.8 KB | 898 ms | 1.0 |
| Purchase requests | /purchase-requests | reload | 834 ms | 2.0 | 0.0 | 47.9 KB | — | — |
| Audit log | /audit | reload | 831 ms | 2.0 | 0.0 | 47.9 KB | — | — |

## Pages

## Executive overview

Path `/`. Role Executive. Opened by reload.
Date controls set to All time: Last 30 days.

### Default filters

Mean wall time **2.39 s** (min 1.90 s, max 2.90 s). Runs: 2.12 s (2 saved), 2.43 s (2 saved), 1.90 s (2 saved), 2.62 s (2 saved), 2.90 s (2 saved).
Mean Supabase calls **24.0**. Mean transfer **334.4 KB**.

| Calls/run | Mean time | Mean size | Rows | Capped | Status | API call | Select |
| ---: | ---: | ---: | ---: | --- | --- | --- | --- |
| 1.0 | 541 ms | 67 B | 1 | no | 200 | GET product_variants?id=in.({id}) | id,cost_price |
| 1.0 | 477 ms | 10.8 KB | 85 | no | 200 | GET orders?balance_due=gt.0&branch_id=eq.{id}&status=in.(Approved,Scheduled,Loading,Packed,Ready,In Transit,Partially Fulfilled,Delivered,Completed) | balance_due,actual_delivery,payment_terms,payment_status,status |
| 1.0 | 470 ms | 0 B | — | no | 200 | HEAD order_proof_documents?status=eq.pending&type=eq.payment | id |
| 1.0 | 466 ms | 668 B | 1 | no | 200 | GET orders?branch_id=eq.{id}&limit=50&order=order_date.asc&status=eq.Pending | id,order_number,customer_id,customer_name,agent_id,agent_name,branch_id,status,order_date,required_date,total_amount,discount_percent,discount_amount,branches(name),order_line_ite… |
| 1.0 | 464 ms | 2 B | — | no | 200 | GET orders?branch_id=eq.{id}&order_date=gte.2026-11-12&order_date=lte.2026-12-11&status=in.(Approved,Scheduled,Loading,Packed,Ready,In Transit,Delivered,Completed) | order_date,total_amount,status,branch_id |
| 1.0 | 463 ms | 32.4 KB | 314 | no | 200 | GET orders?balance_due=gt.0 | branch_id,balance_due,payment_status |
| 1.0 | 462 ms | 2 B | — | no | 200 | GET orders?order_date=gte.2026-11-12&order_date=lte.2026-12-11&status=in.(Approved,Scheduled,Loading,Packed,Ready,In Transit,Delivered,Completed) | branch_id,total_amount,status,order_date |
| 1.0 | 460 ms | 2 B | — | no | 200 | GET order_line_items?limit=1000&orders.branch_id=eq.{id}&orders.order_date=gte.2026-11-12&orders.order_date=lte.2026-12-11&orders.status=in.(Approved,Scheduled,Loading,Packed,Ready,In Transit,Delivered,Completed) | quantity,line_total,variant_id,orders!inner(branch_id,status,order_date),product_variants(product_id,products(id,name,branch,product_categories(name,slug))) |
| 1.0 | 457 ms | 123 B | 1 | no | 200 | GET orders?branch_id=eq.{id}&order_date=gte.2026-10-13&order_date=lte.2026-11-11&status=in.(Approved,Scheduled,Loading,Packed,Ready,In Transit,Delivered,Completed) | order_date,total_amount,status,branch_id |
| 1.0 | 452 ms | 2 B | — | no | 200 | GET payment_transactions?paid_at=gte.2026-11-11T16:00:00.000Z&paid_at=lt.2026-12-11T16:00:00.000Z&status=eq.completed | total_paid,paid_at,status |
| 1.0 | 450 ms | 2 B | — | no | 200 | GET orders?branch_id=eq.{id}&limit=1000&order_date=gte.2026-11-12&order_date=lte.2026-12-11&status=in.(Approved,Scheduled,Loading,Packed,Ready,In Transit,Delivered,Completed) | agent_id,agent_name,total_amount,status,order_date,branch_id,branches(name) |
| 1.0 | 450 ms | 137.3 KB | 728 | no | 200 | GET order_proof_documents?type=eq.payment | payment_cash_amount,payment_credit_amount,payment_adjustment,notes,commission_paid_at,orders(customers(client_type)) |
| 1.0 | 450 ms | 869 B | 2 | no | 200 | GET purchase_orders?branch_id=eq.{id}&limit=5&order=order_date.asc&status=eq.Requested | id,po_number,order_date,expected_delivery_date,total_amount,branch_id,branches:branches!branch_id(name),suppliers(id,name),purchase_order_items(id) |
| 1.0 | 448 ms | 89.4 KB | 142 | no | 200 | GET product_variants?is_hidden=eq.false&limit=500&reorder_point=gt.0 | id,sku,size,total_stock,reorder_point,safety_stock,branch,product_variant_stock(branch_id,quantity,branches(name)),products(id,name,is_hidden,product_categories(slug)) |
| 1.0 | 444 ms | 2 B | — | no | 200 | POST rpc/process_newly_overdue_orders?body={} | — |
| 1.0 | 442 ms | 13.5 KB | 50 | no | 200 | GET raw_materials?limit=50&order=total_stock.asc&reorder_point=gt.0 | id,name,sku,unit_of_measure,total_stock,reorder_point,safety_stock,monthly_consumption,primary_supplier,status |
| 1.0 | 442 ms | 728 B | 2 | no | 200 | GET inter_branch_requests?limit=5&or=(requesting_branch_id.eq.{id},fulfilling_branch_id.eq.{id})&order=created_at.desc&status=eq.Pending | id,ibr_number,created_by,created_at,scheduled_departure_date,requesting_branch_id,fulfilling_branch_id,req_br:branches!requesting_branch_id(name),ful_br:branches!fulfilling_branch… |
| 1.0 | 439 ms | 2 B | — | no | 200 | GET trips?branch_id=eq.{id}&scheduled_date=gte.2026-11-12&scheduled_date=lte.2026-12-11 | id,status,scheduled_date,branch_id,actual_arrival,eta,delay_reason |
| 1.0 | 439 ms | 2 B | — | no | 200 | GET orders?branch_id=eq.{id}&customer_id=not.is.null&limit=1000&order_date=gte.2026-11-12&order_date=lte.2026-12-11&status=in.(Approved,Scheduled,Loading,Packed,Ready,In Transit,Delivered,Completed) | customer_id,customer_name,total_amount,status,order_date,branch_id |
| 1.0 | 427 ms | 654 B | 2 | no | 200 | GET production_requests?branch_id=eq.{id}&limit=5&order=request_date.asc&status=eq.Requested | id,pr_number,request_date,expected_completion_date,created_by,branch_id,branches:branches!branch_id(name),production_request_items(id) |
| 1.0 | 423 ms | 2 B | — | no | 200 | GET orders?branch_id=eq.{id}&order_date=gte.2026-11-12&order_date=lte.2026-12-11&status=in.(Approved,Scheduled,Loading,Packed,Ready,In Transit,Delivered,Completed) | order_date,total_amount,status |
| 1.0 | 412 ms | 2 B | — | no | 200 | GET payment_transactions?paid_at=gte.2026-11-30T16:00:00.000Z&paid_at=lt.2026-12-31T16:00:00.000Z&status=eq.completed | total_paid,paid_at,status |
| 1.0 | 397 ms | 47.9 KB | 50 | no | 200 | GET notifications?limit=50&order=created_at.desc&user_id=eq.{id} | id,user_id,category,title,message,urgent,read,action_url,action_label,branch_id,metadata,event_type,created_at |
| 1.0 | 365 ms | 5 B | 1 | no | 200 | POST rpc/my_access_revoked?body={} | — |

### All time

Mean wall time **1.67 s** (min 1.47 s, max 1.92 s). Runs: 1.47 s, 1.48 s, 1.57 s, 1.92 s, 1.90 s.
Mean Supabase calls **21.0**. Mean transfer **918.6 KB**.

| Calls/run | Mean time | Mean size | Rows | Capped | Status | API call | Select |
| ---: | ---: | ---: | ---: | --- | --- | --- | --- |
| 1.0 | 652 ms | 295.7 KB | 644 | no | 200 | GET order_line_items?limit=1000&orders.branch_id=eq.{id}&orders.order_date=gte.2020-01-01&orders.order_date=lte.2026-12-11&orders.status=in.(Approved,Scheduled,Loading,Packed,Ready,In Transit,Delivered,Completed) | quantity,line_total,variant_id,orders!inner(branch_id,status,order_date),product_variants(product_id,products(id,name,branch,product_categories(name,slug))) |
| 1.0 | 544 ms | 56.6 KB | 249 | no | 200 | GET orders?branch_id=eq.{id}&customer_id=not.is.null&limit=1000&order_date=gte.2020-01-01&order_date=lte.2026-12-11&status=in.(Approved,Scheduled,Loading,Packed,Ready,In Transit,Delivered,Completed) | customer_id,customer_name,total_amount,status,order_date,branch_id |
| 1.0 | 540 ms | 668 B | 1 | no | 200 | GET orders?branch_id=eq.{id}&limit=50&order=order_date.asc&status=eq.Pending | id,order_number,customer_id,customer_name,agent_id,agent_name,branch_id,status,order_date,required_date,total_amount,discount_percent,discount_amount,branches(name),order_line_ite… |
| 1.0 | 538 ms | 137.3 KB | 728 | no | 200 | GET order_proof_documents?type=eq.payment | payment_cash_amount,payment_credit_amount,payment_adjustment,notes,commission_paid_at,orders(customers(client_type)) |
| 1.0 | 534 ms | 0 B | — | no | 200 | HEAD order_proof_documents?status=eq.pending&type=eq.payment | id |
| 1.0 | 525 ms | 58.8 KB | 249 | no | 200 | GET orders?branch_id=eq.{id}&limit=1000&order_date=gte.2020-01-01&order_date=lte.2026-12-11&status=in.(Approved,Scheduled,Loading,Packed,Ready,In Transit,Delivered,Completed) | agent_id,agent_name,total_amount,status,order_date,branch_id,branches(name) |
| 1.0 | 506 ms | 30.8 KB | 249 | no | 200 | GET orders?branch_id=eq.{id}&order_date=gte.2020-01-01&order_date=lte.2026-12-11&status=in.(Approved,Scheduled,Loading,Packed,Ready,In Transit,Delivered,Completed) | order_date,total_amount,status,branch_id |
| 1.0 | 504 ms | 654 B | 2 | no | 200 | GET production_requests?branch_id=eq.{id}&limit=5&order=request_date.asc&status=eq.Requested | id,pr_number,request_date,expected_completion_date,created_by,branch_id,branches:branches!branch_id(name),production_request_items(id) |
| 1.0 | 503 ms | 2 B | — | no | 200 | POST rpc/process_newly_overdue_orders?body={} | — |
| 1.0 | 503 ms | 869 B | 2 | no | 200 | GET purchase_orders?branch_id=eq.{id}&limit=5&order=order_date.asc&status=eq.Requested | id,po_number,order_date,expected_delivery_date,total_amount,branch_id,branches:branches!branch_id(name),suppliers(id,name),purchase_order_items(id) |
| 1.0 | 502 ms | 10.8 KB | 85 | no | 200 | GET orders?balance_due=gt.0&branch_id=eq.{id}&status=in.(Approved,Scheduled,Loading,Packed,Ready,In Transit,Partially Fulfilled,Delivered,Completed) | balance_due,actual_delivery,payment_terms,payment_status,status |
| 1.0 | 501 ms | 728 B | 2 | no | 200 | GET inter_branch_requests?limit=5&or=(requesting_branch_id.eq.{id},fulfilling_branch_id.eq.{id})&order=created_at.desc&status=eq.Pending | id,ibr_number,created_by,created_at,scheduled_departure_date,requesting_branch_id,fulfilling_branch_id,req_br:branches!requesting_branch_id(name),ful_br:branches!fulfilling_branch… |
| 1.0 | 494 ms | 59.5 KB | 247 | no | 200 | GET trips?branch_id=eq.{id}&scheduled_date=gte.2020-01-01&scheduled_date=lte.2026-12-11 | id,status,scheduled_date,branch_id,actual_arrival,eta,delay_reason |
| 1.0 | 487 ms | 2 B | — | no | 200 | GET payment_transactions?paid_at=gte.2019-12-31T16:00:00.000Z&paid_at=lt.2026-12-11T16:00:00.000Z&status=eq.completed | total_paid,paid_at,status |
| 1.0 | 487 ms | 18.4 KB | 249 | no | 200 | GET orders?branch_id=eq.{id}&order_date=gte.2020-01-01&order_date=lte.2026-12-11&status=in.(Approved,Scheduled,Loading,Packed,Ready,In Transit,Delivered,Completed) | order_date,total_amount,status |
| 1.0 | 483 ms | 67 B | 1 | no | 200 | GET product_variants?id=in.({id}) | id,cost_price |
| 1.0 | 479 ms | 13.5 KB | 50 | no | 200 | GET raw_materials?limit=50&order=total_stock.asc&reorder_point=gt.0 | id,name,sku,unit_of_measure,total_stock,reorder_point,safety_stock,monthly_consumption,primary_supplier,status |
| 1.0 | 469 ms | 32.4 KB | 314 | no | 200 | GET orders?balance_due=gt.0 | branch_id,balance_due,payment_status |
| 1.0 | 450 ms | 89.4 KB | 142 | no | 200 | GET product_variants?is_hidden=eq.false&limit=500&reorder_point=gt.0 | id,sku,size,total_stock,reorder_point,safety_stock,branch,product_variant_stock(branch_id,quantity,branches(name)),products(id,name,is_hidden,product_categories(slug)) |
| 1.0 | 447 ms | 112.5 KB | 911 | no | 200 | GET orders?order_date=gte.2020-01-01&order_date=lte.2026-12-11&status=in.(Approved,Scheduled,Loading,Packed,Ready,In Transit,Delivered,Completed) | branch_id,total_amount,status,order_date |
| 1.0 | 401 ms | 2 B | — | no | 200 | GET payment_transactions?paid_at=gte.2026-11-30T16:00:00.000Z&paid_at=lt.2026-12-31T16:00:00.000Z&status=eq.completed | total_paid,paid_at,status |

## Orders

Path `/orders`. Role Executive. Opened by reload.
Date controls set to All time: Last 30 days.

### Default filters

Mean wall time **1.51 s** (min 1.40 s, max 1.58 s). Runs: 1.48 s (3 saved), 1.40 s (3 saved), 1.58 s (3 saved), 1.55 s (3 saved), 1.54 s (3 saved).
Mean Supabase calls **4.0**. Mean transfer **47.9 KB**.

| Calls/run | Mean time | Mean size | Rows | Capped | Status | API call | Select |
| ---: | ---: | ---: | ---: | --- | --- | --- | --- |
| 1.0 | 398 ms | 2 B | — | no | 200 | GET orders?branch_id=eq.{id}&order=created_at.desc&order_date=gte.2026-11-12&order_date=lte.2026-12-11 | id,order_number,customer_id,customer_name,agent_id,agent_name,branch_id,order_date,required_date,scheduled_departure_date,estimated_delivery,actual_delivery,due_date,subtotal,disc… |
| 1.0 | 368 ms | 47.9 KB | 50 | no | 200 | GET notifications?limit=50&order=created_at.desc&user_id=eq.{id} | id,user_id,category,title,message,urgent,read,action_url,action_label,branch_id,metadata,event_type,created_at |
| 1.0 | 318 ms | 5 B | 1 | no | 200 | POST rpc/my_access_revoked?body={} | — |
| 1.0 | 238 ms | 56 B | 1 | no | 200 | GET trips?branch_id=eq.{id}&status=eq.Delayed | order_ids |

### All time

Mean wall time **4.12 s** (min 3.36 s, max 5.83 s). Runs: 3.36 s (1 saved), 3.77 s (1 saved), 3.50 s (1 saved), 4.12 s (1 saved), 5.83 s (1 saved).
Mean Supabase calls **10.0**. Mean transfer **378.1 KB**.

| Calls/run | Mean time | Mean size | Rows | Capped | Status | API call | Select |
| ---: | ---: | ---: | ---: | --- | --- | --- | --- |
| 7.0 | 343 ms | 6.6 KB | 35 | no | 200 | GET trips?order_ids=ov.{{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},… | id,trip_number,status,scheduled_date,order_ids |
| 1.0 | 464 ms | 68.4 KB | 708 | no | 200 | GET order_line_items?order_id=in.({id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},… | order_id,discount_amount,line_total |
| 1.0 | 366 ms | 263.4 KB | 277 | no | 200 | GET orders?branch_id=eq.{id}&order=created_at.desc | id,order_number,customer_id,customer_name,agent_id,agent_name,branch_id,order_date,required_date,scheduled_departure_date,estimated_delivery,actual_delivery,due_date,subtotal,disc… |
| 1.0 | 310 ms | 56 B | 1 | no | 200 | GET trips?branch_id=eq.{id}&status=eq.Delayed | order_ids |

## Products

Path `/products`. Role Executive. Opened by reload.

### Default filters

Mean wall time **1.40 s** (min 1.32 s, max 1.47 s). Runs: 1.36 s (2 saved), 1.47 s (2 saved), 1.32 s (2 saved), 1.46 s (2 saved), 1.40 s (2 saved).
Mean Supabase calls **16.0**. Mean transfer **269.6 KB**.

| Calls/run | Mean time | Mean size | Rows | Capped | Status | API call | Select |
| ---: | ---: | ---: | ---: | --- | --- | --- | --- |
| 2.0 | 400 ms | 25.1 KB | 18 | no | 200 | GET products?branch=eq.Manila | id,category_id,status,total_variants,total_revenue,product_variants(id,is_hidden,status,total_stock,reorder_point,product_variant_stock(branch_id,quantity,branches(name))) |
| 2.0 | 399 ms | 5.2 KB | 12 | no | 200 | GET product_categories?branch=eq.Manila&order=sort_order.asc | * |
| 1.0 | 345 ms | 47.9 KB | 50 | no | 200 | GET notifications?limit=50&order=created_at.desc&user_id=eq.{id} | id,user_id,category,title,message,urgent,read,action_url,action_label,branch_id,metadata,event_type,created_at |
| 1.0 | 345 ms | 5 B | 1 | no | 200 | POST rpc/my_access_revoked?body={} | — |
| 1.0 | 1 ms | 61.2 KB | — | no | 200 | GET storage/object/public/images/product-images/garden-hose.webp | — |
| 1.0 | 1 ms | 3.8 KB | — | no | 200 | GET storage/object/public/images/product-images/tee-pipe.webp | — |
| 1.0 | 0 ms | 4.6 KB | — | no | 200 | GET storage/object/public/images/product-images/junction-box.webp | — |
| 1.0 | 0 ms | 13.5 KB | — | no | 200 | GET storage/object/public/images/product-images/electric-conduit-pipe.webp | — |
| 1.0 | 0 ms | 22.1 KB | — | no | 200 | GET storage/object/public/images/product-images/pressure-line-pipe.webp | — |
| 1.0 | 0 ms | 29.0 KB | — | no | 200 | GET storage/object/public/images/product-images/in-house-pipe.webp | — |
| 1.0 | 0 ms | 8.8 KB | — | no | 200 | GET storage/object/public/images/product-images/sanitary-pipe.webp | — |
| 1.0 | 0 ms | 5.8 KB | — | no | 200 | GET storage/object/public/images/product-images/coupling.webp | — |
| 1.0 | 0 ms | 9.0 KB | — | no | 200 | GET storage/object/public/images/product-images/ball-valve.webp | — |
| 1.0 | 0 ms | 3.3 KB | — | no | 200 | GET storage/object/public/images/product-images/elbow-pipe.webp | — |

## Raw materials

Path `/materials`. Role Executive. Opened by reload.

### Default filters

Mean wall time **2.00 s** (min 1.84 s, max 2.37 s). Runs: 1.84 s (3 saved), 2.07 s (4 saved), 1.84 s (3 saved), 2.37 s (4 saved), 1.90 s (4 saved).
Mean Supabase calls **14.8**. Mean transfer **405.2 KB**.

| Calls/run | Mean time | Mean size | Rows | Capped | Status | API call | Select |
| ---: | ---: | ---: | ---: | --- | --- | --- | --- |
| 2.0 | 442 ms | 6.9 KB | 14 | no | 200 | GET material_categories?branch_id=eq.{id}&is_active=eq.true&order=sort_order.asc | *,branches(name) |
| 2.0 | 438 ms | 13.0 KB | 111 | no | 200 | GET raw_materials?status=neq.Discontinued | id,category_id,status |
| 1.4 | 449 ms | 5.9 KB | 31 | no | 200 | GET raw_materials?category_id=in.({id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id})&status=neq.Discontinued | id,total_stock,cost_per_unit,reorder_point,status,category_id |
| 1.4 | 421 ms | 4.6 KB | 31 | no | 200 | GET raw_materials?category_id=in.({id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id})&status=neq.Discontinued | id,name,total_stock,reorder_point,status |
| 1.0 | 384 ms | 5 B | 1 | no | 200 | POST rpc/my_access_revoked?body={} | — |
| 1.0 | 377 ms | 47.9 KB | 50 | no | 200 | GET notifications?limit=50&order=created_at.desc&user_id=eq.{id} | id,user_id,category,title,message,urgent,read,action_url,action_label,branch_id,metadata,event_type,created_at |
| 1.0 | 1 ms | 50.9 KB | — | no | 200 | GET storage/object/public/images/raw-materials/resin-powder.webp | — |
| 1.0 | 0 ms | 57.5 KB | — | no | 200 | GET storage/object/public/images/raw-materials/low-density-polyethylene.webp | — |
| 1.0 | 0 ms | 28.2 KB | — | no | 200 | GET storage/object/public/images/raw-materials/polyvinyl-chloride.webp | — |
| 1.0 | 0 ms | 78.9 KB | — | no | 200 | GET storage/object/public/images/raw-materials/polypropylene.webp | — |
| 1.0 | 0 ms | 79.4 KB | — | no | 200 | GET storage/object/public/images/raw-materials/polyethylene-terephthalate.webp | — |
| 1.0 | 0 ms | 7.9 KB | — | no | 200 | GET storage/object/public/images/raw-materials/j-70.webp | — |

## Logistics

Path `/logistics`. Role Executive. Opened by reload.
Date controls set to All time: Last 365 days.

### Default filters

Mean wall time **4.48 s** (min 4.15 s, max 4.81 s). Runs: 4.15 s (2 saved), 4.21 s (2 saved), 4.54 s (2 saved), 4.68 s (2 saved), 4.81 s (2 saved).
Mean Supabase calls **30.0**. Mean transfer **518.8 KB**.

| Calls/run | Mean time | Mean size | Rows | Capped | Status | API call | Select |
| ---: | ---: | ---: | ---: | --- | --- | --- | --- |
| 3.0 | 410 ms | 455 B | 5 | no | 200 | GET vehicles?id=in.({id},{id},{id},{id},{id}) | id,type,plate_number |
| 2.0 | 429 ms | 67 B | 1 | no | 200 | GET company_addresses?settings_id=eq.{id} | latitude,longitude,is_primary |
| 2.0 | 422 ms | 350 B | 4 | no | 200 | GET trips?id=in.({id},{id},{id},{id}) | id,trip_number |
| 2.0 | 364 ms | 13.3 KB | 99 | no | 200 | GET orders?id=in.({id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},… | id,customer_name,order_number |
| 2.0 | 350 ms | 31.6 KB | 247 | no | 200 | GET trips?branch_id=eq.{id} | order_ids,status,vehicle_id |
| 2.0 | 343 ms | 1.4 KB | 4 | no | 200 | GET orders?branch_id=eq.{id}&status=in.(Approved,Partially Fulfilled) | id,order_number,customer_id,customer_name,required_date,delivery_address,delivery_type,urgency,volume_cbm,weight_kg,status |
| 2.0 | 342 ms | 3.7 KB | 4 | no | 200 | GET vehicles?branch_id=eq.{id}&order=vehicle_id.asc&type=eq.Truck | *,branches(name) |
| 2.0 | 338 ms | 0 B | 4 | no | 200 | HEAD vehicles?branch_id=eq.{id}&type=eq.Truck | id |
| 2.0 | 338 ms | 99 B | 1 | no | 200 | GET company_settings?branch_id=eq.{id} | id,hq_latitude,hq_longitude |
| 2.0 | 337 ms | 295 B | 3 | no | 200 | GET employees?branch_id=eq.{id}&order=employee_name.asc&role=eq.Truck Driver | id,employee_name,status |
| 2.0 | 305 ms | 366 B | 4 | no | 200 | GET customers?id=in.({id},{id},{id},{id}) | id,map_lat,map_lng |
| 2.0 | 289 ms | 1.6 KB | 8 | no | 200 | GET order_line_items?order_id=in.({id},{id},{id}) | order_id,quantity,quantity_delivered,product_variants(weight_kg,volume_cbm,outer_diameter_mm,length_m) |
| 1.0 | 445 ms | 47.9 KB | 50 | no | 200 | GET notifications?limit=50&order=created_at.desc&user_id=eq.{id} | id,user_id,category,title,message,urgent,read,action_url,action_label,branch_id,metadata,event_type,created_at |
| 1.0 | 436 ms | 5 B | 1 | no | 200 | POST rpc/my_access_revoked?body={} | — |
| 1.0 | 413 ms | 30.6 KB | 198 | no | 200 | GET orders?id=in.({id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},… | id,status,order_number,customer_name |
| 1.0 | 385 ms | 164.0 KB | 247 | no | 200 | GET trips?branch_id=eq.{id}&limit=500&order=scheduled_date.asc,departure_time.asc&scheduled_date=lte.2026-12-31&status=not.eq.Failed | id,trip_number,status,scheduled_date,departure_time,eta,actual_arrival,delay_reason,vehicle_id,vehicle_name,driver_id,driver_name,destinations,order_ids,capacity_used_percent,weig… |
| 1.0 | 353 ms | 169.5 KB | 247 | no | 200 | GET trips?branch_id=eq.{id}&order=scheduled_date.asc | id,trip_number,vehicle_id,vehicle_name,driver_id,driver_name,status,scheduled_date,departure_time,destinations,order_ids,capacity_used_percent,weight_used_kg,volume_used_cbm,max_w… |

### All time

The date control was set to All time and no new Supabase calls started.

## Trips

Path `/trips`. Role Executive. Opened by reload.

### Default filters

Mean wall time **2.86 s** (min 2.60 s, max 3.25 s). Runs: 2.65 s (2 saved), 3.25 s (2 saved), 2.82 s (2 saved), 2.96 s (2 saved), 2.60 s (2 saved).
Mean Supabase calls **12.0**. Mean transfer **502.1 KB**.

| Calls/run | Mean time | Mean size | Rows | Capped | Status | API call | Select |
| ---: | ---: | ---: | ---: | --- | --- | --- | --- |
| 4.0 | 365 ms | 13.3 KB | 99 | no | 200 | GET orders?id=in.({id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},… | id,customer_name,order_number |
| 2.0 | 486 ms | 30.6 KB | 198 | no | 200 | GET orders?id=in.({id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},… | id,status,order_number,customer_name |
| 2.0 | 410 ms | 169.5 KB | 247 | no | 200 | GET trips?branch_id=eq.{id}&order=scheduled_date.asc | id,trip_number,vehicle_id,vehicle_name,driver_id,driver_name,status,scheduled_date,departure_time,destinations,order_ids,capacity_used_percent,weight_used_kg,volume_used_cbm,max_w… |
| 2.0 | 254 ms | 455 B | 5 | no | 200 | GET vehicles?id=in.({id},{id},{id},{id},{id}) | id,type,plate_number |
| 1.0 | 329 ms | 47.9 KB | 50 | no | 200 | GET notifications?limit=50&order=created_at.desc&user_id=eq.{id} | id,user_id,category,title,message,urgent,read,action_url,action_label,branch_id,metadata,event_type,created_at |
| 1.0 | 329 ms | 5 B | 1 | no | 200 | POST rpc/my_access_revoked?body={} | — |

## Warehouse

Path `/warehouse`. Role Executive. Opened by reload.

### Default filters

Mean wall time **3.10 s** (min 2.78 s, max 3.26 s). Runs: 3.21 s (4 saved), 3.01 s (4 saved), 2.78 s (4 saved), 3.25 s (4 saved), 3.26 s (4 saved).
Mean Supabase calls **16.0**. Mean transfer **113.8 KB**.

| Calls/run | Mean time | Mean size | Rows | Capped | Status | API call | Select |
| ---: | ---: | ---: | ---: | --- | --- | --- | --- |
| 2.0 | 369 ms | 12.7 KB | 17 | no | 200 | GET products?branch=eq.Manila&status=neq.Discontinued | id,name,status,total_stock,product_categories(name,slug),product_variants(id,sku,size,reorder_point,safety_stock,last_restocked,status,total_stock) |
| 2.0 | 318 ms | 4.1 KB | 55 | no | 200 | GET material_categories?is_active=eq.true | id,branches(name) |
| 2.0 | 318 ms | 530 B | 2 | no | 200 | GET purchase_order_items?material_id=in.({id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id})&quantity_received=gt.0 | material_id,quantity_received,purchase_orders!inner(updated_at,order_date,actual_delivery_date,branch_id) |
| 2.0 | 260 ms | 9.0 KB | 31 | no | 200 | GET raw_materials?category_id=in.({id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id})&status=neq.Discontinued | id,name,sku,total_stock,reorder_point,last_restock_date,status,unit_of_measure,material_categories(name,slug) |
| 2.0 | 257 ms | 2.3 KB | 30 | no | 200 | GET material_stock?branch_id=eq.{id}&material_id=in.({id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id}) | material_id,quantity |
| 2.0 | 253 ms | 964 B | 4 | no | 200 | GET production_request_items?product_variant_id=in.({id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},…&quantity_completed=gt.0 | product_variant_id,quantity_completed,production_requests!inner(updated_at,request_date,branch_id) |
| 2.0 | 244 ms | 3.4 KB | 48 | no | 200 | GET product_variant_stock?branch_id=eq.{id}&variant_id=in.({id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},… | variant_id,quantity |
| 1.0 | 366 ms | 47.9 KB | 50 | no | 200 | GET notifications?limit=50&order=created_at.desc&user_id=eq.{id} | id,user_id,category,title,message,urgent,read,action_url,action_label,branch_id,metadata,event_type,created_at |
| 1.0 | 365 ms | 5 B | 1 | no | 200 | POST rpc/my_access_revoked?body={} | — |

## Customers

Path `/customers`. Role Executive. Opened by reload.

### Default filters

Mean wall time **1.94 s** (min 1.75 s, max 2.24 s). Runs: 1.75 s, 2.24 s, 1.75 s, 2.15 s, 1.82 s.
Mean Supabase calls **8.0**. Mean transfer **334.4 KB**.

| Calls/run | Mean time | Mean size | Rows | Capped | Status | API call | Select |
| ---: | ---: | ---: | ---: | --- | --- | --- | --- |
| 2.0 | 435 ms | 143.0 KB | 235 | no | 200 | GET customers?branches.name=eq.Manila&order=name.asc | id,customer_code,name,type,status,risk_level,payment_behavior,contact_person,phone,email,outstanding_balance,overdue_amount,total_purchases_ytd,order_count,last_order_date,assigne… |
| 1.0 | 317 ms | 47.9 KB | 50 | no | 200 | GET notifications?limit=50&order=created_at.desc&user_id=eq.{id} | id,user_id,category,title,message,urgent,read,action_url,action_label,branch_id,metadata,event_type,created_at |
| 1.0 | 305 ms | 5 B | 1 | no | 200 | POST rpc/my_access_revoked?body={} | — |
| 1.0 | 303 ms | 310 B | 4 | no | 200 | GET branches?is_active=eq.true&order=name.asc | id,name,code |
| 1.0 | 269 ms | 156 B | 1 | no | 200 | GET employees?auth_user_id=eq.{id} | id,employee_name,user_role,role,branches(name) |
| 0.4 | 276 ms | 0 B | 54 | no | 204 | PATCH customers?id=in.({id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},…&body={"status":"Dormant","updated_at":"2026-12-11T13:33:53.737Z"} | — |
| 0.2 | 481 ms | 0 B | 54 | no | 204 | PATCH customers?id=in.({id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},…&body={"status":"Dormant","updated_at":"2026-12-11T13:34:00.136Z"} | — |
| 0.2 | 320 ms | 0 B | 54 | no | 204 | PATCH customers?id=in.({id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},…&body={"status":"Dormant","updated_at":"2026-12-11T13:33:57.182Z"} | — |
| 0.2 | 302 ms | 0 B | 54 | no | 204 | PATCH customers?id=in.({id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},…&body={"status":"Dormant","updated_at":"2026-12-11T13:33:47.095Z"} | — |
| 0.2 | 288 ms | 0 B | 54 | no | 204 | PATCH customers?id=in.({id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},…&body={"status":"Dormant","updated_at":"2026-12-11T13:33:50.786Z"} | — |
| 0.2 | 248 ms | 0 B | 54 | no | 204 | PATCH customers?id=in.({id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},…&body={"status":"Dormant","updated_at":"2026-12-11T13:33:57.183Z"} | — |
| 0.2 | 241 ms | 0 B | 54 | no | 204 | PATCH customers?id=in.({id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},…&body={"status":"Dormant","updated_at":"2026-12-11T13:33:47.094Z"} | — |
| 0.2 | 239 ms | 0 B | 54 | no | 204 | PATCH customers?id=in.({id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},…&body={"status":"Dormant","updated_at":"2026-12-11T13:33:50.785Z"} | — |
| 0.2 | 236 ms | 0 B | 54 | no | 204 | PATCH customers?id=in.({id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},…&body={"status":"Dormant","updated_at":"2026-12-11T13:34:00.135Z"} | — |

## Suppliers

Path `/suppliers`. Role Executive. Opened by reload.

### Default filters

Mean wall time **1.68 s** (min 1.36 s, max 1.90 s). Runs: 1.74 s (4 saved), 1.78 s (4 saved), 1.90 s (4 saved), 1.62 s (4 saved), 1.36 s (4 saved).
Mean Supabase calls **5.0**. Mean transfer **210.2 KB**.

| Calls/run | Mean time | Mean size | Rows | Capped | Status | API call | Select |
| ---: | ---: | ---: | ---: | --- | --- | --- | --- |
| 2.0 | 390 ms | 80.2 KB | 21 | no | 200 | GET suppliers?order=preferred_supplier.desc,name.asc | *,supplier_branches(branch_id,is_primary,branches(name,code)),supplier_materials(id,material_id,unit_price,lead_time_days,min_order_qty,is_preferred,notes,raw_materials(name,sku,u… |
| 1.0 | 460 ms | 1.9 KB | 11 | no | 200 | GET purchase_orders?branch_id=eq.{id}&supplier_id=not.is.null | supplier_id,total_amount,order_date,status,branch_id |
| 1.0 | 359 ms | 47.9 KB | 50 | no | 200 | GET notifications?limit=50&order=created_at.desc&user_id=eq.{id} | id,user_id,category,title,message,urgent,read,action_url,action_label,branch_id,metadata,event_type,created_at |
| 1.0 | 310 ms | 5 B | 1 | no | 200 | POST rpc/my_access_revoked?body={} | — |

## Finance

Path `/finance`. Role Executive. Opened by reload.
Date controls set to All time: Last 30 days.

### Default filters

Mean wall time **9.43 s** (min 8.69 s, max 10.2 s). Runs: 9.88 s (2 saved), 8.69 s (2 saved), 9.08 s (2 saved), 10.2 s (2 saved), 9.32 s (2 saved).
Mean Supabase calls **31.0**. Mean transfer **1.09 MB**.

| Calls/run | Mean time | Mean size | Rows | Capped | Status | API call | Select |
| ---: | ---: | ---: | ---: | --- | --- | --- | --- |
| 21.0 | 327 ms | 7.5 KB | 40 | no | 200 | GET trips?order_ids=ov.{{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},… | id,trip_number,status,scheduled_date,order_ids |
| 2.0 | 381 ms | 2 B | — | no | 200 | POST rpc/process_newly_overdue_orders?body={} | — |
| 1.0 | 525 ms | 729.4 KB | 847 | no | 200 | GET orders?order=order_date.desc&payment_status=in.(Unbilled,Invoiced,Partially Paid,Paid,Overdue,On Credit)&status=in.(Partially Fulfilled,Delivered,Completed) | id,order_number,customer_id,customer_name,agent_id,agent_name,branch_id,order_date,due_date,actual_delivery,payment_terms,payment_method,status,payment_status,total_amount,amount_… |
| 1.0 | 390 ms | 137.3 KB | 728 | no | 200 | GET order_proof_documents?type=eq.payment | payment_cash_amount,payment_credit_amount,payment_adjustment,notes,commission_paid_at,orders(customers(client_type)) |
| 1.0 | 381 ms | 0 B | — | no | 200 | HEAD order_proof_documents?status=eq.pending&type=eq.payment | id |
| 1.0 | 381 ms | 39.9 KB | 314 | no | 200 | GET orders?balance_due=gt.0&status=in.(Approved,Scheduled,Loading,Packed,Ready,In Transit,Partially Fulfilled,Delivered,Completed) | balance_due,actual_delivery,payment_terms,payment_status,status |
| 1.0 | 380 ms | 2 B | — | no | 200 | GET payment_transactions?paid_at=gte.2026-11-30T16:00:00.000Z&paid_at=lt.2026-12-31T16:00:00.000Z&status=eq.completed | total_paid,paid_at,status |
| 1.0 | 374 ms | 47.9 KB | 50 | no | 200 | GET notifications?limit=50&order=created_at.desc&user_id=eq.{id} | id,user_id,category,title,message,urgent,read,action_url,action_label,branch_id,metadata,event_type,created_at |
| 1.0 | 344 ms | 5 B | 1 | no | 200 | POST rpc/my_access_revoked?body={} | — |
| 1.0 | 234 ms | 1.3 KB | 7 | no | 200 | GET trips?order_ids=ov.{{id},{id},{id},{id},{id},{id},{id}} | id,trip_number,status,scheduled_date,order_ids |

### All time

The date control was set to All time and no new Supabase calls started.

## Employees

Path `/employees`. Role Executive. Opened by reload.

### Default filters

Mean wall time **2.24 s** (min 1.87 s, max 2.72 s). Runs: 2.18 s (4 saved), 2.44 s (4 saved), 1.98 s (4 saved), 2.72 s (4 saved), 1.87 s (4 saved).
Mean Supabase calls **28.0**. Mean transfer **618.0 KB**.

| Calls/run | Mean time | Mean size | Rows | Capped | Status | API call | Select |
| ---: | ---: | ---: | ---: | --- | --- | --- | --- |
| 2.0 | 399 ms | 24.9 KB | 47 | no | 200 | GET employees?order=employee_name.asc | id,employee_id,employee_name,role,user_role,department,branch_id,status,access_revoked,profile_photo,join_date,tenure_months,email,phone,branches(id,name),employee_compensation(co… |
| 2.0 | 329 ms | 17.9 KB | 223 | no | 200 | GET customers?assigned_agent_id=in.({id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id}) | assigned_agent_id,status |
| 2.0 | 323 ms | 193 B | 1 | no | 200 | GET orders?actual_delivery=gte.2026-09-12&actual_delivery=not.is.null&branch_id=in.({id},{id},{id},{id})&status=in.(Delivered,Completed) | branch_id,required_date,scheduled_departure_date,estimated_delivery,actual_delivery,status |
| 2.0 | 308 ms | 91.9 KB | 947 | no | 200 | GET orders?agent_id=in.({id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id}) | agent_id,status,total_amount |
| 2.0 | 305 ms | 67.6 KB | 900 | no | 200 | GET trips?driver_id=in.({id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id}) | driver_id,status |
| 2.0 | 279 ms | 5.4 KB | 65 | no | 200 | GET agent_commissions?employee_id=in.({id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id}) | employee_id,commission_earned |
| 2.0 | 279 ms | 75.6 KB | 900 | no | 200 | GET trips?branch_id=in.({id},{id},{id},{id}) | branch_id,scheduled_date |
| 2.0 | 278 ms | 98 B | 1 | no | 200 | GET orders?branch_id=in.({id},{id},{id},{id})&status=eq.Partially Fulfilled | id,branch_id |
| 2.0 | 271 ms | 1.4 KB | 14 | no | 200 | GET vehicles?branch_id=in.({id},{id},{id},{id}) | branch_id,utilization_percent,status |
| 2.0 | 263 ms | 2 B | — | no | 200 | GET purchase_orders?actual_delivery_date=gte.2026-09-12&actual_delivery_date=not.is.null&branch_id=in.({id},{id},{id},{id})&expected_delivery_date=not.is.null&status=eq.Completed | branch_id,expected_delivery_date,actual_delivery_date |
| 1.0 | 302 ms | 5 B | 1 | no | 200 | POST rpc/my_access_revoked?body={} | — |
| 1.0 | 302 ms | 47.9 KB | 50 | no | 200 | GET notifications?limit=50&order=created_at.desc&user_id=eq.{id} | id,user_id,category,title,message,urgent,read,action_url,action_label,branch_id,metadata,event_type,created_at |
| 0.4 | 261 ms | 2 B | — | no | 200 | GET production_requests?branch_id=in.({id},{id},{id},{id})&expected_completion_date=not.is.null&status=eq.Completed&updated_at=gte.2026-09-12T13:36:12.725Z | branch_id,expected_completion_date,updated_at |
| 0.4 | 245 ms | 75 B | 1 | no | 200 | GET purchase_orders?branch_id=in.({id},{id},{id},{id})&created_at=gte.2026-09-12T13:36:12.725Z | branch_id,status |
| 0.4 | 244 ms | 2 B | — | no | 200 | GET production_requests?branch_id=in.({id},{id},{id},{id})&created_at=gte.2026-09-12T13:36:12.725Z | branch_id,status |
| 0.2 | 487 ms | 2 B | — | no | 200 | GET production_requests?branch_id=in.({id},{id},{id},{id})&created_at=gte.2026-09-12T13:36:02.148Z | branch_id,status |
| 0.2 | 482 ms | 2 B | — | no | 200 | GET production_requests?branch_id=in.({id},{id},{id},{id})&created_at=gte.2026-09-12T13:36:09.036Z | branch_id,status |
| 0.2 | 454 ms | 2 B | — | no | 200 | GET production_requests?branch_id=in.({id},{id},{id},{id})&expected_completion_date=not.is.null&status=eq.Completed&updated_at=gte.2026-09-12T13:36:09.036Z | branch_id,expected_completion_date,updated_at |
| 0.2 | 353 ms | 2 B | — | no | 200 | GET production_requests?branch_id=in.({id},{id},{id},{id})&created_at=gte.2026-09-12T13:36:02.147Z | branch_id,status |
| 0.2 | 268 ms | 2 B | — | no | 200 | GET production_requests?branch_id=in.({id},{id},{id},{id})&created_at=gte.2026-09-12T13:36:05.592Z | branch_id,status |
| 0.2 | 257 ms | 2 B | — | no | 200 | GET production_requests?branch_id=in.({id},{id},{id},{id})&created_at=gte.2026-09-12T13:35:58.457Z | branch_id,status |
| 0.2 | 250 ms | 75 B | 1 | no | 200 | GET purchase_orders?branch_id=in.({id},{id},{id},{id})&created_at=gte.2026-09-12T13:36:05.592Z | branch_id,status |
| 0.2 | 247 ms | 2 B | — | no | 200 | GET production_requests?branch_id=in.({id},{id},{id},{id})&created_at=gte.2026-09-12T13:36:05.591Z | branch_id,status |
| 0.2 | 246 ms | 2 B | — | no | 200 | GET production_requests?branch_id=in.({id},{id},{id},{id})&expected_completion_date=not.is.null&status=eq.Completed&updated_at=gte.2026-09-12T13:35:58.458Z | branch_id,expected_completion_date,updated_at |
| 0.2 | 246 ms | 2 B | — | no | 200 | GET production_requests?branch_id=in.({id},{id},{id},{id})&expected_completion_date=not.is.null&status=eq.Completed&updated_at=gte.2026-09-12T13:36:05.591Z | branch_id,expected_completion_date,updated_at |
| 0.2 | 246 ms | 75 B | 1 | no | 200 | GET purchase_orders?branch_id=in.({id},{id},{id},{id})&created_at=gte.2026-09-12T13:36:09.035Z | branch_id,status |
| 0.2 | 245 ms | 75 B | 1 | no | 200 | GET purchase_orders?branch_id=in.({id},{id},{id},{id})&created_at=gte.2026-09-12T13:35:58.457Z | branch_id,status |
| 0.2 | 245 ms | 75 B | 1 | no | 200 | GET purchase_orders?branch_id=in.({id},{id},{id},{id})&created_at=gte.2026-09-12T13:35:58.458Z | branch_id,status |
| 0.2 | 245 ms | 2 B | — | no | 200 | GET production_requests?branch_id=in.({id},{id},{id},{id})&created_at=gte.2026-09-12T13:35:58.458Z | branch_id,status |
| 0.2 | 245 ms | 75 B | 1 | no | 200 | GET purchase_orders?branch_id=in.({id},{id},{id},{id})&created_at=gte.2026-09-12T13:36:02.147Z | branch_id,status |
| 0.2 | 245 ms | 75 B | 1 | no | 200 | GET purchase_orders?branch_id=in.({id},{id},{id},{id})&created_at=gte.2026-09-12T13:36:02.148Z | branch_id,status |
| 0.2 | 245 ms | 75 B | 1 | no | 200 | GET purchase_orders?branch_id=in.({id},{id},{id},{id})&created_at=gte.2026-09-12T13:36:05.591Z | branch_id,status |
| 0.2 | 244 ms | 2 B | — | no | 200 | GET production_requests?branch_id=in.({id},{id},{id},{id})&expected_completion_date=not.is.null&status=eq.Completed&updated_at=gte.2026-09-12T13:36:02.148Z | branch_id,expected_completion_date,updated_at |
| 0.2 | 244 ms | 2 B | — | no | 200 | GET production_requests?branch_id=in.({id},{id},{id},{id})&expected_completion_date=not.is.null&status=eq.Completed&updated_at=gte.2026-09-12T13:36:02.147Z | branch_id,expected_completion_date,updated_at |
| 0.2 | 244 ms | 2 B | — | no | 200 | GET production_requests?branch_id=in.({id},{id},{id},{id})&expected_completion_date=not.is.null&status=eq.Completed&updated_at=gte.2026-09-12T13:36:09.035Z | branch_id,expected_completion_date,updated_at |
| 0.2 | 243 ms | 2 B | — | no | 200 | GET production_requests?branch_id=in.({id},{id},{id},{id})&created_at=gte.2026-09-12T13:36:09.035Z | branch_id,status |
| 0.2 | 241 ms | 75 B | 1 | no | 200 | GET purchase_orders?branch_id=in.({id},{id},{id},{id})&created_at=gte.2026-09-12T13:36:09.036Z | branch_id,status |
| 0.2 | 239 ms | 2 B | — | no | 200 | GET production_requests?branch_id=in.({id},{id},{id},{id})&expected_completion_date=not.is.null&status=eq.Completed&updated_at=gte.2026-09-12T13:35:58.457Z | branch_id,expected_completion_date,updated_at |
| 0.2 | 232 ms | 2 B | — | no | 200 | GET production_requests?branch_id=in.({id},{id},{id},{id})&expected_completion_date=not.is.null&status=eq.Completed&updated_at=gte.2026-09-12T13:36:05.592Z | branch_id,expected_completion_date,updated_at |

## Agent analytics

Path `/agents`. Role Executive. Opened by reload.
Date controls set to All time: Last 30 days.

### Default filters

Mean wall time **2.64 s** (min 2.42 s, max 2.90 s). Runs: 2.62 s (2 saved), 2.90 s (2 saved), 2.52 s (2 saved), 2.42 s (2 saved), 2.76 s (2 saved).
Mean Supabase calls **17.0**. Mean transfer **53.6 KB**.

| Calls/run | Mean time | Mean size | Rows | Capped | Status | API call | Select |
| ---: | ---: | ---: | ---: | --- | --- | --- | --- |
| 1.0 | 503 ms | 5 B | 1 | no | 200 | POST rpc/my_access_revoked?body={} | — |
| 1.0 | 455 ms | 47.9 KB | 50 | no | 200 | GET notifications?limit=50&order=created_at.desc&user_id=eq.{id} | id,user_id,category,title,message,urgent,read,action_url,action_label,branch_id,metadata,event_type,created_at |
| 1.0 | 421 ms | 2 B | — | no | 200 | GET customers?created_at=gte.2026-11-12&created_at=lte.2026-12-11T23:59:59 | id,assigned_agent_id,created_at |
| 1.0 | 421 ms | 2 B | — | no | 200 | GET customers?assigned_agent_id=is.null&limit=50&order=name.asc | id,name,city,type,branches(name) |
| 1.0 | 420 ms | 2 B | — | no | 200 | GET orders?limit=500&offset=0&order=order_date.asc&order_date=gte.2026-11-12&order_date=lte.2026-12-11&status=not.in.("Cancelled","Rejected","Draft") | agent_id,branch_id,customers(assigned_agent_id),order_line_items(quantity,line_total,variant_id) |
| 1.0 | 378 ms | 4.8 KB | 18 | no | 200 | GET employees?order=employee_name.asc&role=eq.Sales Agent | id,employee_id,employee_name,email,branch_id,status,join_date,branches(name) |
| 1.0 | 377 ms | 2 B | — | no | 200 | GET order_proof_documents?commission_paid_at=gte.2026-11-12T00:00:00.000Z&commission_paid_at=lte.2026-12-11T23:59:59.999Z&commission_paid_at=not.is.null&limit=400&offset=0&order=commission_paid_at.asc,id.asc&type=eq.payment | id,order_id,payment_cash_amount,payment_credit_amount,payment_adjustment,notes,commission_paid_at |
| 1.0 | 373 ms | 2 B | — | no | 200 | GET orders?limit=500&offset=0&order=order_date.asc&order_date=gte.2026-11-12&order_date=lte.2026-12-11&status=not.in.("Cancelled","Rejected","Draft") | agent_id,agent_name,branch_id,order_date,total_amount,amount_paid,balance_due,discount_percent,customer_id,payment_status,status,customers(assigned_agent_id) |
| 1.0 | 373 ms | 427 B | 1 | no | 200 | GET orders?limit=500&offset=0&order=order_date.asc&order_date=gte.2026-10-01&order_date=lte.2026-10-31&status=not.in.("Cancelled","Rejected","Draft") | agent_id,agent_name,branch_id,order_date,total_amount,amount_paid,balance_due,discount_percent,customer_id,payment_status,status,customers(assigned_agent_id) |
| 1.0 | 372 ms | 2 B | — | no | 200 | GET orders?limit=500&offset=0&order=order_date.asc,id.asc&order_date=gte.2026-11-12&order_date=lte.2026-12-11&status=not.in.("Cancelled","Rejected","Draft") | id |
| 1.0 | 372 ms | 388 B | 1 | no | 200 | GET orders?limit=500&offset=0&order=order_date.asc&order_date=gte.2026-10-01&order_date=lte.2026-10-31&status=not.in.("Cancelled","Rejected","Draft") | agent_id,branch_id,customers(assigned_agent_id),order_line_items(quantity,line_total,variant_id) |
| 1.0 | 324 ms | 2 B | — | no | 200 | GET agent_alerts?limit=50&order=created_at.desc | id,agent_id,type,severity,title,message,branch_id,action_required,created_at |
| 1.0 | 249 ms | 2 B | — | no | 200 | GET customers?created_at=gte.2026-11-12&created_at=lte.2026-12-11T23:59:59&limit=100&order=created_at.desc | id,customer_code,name,type,created_at,branch_id,branches(name),employees!assigned_agent_id(employee_name) |
| 1.0 | 244 ms | 2 B | — | no | 200 | GET branch_sales_targets?limit=500&offset=0&order=branch_id.asc,period.asc | branch_id,period,monthly_sales_target,quarterly_sales_target,stretch_goal_status |
| 1.0 | 242 ms | 2 B | — | no | 200 | GET orders?limit=500&offset=0&order_date=gte.2026-11-12&order_date=lte.2026-12-11&status=not.in.("Cancelled","Rejected","Draft") | order_date,total_amount,amount_paid,branch_id,payment_status,status |
| 1.0 | 242 ms | 2 B | — | no | 200 | GET customers?created_at=gte.2026-11-12&created_at=lte.2026-12-11T23:59:59 | created_at,branch_id |
| 1.0 | 238 ms | 136 B | 2 | no | 200 | GET product_variants?id=in.({id},{id}) | id,cost_price |

### All time

Mean wall time **11.2 s** (min 10.1 s, max 13.9 s). Runs: 11.1 s, 10.6 s, 10.1 s, 13.9 s, 10.4 s.
Mean Supabase calls **46.0**. Mean transfer **1.87 MB**.

| Calls/run | Mean time | Mean size | Rows | Capped | Status | API call | Select |
| ---: | ---: | ---: | ---: | --- | --- | --- | --- |
| 13.0 | 438 ms | 24.4 KB | 100 | no | 200 | GET orders?id=in.({id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},… | id,branch_id,agent_id,customers(assigned_agent_id,client_type) |
| 9.0 | 464 ms | 18.6 KB | 80 | no | 200 | GET order_proof_documents?order_id=in.({id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},…&type=eq.payment | id,order_id,payment_cash_amount,payment_credit_amount,payment_adjustment,notes,commission_paid_at |
| 2.0 | 434 ms | 175.0 KB | 420 | no | 200 | GET orders?limit=500&offset=500&order=order_date.asc&order_date=gte.2020-01-01&order_date=lte.2026-12-11&status=not.in.("Cancelled","Rejected","Draft") | agent_id,agent_name,branch_id,order_date,total_amount,amount_paid,balance_due,discount_percent,customer_id,payment_status,status,customers(assigned_agent_id) |
| 2.0 | 326 ms | 208.4 KB | 500 | no | 200 | GET orders?limit=500&offset=0&order=order_date.asc&order_date=gte.2020-01-01&order_date=lte.2026-12-11&status=not.in.("Cancelled","Rejected","Draft") | agent_id,agent_name,branch_id,order_date,total_amount,amount_paid,balance_due,discount_percent,customer_id,payment_status,status,customers(assigned_agent_id) |
| 1.0 | 470 ms | 9.9 KB | 148 | no | 200 | GET product_variants?id=in.({id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},… | id,cost_price |
| 1.0 | 433 ms | 215.2 KB | 500 | no | 200 | GET orders?limit=500&offset=0&order=order_date.asc&order_date=gte.2020-01-01&order_date=lte.2026-12-11&status=not.in.("Cancelled","Rejected","Draft") | agent_id,branch_id,customers(assigned_agent_id),order_line_items(quantity,line_total,variant_id) |
| 1.0 | 419 ms | 181.1 KB | 420 | no | 200 | GET orders?limit=500&offset=500&order=order_date.asc&order_date=gte.2020-01-01&order_date=lte.2026-12-11&status=not.in.("Cancelled","Rejected","Draft") | agent_id,branch_id,customers(assigned_agent_id),order_line_items(quantity,line_total,variant_id) |
| 1.0 | 358 ms | 2 B | — | no | 200 | GET agent_alerts?limit=50&order=created_at.desc | id,agent_id,type,severity,title,message,branch_id,action_required,created_at |
| 1.0 | 356 ms | 2 B | — | no | 200 | GET customers?assigned_agent_id=is.null&limit=50&order=name.asc | id,name,city,type,branches(name) |
| 1.0 | 355 ms | 2 B | — | no | 200 | GET orders?limit=500&offset=0&order=order_date.asc&order_date=gte.2013-01-20&order_date=lte.2019-12-31&status=not.in.("Cancelled","Rejected","Draft") | agent_id,branch_id,customers(assigned_agent_id),order_line_items(quantity,line_total,variant_id) |
| 1.0 | 347 ms | 23.9 KB | 500 | no | 200 | GET orders?limit=500&offset=0&order=order_date.asc,id.asc&order_date=gte.2020-01-01&order_date=lte.2026-12-11&status=not.in.("Cancelled","Rejected","Draft") | id |
| 1.0 | 336 ms | 96.2 KB | 400 | no | 200 | GET order_proof_documents?commission_paid_at=gte.2020-01-01T00:00:00.000Z&commission_paid_at=lte.2026-12-11T23:59:59.999Z&commission_paid_at=not.is.null&limit=400&offset=0&order=commission_paid_at.asc,id.asc&type=eq.payment | id,order_id,payment_cash_amount,payment_credit_amount,payment_adjustment,notes,commission_paid_at |
| 1.0 | 299 ms | 4.8 KB | 18 | no | 200 | GET employees?order=employee_name.asc&role=eq.Sales Agent | id,employee_id,employee_name,email,branch_id,status,join_date,branches(name) |
| 1.0 | 295 ms | 4.9 KB | 20 | no | 200 | GET orders?id=in.({id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id}) | id,branch_id,agent_id,customers(assigned_agent_id,client_type) |
| 1.0 | 295 ms | 2 B | — | no | 200 | GET orders?limit=500&offset=0&order=order_date.asc&order_date=gte.2013-01-20&order_date=lte.2019-12-31&status=not.in.("Cancelled","Rejected","Draft") | agent_id,agent_name,branch_id,order_date,total_amount,amount_paid,balance_due,discount_percent,customer_id,payment_status,status,customers(assigned_agent_id) |
| 1.0 | 295 ms | 35.8 KB | 235 | no | 200 | GET customers?created_at=gte.2020-01-01&created_at=lte.2026-12-11T23:59:59 | id,assigned_agent_id,created_at |
| 1.0 | 294 ms | 5.8 KB | 24 | no | 200 | GET orders?id=in.({id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id}) | id,branch_id,agent_id,customers(assigned_agent_id,client_type) |
| 1.0 | 282 ms | 20.1 KB | 420 | no | 200 | GET orders?limit=500&offset=500&order=order_date.asc,id.asc&order_date=gte.2020-01-01&order_date=lte.2026-12-11&status=not.in.("Cancelled","Rejected","Draft") | id |
| 1.0 | 280 ms | 5.8 KB | 24 | no | 200 | GET order_proof_documents?commission_paid_at=gte.2020-01-01T00:00:00.000Z&commission_paid_at=lte.2026-12-11T23:59:59.999Z&commission_paid_at=not.is.null&limit=400&offset=400&order=commission_paid_at.asc,id.asc&type=eq.payment | id,order_id,payment_cash_amount,payment_credit_amount,payment_adjustment,notes,commission_paid_at |
| 1.0 | 264 ms | 2 B | — | no | 200 | GET agent_targets?period=in.(2020-01,2020-02,2020-03,2020-04,2020-05,2020-06,2020-07,2020-08,2020-09,2020-10,2020-11,2020-12,2021-01,2021-02,2021-03,2021-04,2021-05,2021-06,2021-07,202… | employee_id,period,monthly_sales_target |
| 1.0 | 262 ms | 23.8 KB | 235 | no | 200 | GET customers?created_at=gte.2020-01-01&created_at=lte.2026-12-11T23:59:59 | created_at,branch_id |
| 1.0 | 245 ms | 2 B | — | no | 200 | GET branch_sales_targets?limit=500&offset=0&order=branch_id.asc,period.asc | branch_id,period,monthly_sales_target,quarterly_sales_target,stretch_goal_status |
| 1.0 | 245 ms | 31.9 KB | 100 | no | 200 | GET customers?created_at=gte.2020-01-01&created_at=lte.2026-12-11T23:59:59&limit=100&order=created_at.desc | id,customer_code,name,type,created_at,branch_id,branches(name),employees!assigned_agent_id(employee_name) |
| 1.0 | 236 ms | 1.3 KB | 6 | no | 200 | GET order_proof_documents?order_id=in.({id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id})&type=eq.payment | id,order_id,payment_cash_amount,payment_credit_amount,payment_adjustment,notes,commission_paid_at |

## Reports

Path `/reports`. Role Executive. Opened by reload.
Date controls set to All time: Last 180 days.

### Default filters

Mean wall time **11.7 s** (min 11.0 s, max 13.4 s). Runs: 11.2 s (3 saved), 11.0 s (3 saved), 13.4 s (1 saved), 11.4 s (3 saved), 11.6 s (3 saved).
Mean Supabase calls **133.4**. Mean transfer **5.30 MB**.
5 of 5 runs hit the wait cap or a 1,000-row response.

| Calls/run | Mean time | Mean size | Rows | Capped | Status | API call | Select |
| ---: | ---: | ---: | ---: | --- | --- | --- | --- |
| 20.0 | 506 ms | 23.0 KB | 95 | no | 200 | GET orders?id=in.({id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},… | id,branch_id,agent_id,customers(assigned_agent_id,client_type) |
| 12.0 | 428 ms | 16.6 KB | 72 | no | 200 | GET order_proof_documents?order_id=in.({id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},…&type=eq.payment | id,order_id,payment_cash_amount,payment_credit_amount,payment_adjustment,notes,commission_paid_at |
| 6.0 | 597 ms | 41.7 KB | 302 | no | 200 | GET order_line_items?order_id=in.({id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},… | quantity,line_total,order_id,variant_id |
| 5.0 | 614 ms | 17.1 KB | 234 | no | 200 | GET orders?branch_id=eq.{id}&order_date=gte.2026-06-15&order_date=lte.2026-12-11&status=in.(Approved,Scheduled,Loading,Packed,Ready,In Transit,Delivered,Completed) | id,order_date |
| 4.0 | 551 ms | 147.9 KB | 355 | no | 200 | GET orders?limit=500&offset=500&order=order_date.asc&order_date=gte.2026-06-15&order_date=lte.2026-12-11&status=not.in.("Cancelled","Rejected","Draft") | agent_id,agent_name,branch_id,order_date,total_amount,amount_paid,balance_due,discount_percent,customer_id,payment_status,status,customers(assigned_agent_id) |
| 5.0 | 438 ms | 14.1 KB | 45 | no | 200 | GET product_variants?id=in.({id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},… | id,sku,size,cost_price,product_id,products(id,name,product_categories(name,slug)) |
| 4.0 | 455 ms | 208.4 KB | 500 | no | 200 | GET orders?limit=500&offset=0&order=order_date.asc&order_date=gte.2026-06-15&order_date=lte.2026-12-11&status=not.in.("Cancelled","Rejected","Draft") | agent_id,agent_name,branch_id,order_date,total_amount,amount_paid,balance_due,discount_percent,customer_id,payment_status,status,customers(assigned_agent_id) |
| 2.0 | 810 ms | 137.3 KB | 728 | no | 200 | GET order_proof_documents?type=eq.payment | payment_cash_amount,payment_credit_amount,payment_adjustment,notes,commission_paid_at,orders(customers(client_type)) |
| 3.0 | 504 ms | 5.2 KB | 77 | no | 200 | GET product_variants?id=in.({id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},… | id,cost_price |
| 2.0 | 664 ms | 2 B | — | no | 200 | GET payment_transactions?paid_at=gte.2026-11-30T16:00:00.000Z&paid_at=lt.2026-12-31T16:00:00.000Z&status=eq.completed | total_paid,paid_at,status |
| 2.0 | 650 ms | 33.0 KB | 117 | no | 200 | GET orders?id=in.({id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},… | id,customer_id,customer_name,agent_id,agent_name,customers(customer_code) |
| 2.0 | 636 ms | 96.2 KB | 400 | no | 200 | GET order_proof_documents?commission_paid_at=gte.2026-06-15T00:00:00.000Z&commission_paid_at=lte.2026-12-11T23:59:59.999Z&commission_paid_at=not.is.null&limit=400&offset=0&order=commission_paid_at.asc,id.asc&type=eq.payment | id,order_id,payment_cash_amount,payment_credit_amount,payment_adjustment,notes,commission_paid_at |
| 2.0 | 620 ms | 53.7 KB | 302 | no | 200 | GET order_line_items?order_id=in.({id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},… | product_name,quantity,line_total,order_id,variant_id |
| 2.0 | 594 ms | 10.8 KB | 85 | no | 200 | GET orders?balance_due=gt.0&branch_id=eq.{id}&status=in.(Approved,Scheduled,Loading,Packed,Ready,In Transit,Partially Fulfilled,Delivered,Completed) | balance_due,actual_delivery,payment_terms,payment_status,status |
| 2.0 | 589 ms | 53.7 KB | 302 | no | 200 | GET order_line_items?order_id=in.({id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},… | quantity,line_total,order_id,variant_id,product_name |
| 2.0 | 581 ms | 2 B | — | no | 200 | GET agent_alerts?limit=50&order=created_at.desc | id,agent_id,type,severity,title,message,branch_id,action_required,created_at |
| 2.0 | 569 ms | 0 B | — | no | 200 | HEAD order_proof_documents?status=eq.pending&type=eq.payment | id |
| 2.0 | 561 ms | 7.5 KB | 18 | no | 200 | GET orders?limit=500&offset=0&order=order_date.asc&order_date=gte.2025-12-15&order_date=lte.2026-06-11&status=not.in.("Cancelled","Rejected","Draft") | agent_id,agent_name,branch_id,order_date,total_amount,amount_paid,balance_due,discount_percent,customer_id,payment_status,status,customers(assigned_agent_id) |
| 2.0 | 560 ms | 2 B | — | no | 200 | POST rpc/process_newly_overdue_orders?body={} | — |
| 2.0 | 501 ms | 35.0 KB | 230 | no | 200 | GET customers?created_at=gte.2026-06-15&created_at=lte.2026-12-11T23:59:59 | id,assigned_agent_id,created_at |
| 1.0 | 817 ms | 434.3 KB | 1000 | yes | 200 | GET material_consumption?branch=eq.MNL&consumption_date=gte.2026-06-15&consumption_date=lte.2026-12-11&limit=1000&offset=0&order=consumption_date.desc,id.asc | id,material_id,material_name,unit_of_measure,consumption_date,quantity_consumed,total_cost,cost_per_unit,product_id,product_name,remarks,branch |
| 1.0 | 791 ms | 214.3 KB | 500 | no | 200 | GET orders?limit=500&offset=0&order=order_date.asc&order_date=gte.2026-06-15&order_date=lte.2026-12-11&status=not.in.("Cancelled","Rejected","Draft") | agent_id,branch_id,customers(assigned_agent_id),order_line_items(quantity,line_total,variant_id) |
| 1.0 | 775 ms | 143 B | 2 | no | 200 | GET purchase_orders?branch_id=eq.{id}&status=eq.Requested | id,total_amount |
| 1.0 | 768 ms | 89.4 KB | 142 | no | 200 | GET product_variants?is_hidden=eq.false&limit=500&reorder_point=gt.0 | id,sku,size,total_stock,reorder_point,safety_stock,branch,product_variant_stock(branch_id,quantity,branches(name)),products(id,name,is_hidden,product_categories(slug)) |
| 1.0 | 756 ms | 684 B | 14 | no | 200 | GET material_categories?branch_id=eq.{id}&is_active=eq.true | id |
| 1.0 | 743 ms | 7.0 KB | 11 | no | 200 | GET purchase_orders?branch_id=eq.{id}&order=order_date.desc&order_date=gte.2026-06-15&order_date=lte.2026-12-11 | id,po_number,order_date,status,total_amount,amount_paid,payment_status,supplier_id,suppliers(id,name,type,category),purchase_order_items(id,quantity_ordered,unit_price,material_id… |
| 1.0 | 706 ms | 654 B | 2 | no | 200 | GET production_requests?branch_id=eq.{id}&limit=5&order=request_date.asc&status=eq.Requested | id,pr_number,request_date,expected_completion_date,created_by,branch_id,branches:branches!branch_id(name),production_request_items(id) |
| 1.0 | 683 ms | 8.0 KB | 18 | no | 200 | GET orders?limit=500&offset=0&order=order_date.asc&order_date=gte.2025-12-15&order_date=lte.2026-06-11&status=not.in.("Cancelled","Rejected","Draft") | agent_id,branch_id,customers(assigned_agent_id),order_line_items(quantity,line_total,variant_id) |
| 1.0 | 672 ms | 67.0 KB | 650 | no | 200 | GET orders?order_date=gte.2026-07-01&order_date=lt.2027-01-01&status=in.(Approved,Scheduled,Loading,Packed,Ready,In Transit,Delivered,Completed) | order_date,total_amount,branch_id |
| 1.0 | 655 ms | 2.8 KB | 10 | no | 200 | GET production_requests?branch_id=eq.{id}&order=request_date.desc&request_date=gte.2026-06-15&request_date=lte.2026-12-11 | id,pr_number,request_date,status,expected_completion_date,created_by,production_request_items(id,quantity) |
| 1.0 | 650 ms | 102.1 KB | 236 | no | 200 | GET orders?branch_id=eq.{id}&limit=500&offset=0&order=order_date.asc&order_date=gte.2026-06-15&order_date=lte.2026-12-11&status=not.in.("Cancelled","Rejected","Draft") | agent_id,branch_id,customers(assigned_agent_id),order_line_items(quantity,line_total,variant_id) |
| 1.0 | 646 ms | 728 B | 2 | no | 200 | GET inter_branch_requests?limit=5&or=(requesting_branch_id.eq.{id},fulfilling_branch_id.eq.{id})&order=created_at.desc&status=eq.Pending | id,ibr_number,created_by,created_at,scheduled_departure_date,requesting_branch_id,fulfilling_branch_id,req_br:branches!requesting_branch_id(name),ful_br:branches!fulfilling_branch… |
| 1.0 | 641 ms | 29.9 KB | 69 | no | 200 | GET raw_materials?id=in.({id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},…&status=neq.Discontinued | id,name,sku,unit_of_measure,total_stock,reorder_point,safety_stock,monthly_consumption,total_value,cost_per_unit,primary_supplier,supplier_id,status,material_categories(name,slug) |
| 2.0 | 320 ms | 5.8 KB | 24 | no | 200 | GET orders?id=in.({id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id}) | id,branch_id,agent_id,customers(assigned_agent_id,client_type) |
| 1.0 | 635 ms | 2 B | — | no | 200 | GET customers?assigned_agent_id=is.null&branch_id=eq.{id}&limit=50&order=name.asc | id,name,city,type,branches(name) |
| 1.0 | 630 ms | 17.0 KB | 355 | no | 200 | GET orders?limit=500&offset=500&order=order_date.asc,id.asc&order_date=gte.2026-06-15&order_date=lte.2026-12-11&status=not.in.("Cancelled","Rejected","Draft") | id |
| 1.0 | 613 ms | 11.3 KB | 236 | no | 200 | GET orders?branch_id=eq.{id}&limit=500&offset=0&order=order_date.asc,id.asc&order_date=gte.2026-06-15&order_date=lte.2026-12-11&status=not.in.("Cancelled","Rejected","Draft") | id |
| 1.0 | 609 ms | 23.9 KB | 500 | no | 200 | GET orders?limit=500&offset=0&order=order_date.asc,id.asc&order_date=gte.2026-06-15&order_date=lte.2026-12-11&status=not.in.("Cancelled","Rejected","Draft") | id |
| 1.0 | 605 ms | 152.3 KB | 355 | no | 200 | GET orders?limit=500&offset=500&order=order_date.asc&order_date=gte.2026-06-15&order_date=lte.2026-12-11&status=not.in.("Cancelled","Rejected","Draft") | agent_id,branch_id,customers(assigned_agent_id),order_line_items(quantity,line_total,variant_id) |
| 2.0 | 300 ms | 5.8 KB | 24 | no | 200 | GET order_proof_documents?commission_paid_at=gte.2026-06-15T00:00:00.000Z&commission_paid_at=lte.2026-12-11T23:59:59.999Z&commission_paid_at=not.is.null&limit=400&offset=400&order=commission_paid_at.asc,id.asc&type=eq.payment | id,order_id,payment_cash_amount,payment_credit_amount,payment_adjustment,notes,commission_paid_at |
| 1.0 | 596 ms | 90.5 KB | 846 | no | 200 | GET orders?order_date=gte.2026-06-15&order_date=lte.2026-12-11&status=in.(Approved,Scheduled,Loading,Packed,Ready,In Transit,Delivered,Completed) | total_amount,branch_id,branches(name) |
| 1.0 | 594 ms | 869 B | 2 | no | 200 | GET purchase_orders?branch_id=eq.{id}&limit=5&order=order_date.asc&status=eq.Requested | id,po_number,order_date,expected_delivery_date,total_amount,branch_id,branches:branches!branch_id(name),suppliers(id,name),purchase_order_items(id) |
| 1.0 | 590 ms | 96 B | 2 | no | 200 | GET production_requests?branch_id=eq.{id}&status=eq.Requested | id |
| 1.0 | 586 ms | 1.2 KB | 18 | no | 200 | GET product_variants?id=in.({id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id}) | id,cost_price |
| 1.0 | 582 ms | 13.5 KB | 50 | no | 200 | GET raw_materials?limit=50&order=total_stock.asc&reorder_point=gt.0 | id,name,sku,unit_of_measure,total_stock,reorder_point,safety_stock,monthly_consumption,primary_supplier,status |
| 1.0 | 582 ms | 67 B | 1 | no | 200 | GET product_variants?id=in.({id}) | id,cost_price |
| 1.0 | 577 ms | 434.1 KB | 1000 | yes | 200 | GET material_consumption?branch=eq.MNL&consumption_date=gte.2026-06-15&consumption_date=lte.2026-12-11&limit=1000&offset=1000&order=consumption_date.desc,id.asc | id,material_id,material_name,unit_of_measure,consumption_date,quantity_consumed,total_cost,cost_per_unit,product_id,product_name,remarks,branch |
| 1.0 | 558 ms | 17.3 KB | 234 | no | 200 | GET orders?branch_id=eq.{id}&order_date=gte.2026-06-15&order_date=lte.2026-12-11&status=in.(Approved,Scheduled,Loading,Packed,Ready,In Transit,Delivered,Completed) | order_date,total_amount,status |
| 1.0 | 554 ms | 2 B | — | no | 200 | GET customers?assigned_agent_id=is.null&limit=50&order=name.asc | id,name,city,type,branches(name) |
| 1.0 | 551 ms | 668 B | 1 | no | 200 | GET orders?branch_id=eq.{id}&limit=50&order=order_date.asc&status=eq.Pending | id,order_number,customer_id,customer_name,agent_id,agent_name,branch_id,status,order_date,required_date,total_amount,discount_percent,discount_amount,branches(name),order_line_ite… |
| 1.0 | 533 ms | 4.8 KB | 18 | no | 200 | GET employees?order=employee_name.asc&role=eq.Sales Agent | id,employee_id,employee_name,email,branch_id,status,join_date,branches(name) |
| 2.0 | 261 ms | 2 B | — | no | 200 | GET agent_targets?period=in.(2026-06,2026-07,2026-08,2026-09,2026-10,2026-11,2026-12) | employee_id,period,monthly_sales_target |
| 1.0 | 503 ms | 3.9 KB | 69 | no | 200 | GET material_stock?branch_id=eq.{id} | material_id |
| 1.0 | 503 ms | 3.4 KB | 8 | no | 200 | GET orders?branch_id=eq.{id}&limit=500&offset=0&order=order_date.asc&order_date=gte.2025-12-15&order_date=lte.2026-06-11&status=not.in.("Cancelled","Rejected","Draft") | agent_id,branch_id,customers(assigned_agent_id),order_line_items(quantity,line_total,variant_id) |
| 1.0 | 482 ms | 163.4 KB | 376 | no | 200 | GET material_consumption?branch=eq.MNL&consumption_date=gte.2026-06-15&consumption_date=lte.2026-12-11&limit=1000&offset=2000&order=consumption_date.desc,id.asc | id,material_id,material_name,unit_of_measure,consumption_date,quantity_consumed,total_cost,cost_per_unit,product_id,product_name,remarks,branch |
| 2.0 | 241 ms | 2 B | — | no | 200 | GET branch_sales_targets?limit=500&offset=0&order=branch_id.asc,period.asc | branch_id,period,monthly_sales_target,quarterly_sales_target,stretch_goal_status |
| 1.0 | 467 ms | 487 B | 6 | no | 200 | GET suppliers?id=in.({id},{id},{id},{id},{id},{id}) | id,name |
| 1.0 | 438 ms | 13.5 KB | 31 | no | 200 | GET raw_materials?category_id=in.({id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id})&status=neq.Discontinued | id,name,sku,unit_of_measure,total_stock,reorder_point,safety_stock,monthly_consumption,total_value,cost_per_unit,primary_supplier,supplier_id,status,material_categories(name,slug) |
| 1.0 | 432 ms | 3.2 KB | 8 | no | 200 | GET raw_materials?sku=ilike.LMX-%&status=neq.Discontinued | id,name,sku,unit_of_measure,total_stock,reorder_point,safety_stock,monthly_consumption,total_value,cost_per_unit,primary_supplier,supplier_id,status,material_categories(name,slug) |
| 1.0 | 401 ms | 1.1 KB | 4 | no | 200 | GET employees?branch_id=eq.{id}&order=employee_name.asc&role=eq.Sales Agent | id,employee_id,employee_name,email,branch_id,status,join_date,branches(name) |
| 1.0 | 367 ms | 47.9 KB | 50 | no | 200 | GET notifications?limit=50&order=created_at.desc&user_id=eq.{id} | id,user_id,category,title,message,urgent,read,action_url,action_label,branch_id,metadata,event_type,created_at |
| 1.0 | 367 ms | 5 B | 1 | no | 200 | POST rpc/my_access_revoked?body={} | — |
| 1.0 | 293 ms | 16.8 KB | 52 | no | 200 | GET customers?branch_id=eq.{id}&created_at=gte.2026-06-15&created_at=lte.2026-12-11T23:59:59&limit=100&order=created_at.desc | id,customer_code,name,type,created_at,branch_id,branches(name),employees!assigned_agent_id(employee_name) |
| 1.0 | 267 ms | 5.3 KB | 52 | no | 200 | GET customers?branch_id=eq.{id}&created_at=gte.2026-06-15&created_at=lte.2026-12-11T23:59:59 | created_at,branch_id |
| 1.0 | 255 ms | 23.3 KB | 230 | no | 200 | GET customers?created_at=gte.2026-06-15&created_at=lte.2026-12-11T23:59:59 | created_at,branch_id |
| 1.0 | 242 ms | 31.9 KB | 100 | no | 200 | GET customers?created_at=gte.2026-06-15&created_at=lte.2026-12-11T23:59:59&limit=100&order=created_at.desc | id,customer_code,name,type,created_at,branch_id,branches(name),employees!assigned_agent_id(employee_name) |
| 0.2 | 429 ms | 156 B | 1 | no | 200 | GET employees?auth_user_id=eq.{id} | id,employee_name,user_role,role,branches(name) |
| 0.2 | 392 ms | 310 B | 4 | no | 200 | GET branches?is_active=eq.true&order=name.asc | id,name,code |

### All time

Mean wall time **11.7 s** (min 11.2 s, max 12.1 s). Runs: 11.8 s (1 saved), 12.0 s (1 saved), 11.2 s (1 saved), 11.3 s (1 saved), 12.1 s (1 saved).
Mean Supabase calls **132.0**. Mean transfer **5.52 MB**.
5 of 5 runs hit the wait cap or a 1,000-row response.

| Calls/run | Mean time | Mean size | Rows | Capped | Status | API call | Select |
| ---: | ---: | ---: | ---: | --- | --- | --- | --- |
| 20.0 | 499 ms | 23.8 KB | 98 | no | 200 | GET orders?id=in.({id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},… | id,branch_id,agent_id,customers(assigned_agent_id,client_type) |
| 12.0 | 454 ms | 17.8 KB | 77 | no | 200 | GET order_proof_documents?order_id=in.({id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},…&type=eq.payment | id,order_id,payment_cash_amount,payment_credit_amount,payment_adjustment,notes,commission_paid_at |
| 6.0 | 589 ms | 44.6 KB | 322 | no | 200 | GET order_line_items?order_id=in.({id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},… | quantity,line_total,order_id,variant_id |
| 5.0 | 542 ms | 18.2 KB | 249 | no | 200 | GET orders?branch_id=eq.{id}&order_date=gte.2020-01-01&order_date=lte.2026-12-11&status=in.(Approved,Scheduled,Loading,Packed,Ready,In Transit,Delivered,Completed) | id,order_date |
| 5.0 | 465 ms | 14.1 KB | 45 | no | 200 | GET product_variants?id=in.({id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},… | id,sku,size,cost_price,product_id,products(id,name,product_categories(name,slug)) |
| 4.0 | 498 ms | 175.0 KB | 420 | no | 200 | GET orders?limit=500&offset=500&order=order_date.asc&order_date=gte.2020-01-01&order_date=lte.2026-12-11&status=not.in.("Cancelled","Rejected","Draft") | agent_id,agent_name,branch_id,order_date,total_amount,amount_paid,balance_due,discount_percent,customer_id,payment_status,status,customers(assigned_agent_id) |
| 4.0 | 402 ms | 208.4 KB | 500 | no | 200 | GET orders?limit=500&offset=0&order=order_date.asc&order_date=gte.2020-01-01&order_date=lte.2026-12-11&status=not.in.("Cancelled","Rejected","Draft") | agent_id,agent_name,branch_id,order_date,total_amount,amount_paid,balance_due,discount_percent,customer_id,payment_status,status,customers(assigned_agent_id) |
| 2.0 | 655 ms | 57.3 KB | 322 | no | 200 | GET order_line_items?order_id=in.({id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},… | quantity,line_total,order_id,variant_id,product_name |
| 2.0 | 650 ms | 2 B | — | no | 200 | POST rpc/process_newly_overdue_orders?body={} | — |
| 2.0 | 627 ms | 6.5 KB | 97 | no | 200 | GET product_variants?id=in.({id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},… | id,cost_price |
| 2.0 | 595 ms | 57.3 KB | 322 | no | 200 | GET order_line_items?order_id=in.({id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},… | product_name,quantity,line_total,order_id,variant_id |
| 2.0 | 589 ms | 0 B | — | no | 200 | HEAD order_proof_documents?status=eq.pending&type=eq.payment | id |
| 2.0 | 585 ms | 35.1 KB | 125 | no | 200 | GET orders?id=in.({id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},… | id,customer_id,customer_name,agent_id,agent_name,customers(customer_code) |
| 2.0 | 568 ms | 137.3 KB | 728 | no | 200 | GET order_proof_documents?type=eq.payment | payment_cash_amount,payment_credit_amount,payment_adjustment,notes,commission_paid_at,orders(customers(client_type)) |
| 2.0 | 517 ms | 35.8 KB | 235 | no | 200 | GET customers?created_at=gte.2020-01-01&created_at=lte.2026-12-11T23:59:59 | id,assigned_agent_id,created_at |
| 2.0 | 514 ms | 10.8 KB | 85 | no | 200 | GET orders?balance_due=gt.0&branch_id=eq.{id}&status=in.(Approved,Scheduled,Loading,Packed,Ready,In Transit,Partially Fulfilled,Delivered,Completed) | balance_due,actual_delivery,payment_terms,payment_status,status |
| 2.0 | 503 ms | 96.2 KB | 400 | no | 200 | GET order_proof_documents?commission_paid_at=gte.2020-01-01T00:00:00.000Z&commission_paid_at=lte.2026-12-11T23:59:59.999Z&commission_paid_at=not.is.null&limit=400&offset=0&order=commission_paid_at.asc,id.asc&type=eq.payment | id,order_id,payment_cash_amount,payment_credit_amount,payment_adjustment,notes,commission_paid_at |
| 2.0 | 464 ms | 2 B | — | no | 200 | GET payment_transactions?paid_at=gte.2026-11-30T16:00:00.000Z&paid_at=lt.2026-12-31T16:00:00.000Z&status=eq.completed | total_paid,paid_at,status |
| 2.0 | 460 ms | 2 B | — | no | 200 | GET orders?limit=500&offset=0&order=order_date.asc&order_date=gte.2013-01-20&order_date=lte.2019-12-31&status=not.in.("Cancelled","Rejected","Draft") | agent_id,agent_name,branch_id,order_date,total_amount,amount_paid,balance_due,discount_percent,customer_id,payment_status,status,customers(assigned_agent_id) |
| 2.0 | 416 ms | 2 B | — | no | 200 | GET agent_alerts?limit=50&order=created_at.desc | id,agent_id,type,severity,title,message,branch_id,action_required,created_at |
| 1.0 | 813 ms | 434.3 KB | 1000 | yes | 200 | GET material_consumption?branch=eq.MNL&consumption_date=gte.2020-01-01&consumption_date=lte.2026-12-11&limit=1000&offset=0&order=consumption_date.desc,id.asc | id,material_id,material_name,unit_of_measure,consumption_date,quantity_consumed,total_cost,cost_per_unit,product_id,product_name,remarks,branch |
| 1.0 | 731 ms | 215.2 KB | 500 | no | 200 | GET orders?limit=500&offset=0&order=order_date.asc&order_date=gte.2020-01-01&order_date=lte.2026-12-11&status=not.in.("Cancelled","Rejected","Draft") | agent_id,branch_id,customers(assigned_agent_id),order_line_items(quantity,line_total,variant_id) |
| 1.0 | 655 ms | 20.1 KB | 420 | no | 200 | GET orders?limit=500&offset=500&order=order_date.asc,id.asc&order_date=gte.2020-01-01&order_date=lte.2026-12-11&status=not.in.("Cancelled","Rejected","Draft") | id |
| 2.0 | 316 ms | 5.8 KB | 24 | no | 200 | GET order_proof_documents?commission_paid_at=gte.2020-01-01T00:00:00.000Z&commission_paid_at=lte.2026-12-11T23:59:59.999Z&commission_paid_at=not.is.null&limit=400&offset=400&order=commission_paid_at.asc,id.asc&type=eq.payment | id,order_id,payment_cash_amount,payment_credit_amount,payment_adjustment,notes,commission_paid_at |
| 1.0 | 620 ms | 728 B | 2 | no | 200 | GET inter_branch_requests?limit=5&or=(requesting_branch_id.eq.{id},fulfilling_branch_id.eq.{id})&order=created_at.desc&status=eq.Pending | id,ibr_number,created_by,created_at,scheduled_departure_date,requesting_branch_id,fulfilling_branch_id,req_br:branches!requesting_branch_id(name),ful_br:branches!fulfilling_branch… |
| 1.0 | 619 ms | 654 B | 2 | no | 200 | GET production_requests?branch_id=eq.{id}&limit=5&order=request_date.asc&status=eq.Requested | id,pr_number,request_date,expected_completion_date,created_by,branch_id,branches:branches!branch_id(name),production_request_items(id) |
| 1.0 | 602 ms | 97.4 KB | 911 | no | 200 | GET orders?order_date=gte.2020-01-01&order_date=lte.2026-12-11&status=in.(Approved,Scheduled,Loading,Packed,Ready,In Transit,Delivered,Completed) | total_amount,branch_id,branches(name) |
| 1.0 | 582 ms | 89.4 KB | 142 | no | 200 | GET product_variants?is_hidden=eq.false&limit=500&reorder_point=gt.0 | id,sku,size,total_stock,reorder_point,safety_stock,branch,product_variant_stock(branch_id,quantity,branches(name)),products(id,name,is_hidden,product_categories(slug)) |
| 1.0 | 580 ms | 2.8 KB | 10 | no | 200 | GET production_requests?branch_id=eq.{id}&order=request_date.desc&request_date=gte.2020-01-01&request_date=lte.2026-12-11 | id,pr_number,request_date,status,expected_completion_date,created_by,production_request_items(id,quantity) |
| 1.0 | 577 ms | 96 B | 2 | no | 200 | GET production_requests?branch_id=eq.{id}&status=eq.Requested | id |
| 1.0 | 576 ms | 143 B | 2 | no | 200 | GET purchase_orders?branch_id=eq.{id}&status=eq.Requested | id,total_amount |
| 1.0 | 573 ms | 13.5 KB | 50 | no | 200 | GET raw_materials?limit=50&order=total_stock.asc&reorder_point=gt.0 | id,name,sku,unit_of_measure,total_stock,reorder_point,safety_stock,monthly_consumption,primary_supplier,status |
| 2.0 | 286 ms | 2 B | — | no | 200 | GET branch_sales_targets?limit=500&offset=0&order=branch_id.asc,period.asc | branch_id,period,monthly_sales_target,quarterly_sales_target,stretch_goal_status |
| 1.0 | 554 ms | 7.0 KB | 11 | no | 200 | GET purchase_orders?branch_id=eq.{id}&order=order_date.desc&order_date=gte.2020-01-01&order_date=lte.2026-12-11 | id,po_number,order_date,status,total_amount,amount_paid,payment_status,supplier_id,suppliers(id,name,type,category),purchase_order_items(id,quantity_ordered,unit_price,material_id… |
| 1.0 | 551 ms | 684 B | 14 | no | 200 | GET material_categories?branch_id=eq.{id}&is_active=eq.true | id |
| 1.0 | 538 ms | 869 B | 2 | no | 200 | GET purchase_orders?branch_id=eq.{id}&limit=5&order=order_date.asc&status=eq.Requested | id,po_number,order_date,expected_delivery_date,total_amount,branch_id,branches:branches!branch_id(name),suppliers(id,name),purchase_order_items(id) |
| 1.0 | 534 ms | 67.0 KB | 650 | no | 200 | GET orders?order_date=gte.2026-07-01&order_date=lt.2027-01-01&status=in.(Approved,Scheduled,Loading,Packed,Ready,In Transit,Delivered,Completed) | order_date,total_amount,branch_id |
| 1.0 | 533 ms | 3.9 KB | 69 | no | 200 | GET material_stock?branch_id=eq.{id} | material_id |
| 1.0 | 530 ms | 67 B | 1 | no | 200 | GET product_variants?id=in.({id}) | id,cost_price |
| 1.0 | 526 ms | 181.1 KB | 420 | no | 200 | GET orders?limit=500&offset=500&order=order_date.asc&order_date=gte.2020-01-01&order_date=lte.2026-12-11&status=not.in.("Cancelled","Rejected","Draft") | agent_id,branch_id,customers(assigned_agent_id),order_line_items(quantity,line_total,variant_id) |
| 1.0 | 522 ms | 668 B | 1 | no | 200 | GET orders?branch_id=eq.{id}&limit=50&order=order_date.asc&status=eq.Pending | id,order_number,customer_id,customer_name,agent_id,agent_name,branch_id,status,order_date,required_date,total_amount,discount_percent,discount_amount,branches(name),order_line_ite… |
| 1.0 | 515 ms | 29.9 KB | 69 | no | 200 | GET raw_materials?id=in.({id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},…&status=neq.Discontinued | id,name,sku,unit_of_measure,total_stock,reorder_point,safety_stock,monthly_consumption,total_value,cost_per_unit,primary_supplier,supplier_id,status,material_categories(name,slug) |
| 1.0 | 513 ms | 2 B | — | no | 200 | GET orders?limit=500&offset=0&order=order_date.asc&order_date=gte.2013-01-20&order_date=lte.2019-12-31&status=not.in.("Cancelled","Rejected","Draft") | agent_id,branch_id,customers(assigned_agent_id),order_line_items(quantity,line_total,variant_id) |
| 1.0 | 500 ms | 434.1 KB | 1000 | yes | 200 | GET material_consumption?branch=eq.MNL&consumption_date=gte.2020-01-01&consumption_date=lte.2026-12-11&limit=1000&offset=1000&order=consumption_date.desc,id.asc | id,material_id,material_name,unit_of_measure,consumption_date,quantity_consumed,total_cost,cost_per_unit,product_id,product_name,remarks,branch |
| 1.0 | 496 ms | 2 B | — | no | 200 | GET customers?assigned_agent_id=is.null&branch_id=eq.{id}&limit=50&order=name.asc | id,name,city,type,branches(name) |
| 2.0 | 247 ms | 2 B | — | no | 200 | GET agent_targets?period=in.(2020-01,2020-02,2020-03,2020-04,2020-05,2020-06,2020-07,2020-08,2020-09,2020-10,2020-11,2020-12,2021-01,2021-02,2021-03,2021-04,2021-05,2021-06,2021-07,202… | employee_id,period,monthly_sales_target |
| 1.0 | 492 ms | 18.4 KB | 249 | no | 200 | GET orders?branch_id=eq.{id}&order_date=gte.2020-01-01&order_date=lte.2026-12-11&status=in.(Approved,Scheduled,Loading,Packed,Ready,In Transit,Delivered,Completed) | order_date,total_amount,status |
| 1.0 | 484 ms | 3.2 KB | 8 | no | 200 | GET raw_materials?sku=ilike.LMX-%&status=neq.Discontinued | id,name,sku,unit_of_measure,total_stock,reorder_point,safety_stock,monthly_consumption,total_value,cost_per_unit,primary_supplier,supplier_id,status,material_categories(name,slug) |
| 2.0 | 242 ms | 5.8 KB | 24 | no | 200 | GET orders?id=in.({id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id}) | id,branch_id,agent_id,customers(assigned_agent_id,client_type) |
| 1.0 | 478 ms | 182.9 KB | 421 | no | 200 | GET material_consumption?branch=eq.MNL&consumption_date=gte.2020-01-01&consumption_date=lte.2026-12-11&limit=1000&offset=2000&order=consumption_date.desc,id.asc | id,material_id,material_name,unit_of_measure,consumption_date,quantity_consumed,total_cost,cost_per_unit,product_id,product_name,remarks,branch |
| 1.0 | 473 ms | 4.8 KB | 18 | no | 200 | GET employees?order=employee_name.asc&role=eq.Sales Agent | id,employee_id,employee_name,email,branch_id,status,join_date,branches(name) |
| 1.0 | 472 ms | 4.9 KB | 20 | no | 200 | GET orders?id=in.({id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id}) | id,branch_id,agent_id,customers(assigned_agent_id,client_type) |
| 1.0 | 470 ms | 13.5 KB | 31 | no | 200 | GET raw_materials?category_id=in.({id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id})&status=neq.Discontinued | id,name,sku,unit_of_measure,total_stock,reorder_point,safety_stock,monthly_consumption,total_value,cost_per_unit,primary_supplier,supplier_id,status,material_categories(name,slug) |
| 1.0 | 469 ms | 108.8 KB | 251 | no | 200 | GET orders?branch_id=eq.{id}&limit=500&offset=0&order=order_date.asc&order_date=gte.2020-01-01&order_date=lte.2026-12-11&status=not.in.("Cancelled","Rejected","Draft") | agent_id,branch_id,customers(assigned_agent_id),order_line_items(quantity,line_total,variant_id) |
| 1.0 | 455 ms | 2 B | — | no | 200 | GET customers?assigned_agent_id=is.null&limit=50&order=name.asc | id,name,city,type,branches(name) |
| 1.0 | 448 ms | 487 B | 6 | no | 200 | GET suppliers?id=in.({id},{id},{id},{id},{id},{id}) | id,name |
| 1.0 | 430 ms | 23.9 KB | 500 | no | 200 | GET orders?limit=500&offset=0&order=order_date.asc,id.asc&order_date=gte.2020-01-01&order_date=lte.2026-12-11&status=not.in.("Cancelled","Rejected","Draft") | id |
| 1.0 | 411 ms | 2 B | — | no | 200 | GET orders?branch_id=eq.{id}&limit=500&offset=0&order=order_date.asc&order_date=gte.2013-01-20&order_date=lte.2019-12-31&status=not.in.("Cancelled","Rejected","Draft") | agent_id,branch_id,customers(assigned_agent_id),order_line_items(quantity,line_total,variant_id) |
| 1.0 | 410 ms | 12.0 KB | 251 | no | 200 | GET orders?branch_id=eq.{id}&limit=500&offset=0&order=order_date.asc,id.asc&order_date=gte.2020-01-01&order_date=lte.2026-12-11&status=not.in.("Cancelled","Rejected","Draft") | id |
| 1.0 | 392 ms | 1.3 KB | 6 | no | 200 | GET order_proof_documents?order_id=in.({id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id})&type=eq.payment | id,order_id,payment_cash_amount,payment_credit_amount,payment_adjustment,notes,commission_paid_at |
| 1.0 | 366 ms | 1.1 KB | 4 | no | 200 | GET employees?branch_id=eq.{id}&order=employee_name.asc&role=eq.Sales Agent | id,employee_id,employee_name,email,branch_id,status,join_date,branches(name) |
| 1.0 | 331 ms | 47.9 KB | 50 | no | 200 | GET notifications?limit=50&order=created_at.desc&user_id=eq.{id} | id,user_id,category,title,message,urgent,read,action_url,action_label,branch_id,metadata,event_type,created_at |
| 1.0 | 247 ms | 31.9 KB | 100 | no | 200 | GET customers?created_at=gte.2020-01-01&created_at=lte.2026-12-11T23:59:59&limit=100&order=created_at.desc | id,customer_code,name,type,created_at,branch_id,branches(name),employees!assigned_agent_id(employee_name) |
| 1.0 | 244 ms | 23.8 KB | 235 | no | 200 | GET customers?created_at=gte.2020-01-01&created_at=lte.2026-12-11T23:59:59 | created_at,branch_id |
| 1.0 | 243 ms | 5.5 KB | 54 | no | 200 | GET customers?branch_id=eq.{id}&created_at=gte.2020-01-01&created_at=lte.2026-12-11T23:59:59 | created_at,branch_id |
| 1.0 | 243 ms | 17.5 KB | 54 | no | 200 | GET customers?branch_id=eq.{id}&created_at=gte.2020-01-01&created_at=lte.2026-12-11T23:59:59&limit=100&order=created_at.desc | id,customer_code,name,type,created_at,branch_id,branches(name),employees!assigned_agent_id(employee_name) |

## Settings

Path `/settings`. Role Executive. Opened by reload.

### Default filters

Mean wall time **1.37 s** (min 1.28 s, max 1.54 s). Runs: 1.36 s (2 saved), 1.28 s (2 saved), 1.38 s (2 saved), 1.31 s (2 saved), 1.54 s (2 saved).
Mean Supabase calls **3.0**. Mean transfer **48.1 KB**.

| Calls/run | Mean time | Mean size | Rows | Capped | Status | API call | Select |
| ---: | ---: | ---: | ---: | --- | --- | --- | --- |
| 1.0 | 398 ms | 267 B | 1 | no | 200 | GET company_settings?branch_id=eq.{id} | company_name,registration_number,tax_id,industry,founded_year,date_established,employee_count,company_description |
| 1.0 | 357 ms | 5 B | 1 | no | 200 | POST rpc/my_access_revoked?body={} | — |
| 1.0 | 356 ms | 47.9 KB | 50 | no | 200 | GET notifications?limit=50&order=created_at.desc&user_id=eq.{id} | id,user_id,category,title,message,urgent,read,action_url,action_label,branch_id,metadata,event_type,created_at |

## Audit log

Path `/audit`. Role Executive. Opened by reload.

### Default filters

Mean wall time **831 ms** (min 584 ms, max 1.09 s). Runs: 1.01 s (2 saved), 584 ms (2 saved), 761 ms (2 saved), 715 ms (2 saved), 1.09 s (2 saved).
Mean Supabase calls **2.0**. Mean transfer **47.9 KB**.

| Calls/run | Mean time | Mean size | Rows | Capped | Status | API call | Select |
| ---: | ---: | ---: | ---: | --- | --- | --- | --- |
| 1.0 | 368 ms | 5 B | 1 | no | 200 | POST rpc/my_access_revoked?body={} | — |
| 1.0 | 367 ms | 47.9 KB | 50 | no | 200 | GET notifications?limit=50&order=created_at.desc&user_id=eq.{id} | id,user_id,category,title,message,urgent,read,action_url,action_label,branch_id,metadata,event_type,created_at |

## Purchase requests

Path `/purchase-requests`. Role Executive. Opened by reload.

### Default filters

Mean wall time **834 ms** (min 618 ms, max 1.05 s). Runs: 993 ms (2 saved), 780 ms (2 saved), 735 ms (2 saved), 1.05 s (2 saved), 618 ms (2 saved).
Mean Supabase calls **2.0**. Mean transfer **47.9 KB**.

| Calls/run | Mean time | Mean size | Rows | Capped | Status | API call | Select |
| ---: | ---: | ---: | ---: | --- | --- | --- | --- |
| 1.0 | 350 ms | 5 B | 1 | no | 200 | POST rpc/my_access_revoked?body={} | — |
| 1.0 | 342 ms | 47.9 KB | 50 | no | 200 | GET notifications?limit=50&order=created_at.desc&user_id=eq.{id} | id,user_id,category,title,message,urgent,read,action_url,action_label,branch_id,metadata,event_type,created_at |

## Purchase orders

Path `/purchase-orders`. Role Executive. Opened by reload.
Date controls set to All time: Last 30 days.

### Default filters

Mean wall time **1.30 s** (min 1.20 s, max 1.34 s). Runs: 1.20 s (4 saved), 1.34 s (4 saved), 1.33 s (4 saved), 1.32 s (4 saved), 1.30 s (4 saved).
Mean Supabase calls **4.0**. Mean transfer **142.2 KB**.

| Calls/run | Mean time | Mean size | Rows | Capped | Status | API call | Select |
| ---: | ---: | ---: | ---: | --- | --- | --- | --- |
| 2.0 | 409 ms | 47.2 KB | 41 | no | 200 | GET purchase_orders?order=created_at.desc | *,suppliers(name),branches:branches!branch_id(name),purchase_order_items(id,raw_materials(name,brand)) |
| 1.0 | 387 ms | 47.9 KB | 50 | no | 200 | GET notifications?limit=50&order=created_at.desc&user_id=eq.{id} | id,user_id,category,title,message,urgent,read,action_url,action_label,branch_id,metadata,event_type,created_at |
| 1.0 | 386 ms | 5 B | 1 | no | 200 | POST rpc/my_access_revoked?body={} | — |

### All time

The date control was set to All time and no new Supabase calls started.

## Production requests

Path `/production-requests`. Role Executive. Opened by reload.
Date controls set to All time: Last 30 days.

### Default filters

Mean wall time **1.36 s** (min 1.28 s, max 1.44 s). Runs: 1.28 s (4 saved), 1.39 s (4 saved), 1.39 s (4 saved), 1.44 s (4 saved), 1.28 s (4 saved).
Mean Supabase calls **4.0**. Mean transfer **88.9 KB**.

| Calls/run | Mean time | Mean size | Rows | Capped | Status | API call | Select |
| ---: | ---: | ---: | ---: | --- | --- | --- | --- |
| 2.0 | 424 ms | 20.5 KB | 40 | no | 200 | GET production_requests?order=created_at.desc | id,pr_number,branch_id,status,request_date,expected_completion_date,created_by,created_at,is_transfer_request,transfer_requesting_branch_id,inter_branch_request_id,branches:branch… |
| 1.0 | 417 ms | 5 B | 1 | no | 200 | POST rpc/my_access_revoked?body={} | — |
| 1.0 | 341 ms | 47.9 KB | 50 | no | 200 | GET notifications?limit=50&order=created_at.desc&user_id=eq.{id} | id,user_id,category,title,message,urgent,read,action_url,action_label,branch_id,metadata,event_type,created_at |

### All time

The date control was set to All time and no new Supabase calls started.

## Inter-branch requests

Path `/inter-branch-requests`. Role Executive. Opened by reload.
Date controls set to All time: Last 30 days.

### Default filters

Mean wall time **1.35 s** (min 1.14 s, max 1.83 s). Runs: 1.36 s (4 saved), 1.22 s (4 saved), 1.14 s (4 saved), 1.22 s (4 saved), 1.83 s (4 saved).
Mean Supabase calls **4.0**. Mean transfer **59.7 KB**.

| Calls/run | Mean time | Mean size | Rows | Capped | Status | API call | Select |
| ---: | ---: | ---: | ---: | --- | --- | --- | --- |
| 2.0 | 390 ms | 5.9 KB | 13 | no | 200 | GET inter_branch_requests?order=created_at.desc | id,ibr_number,status,requesting_branch_id,fulfilling_branch_id,created_at,created_by,scheduled_departure_date,req_br:branches!requesting_branch_id(name),ful_br:branches!fulfilling… |
| 1.0 | 455 ms | 47.9 KB | 50 | no | 200 | GET notifications?limit=50&order=created_at.desc&user_id=eq.{id} | id,user_id,category,title,message,urgent,read,action_url,action_label,branch_id,metadata,event_type,created_at |
| 1.0 | 450 ms | 5 B | 1 | no | 200 | POST rpc/my_access_revoked?body={} | — |

### All time

The date control was set to All time and no new Supabase calls started.

## Chats

Path `/chats`. Role Executive. Opened by reload.

### Default filters

Mean wall time **3.40 s** (min 2.54 s, max 5.53 s). Runs: 2.54 s (4 saved), 2.75 s (4 saved), 3.28 s (4 saved), 5.53 s (4 saved), 2.88 s (4 saved).
Mean Supabase calls **17.0**. Mean transfer **83.9 KB**.

| Calls/run | Mean time | Mean size | Rows | Capped | Status | API call | Select |
| ---: | ---: | ---: | ---: | --- | --- | --- | --- |
| 2.0 | 590 ms | 819 B | 2 | no | 200 | GET chat_conversations?id=in.({id},{id})&order=last_message_at.desc | id,type,name,avatar_url,created_by,last_message_at,last_message_preview,last_message_sender_id,created_at |
| 2.0 | 375 ms | 216 B | 2 | no | 200 | GET chat_participants?user_id=eq.{id} | conversation_id,last_read_at |
| 2.0 | 371 ms | 438 B | 3 | no | 200 | GET employees?auth_user_id=in.({id},{id},{id}) | auth_user_id,employee_name,role,branches(name) |
| 2.0 | 368 ms | 6.3 KB | 44 | no | 200 | GET employees?auth_user_id=not.is.null&order=employee_name.asc&status=eq.active | auth_user_id,employee_name,role,branches(name) |
| 2.0 | 357 ms | 0 B | — | no | 200 | HEAD chat_messages?conversation_id=eq.{id}&created_at=gt.2026-10-16T11:46:15.796+00:00&deleted=eq.false&sender_id=neq.{id} | id |
| 2.0 | 314 ms | 871 B | 5 | no | 200 | GET chat_participants?conversation_id=in.({id},{id}) | conversation_id,user_id,last_read_at,role |
| 2.0 | 310 ms | 0 B | — | no | 200 | HEAD chat_messages?conversation_id=eq.{id}&created_at=gt.2026-10-16T11:45:54.298+00:00&deleted=eq.false&sender_id=neq.{id} | id |
| 1.0 | 578 ms | 47.9 KB | 50 | no | 200 | GET notifications?limit=50&order=created_at.desc&user_id=eq.{id} | id,user_id,category,title,message,urgent,read,action_url,action_label,branch_id,metadata,event_type,created_at |
| 1.0 | 570 ms | 5 B | 1 | no | 200 | POST rpc/my_access_revoked?body={} | — |
| 1.0 | 2 ms | 18.9 KB | — | no | 200 | GET storage/object/public/images/chat-attachments/group-avatars/1782824616023_ijx75.webp | — |

## Product family

Path `/products/category/m-pressure-line/family/024dff19-6f86-4348-90aa-40b977a3f6f5`. Role Executive. Opened by reload.
Date controls set to All time: YTD 2026.

### Default filters

Mean wall time **2.51 s** (min 1.88 s, max 4.01 s). Runs: 2.30 s (4 saved), 4.01 s (2 saved), 2.32 s (4 saved), 1.88 s (3 saved), 2.06 s (3 saved).
Mean Supabase calls **11.0**. Mean transfer **170.8 KB**.

| Calls/run | Mean time | Mean size | Rows | Capped | Status | API call | Select |
| ---: | ---: | ---: | ---: | --- | --- | --- | --- |
| 2.0 | 453 ms | 19.7 KB | 39 | no | 200 | GET product_logs?limit=150&order=created_at.desc | id,action,description,performed_by,performed_by_role,created_at,old_value,new_value,metadata |
| 2.0 | 442 ms | 525 B | 1 | no | 200 | GET products?id=eq.{id} | id,name,description,image_url,images,status,branch,product_categories(name,is_active) |
| 1.6 | 449 ms | 20.7 KB | 103 | no | 200 | GET order_line_items?variant_id=in.({id},{id},{id},{id},{id}) | variant_id,quantity,line_total,orders!inner(order_date,status,branch_id) |
| 2.0 | 339 ms | 9.6 KB | 5 | no | 200 | GET product_variants?order=size.asc&product_id=eq.{id} | id,sku,size,is_hidden,unit_price,cost_price,total_stock,reorder_point,status,units_sold_ytd,revenue_ytd,weight_kg,length_m,volume_cbm,wall_thickness_mm,lead_time_days,min_order_qt… |
| 1.0 | 445 ms | 47.9 KB | 50 | no | 200 | GET notifications?limit=50&order=created_at.desc&user_id=eq.{id} | id,user_id,category,title,message,urgent,read,action_url,action_label,branch_id,metadata,event_type,created_at |
| 1.0 | 434 ms | 5 B | 1 | no | 200 | POST rpc/my_access_revoked?body={} | — |
| 0.2 | 521 ms | 310 B | 4 | no | 200 | GET branches?is_active=eq.true&order=name.asc | id,name,code |
| 0.2 | 372 ms | 156 B | 1 | no | 200 | GET employees?auth_user_id=eq.{id} | id,employee_name,user_role,role,branches(name) |
| 1.0 | 1 ms | 30.1 KB | — | no | 200 | GET storage/object/public/images/product-images/pipes.webp | — |

### All time

Mean wall time **898 ms** (min 823 ms, max 992 ms). Runs: 923 ms (1 saved), 853 ms (1 saved), 901 ms (1 saved), 823 ms (1 saved), 992 ms (1 saved).
Mean Supabase calls **1.0**. Mean transfer **20.7 KB**.

| Calls/run | Mean time | Mean size | Rows | Capped | Status | API call | Select |
| ---: | ---: | ---: | ---: | --- | --- | --- | --- |
| 1.0 | 299 ms | 20.7 KB | 103 | no | 200 | GET order_line_items?variant_id=in.({id},{id},{id},{id},{id}) | variant_id,quantity,line_total,orders!inner(order_date,status,branch_id) |

## Customer detail

Path `/customers/8b646f4a-7336-4aa5-bc09-2adb2b8b7f89`. Role Executive. Opened by reload.

### Default filters

Mean wall time **4.80 s** (min 3.05 s, max 11.0 s). Runs: 3.05 s, 3.51 s, 3.13 s, 3.28 s, 11.0 s.
Mean Supabase calls **20.0**. Mean transfer **68.3 KB**.

| Calls/run | Mean time | Mean size | Rows | Capped | Status | API call | Select |
| ---: | ---: | ---: | ---: | --- | --- | --- | --- |
| 2.0 | 616 ms | 69 B | 1 | no | 200 | GET customers?id=eq.{id} | id,payment_terms |
| 2.0 | 602 ms | 1.2 KB | 1 | no | 200 | GET customers?id=eq.{id} | *,employees!assigned_agent_id(employee_name,employee_id) |
| 2.0 | 597 ms | 3.4 KB | 8 | no | 200 | GET orders?customer_id=eq.{id}&order=order_date.desc | id,order_number,order_date,required_date,status,payment_status,subtotal,discount_percent,discount_amount,total_amount,amount_paid,balance_due,agent_id,agent_name,employees!agent_i… |
| 2.0 | 457 ms | 1.5 KB | 8 | no | 200 | GET trips?order_ids=ov.{{id},{id},{id},{id},{id},{id},{id},{id}} | id,trip_number,status,scheduled_date,order_ids |
| 2.0 | 392 ms | 1.5 KB | 7 | no | 200 | GET order_proof_documents?order_id=in.({id},{id},{id},{id},{id},{id},{id},{id})&type=eq.payment | order_id,type,uploaded_at,notes,payment_cash_amount,payment_credit_amount,payment_adjustment |
| 2.0 | 370 ms | 55 B | 1 | no | 200 | GET company_settings?branch_id=eq.{id} | hq_latitude,hq_longitude |
| 1.0 | 547 ms | 47.9 KB | 50 | no | 200 | GET notifications?limit=50&order=created_at.desc&user_id=eq.{id} | id,user_id,category,title,message,urgent,read,action_url,action_label,branch_id,metadata,event_type,created_at |
| 2.0 | 269 ms | 2.3 KB | 8 | no | 200 | GET orders?customer_id=eq.{id}&order_date=gte.2025-06-11&status=neq.Cancelled&status=neq.Draft | id,order_date,actual_delivery,due_date,payment_terms,payment_status,total_amount,amount_paid,balance_due,updated_at |
| 1.0 | 497 ms | 5 B | 1 | no | 200 | POST rpc/my_access_revoked?body={} | — |
| 1.0 | 458 ms | 310 B | 4 | no | 200 | GET branches?is_active=eq.true&order=name.asc | id,name,code |
| 1.0 | 416 ms | 156 B | 1 | no | 200 | GET employees?auth_user_id=eq.{id} | id,employee_name,user_role,role,branches(name) |
| 0.2 | 1.15 s | 0 B | 1 | no | 204 | PATCH customers?id=eq.{id}&body={"payment_score":44,"avg_payment_days":6,"payment_behavior":"Risk","overdue_amount":67325,"updated_at":"2026-12-11T13:45:12.529Z"} | — |
| 0.2 | 526 ms | 0 B | 1 | no | 204 | PATCH customers?id=eq.{id}&body={"payment_score":44,"avg_payment_days":6,"payment_behavior":"Risk","overdue_amount":67325,"updated_at":"2026-12-11T13:45:10.747Z"} | — |
| 0.4 | 245 ms | 0 B | 1 | no | 204 | PATCH customers?id=eq.{id}&body={"payment_score":44,"avg_payment_days":6,"payment_behavior":"Risk","overdue_amount":67325,"updated_at":"2026-12-11T13:45:01.870Z"} | — |
| 0.4 | 245 ms | 0 B | 1 | no | 204 | PATCH customers?id=eq.{id}&body={"payment_score":44,"avg_payment_days":6,"payment_behavior":"Risk","overdue_amount":67325,"updated_at":"2026-12-11T13:44:52.768Z"} | — |
| 0.4 | 242 ms | 0 B | 1 | no | 204 | PATCH customers?id=eq.{id}&body={"payment_score":44,"avg_payment_days":6,"payment_behavior":"Risk","overdue_amount":67325,"updated_at":"2026-12-11T13:44:57.444Z"} | — |
| 0.2 | 249 ms | 0 B | 1 | no | 204 | PATCH customers?id=eq.{id}&body={"payment_score":44,"avg_payment_days":6,"payment_behavior":"Risk","overdue_amount":67325,"updated_at":"2026-12-11T13:44:48.096Z"} | — |
| 0.2 | 245 ms | 0 B | 1 | no | 204 | PATCH customers?id=eq.{id}&body={"payment_score":44,"avg_payment_days":6,"payment_behavior":"Risk","overdue_amount":67325,"updated_at":"2026-12-11T13:44:48.095Z"} | — |

## Employee detail

Path `/employees/0a443ceb-5405-4b20-93ac-449703316147`. Role Executive. Opened by reload.

### Default filters

Mean wall time **3.07 s** (min 2.77 s, max 3.39 s). Runs: 3.21 s (33 saved), 2.78 s (33 saved), 3.22 s (33 saved), 3.39 s (33 saved), 2.77 s (33 saved).
Mean Supabase calls **37.0**. Mean transfer **153.7 KB**.

| Calls/run | Mean time | Mean size | Rows | Capped | Status | API call | Select |
| ---: | ---: | ---: | ---: | --- | --- | --- | --- |
| 2.0 | 404 ms | 550 B | 1 | no | 200 | GET employees?id=eq.{id} | id,employee_id,employee_name,role,user_role,department,branch_id,status,access_revoked,profile_photo,join_date,tenure_months,email,phone,branches(id,name),employee_compensation(co… |
| 2.0 | 322 ms | 193 B | 1 | no | 200 | GET orders?actual_delivery=gte.2026-09-12&actual_delivery=not.is.null&branch_id=in.({id})&status=in.(Delivered,Completed) | branch_id,required_date,scheduled_departure_date,estimated_delivery,actual_delivery,status |
| 2.0 | 322 ms | 341 B | 4 | no | 200 | GET agent_commissions?employee_id=in.({id}) | employee_id,commission_earned |
| 2.0 | 298 ms | 1.1 KB | 14 | no | 200 | GET customers?assigned_agent_id=in.({id}) | assigned_agent_id,status |
| 2.0 | 298 ms | 20.7 KB | 247 | no | 200 | GET trips?branch_id=in.({id}) | branch_id,scheduled_date |
| 2.0 | 296 ms | 513 B | 5 | no | 200 | GET vehicles?branch_id=in.({id}) | branch_id,utilization_percent,status |
| 2.0 | 273 ms | 7.6 KB | 78 | no | 200 | GET orders?agent_id=in.({id}) | agent_id,status,total_amount |
| 2.0 | 244 ms | 2 B | — | no | 200 | GET purchase_orders?actual_delivery_date=gte.2026-09-12&actual_delivery_date=not.is.null&branch_id=in.({id})&expected_delivery_date=not.is.null&status=eq.Completed | branch_id,expected_delivery_date,actual_delivery_date |
| 2.0 | 241 ms | 98 B | 1 | no | 200 | GET orders?branch_id=in.({id})&status=eq.Partially Fulfilled | id,branch_id |
| 1.0 | 375 ms | 44 B | 1 | no | 200 | GET employees?id=eq.{id} | user_role,role |
| 1.0 | 352 ms | 47.9 KB | 50 | no | 200 | GET notifications?limit=50&order=created_at.desc&user_id=eq.{id} | id,user_id,category,title,message,urgent,read,action_url,action_label,branch_id,metadata,event_type,created_at |
| 1.0 | 351 ms | 5 B | 1 | no | 200 | POST rpc/my_access_revoked?body={} | — |
| 1.0 | 297 ms | 2 B | — | no | 200 | GET production_request_logs?limit=200&order=created_at.desc&performed_by=in.(Manila - Ana Reyes,ana.reyes.manila@lamtex.com) | id,action,description,created_at |
| 1.0 | 294 ms | 2 B | — | no | 200 | GET raw_material_logs?limit=200&order=created_at.desc&performed_by=in.(Manila - Ana Reyes,ana.reyes.manila@lamtex.com) | id,action,description,created_at,raw_materials(name,sku) |
| 1.0 | 285 ms | 3.9 KB | 14 | no | 200 | GET customers?assigned_agent_id=eq.{id} | id,name,phone,email,contact_person,city,province,status,client_type |
| 1.0 | 283 ms | 9.8 KB | 78 | no | 200 | GET orders?customer_id=in.({id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id}) | customer_id,total_amount,order_date,status |
| 1.0 | 249 ms | 2 B | — | no | 200 | GET purchase_order_logs?limit=200&order=created_at.desc&performed_by=in.(Manila - Ana Reyes,ana.reyes.manila@lamtex.com) | id,order_id,action,description,created_at,purchase_orders(po_number,branches:branches!branch_id(name)) |
| 1.0 | 248 ms | 21.1 KB | 77 | no | 200 | GET order_logs?limit=200&order=timestamp.desc&performed_by=in.(Manila - Ana Reyes,ana.reyes.manila@lamtex.com) | id,order_id,action,description,timestamp,orders(order_number,branches(name)) |
| 1.0 | 245 ms | 2 B | — | no | 200 | GET inter_branch_request_logs?limit=200&order=created_at.desc&performed_by=in.(Manila - Ana Reyes,ana.reyes.manila@lamtex.com) | id,action,description,created_at,inter_branch_requests(ibr_number) |
| 1.0 | 245 ms | 2 B | — | no | 200 | GET product_logs?limit=200&order=created_at.desc&performed_by=in.(Manila - Ana Reyes,ana.reyes.manila@lamtex.com) | id,action,description,created_at,products(name) |
| 1.0 | 242 ms | 152 B | 1 | no | 200 | GET employees?id=eq.{id} | employee_name,email,auth_user_id,user_role |
| 1.0 | 237 ms | 8.3 KB | 14 | no | 200 | GET customer_assignments?employee_id=eq.{id}&order=assigned_date.desc | *,customers(client_type) |
| 0.2 | 492 ms | 75 B | 1 | no | 200 | GET purchase_orders?branch_id=in.({id})&created_at=gte.2026-09-12T13:45:37.049Z | branch_id,status |
| 0.2 | 491 ms | 2 B | — | no | 200 | GET production_requests?branch_id=in.({id})&created_at=gte.2026-09-12T13:45:28.193Z | branch_id,status |
| 0.2 | 490 ms | 2 B | — | no | 200 | GET production_requests?branch_id=in.({id})&created_at=gte.2026-09-12T13:45:23.518Z | branch_id,status |
| 0.2 | 490 ms | 75 B | 1 | no | 200 | GET purchase_orders?branch_id=in.({id})&created_at=gte.2026-09-12T13:45:28.193Z | branch_id,status |
| 0.2 | 488 ms | 2 B | — | no | 200 | GET production_requests?branch_id=in.({id})&created_at=gte.2026-09-12T13:45:32.129Z | branch_id,status |
| 0.2 | 487 ms | 75 B | 1 | no | 200 | GET purchase_orders?branch_id=in.({id})&created_at=gte.2026-09-12T13:45:23.519Z | branch_id,status |
| 0.2 | 486 ms | 75 B | 1 | no | 200 | GET purchase_orders?branch_id=in.({id})&created_at=gte.2026-09-12T13:45:32.129Z | branch_id,status |
| 0.2 | 486 ms | 75 B | 1 | no | 200 | GET purchase_orders?branch_id=in.({id})&created_at=gte.2026-09-12T13:45:37.050Z | branch_id,status |
| 0.2 | 484 ms | 75 B | 1 | no | 200 | GET purchase_orders?branch_id=in.({id})&created_at=gte.2026-09-12T13:45:41.477Z | branch_id,status |
| 0.2 | 307 ms | 2 B | — | no | 200 | GET production_requests?branch_id=in.({id})&created_at=gte.2026-09-12T13:45:41.477Z | branch_id,status |
| 0.2 | 257 ms | 2 B | — | no | 200 | GET production_requests?branch_id=in.({id})&created_at=gte.2026-09-12T13:45:32.128Z | branch_id,status |
| 0.2 | 256 ms | 75 B | 1 | no | 200 | GET purchase_orders?branch_id=in.({id})&created_at=gte.2026-09-12T13:45:32.128Z | branch_id,status |
| 0.2 | 250 ms | 75 B | 1 | no | 200 | GET purchase_orders?branch_id=in.({id})&created_at=gte.2026-09-12T13:45:23.518Z | branch_id,status |
| 0.2 | 250 ms | 2 B | — | no | 200 | GET production_requests?branch_id=in.({id})&created_at=gte.2026-09-12T13:45:37.049Z | branch_id,status |
| 0.2 | 249 ms | 75 B | 1 | no | 200 | GET purchase_orders?branch_id=in.({id})&created_at=gte.2026-09-12T13:45:28.192Z | branch_id,status |
| 0.2 | 249 ms | 2 B | — | no | 200 | GET production_requests?branch_id=in.({id})&created_at=gte.2026-09-12T13:45:28.192Z | branch_id,status |
| 0.2 | 248 ms | 2 B | — | no | 200 | GET production_requests?branch_id=in.({id})&created_at=gte.2026-09-12T13:45:23.519Z | branch_id,status |
| 0.2 | 248 ms | 75 B | 1 | no | 200 | GET purchase_orders?branch_id=in.({id})&created_at=gte.2026-09-12T13:45:41.476Z | branch_id,status |
| 0.2 | 246 ms | 2 B | — | no | 200 | GET production_requests?branch_id=in.({id})&expected_completion_date=not.is.null&status=eq.Completed&updated_at=gte.2026-09-12T13:45:23.519Z | branch_id,expected_completion_date,updated_at |
| 0.2 | 246 ms | 2 B | — | no | 200 | GET production_requests?branch_id=in.({id})&expected_completion_date=not.is.null&status=eq.Completed&updated_at=gte.2026-09-12T13:45:37.050Z | branch_id,expected_completion_date,updated_at |
| 0.2 | 246 ms | 2 B | — | no | 200 | GET production_requests?branch_id=in.({id})&expected_completion_date=not.is.null&status=eq.Completed&updated_at=gte.2026-09-12T13:45:37.049Z | branch_id,expected_completion_date,updated_at |
| 0.2 | 245 ms | 2 B | — | no | 200 | GET production_requests?branch_id=in.({id})&expected_completion_date=not.is.null&status=eq.Completed&updated_at=gte.2026-09-12T13:45:23.518Z | branch_id,expected_completion_date,updated_at |
| 0.2 | 245 ms | 2 B | — | no | 200 | GET production_requests?branch_id=in.({id})&created_at=gte.2026-09-12T13:45:37.050Z | branch_id,status |
| 0.2 | 243 ms | 2 B | — | no | 200 | GET production_requests?branch_id=in.({id})&expected_completion_date=not.is.null&status=eq.Completed&updated_at=gte.2026-09-12T13:45:32.128Z | branch_id,expected_completion_date,updated_at |
| 0.2 | 243 ms | 2 B | — | no | 200 | GET production_requests?branch_id=in.({id})&created_at=gte.2026-09-12T13:45:41.476Z | branch_id,status |
| 0.2 | 242 ms | 2 B | — | no | 200 | GET production_requests?branch_id=in.({id})&expected_completion_date=not.is.null&status=eq.Completed&updated_at=gte.2026-09-12T13:45:41.476Z | branch_id,expected_completion_date,updated_at |
| 0.2 | 241 ms | 2 B | — | no | 200 | GET production_requests?branch_id=in.({id})&expected_completion_date=not.is.null&status=eq.Completed&updated_at=gte.2026-09-12T13:45:41.477Z | branch_id,expected_completion_date,updated_at |
| 0.2 | 240 ms | 2 B | — | no | 200 | GET production_requests?branch_id=in.({id})&expected_completion_date=not.is.null&status=eq.Completed&updated_at=gte.2026-09-12T13:45:28.192Z | branch_id,expected_completion_date,updated_at |
| 0.2 | 240 ms | 2 B | — | no | 200 | GET production_requests?branch_id=in.({id})&expected_completion_date=not.is.null&status=eq.Completed&updated_at=gte.2026-09-12T13:45:32.129Z | branch_id,expected_completion_date,updated_at |
| 0.2 | 237 ms | 2 B | — | no | 200 | GET production_requests?branch_id=in.({id})&expected_completion_date=not.is.null&status=eq.Completed&updated_at=gte.2026-09-12T13:45:28.193Z | branch_id,expected_completion_date,updated_at |

## Order detail

Path `/orders/1873337f-288e-4282-8660-e773b10e1e10`. Role Executive. Opened by reload.

### Default filters

Mean wall time **4.35 s** (min 3.28 s, max 6.80 s). Runs: 4.77 s (2 saved), 3.28 s (2 saved), 3.34 s (2 saved), 3.55 s (2 saved), 6.80 s (2 saved).
Mean Supabase calls **19.0**. Mean transfer **79.3 KB**.

| Calls/run | Mean time | Mean size | Rows | Capped | Status | API call | Select |
| ---: | ---: | ---: | ---: | --- | --- | --- | --- |
| 2.0 | 485 ms | 2 B | — | no | 200 | GET trips?order_ids=cs.{{id}} | id,trip_number,status,order_ids,delay_reason |
| 2.0 | 445 ms | 561 B | 1 | no | 200 | GET order_customer_portals?order_id=eq.{id} | * |
| 2.0 | 427 ms | 582 B | 2 | no | 200 | GET product_variants?id=in.({id},{id}) | id,product_id,products(image_url,product_categories(slug)) |
| 2.0 | 416 ms | 91 B | 1 | no | 200 | GET customers?id=eq.{id} | email,client_type |
| 2.0 | 346 ms | 1.2 KB | 1 | no | 200 | GET orders?id=eq.{id} | id,order_number,branch_id,customer_id,customer_name,agent_id,agent_name,order_date,required_date,urgency,delivery_type,payment_terms,payment_method,status,payment_status,subtotal,… |
| 1.0 | 689 ms | 5 B | 1 | no | 200 | POST rpc/my_access_revoked?body={} | — |
| 1.0 | 675 ms | 47.9 KB | 50 | no | 200 | GET notifications?limit=50&order=created_at.desc&user_id=eq.{id} | id,user_id,category,title,message,urgent,read,action_url,action_label,branch_id,metadata,event_type,created_at |
| 2.0 | 328 ms | 3.9 KB | 9 | no | 200 | GET order_logs?order=timestamp.desc&order_id=eq.{id} | id,order_id,action,performed_by,performed_by_role,description,old_value,new_value,metadata,timestamp |
| 2.0 | 298 ms | 1.6 KB | 2 | no | 200 | GET order_proof_documents?order=uploaded_at.desc&order_id=eq.{id} | * |
| 2.0 | 268 ms | 1.1 KB | 2 | no | 200 | GET order_line_items?order=created_at.asc&order_id=eq.{id} | id,sku,variant_id,product_name,variant_description,quantity,unit_price,original_price,negotiated_price,discount_percent,discount_amount,batch_discount,discounts_breakdown,line_tot… |
| 1.0 | 1 ms | 13.5 KB | — | no | 200 | GET storage/object/public/images/product-images/electric-conduit-pipe.webp | — |

## Product category

Path `/products/category/m-hdpe-pipes`. Role Executive. Opened by reload.

### Default filters

Mean wall time **2.28 s** (min 2.04 s, max 2.85 s). Runs: 2.10 s (2 saved), 2.04 s (2 saved), 2.15 s (2 saved), 2.85 s (2 saved), 2.25 s (2 saved).
Mean Supabase calls **11.0**. Mean transfer **142.2 KB**.

| Calls/run | Mean time | Mean size | Rows | Capped | Status | API call | Select |
| ---: | ---: | ---: | ---: | --- | --- | --- | --- |
| 2.0 | 370 ms | 6.7 KB | 3 | no | 200 | GET products?branch=eq.Manila&category_id=eq.{id} | id,name,category_id,family_code,description,image_url,status,total_variants,total_stock,avg_price,total_revenue,total_units_sold,branch,product_variants(id,is_hidden,status,total_… |
| 2.0 | 360 ms | 126 B | 1 | no | 200 | GET product_categories?slug=eq.m-hdpe-pipes | id,name,is_active,branch,slug |
| 2.0 | 294 ms | 1.3 KB | 12 | no | 200 | GET product_categories?branch=eq.Manila&order=sort_order.asc | id,name,slug,sort_order |
| 1.0 | 460 ms | 47.9 KB | 50 | no | 200 | GET notifications?limit=50&order=created_at.desc&user_id=eq.{id} | id,user_id,category,title,message,urgent,read,action_url,action_label,branch_id,metadata,event_type,created_at |
| 1.0 | 446 ms | 5 B | 1 | no | 200 | POST rpc/my_access_revoked?body={} | — |
| 1.0 | 1 ms | 61.2 KB | — | no | 200 | GET storage/object/public/images/product-images/garden-hose.webp | — |
| 1.0 | 1 ms | 3.3 KB | — | no | 200 | GET storage/object/public/images/product-images/elbow-pipe.webp | — |
| 1.0 | 0 ms | 13.5 KB | — | no | 200 | GET storage/object/public/images/product-images/electric-conduit-pipe.webp | — |

## Material detail

Path `/materials/045b9b6f-0818-4653-9bed-c0e15d402ffe`. Role Executive. Opened by reload.

### Default filters

Mean wall time **1.44 s** (min 1.33 s, max 1.64 s). Runs: 1.52 s (2 saved), 1.38 s (2 saved), 1.33 s (2 saved), 1.33 s (2 saved), 1.64 s (2 saved).
Mean Supabase calls **11.0**. Mean transfer **120.1 KB**.

| Calls/run | Mean time | Mean size | Rows | Capped | Status | API call | Select |
| ---: | ---: | ---: | ---: | --- | --- | --- | --- |
| 2.0 | 417 ms | 976 B | 1 | no | 200 | GET raw_materials?id=eq.{id} | id,name,sku,brand,category_id,description,image_url,unit_of_measure,total_stock,reorder_point,safety_stock,cost_per_unit,monthly_consumption,status,created_at,specifications,mater… |
| 2.0 | 411 ms | 2 B | — | no | 200 | GET product_variant_raw_materials?raw_material_id=eq.{id} | id,quantity_needed,unit_of_measure,product_variants!inner(id,sku,size,products!inner(id,name,product_categories(slug,name))) |
| 2.0 | 410 ms | 9.4 KB | 23 | no | 200 | GET raw_material_logs?limit=150&order=created_at.desc | id,action,description,performed_by,performed_by_role,created_at,old_value,new_value,metadata |
| 2.0 | 409 ms | 290 B | 1 | no | 200 | GET supplier_materials?material_id=eq.{id}&order=is_preferred.desc,unit_price.asc | id,unit_price,lead_time_days,min_order_qty,is_preferred,suppliers!inner(id,name,payment_terms,preferred_supplier,status) |
| 1.0 | 387 ms | 47.9 KB | 50 | no | 200 | GET notifications?limit=50&order=created_at.desc&user_id=eq.{id} | id,user_id,category,title,message,urgent,read,action_url,action_label,branch_id,metadata,event_type,created_at |
| 1.0 | 386 ms | 5 B | 1 | no | 200 | POST rpc/my_access_revoked?body={} | — |
| 1.0 | 1 ms | 50.9 KB | — | no | 200 | GET storage/object/public/images/raw-materials/resin-powder.webp | — |

## Material category

Path `/materials/category/m-pvc-resin`. Role Executive. Opened by reload.

### Default filters

Mean wall time **1.58 s** (min 1.40 s, max 1.83 s). Runs: 1.57 s (2 saved), 1.73 s (2 saved), 1.40 s (2 saved), 1.40 s (2 saved), 1.83 s (2 saved).
Mean Supabase calls **9.0**. Mean transfer **218.4 KB**.

| Calls/run | Mean time | Mean size | Rows | Capped | Status | API call | Select |
| ---: | ---: | ---: | ---: | --- | --- | --- | --- |
| 2.0 | 378 ms | 68 B | 1 | no | 200 | GET material_categories?slug=eq.m-pvc-resin | id,name |
| 2.0 | 242 ms | 2.6 KB | 3 | no | 200 | GET raw_materials?category_id=eq.{id}&order=name.asc | id,name,sku,brand,category_id,description,image_url,unit_of_measure,total_stock,reorder_point,cost_per_unit,monthly_consumption,status,specifications,material_stock(quantity,branc… |
| 1.0 | 306 ms | 47.9 KB | 50 | no | 200 | GET notifications?limit=50&order=created_at.desc&user_id=eq.{id} | id,user_id,category,title,message,urgent,read,action_url,action_label,branch_id,metadata,event_type,created_at |
| 1.0 | 302 ms | 5 B | 1 | no | 200 | POST rpc/my_access_revoked?body={} | — |
| 1.0 | 2 ms | 57.5 KB | — | no | 200 | GET storage/object/public/images/raw-materials/low-density-polyethylene.webp | — |
| 1.0 | 0 ms | 79.4 KB | — | no | 200 | GET storage/object/public/images/raw-materials/polyethylene-terephthalate.webp | — |
| 1.0 | 0 ms | 28.2 KB | — | no | 200 | GET storage/object/public/images/raw-materials/polyvinyl-chloride.webp | — |

## Supplier detail

Path `/suppliers/358a72da-1f4d-4f36-b37d-b2c9788d5e1c`. Role Executive. Opened by reload.

### Default filters

Mean wall time **1.37 s** (min 1.19 s, max 1.61 s). Runs: 1.57 s (2 saved), 1.19 s (2 saved), 1.61 s (2 saved), 1.31 s (2 saved), 1.19 s (2 saved).
Mean Supabase calls **6.0**. Mean transfer **52.4 KB**.

| Calls/run | Mean time | Mean size | Rows | Capped | Status | API call | Select |
| ---: | ---: | ---: | ---: | --- | --- | --- | --- |
| 2.0 | 413 ms | 2 B | — | no | 200 | GET purchase_orders?limit=150&order=order_date.desc,created_at.desc&supplier_id=eq.{id} | id,po_number,status,order_date,expected_delivery_date,actual_delivery_date,total_amount,currency,inter_branch_request_id,is_transfer_request,branches:branches!branch_id(name),purc… |
| 2.0 | 412 ms | 2.3 KB | 1 | no | 200 | GET suppliers?id=eq.{id} | *,supplier_branches(branch_id,is_primary,branches(name,code)),supplier_materials(id,material_id,unit_price,lead_time_days,min_order_qty,is_preferred,notes,raw_materials(name,sku,u… |
| 1.0 | 348 ms | 5 B | 1 | no | 200 | POST rpc/my_access_revoked?body={} | — |
| 1.0 | 347 ms | 47.9 KB | 50 | no | 200 | GET notifications?limit=50&order=created_at.desc&user_id=eq.{id} | id,user_id,category,title,message,urgent,read,action_url,action_label,branch_id,metadata,event_type,created_at |

## Purchase order detail

Path `/purchase-orders/698225a5-c8e5-4c05-91f4-18c9c2c6bc2c`. Role Executive. Opened by reload.

### Default filters

Mean wall time **1.98 s** (min 1.78 s, max 2.11 s). Runs: 2.11 s (2 saved), 2.08 s (2 saved), 1.78 s (2 saved), 1.85 s (2 saved), 2.08 s (2 saved).
Mean Supabase calls **15.0**. Mean transfer **174.4 KB**.

| Calls/run | Mean time | Mean size | Rows | Capped | Status | API call | Select |
| ---: | ---: | ---: | ---: | --- | --- | --- | --- |
| 2.0 | 465 ms | 1.3 KB | 3 | no | 200 | GET purchase_order_logs?order=created_at.desc&order_id=eq.{id} | id,order_id,action,performed_by,performed_by_role,description,old_value,new_value,metadata,created_at |
| 2.0 | 417 ms | 1.3 KB | 2 | no | 200 | GET purchase_order_items?order=created_at.asc&order_id=eq.{id} | *,sync_price_on_receive,raw_materials(id,name,sku,unit_of_measure,image_url,brand) |
| 2.0 | 417 ms | 5.4 KB | 17 | no | 200 | GET suppliers?order=preferred_supplier.desc,name.asc&status=eq.Active | id,name,payment_terms,preferred_supplier,supplier_branches(branch_id) |
| 2.0 | 416 ms | 1.1 KB | 1 | no | 200 | GET purchase_orders?id=eq.{id} | *,suppliers(name),branches:branches!branch_id(name) |
| 2.0 | 405 ms | 2 B | — | no | 200 | GET purchase_order_proof_documents?order=uploaded_at.desc&purchase_order_id=eq.{id} | * |
| 1.0 | 423 ms | 47.9 KB | 50 | no | 200 | GET notifications?limit=50&order=created_at.desc&user_id=eq.{id} | id,user_id,category,title,message,urgent,read,action_url,action_label,branch_id,metadata,event_type,created_at |
| 1.0 | 422 ms | 5 B | 1 | no | 200 | POST rpc/my_access_revoked?body={} | — |
| 1.0 | 405 ms | 664 B | 6 | no | 200 | GET supplier_materials?material_id=in.({id},{id}) | supplier_id,material_id |
| 1.0 | 1 ms | 79.4 KB | — | no | 200 | GET storage/object/public/images/raw-materials/polyethylene-terephthalate.webp | — |
| 1.0 | 0 ms | 28.2 KB | — | no | 200 | GET storage/object/public/images/raw-materials/polyvinyl-chloride.webp | — |

## Production request detail

Path `/production-requests/efb1e21c-dc09-4c16-90cb-cf010dd2c42a`. Role Executive. Opened by reload.

### Default filters

Mean wall time **1.76 s** (min 1.44 s, max 2.27 s). Runs: 2.27 s (2 saved), 1.45 s (2 saved), 1.85 s (2 saved), 1.44 s (2 saved), 1.81 s (2 saved).
Mean Supabase calls **8.0**. Mean transfer **50.6 KB**.

| Calls/run | Mean time | Mean size | Rows | Capped | Status | API call | Select |
| ---: | ---: | ---: | ---: | --- | --- | --- | --- |
| 2.0 | 422 ms | 1.1 KB | 1 | no | 200 | GET production_requests?id=eq.{id} | id,pr_number,branch_id,status,request_date,expected_completion_date,notes,created_by,created_by_auth_user_id,created_by_employee_id,submitted_by,accepted_by,accepted_at,rejected_b… |
| 2.0 | 262 ms | 2 B | — | no | 200 | GET production_request_orders?request_id=eq.{id} | id,order_id,orders(id,order_number,status,customer_name,required_date,estimated_delivery,order_line_items(id,product_name,variant_description,sku,quantity)) |
| 2.0 | 239 ms | 253 B | 1 | no | 200 | GET production_request_logs?order=created_at.desc&request_id=eq.{id} | id,action,performed_by,description,created_at,performed_by_role,old_value,new_value,metadata |
| 1.0 | 286 ms | 47.9 KB | 50 | no | 200 | GET notifications?limit=50&order=created_at.desc&user_id=eq.{id} | id,user_id,category,title,message,urgent,read,action_url,action_label,branch_id,metadata,event_type,created_at |
| 1.0 | 282 ms | 5 B | 1 | no | 200 | POST rpc/my_access_revoked?body={} | — |

## Inter-branch request detail

Path `/inter-branch-requests/064c5a2d-9ac0-4522-81e9-758e490af878`. Role Executive. Opened by reload.

### Default filters

Mean wall time **3.66 s** (min 2.79 s, max 4.30 s). Runs: 4.05 s (6 saved), 4.05 s (6 saved), 2.79 s (6 saved), 3.09 s (6 saved), 4.30 s (6 saved).
Mean Supabase calls **15.0**. Mean transfer **50.8 KB**.

| Calls/run | Mean time | Mean size | Rows | Capped | Status | API call | Select |
| ---: | ---: | ---: | ---: | --- | --- | --- | --- |
| 3.6 | 552 ms | 2 B | — | no | 200 | GET inter_branch_delivery_proofs?inter_branch_request_id=eq.{id}&order=created_at.desc | id,inter_branch_request_id,proof_type,file_url,file_name,file_size,note,uploaded_by,created_at |
| 2.0 | 553 ms | 589 B | 1 | no | 200 | GET inter_branch_requests?id=eq.{id} | ibr_number,status,notes,created_by,created_by_auth_user_id,created_at,submitted_at,approved_by,approved_at,rejected_by,rejection_reason,linked_purchase_order_id,linked_production_… |
| 2.0 | 446 ms | 257 B | 1 | no | 200 | GET inter_branch_request_logs?inter_branch_request_id=eq.{id}&order=created_at.desc | id,action,performed_by,performed_by_role,description,created_at,old_value,new_value,metadata |
| 2.0 | 359 ms | 271 B | 1 | no | 200 | GET inter_branch_request_items?request_id=eq.{id} | id,line_kind,raw_material_id,product_id,product_variant_id,quantity,quantity_shipped,quantity_delivered |
| 2.0 | 347 ms | 198 B | 1 | no | 200 | GET product_variants?id=in.({id}) | id,sku,size,product_id,products!inner(name,specifications) |
| 1.4 | 417 ms | 242 B | 2 | no | 200 | GET product_variant_stock?branch_id=in.({id},{id})&variant_id=in.({id}) | variant_id,branch_id,quantity |
| 1.0 | 422 ms | 47.9 KB | 50 | no | 200 | GET notifications?limit=50&order=created_at.desc&user_id=eq.{id} | id,user_id,category,title,message,urgent,read,action_url,action_label,branch_id,metadata,event_type,created_at |
| 1.0 | 422 ms | 5 B | 1 | no | 200 | POST rpc/my_access_revoked?body={} | — |

## Warehouse overview

Path `/`. Role Warehouse. Opened by role switch.
Date controls set to All time: Last 30 days.

### Default filters

Mean wall time **1.86 s** (min 1.51 s, max 3.02 s). Runs: 1.57 s (2 saved), 1.51 s (2 saved), 1.61 s (2 saved), 3.02 s (2 saved), 1.62 s (2 saved).
Mean Supabase calls **21.0**. Mean transfer **351.3 KB**.

| Calls/run | Mean time | Mean size | Rows | Capped | Status | API call | Select |
| ---: | ---: | ---: | ---: | --- | --- | --- | --- |
| 4.0 | 478 ms | 6.6 KB | 13 | no | 200 | GET inter_branch_requests?order=created_at.desc | id,ibr_number,status,scheduled_departure_date,created_at,submitted_at,approved_at,fulfilled_at,requesting_branch_id,fulfilling_branch_id,req_br:branches!requesting_branch_id(name)… |
| 4.0 | 451 ms | 26.4 KB | 41 | no | 200 | GET purchase_orders?order=created_at.desc | id,po_number,branch_id,status,order_date,expected_delivery_date,actual_delivery_date,created_by,created_at,is_transfer_request,inter_branch_request_id,suppliers(name),purchase_ord… |
| 4.0 | 410 ms | 21.6 KB | 40 | no | 200 | GET production_requests?order=created_at.desc | id,pr_number,branch_id,status,request_date,expected_completion_date,created_by,created_at,is_transfer_request,inter_branch_request_id,production_request_items(id,quantity,product_… |
| 1.0 | 731 ms | 15.2 KB | 146 | no | 200 | GET product_variants?id=in.({id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},… | id,total_stock,unit_price,cost_price |
| 1.0 | 527 ms | 2.7 KB | 7 | no | 200 | GET orders?branch_id=eq.{id}&limit=50&order=required_date.asc&status=in.(Approved,Loading,Packed,Ready) | id,order_number,status,customer_name,agent_name,required_date,total_amount,order_line_items(id) |
| 1.0 | 441 ms | 79.5 KB | 147 | no | 200 | GET product_variants?is_hidden=eq.false&limit=500 | id,sku,size,total_stock,reorder_point,safety_stock,last_restocked,product_variant_stock(branch_id,quantity),products!inner(id,name,is_hidden,product_categories(slug)) |
| 1.0 | 440 ms | 440 B | 2 | no | 200 | GET inter_branch_requests?fulfilling_branch_id=eq.{id}&limit=20&order=scheduled_departure_date.asc&status=in.(Pending,Approved,Scheduled,Loading,Packed,Ready) | id,ibr_number,status,scheduled_departure_date,req_br:branches!requesting_branch_id(name),inter_branch_request_items(line_kind) |
| 1.0 | 433 ms | 1001 B | 3 | no | 200 | GET purchase_orders?branch_id=eq.{id}&limit=20&order=expected_delivery_date.asc&status=in.(Sent,Confirmed,Partially Received) | id,po_number,status,expected_delivery_date,total_amount,suppliers(name),purchase_order_items(id,quantity_ordered,quantity_received) |
| 1.0 | 430 ms | 2 B | — | no | 200 | GET production_requests?branch_id=eq.{id}&created_by=in.(Executive Admin)&limit=50&order=created_at.desc | id,pr_number,status,request_date,expected_completion_date,created_by,production_request_items(id) |
| 1.0 | 400 ms | 33.1 KB | 111 | no | 200 | GET raw_materials?limit=500&order=total_stock.asc&status=neq.Discontinued | id,name,sku,unit_of_measure,total_stock,reorder_point,safety_stock,monthly_consumption,cost_per_unit,primary_supplier,status |
| 1.0 | 383 ms | 386 B | 1 | no | 200 | GET purchase_orders?branch_id=eq.{id}&created_by=in.(Executive Admin)&limit=50&order=created_at.desc | id,po_number,status,order_date,expected_delivery_date,total_amount,created_by,suppliers(name),purchase_order_items(id) |
| 1.0 | 315 ms | 758 B | 4 | no | 200 | GET trips?order_ids=ov.{{id},{id},{id},{id},{id},{id},{id}} | id,trip_number,status,scheduled_date,order_ids |

### All time

Mean wall time **3.30 s** (min 1.49 s, max 5.23 s). Runs: 3.19 s, —, 5.23 s, —, 1.49 s.
Mean Supabase calls **0.6**. Mean transfer **28.7 KB**.

| Calls/run | Mean time | Mean size | Rows | Capped | Status | API call | Select |
| ---: | ---: | ---: | ---: | --- | --- | --- | --- |
| 0.6 | 589 ms | 47.9 KB | 50 | no | 200 | GET notifications?limit=50&order=created_at.desc&user_id=eq.{id} | id,user_id,category,title,message,urgent,read,action_url,action_label,branch_id,metadata,event_type,created_at |

## Logistics overview

Path `/`. Role Logistics. Opened by role switch.
Date controls set to All time: Last 30 days.

### Default filters

Mean wall time **792 ms** (min 585 ms, max 948 ms). Runs: 914 ms, 585 ms, 628 ms, 948 ms, 886 ms.
Mean Supabase calls **7.4**. Mean transfer **378.8 KB**.

| Calls/run | Mean time | Mean size | Rows | Capped | Status | API call | Select |
| ---: | ---: | ---: | ---: | --- | --- | --- | --- |
| 2.0 | 349 ms | 164.0 KB | 247 | no | 200 | GET trips?branch_id=eq.{id}&limit=500&order=scheduled_date.asc,departure_time.asc&scheduled_date=lte.2026-12-31&status=not.eq.Failed | id,trip_number,status,scheduled_date,departure_time,eta,actual_arrival,delay_reason,vehicle_id,vehicle_name,driver_id,driver_name,destinations,order_ids,capacity_used_percent,weig… |
| 1.0 | 361 ms | 10.5 KB | 17 | no | 200 | GET trips?branch_id=eq.{id}&limit=100&order=scheduled_date.asc,departure_time.asc&scheduled_date=lte.2026-12-11&status=not.in.("Completed","Failed") | id,trip_number,status,scheduled_date,departure_time,eta,actual_arrival,delay_reason,vehicle_id,vehicle_name,driver_id,driver_name,destinations,order_ids,capacity_used_percent,weig… |
| 1.0 | 359 ms | 668 B | 2 | no | 200 | GET delay_exceptions?branch_id=eq.{id}&order=reported_date.desc&status=in.(Open,In Progress,Escalated) | id,type,affected_trip,trip_id,days_late,owner,status,reported_date,affected_orders,customers_affected |
| 1.0 | 358 ms | 281 B | 1 | no | 200 | GET trips?branch_id=eq.{id}&status=eq.Delayed | id,trip_number,delay_reason,order_ids,scheduled_date,driver_name,updated_at |
| 1.0 | 339 ms | 19.0 KB | 247 | no | 200 | GET trips?branch_id=eq.{id} | order_ids,status |
| 1.0 | 289 ms | 1.3 KB | 4 | no | 200 | GET orders?branch_id=eq.{id}&limit=50&order=required_date.asc&status=in.(Approved,Partially Fulfilled) | id,order_number,customer_id,customer_name,delivery_address,required_date,urgency,status,volume_cbm,weight_kg |
| 0.4 | 362 ms | 47.9 KB | 50 | no | 200 | GET notifications?limit=50&order=created_at.desc&user_id=eq.{id} | id,user_id,category,title,message,urgent,read,action_url,action_label,branch_id,metadata,event_type,created_at |

### All time

Mean wall time **1.30 s** (min 1.05 s, max 1.61 s). Runs: 1.61 s, 1.23 s, 1.54 s, 1.05 s, 1.09 s.
Mean Supabase calls **5.0**. Mean transfer **31.8 KB**.

| Calls/run | Mean time | Mean size | Rows | Capped | Status | API call | Select |
| ---: | ---: | ---: | ---: | --- | --- | --- | --- |
| 1.0 | 598 ms | 10.5 KB | 17 | no | 200 | GET trips?branch_id=eq.{id}&limit=100&order=scheduled_date.asc,departure_time.asc&scheduled_date=lte.2026-12-11&status=not.in.("Completed","Failed") | id,trip_number,status,scheduled_date,departure_time,eta,actual_arrival,delay_reason,vehicle_id,vehicle_name,driver_id,driver_name,destinations,order_ids,capacity_used_percent,weig… |
| 1.0 | 558 ms | 19.0 KB | 247 | no | 200 | GET trips?branch_id=eq.{id} | order_ids,status |
| 1.0 | 555 ms | 281 B | 1 | no | 200 | GET trips?branch_id=eq.{id}&status=eq.Delayed | id,trip_number,delay_reason,order_ids,scheduled_date,driver_name,updated_at |
| 1.0 | 517 ms | 668 B | 2 | no | 200 | GET delay_exceptions?branch_id=eq.{id}&order=reported_date.desc&status=in.(Open,In Progress,Escalated) | id,type,affected_trip,trip_id,days_late,owner,status,reported_date,affected_orders,customers_affected |
| 1.0 | 327 ms | 1.3 KB | 4 | no | 200 | GET orders?branch_id=eq.{id}&limit=50&order=required_date.asc&status=in.(Approved,Partially Fulfilled) | id,order_number,customer_id,customer_name,delivery_address,required_date,urgency,status,volume_cbm,weight_kg |

## Agent overview

Path `/`. Role Agent. Opened by role switch.
Date controls set to All time: Last 30 days.

### Default filters

Mean wall time **2.37 s** (min 2.06 s, max 2.63 s). Runs: 2.63 s, 2.07 s, 2.06 s, 2.58 s, 2.53 s.
Mean Supabase calls **22.2**. Mean transfer **47.1 KB**.

| Calls/run | Mean time | Mean size | Rows | Capped | Status | API call | Select |
| ---: | ---: | ---: | ---: | --- | --- | --- | --- |
| 1.0 | 442 ms | 2 B | — | no | 200 | GET orders?branch_id=eq.{id}&limit=500&offset=0&order=order_date.asc&order_date=gte.2026-11-12&order_date=lte.2026-12-11&status=not.in.("Cancelled","Rejected","Draft") | agent_id,branch_id,customers(assigned_agent_id),order_line_items(quantity,line_total,variant_id) |
| 1.0 | 413 ms | 4.4 KB | 17 | no | 200 | GET order_proof_documents?commission_paid_at=is.null&order_id=in.({id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},…&type=eq.payment | id,order_id,uploaded_at,payment_cash_amount,payment_credit_amount,payment_adjustment,notes,commission_paid_at |
| 1.0 | 397 ms | 427 B | 1 | no | 200 | GET orders?limit=500&offset=0&order=order_date.asc&order_date=gte.2026-10-13&order_date=lte.2026-11-11&status=not.in.("Cancelled","Rejected","Draft") | agent_id,agent_name,branch_id,order_date,total_amount,amount_paid,balance_due,discount_percent,customer_id,payment_status,status,customers(assigned_agent_id) |
| 1.0 | 396 ms | 2 B | — | no | 200 | GET order_proof_documents?commission_paid_at=gte.2026-11-12T00:00:00.000Z&commission_paid_at=lte.2026-12-11T23:59:59.999Z&commission_paid_at=not.is.null&limit=400&offset=0&order=commission_paid_at.asc,id.asc&type=eq.payment | id,order_id,payment_cash_amount,payment_credit_amount,payment_adjustment,notes,commission_paid_at |
| 1.0 | 395 ms | 388 B | 1 | no | 200 | GET orders?branch_id=eq.{id}&limit=500&offset=0&order=order_date.asc&order_date=gte.2026-10-13&order_date=lte.2026-11-11&status=not.in.("Cancelled","Rejected","Draft") | agent_id,branch_id,customers(assigned_agent_id),order_line_items(quantity,line_total,variant_id) |
| 1.0 | 394 ms | 2 B | — | no | 200 | GET agent_alerts?limit=50&order=created_at.desc | id,agent_id,type,severity,title,message,branch_id,action_required,created_at |
| 1.0 | 366 ms | 1.1 KB | 4 | no | 200 | GET employees?branch_id=eq.{id}&order=employee_name.asc&role=eq.Sales Agent | id,employee_id,employee_name,email,branch_id,status,join_date,branches(name) |
| 1.0 | 363 ms | 2 B | — | no | 200 | GET orders?limit=500&offset=0&order=order_date.asc&order_date=gte.2026-11-12&order_date=lte.2026-12-11&status=not.in.("Cancelled","Rejected","Draft") | agent_id,agent_name,branch_id,order_date,total_amount,amount_paid,balance_due,discount_percent,customer_id,payment_status,status,customers(assigned_agent_id) |
| 1.0 | 354 ms | 2 B | — | no | 200 | GET customers?assigned_agent_id=is.null&branch_id=eq.{id}&limit=50&order=name.asc | id,name,city,type,branches(name) |
| 1.0 | 348 ms | 2 B | — | no | 200 | GET orders?branch_id=eq.{id}&limit=500&offset=0&order=order_date.asc,id.asc&order_date=gte.2026-11-12&order_date=lte.2026-12-11&status=not.in.("Cancelled","Rejected","Draft") | id |
| 1.0 | 346 ms | 2 B | — | no | 200 | GET customers?created_at=gte.2026-11-12&created_at=lte.2026-12-11T23:59:59 | id,assigned_agent_id,created_at |
| 1.0 | 289 ms | 18.1 KB | 67 | no | 200 | GET orders?agent_id=eq.{id}&branch_id=eq.{id}&limit=200&offset=0&order=order_date.desc | id,order_number,customer_name,branch_id,agent_id,customers(client_type) |
| 1.0 | 248 ms | 2 B | — | no | 200 | GET customers?branch_id=eq.{id}&created_at=gte.2026-11-12&created_at=lte.2026-12-11T23:59:59 | created_at,branch_id |
| 1.0 | 248 ms | 2 B | — | no | 200 | GET orders?agent_id=eq.{id}&branch_id=eq.{id}&order_date=gte.2026-11-12&order_date=lte.2026-12-11&status=not.in.("Cancelled","Rejected","Draft") | order_date,total_amount,amount_paid,agent_id,branch_id |
| 1.0 | 247 ms | 2 B | — | no | 200 | GET orders?branch_id=eq.{id}&limit=500&offset=0&order_date=gte.2026-11-12&order_date=lte.2026-12-11&status=not.in.("Cancelled","Rejected","Draft") | order_date,total_amount,amount_paid,branch_id,payment_status,status |
| 1.0 | 244 ms | 2 B | — | no | 200 | GET customers?branch_id=eq.{id}&created_at=gte.2026-11-12&created_at=lte.2026-12-11T23:59:59&limit=100&order=created_at.desc | id,customer_code,name,type,created_at,branch_id,branches(name),employees!assigned_agent_id(employee_name) |
| 1.0 | 244 ms | 2 B | — | no | 200 | GET branch_sales_targets?limit=500&offset=0&order=branch_id.asc,period.asc | branch_id,period,monthly_sales_target,quarterly_sales_target,stretch_goal_status |
| 1.0 | 244 ms | 5.7 KB | 15 | no | 200 | GET orders?agent_id=eq.{id}&branch_id=eq.{id}&limit=200&offset=0&order=required_date.asc.nullslast&payment_status=eq.Overdue&status=not.in.("Cancelled","Rejected","Draft") | id,order_number,customer_name,status,payment_status,total_amount,balance_due,order_date,required_date,branch_id,agent_id |
| 1.0 | 243 ms | 6.0 KB | 60 | no | 200 | GET orders?customer_id=in.({id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id})&status=not.in.("Cancelled","Rejected","Draft") | customer_id,balance_due,payment_status |
| 1.0 | 242 ms | 2 B | — | no | 200 | GET orders?agent_id=eq.{id}&branch_id=eq.{id}&limit=80&order=order_date.desc&order_date=gte.2026-11-12&order_date=lte.2026-12-11 | id,order_number,customer_name,status,payment_status,total_amount,balance_due,order_date,required_date,branch_id,agent_id |
| 1.0 | 241 ms | 1.3 KB | 12 | no | 200 | GET customers?assigned_agent_id=eq.{id}&branch_id=eq.{id}&limit=50&order=name.asc | id,name,city |
| 1.0 | 237 ms | 136 B | 2 | no | 200 | GET product_variants?id=in.({id},{id}) | id,cost_price |
| 0.2 | 355 ms | 47.9 KB | 50 | no | 200 | GET notifications?limit=50&order=created_at.desc&user_id=eq.{id} | id,user_id,category,title,message,urgent,read,action_url,action_label,branch_id,metadata,event_type,created_at |

### All time

Mean wall time **5.89 s** (min 5.17 s, max 8.53 s). Runs: 5.17 s, 5.22 s, 5.20 s, 5.33 s, 8.53 s.
Mean Supabase calls **37.2**. Mean transfer **1.31 MB**.

| Calls/run | Mean time | Mean size | Rows | Capped | Status | API call | Select |
| ---: | ---: | ---: | ---: | --- | --- | --- | --- |
| 7.0 | 435 ms | 22.7 KB | 93 | no | 200 | GET orders?id=in.({id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},… | id,branch_id,agent_id,customers(assigned_agent_id,client_type) |
| 3.0 | 417 ms | 15.4 KB | 66 | no | 200 | GET order_proof_documents?order_id=in.({id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},…&type=eq.payment | id,order_id,payment_cash_amount,payment_credit_amount,payment_adjustment,notes,commission_paid_at |
| 2.0 | 425 ms | 175.0 KB | 420 | no | 200 | GET orders?limit=500&offset=500&order=order_date.asc&order_date=gte.2020-01-01&order_date=lte.2026-12-11&status=not.in.("Cancelled","Rejected","Draft") | agent_id,agent_name,branch_id,order_date,total_amount,amount_paid,balance_due,discount_percent,customer_id,payment_status,status,customers(assigned_agent_id) |
| 2.0 | 403 ms | 208.4 KB | 500 | no | 200 | GET orders?limit=500&offset=0&order=order_date.asc&order_date=gte.2020-01-01&order_date=lte.2026-12-11&status=not.in.("Cancelled","Rejected","Draft") | agent_id,agent_name,branch_id,order_date,total_amount,amount_paid,balance_due,discount_percent,customer_id,payment_status,status,customers(assigned_agent_id) |
| 1.0 | 549 ms | 17.5 KB | 54 | no | 200 | GET customers?branch_id=eq.{id}&created_at=gte.2020-01-01&created_at=lte.2026-12-11T23:59:59&limit=100&order=created_at.desc | id,customer_code,name,type,created_at,branch_id,branches(name),employees!assigned_agent_id(employee_name) |
| 1.0 | 456 ms | 5.8 KB | 24 | no | 200 | GET orders?id=in.({id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id}) | id,branch_id,agent_id,customers(assigned_agent_id,client_type) |
| 1.0 | 440 ms | 96.2 KB | 400 | no | 200 | GET order_proof_documents?commission_paid_at=gte.2020-01-01T00:00:00.000Z&commission_paid_at=lte.2026-12-11T23:59:59.999Z&commission_paid_at=not.is.null&limit=400&offset=0&order=commission_paid_at.asc,id.asc&type=eq.payment | id,order_id,payment_cash_amount,payment_credit_amount,payment_adjustment,notes,commission_paid_at |
| 1.0 | 434 ms | 108.8 KB | 251 | no | 200 | GET orders?branch_id=eq.{id}&limit=500&offset=0&order=order_date.asc&order_date=gte.2020-01-01&order_date=lte.2026-12-11&status=not.in.("Cancelled","Rejected","Draft") | agent_id,branch_id,customers(assigned_agent_id),order_line_items(quantity,line_total,variant_id) |
| 1.0 | 395 ms | 3.0 KB | 45 | no | 200 | GET product_variants?id=in.({id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},… | id,cost_price |
| 1.0 | 394 ms | 2 B | — | no | 200 | GET agent_alerts?limit=50&order=created_at.desc | id,agent_id,type,severity,title,message,branch_id,action_required,created_at |
| 1.0 | 391 ms | 2 B | — | no | 200 | GET orders?limit=500&offset=0&order=order_date.asc&order_date=gte.2013-01-20&order_date=lte.2019-12-31&status=not.in.("Cancelled","Rejected","Draft") | agent_id,agent_name,branch_id,order_date,total_amount,amount_paid,balance_due,discount_percent,customer_id,payment_status,status,customers(assigned_agent_id) |
| 1.0 | 389 ms | 1.1 KB | 4 | no | 200 | GET employees?branch_id=eq.{id}&order=employee_name.asc&role=eq.Sales Agent | id,employee_id,employee_name,email,branch_id,status,join_date,branches(name) |
| 1.0 | 388 ms | 2 B | — | no | 200 | GET orders?branch_id=eq.{id}&limit=500&offset=0&order=order_date.asc&order_date=gte.2013-01-20&order_date=lte.2019-12-31&status=not.in.("Cancelled","Rejected","Draft") | agent_id,branch_id,customers(assigned_agent_id),order_line_items(quantity,line_total,variant_id) |
| 1.0 | 380 ms | 12.0 KB | 251 | no | 200 | GET orders?branch_id=eq.{id}&limit=500&offset=0&order=order_date.asc,id.asc&order_date=gte.2020-01-01&order_date=lte.2026-12-11&status=not.in.("Cancelled","Rejected","Draft") | id |
| 1.0 | 371 ms | 2 B | — | no | 200 | GET customers?assigned_agent_id=is.null&branch_id=eq.{id}&limit=50&order=name.asc | id,name,city,type,branches(name) |
| 1.0 | 366 ms | 35.8 KB | 235 | no | 200 | GET customers?created_at=gte.2020-01-01&created_at=lte.2026-12-11T23:59:59 | id,assigned_agent_id,created_at |
| 1.0 | 351 ms | 4.4 KB | 17 | no | 200 | GET order_proof_documents?commission_paid_at=is.null&order_id=in.({id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},…&type=eq.payment | id,order_id,uploaded_at,payment_cash_amount,payment_credit_amount,payment_adjustment,notes,commission_paid_at |
| 1.0 | 323 ms | 10.4 KB | 60 | no | 200 | GET orders?agent_id=eq.{id}&branch_id=eq.{id}&order_date=gte.2020-01-01&order_date=lte.2026-12-11&status=not.in.("Cancelled","Rejected","Draft") | order_date,total_amount,amount_paid,agent_id,branch_id |
| 1.0 | 322 ms | 5.5 KB | 54 | no | 200 | GET customers?branch_id=eq.{id}&created_at=gte.2020-01-01&created_at=lte.2026-12-11T23:59:59 | created_at,branch_id |
| 1.0 | 304 ms | 6.0 KB | 60 | no | 200 | GET orders?customer_id=in.({id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id})&status=not.in.("Cancelled","Rejected","Draft") | customer_id,balance_due,payment_status |
| 1.0 | 301 ms | 5.8 KB | 24 | no | 200 | GET order_proof_documents?commission_paid_at=gte.2020-01-01T00:00:00.000Z&commission_paid_at=lte.2026-12-11T23:59:59.999Z&commission_paid_at=not.is.null&limit=400&offset=400&order=commission_paid_at.asc,id.asc&type=eq.payment | id,order_id,payment_cash_amount,payment_credit_amount,payment_adjustment,notes,commission_paid_at |
| 1.0 | 290 ms | 2 B | — | no | 200 | GET agent_targets?period=in.(2020-01,2020-02,2020-03,2020-04,2020-05,2020-06,2020-07,2020-08,2020-09,2020-10,2020-11,2020-12,2021-01,2021-02,2021-03,2021-04,2021-05,2021-06,2021-07,202… | employee_id,period,monthly_sales_target |
| 1.0 | 278 ms | 2 B | — | no | 200 | GET branch_sales_targets?limit=500&offset=0&order=branch_id.asc,period.asc | branch_id,period,monthly_sales_target,quarterly_sales_target,stretch_goal_status |
| 1.0 | 276 ms | 1.3 KB | 12 | no | 200 | GET customers?assigned_agent_id=eq.{id}&branch_id=eq.{id}&limit=50&order=name.asc | id,name,city |
| 1.0 | 275 ms | 18.1 KB | 67 | no | 200 | GET orders?agent_id=eq.{id}&branch_id=eq.{id}&limit=200&offset=0&order=order_date.desc | id,order_number,customer_name,branch_id,agent_id,customers(client_type) |
| 1.0 | 275 ms | 25.1 KB | 67 | no | 200 | GET orders?agent_id=eq.{id}&branch_id=eq.{id}&limit=80&order=order_date.desc&order_date=gte.2020-01-01&order_date=lte.2026-12-11 | id,order_number,customer_name,status,payment_status,total_amount,balance_due,order_date,required_date,branch_id,agent_id |
| 1.0 | 275 ms | 5.7 KB | 15 | no | 200 | GET orders?agent_id=eq.{id}&branch_id=eq.{id}&limit=200&offset=0&order=required_date.asc.nullslast&payment_status=eq.Overdue&status=not.in.("Cancelled","Rejected","Draft") | id,order_number,customer_name,status,payment_status,total_amount,balance_due,order_date,required_date,branch_id,agent_id |
| 0.2 | 232 ms | 47.9 KB | 50 | no | 200 | GET notifications?limit=50&order=created_at.desc&user_id=eq.{id} | id,user_id,category,title,message,urgent,read,action_url,action_label,branch_id,metadata,event_type,created_at |

## Driver overview

Path `/`. Role Driver. Opened by role switch.
Date controls set to All time: Last 30 days.

### Default filters

Mean wall time **1.17 s** (min 734 ms, max 1.59 s). Runs: 734 ms, 1.59 s, 1.01 s, 1.52 s, 985 ms.
Mean Supabase calls **3.2**. Mean transfer **9.7 KB**.

| Calls/run | Mean time | Mean size | Rows | Capped | Status | API call | Select |
| ---: | ---: | ---: | ---: | --- | --- | --- | --- |
| 1.0 | 442 ms | 132 B | 1 | no | 200 | GET employees?id=eq.{id} | id,employee_name,branch_id |
| 1.0 | 400 ms | 2 B | — | no | 200 | GET trips?driver_id=eq.{id}&order=scheduled_date.asc | id,trip_number,status,scheduled_date,departure_time,eta,delay_reason,vehicle_id,vehicle_name,driver_id,driver_name,destinations,order_ids,capacity_used_percent,branch_id |
| 1.0 | 269 ms | 2 B | — | no | 200 | GET trips?driver_name=eq.Executive Admin&order=scheduled_date.asc | id,trip_number,status,scheduled_date,departure_time,eta,delay_reason,vehicle_id,vehicle_name,driver_id,driver_name,destinations,order_ids,capacity_used_percent,branch_id |
| 0.2 | 847 ms | 47.9 KB | 50 | no | 200 | GET notifications?limit=50&order=created_at.desc&user_id=eq.{id} | id,user_id,category,title,message,urgent,read,action_url,action_label,branch_id,metadata,event_type,created_at |

### All time

The date control was set to All time and no new Supabase calls started.

