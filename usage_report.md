# Page usage report

Surveyed 12/11/2026, 2:18:23 PM against http://localhost:3000, signed in as executive@lamtex.com, branch Manila.
Each mean is 5 measured runs after 1 discarded warmup. Wall time starts at navigation or the role switch and stops when no “Loading…” text is visible and Supabase has been quiet for 1200 ms (open cap 45s, all-time cap 90s). A star on a run means it hit that cap.
The all-time figure is the refetch after every visible date control on that page was set to All time. It is not a second cold navigation. “no refetch” means that click started no Supabase calls, so it is not counted as a load. Pages with no date control have no all-time row.
Role overviews other than Executive are opened with the role switch and are timed only after that overview’s own tables respond. A reload returns the session to Executive.
Page calls leave out the repeated shell reads (employee, role, permissions, notifications, branches).
API calls are Supabase REST and storage requests. Auth token calls are omitted. Record ids in filters are written as `{id}`. “Capped” means a response came back with at least 1,000 rows, which is the usual PostgREST page size, so the page may be missing rows.

Retried 12/11/2026, 7:44:28 PM: Executive overview, Orders, Products, Logistics, Warehouse, Finance, Agent analytics, Reports, Settings, Audit log, Purchase requests, Purchase orders, Production requests, Inter-branch requests, Warehouse overview, Logistics overview, Agent overview, Driver overview.

## Summary

| Page | Path | How opened | Mean open | Calls | Page calls | Transfer | All-time refetch | All-time calls |
| --- | --- | --- | ---: | ---: | ---: | ---: | ---: | ---: |
| Reports | /reports | reload | 34.7 s | 271.0 | 258.0 | 10.59 MB | 27.3 s | 134.8 |
| Agent analytics | /agents | reload | 6.66 s | 34.0 | 28.0 | 59.8 KB | 22.9 s | 47.0 |
| Finance | /finance | reload | 11.9 s | 34.8 | 30.4 | 1.96 MB | 19.3 s | 28.2 |
| Logistics | /logistics | reload | 11.9 s | 32.0 | 26.0 | 519.3 KB | no refetch | 0 |
| Orders | /orders | reload | 4.80 s | 9.0 | 3.0 | 48.5 KB | 9.20 s | 11.0 |
| Warehouse | /warehouse | reload | 8.71 s | 20.0 | 14.0 | 114.4 KB | — | — |
| Warehouse overview | / | role switch | 1.44 s | 35.0 | 33.0 | 508.4 KB | 4.54 s | 0.6 |
| Order detail | /orders/1873337f-288e-4282-8660-e773b10e1e10 | reload | 4.49 s | 165.0 | 17.0 | 132.1 KB | — | — |
| Employee detail | /employees/0a443ceb-5405-4b20-93ac-449703316147 | reload | 4.39 s | 242.0 | 31.0 | 215.6 KB | — | — |
| Agent overview | / | role switch | 2.22 s | 46.2 | 42.0 | 85.5 KB | 4.16 s | 38.4 |
| Customer detail | /customers/8b646f4a-7336-4aa5-bc09-2adb2b8b7f89 | reload | 4.03 s | 164.0 | 16.0 | 120.6 KB | — | — |
| Inter-branch request detail | /inter-branch-requests/064c5a2d-9ac0-4522-81e9-758e490af878 | reload | 3.86 s | 165.8 | 13.8 | 104.3 KB | — | — |
| Chats | /chats | reload | 3.81 s | 165.0 | 11.0 | 136.9 KB | — | — |
| Trips | /trips | reload | 3.76 s | 160.0 | 10.0 | 555.5 KB | — | — |
| Purchase requests | /purchase-requests | reload | 3.29 s | 4.0 | 0.0 | 48.3 KB | — | — |
| Employees | /employees | reload | 3.14 s | 176.0 | 24.0 | 671.3 KB | — | — |
| Executive overview | / | reload | 4.81 s | 48.0 | 44.0 | 621.4 KB | 3.11 s | 21.0 |
| Products | /products | reload | 3.06 s | 18.0 | 14.0 | 270.1 KB | — | — |
| Settings | /settings | reload | 2.98 s | 5.0 | 1.0 | 48.6 KB | — | — |
| Audit log | /audit | reload | 2.98 s | 4.0 | 0.0 | 48.3 KB | — | — |
| Product category | /products/category/m-hdpe-pipes | reload | 2.98 s | 157.0 | 9.0 | 195.0 KB | — | — |
| Raw materials | /materials | reload | 2.89 s | 164.0 | 14.0 | 464.4 KB | — | — |
| Customers | /customers | reload | 2.75 s | 152.0 | 4.0 | 386.7 KB | — | — |
| Purchase order detail | /purchase-orders/698225a5-c8e5-4c05-91f4-18c9c2c6bc2c | reload | 2.69 s | 161.0 | 13.0 | 227.2 KB | — | — |
| Suppliers | /suppliers | reload | 2.58 s | 153.0 | 3.0 | 263.1 KB | — | — |
| Production requests | /production-requests | reload | 2.58 s | 152.0 | 2.0 | 141.8 KB | no refetch | 0 |
| Production request detail | /production-requests/efb1e21c-dc09-4c16-90cb-cf010dd2c42a | reload | 2.56 s | 154.0 | 6.0 | 103.4 KB | — | — |
| Material category | /materials/category/m-pvc-resin | reload | 2.54 s | 155.0 | 7.0 | 271.2 KB | — | — |
| Material detail | /materials/045b9b6f-0818-4653-9bed-c0e15d402ffe | reload | 2.51 s | 157.0 | 9.0 | 172.9 KB | — | — |
| Purchase orders | /purchase-orders | reload | 2.50 s | 152.0 | 2.0 | 195.1 KB | no refetch | 0 |
| Inter-branch requests | /inter-branch-requests | reload | 2.44 s | 152.0 | 2.0 | 112.6 KB | no refetch | 0 |
| Supplier detail | /suppliers/358a72da-1f4d-4f36-b37d-b2c9788d5e1c | reload | 2.28 s | 152.0 | 4.0 | 105.2 KB | — | — |
| Driver overview | / | role switch | 781 ms | 6.0 | 4.0 | 272 B | 1.80 s | 0.4 |
| Logistics overview | / | role switch | 950 ms | 12.0 | 12.0 | 391.5 KB | 1.41 s | 7.4 |
| Product family | /products/category/m-pressure-line/family/024dff19-6f86-4348-90aa-40b977a3f6f5 | reload | 3.62 s | 158.6 | 8.8 | 228.1 KB | 951 ms | 2.0 |

## Pages

## Executive overview

Path `/`. Role Executive. Opened by reload.
Date controls set to All time: Last 30 days.

### Default filters

Mean wall time **4.81 s** (min 4.45 s, max 5.30 s). Runs: 4.45 s, 4.86 s, 5.30 s, 4.54 s, 4.92 s.
Mean Supabase calls **48.0**. Mean transfer **621.4 KB**.

| Calls/run | Mean time | Mean size | Rows | Capped | Status | API call | Select |
| ---: | ---: | ---: | ---: | --- | --- | --- | --- |
| 2.0 | 1.85 s | 2 B | — | no | 200 | GET order_line_items?limit=1000&orders.branch_id=eq.{id}&orders.order_date=gte.2026-11-12&orders.order_date=lte.2026-12-11&orders.status=in.(Approved,Scheduled,Loading,Packed,Ready,In Transit,Delivered,Completed) | quantity,line_total,variant_id,orders!inner(branch_id,status,order_date),product_variants(product_id,products(id,name,branch,product_categories(name,slug))) |
| 2.0 | 1.81 s | 137.3 KB | 728 | no | 200 | GET order_proof_documents?type=eq.payment | payment_cash_amount,payment_credit_amount,payment_adjustment,notes,commission_paid_at,orders(customers(client_type)) |
| 2.0 | 1.77 s | 2 B | — | no | 200 | POST rpc/process_newly_overdue_orders?body={} | — |
| 2.0 | 1.62 s | 2 B | — | no | 200 | GET trips?branch_id=eq.{id}&scheduled_date=gte.2026-11-12&scheduled_date=lte.2026-12-11 | id,status,scheduled_date,branch_id,actual_arrival,eta,delay_reason |
| 2.0 | 1.62 s | 2 B | — | no | 200 | GET orders?branch_id=eq.{id}&customer_id=not.is.null&limit=1000&order_date=gte.2026-11-12&order_date=lte.2026-12-11&status=in.(Approved,Scheduled,Loading,Packed,Ready,In Transit,Delivered,Completed) | customer_id,customer_name,total_amount,status,order_date,branch_id |
| 2.0 | 1.58 s | 2 B | — | no | 200 | GET orders?branch_id=eq.{id}&limit=1000&order_date=gte.2026-11-12&order_date=lte.2026-12-11&status=in.(Approved,Scheduled,Loading,Packed,Ready,In Transit,Delivered,Completed) | agent_id,agent_name,total_amount,status,order_date,branch_id,branches(name) |
| 2.0 | 1.58 s | 2 B | — | no | 200 | GET orders?branch_id=eq.{id}&order_date=gte.2026-11-12&order_date=lte.2026-12-11&status=in.(Approved,Scheduled,Loading,Packed,Ready,In Transit,Delivered,Completed) | order_date,total_amount,status,branch_id |
| 2.0 | 1.54 s | 89.4 KB | 142 | no | 200 | GET product_variants?is_hidden=eq.false&limit=500&reorder_point=gt.0 | id,sku,size,total_stock,reorder_point,safety_stock,branch,product_variant_stock(branch_id,quantity,branches(name)),products(id,name,is_hidden,product_categories(slug)) |
| 2.0 | 1.54 s | 13.5 KB | 50 | no | 200 | GET raw_materials?limit=50&order=total_stock.asc&reorder_point=gt.0 | id,name,sku,unit_of_measure,total_stock,reorder_point,safety_stock,monthly_consumption,primary_supplier,status |
| 2.0 | 1.50 s | 32.4 KB | 314 | no | 200 | GET orders?balance_due=gt.0 | branch_id,balance_due,payment_status |
| 2.0 | 1.47 s | 0 B | — | no | 200 | HEAD order_proof_documents?status=eq.pending&type=eq.payment | id |
| 2.0 | 1.46 s | 123 B | 1 | no | 200 | GET orders?branch_id=eq.{id}&order_date=gte.2026-10-13&order_date=lte.2026-11-11&status=in.(Approved,Scheduled,Loading,Packed,Ready,In Transit,Delivered,Completed) | order_date,total_amount,status,branch_id |
| 2.0 | 1.39 s | 668 B | 1 | no | 200 | GET orders?branch_id=eq.{id}&limit=50&order=order_date.asc&status=eq.Pending | id,order_number,customer_id,customer_name,agent_id,agent_name,branch_id,status,order_date,required_date,total_amount,discount_percent,discount_amount,branches(name),order_line_ite… |
| 2.0 | 1.35 s | 2 B | — | no | 200 | GET orders?branch_id=eq.{id}&order_date=gte.2026-11-12&order_date=lte.2026-12-11&status=in.(Approved,Scheduled,Loading,Packed,Ready,In Transit,Delivered,Completed) | order_date,total_amount,status |
| 2.0 | 1.31 s | 728 B | 2 | no | 200 | GET inter_branch_requests?limit=5&or=(requesting_branch_id.eq.{id},fulfilling_branch_id.eq.{id})&order=created_at.desc&status=eq.Pending | id,ibr_number,created_by,created_at,scheduled_departure_date,requesting_branch_id,fulfilling_branch_id,req_br:branches!requesting_branch_id(name),ful_br:branches!fulfilling_branch… |
| 2.0 | 1.31 s | 2 B | — | no | 200 | GET orders?order_date=gte.2026-11-12&order_date=lte.2026-12-11&status=in.(Approved,Scheduled,Loading,Packed,Ready,In Transit,Delivered,Completed) | branch_id,total_amount,status,order_date |
| 2.0 | 1.27 s | 2 B | — | no | 200 | GET payment_transactions?paid_at=gte.2026-11-30T16:00:00.000Z&paid_at=lt.2026-12-31T16:00:00.000Z&status=eq.completed | total_paid,paid_at,status |
| 2.0 | 1.27 s | 10.8 KB | 85 | no | 200 | GET orders?balance_due=gt.0&branch_id=eq.{id}&status=in.(Approved,Scheduled,Loading,Packed,Ready,In Transit,Partially Fulfilled,Delivered,Completed) | balance_due,actual_delivery,payment_terms,payment_status,status |
| 2.0 | 1.20 s | 654 B | 2 | no | 200 | GET production_requests?branch_id=eq.{id}&limit=5&order=request_date.asc&status=eq.Requested | id,pr_number,request_date,expected_completion_date,created_by,branch_id,branches:branches!branch_id(name),production_request_items(id) |
| 2.0 | 1.16 s | 869 B | 2 | no | 200 | GET purchase_orders?branch_id=eq.{id}&limit=5&order=order_date.asc&status=eq.Requested | id,po_number,order_date,expected_delivery_date,total_amount,branch_id,branches:branches!branch_id(name),suppliers(id,name),purchase_order_items(id) |
| 2.0 | 1.12 s | 2 B | — | no | 200 | GET payment_transactions?paid_at=gte.2026-11-11T16:00:00.000Z&paid_at=lt.2026-12-11T16:00:00.000Z&status=eq.completed | total_paid,paid_at,status |
| 2.0 | 976 ms | 67 B | 1 | no | 200 | GET product_variants?id=in.({id}) | id,cost_price |
| 1.0 | 974 ms | 47.9 KB | 50 | no | 200 | GET notifications?limit=50&order=created_at.desc&user_id=eq.{id} | id,user_id,category,title,message,urgent,read,action_url,action_label,branch_id,metadata,event_type,created_at |
| 1.0 | 862 ms | 310 B | 4 | no | 200 | GET branches?is_active=eq.true&order=name.asc | id,name,code |
| 1.0 | 862 ms | 5 B | 1 | no | 200 | POST rpc/my_access_revoked?body={} | — |
| 1.0 | 767 ms | 156 B | 1 | no | 200 | GET employees?auth_user_id=eq.{id} | id,employee_name,user_role,role,branches(name) |

### All time

Mean wall time **3.11 s** (min 2.58 s, max 4.38 s). Runs: 2.96 s, 3.02 s, 4.38 s, 2.63 s, 2.58 s.
Mean Supabase calls **21.0**. Mean transfer **918.6 KB**.

| Calls/run | Mean time | Mean size | Rows | Capped | Status | API call | Select |
| ---: | ---: | ---: | ---: | --- | --- | --- | --- |
| 1.0 | 1.93 s | 295.7 KB | 644 | no | 200 | GET order_line_items?limit=1000&orders.branch_id=eq.{id}&orders.order_date=gte.2020-01-01&orders.order_date=lte.2026-12-11&orders.status=in.(Approved,Scheduled,Loading,Packed,Ready,In Transit,Delivered,Completed) | quantity,line_total,variant_id,orders!inner(branch_id,status,order_date),product_variants(product_id,products(id,name,branch,product_categories(name,slug))) |
| 1.0 | 1.55 s | 137.3 KB | 728 | no | 200 | GET order_proof_documents?type=eq.payment | payment_cash_amount,payment_credit_amount,payment_adjustment,notes,commission_paid_at,orders(customers(client_type)) |
| 1.0 | 1.47 s | 0 B | — | no | 200 | HEAD order_proof_documents?status=eq.pending&type=eq.payment | id |
| 1.0 | 1.47 s | 112.5 KB | 911 | no | 200 | GET orders?order_date=gte.2020-01-01&order_date=lte.2026-12-11&status=in.(Approved,Scheduled,Loading,Packed,Ready,In Transit,Delivered,Completed) | branch_id,total_amount,status,order_date |
| 1.0 | 1.30 s | 67 B | 1 | no | 200 | GET product_variants?id=in.({id}) | id,cost_price |
| 1.0 | 1.24 s | 10.8 KB | 85 | no | 200 | GET orders?balance_due=gt.0&branch_id=eq.{id}&status=in.(Approved,Scheduled,Loading,Packed,Ready,In Transit,Partially Fulfilled,Delivered,Completed) | balance_due,actual_delivery,payment_terms,payment_status,status |
| 1.0 | 1.24 s | 58.8 KB | 249 | no | 200 | GET orders?branch_id=eq.{id}&limit=1000&order_date=gte.2020-01-01&order_date=lte.2026-12-11&status=in.(Approved,Scheduled,Loading,Packed,Ready,In Transit,Delivered,Completed) | agent_id,agent_name,total_amount,status,order_date,branch_id,branches(name) |
| 1.0 | 1.17 s | 668 B | 1 | no | 200 | GET orders?branch_id=eq.{id}&limit=50&order=order_date.asc&status=eq.Pending | id,order_number,customer_id,customer_name,agent_id,agent_name,branch_id,status,order_date,required_date,total_amount,discount_percent,discount_amount,branches(name),order_line_ite… |
| 1.0 | 1.17 s | 89.4 KB | 142 | no | 200 | GET product_variants?is_hidden=eq.false&limit=500&reorder_point=gt.0 | id,sku,size,total_stock,reorder_point,safety_stock,branch,product_variant_stock(branch_id,quantity,branches(name)),products(id,name,is_hidden,product_categories(slug)) |
| 1.0 | 1.17 s | 32.4 KB | 314 | no | 200 | GET orders?balance_due=gt.0 | branch_id,balance_due,payment_status |
| 1.0 | 1.16 s | 56.6 KB | 249 | no | 200 | GET orders?branch_id=eq.{id}&customer_id=not.is.null&limit=1000&order_date=gte.2020-01-01&order_date=lte.2026-12-11&status=in.(Approved,Scheduled,Loading,Packed,Ready,In Transit,Delivered,Completed) | customer_id,customer_name,total_amount,status,order_date,branch_id |
| 1.0 | 1.09 s | 728 B | 2 | no | 200 | GET inter_branch_requests?limit=5&or=(requesting_branch_id.eq.{id},fulfilling_branch_id.eq.{id})&order=created_at.desc&status=eq.Pending | id,ibr_number,created_by,created_at,scheduled_departure_date,requesting_branch_id,fulfilling_branch_id,req_br:branches!requesting_branch_id(name),ful_br:branches!fulfilling_branch… |
| 1.0 | 1.09 s | 18.4 KB | 249 | no | 200 | GET orders?branch_id=eq.{id}&order_date=gte.2020-01-01&order_date=lte.2026-12-11&status=in.(Approved,Scheduled,Loading,Packed,Ready,In Transit,Delivered,Completed) | order_date,total_amount,status |
| 1.0 | 1.01 s | 654 B | 2 | no | 200 | GET production_requests?branch_id=eq.{id}&limit=5&order=request_date.asc&status=eq.Requested | id,pr_number,request_date,expected_completion_date,created_by,branch_id,branches:branches!branch_id(name),production_request_items(id) |
| 1.0 | 1.01 s | 869 B | 2 | no | 200 | GET purchase_orders?branch_id=eq.{id}&limit=5&order=order_date.asc&status=eq.Requested | id,po_number,order_date,expected_delivery_date,total_amount,branch_id,branches:branches!branch_id(name),suppliers(id,name),purchase_order_items(id) |
| 1.0 | 1.01 s | 2 B | — | no | 200 | GET payment_transactions?paid_at=gte.2026-11-30T16:00:00.000Z&paid_at=lt.2026-12-31T16:00:00.000Z&status=eq.completed | total_paid,paid_at,status |
| 1.0 | 1.01 s | 13.5 KB | 50 | no | 200 | GET raw_materials?limit=50&order=total_stock.asc&reorder_point=gt.0 | id,name,sku,unit_of_measure,total_stock,reorder_point,safety_stock,monthly_consumption,primary_supplier,status |
| 1.0 | 1.01 s | 59.5 KB | 247 | no | 200 | GET trips?branch_id=eq.{id}&scheduled_date=gte.2020-01-01&scheduled_date=lte.2026-12-11 | id,status,scheduled_date,branch_id,actual_arrival,eta,delay_reason |
| 1.0 | 1.01 s | 30.8 KB | 249 | no | 200 | GET orders?branch_id=eq.{id}&order_date=gte.2020-01-01&order_date=lte.2026-12-11&status=in.(Approved,Scheduled,Loading,Packed,Ready,In Transit,Delivered,Completed) | order_date,total_amount,status,branch_id |
| 1.0 | 1.01 s | 2 B | — | no | 200 | POST rpc/process_newly_overdue_orders?body={} | — |
| 1.0 | 933 ms | 2 B | — | no | 200 | GET payment_transactions?paid_at=gte.2019-12-31T16:00:00.000Z&paid_at=lt.2026-12-11T16:00:00.000Z&status=eq.completed | total_paid,paid_at,status |

## Orders

Path `/orders`. Role Executive. Opened by reload.
Date controls set to All time: Last 30 days.

### Default filters

Mean wall time **4.80 s** (min 4.76 s, max 4.92 s). Runs: 4.76 s, 4.76 s, 4.78 s, 4.92 s, 4.78 s.
Mean Supabase calls **9.0**. Mean transfer **48.5 KB**.

| Calls/run | Mean time | Mean size | Rows | Capped | Status | API call | Select |
| ---: | ---: | ---: | ---: | --- | --- | --- | --- |
| 2.0 | 1.10 s | 47 B | 1 | no | 200 | GET branches?name=eq.Manila | id |
| 2.0 | 762 ms | 2 B | — | no | 200 | GET orders?branch_id=eq.{id}&order=created_at.desc&order_date=gte.2026-11-12&order_date=lte.2026-12-11 | id,order_number,customer_id,customer_name,agent_id,agent_name,branch_id,order_date,required_date,scheduled_departure_date,estimated_delivery,actual_delivery,due_date,subtotal,disc… |
| 1.0 | 887 ms | 310 B | 4 | no | 200 | GET branches?is_active=eq.true&order=name.asc | id,name,code |
| 1.0 | 886 ms | 5 B | 1 | no | 200 | POST rpc/my_access_revoked?body={} | — |
| 1.0 | 800 ms | 47.9 KB | 50 | no | 200 | GET notifications?limit=50&order=created_at.desc&user_id=eq.{id} | id,user_id,category,title,message,urgent,read,action_url,action_label,branch_id,metadata,event_type,created_at |
| 1.0 | 770 ms | 56 B | 1 | no | 200 | GET trips?branch_id=eq.{id}&status=eq.Delayed | order_ids |
| 1.0 | 767 ms | 156 B | 1 | no | 200 | GET employees?auth_user_id=eq.{id} | id,employee_name,user_role,role,branches(name) |

### All time

Mean wall time **9.20 s** (min 9.02 s, max 9.58 s). Runs: 9.20 s, 9.02 s, 9.58 s, 9.17 s, 9.04 s.
Mean Supabase calls **11.0**. Mean transfer **378.2 KB**.

| Calls/run | Mean time | Mean size | Rows | Capped | Status | API call | Select |
| ---: | ---: | ---: | ---: | --- | --- | --- | --- |
| 7.0 | 781 ms | 6.6 KB | 35 | no | 200 | GET trips?order_ids=ov.{{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},… | id,trip_number,status,scheduled_date,order_ids |
| 1.0 | 1.01 s | 47 B | 1 | no | 200 | GET branches?name=eq.Manila | id |
| 1.0 | 772 ms | 263.4 KB | 277 | no | 200 | GET orders?branch_id=eq.{id}&order=created_at.desc | id,order_number,customer_id,customer_name,agent_id,agent_name,branch_id,order_date,required_date,scheduled_departure_date,estimated_delivery,actual_delivery,due_date,subtotal,disc… |
| 1.0 | 770 ms | 56 B | 1 | no | 200 | GET trips?branch_id=eq.{id}&status=eq.Delayed | order_ids |
| 1.0 | 763 ms | 68.4 KB | 708 | no | 200 | GET order_line_items?order_id=in.({id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},… | order_id,discount_amount,line_total |

## Products

Path `/products`. Role Executive. Opened by reload.

### Default filters

Mean wall time **3.06 s** (min 2.81 s, max 3.73 s). Runs: 2.91 s, 2.93 s, 2.94 s, 3.73 s, 2.81 s.
Mean Supabase calls **18.0**. Mean transfer **270.1 KB**.

| Calls/run | Mean time | Mean size | Rows | Capped | Status | API call | Select |
| ---: | ---: | ---: | ---: | --- | --- | --- | --- |
| 2.0 | 805 ms | 25.1 KB | 18 | no | 200 | GET products?branch=eq.Manila | id,category_id,status,total_variants,total_revenue,product_variants(id,is_hidden,status,total_stock,reorder_point,product_variant_stock(branch_id,quantity,branches(name))) |
| 2.0 | 804 ms | 5.2 KB | 12 | no | 200 | GET product_categories?branch=eq.Manila&order=sort_order.asc | * |
| 1.0 | 932 ms | 310 B | 4 | no | 200 | GET branches?is_active=eq.true&order=name.asc | id,name,code |
| 1.0 | 932 ms | 5 B | 1 | no | 200 | POST rpc/my_access_revoked?body={} | — |
| 1.0 | 807 ms | 47.9 KB | 50 | no | 200 | GET notifications?limit=50&order=created_at.desc&user_id=eq.{id} | id,user_id,category,title,message,urgent,read,action_url,action_label,branch_id,metadata,event_type,created_at |
| 1.0 | 767 ms | 156 B | 1 | no | 200 | GET employees?auth_user_id=eq.{id} | id,employee_name,user_role,role,branches(name) |
| 1.0 | 2 ms | 61.2 KB | — | no | 200 | GET storage/object/public/images/product-images/garden-hose.webp | — |
| 1.0 | 1 ms | 3.8 KB | — | no | 200 | GET storage/object/public/images/product-images/tee-pipe.webp | — |
| 1.0 | 0 ms | 4.6 KB | — | no | 200 | GET storage/object/public/images/product-images/junction-box.webp | — |
| 1.0 | 0 ms | 8.8 KB | — | no | 200 | GET storage/object/public/images/product-images/sanitary-pipe.webp | — |
| 1.0 | 0 ms | 5.8 KB | — | no | 200 | GET storage/object/public/images/product-images/coupling.webp | — |
| 1.0 | 0 ms | 13.5 KB | — | no | 200 | GET storage/object/public/images/product-images/electric-conduit-pipe.webp | — |
| 1.0 | 0 ms | 22.1 KB | — | no | 200 | GET storage/object/public/images/product-images/pressure-line-pipe.webp | — |
| 1.0 | 0 ms | 29.0 KB | — | no | 200 | GET storage/object/public/images/product-images/in-house-pipe.webp | — |
| 1.0 | 0 ms | 9.0 KB | — | no | 200 | GET storage/object/public/images/product-images/ball-valve.webp | — |
| 1.0 | 0 ms | 3.3 KB | — | no | 200 | GET storage/object/public/images/product-images/elbow-pipe.webp | — |

## Raw materials

Path `/materials`. Role Executive. Opened by reload.

### Default filters

Mean wall time **2.89 s** (min 2.74 s, max 3.21 s). Runs: 2.79 s, 2.85 s, 3.21 s, 2.84 s, 2.74 s.
Mean Supabase calls **164.0**. Mean transfer **464.4 KB**.

| Calls/run | Mean time | Mean size | Rows | Capped | Status | API call | Select |
| ---: | ---: | ---: | ---: | --- | --- | --- | --- |
| 45.0 | 278 ms | 48 B | 1 | no | 200 | GET employees?id=eq.{id} | user_role,role |
| 48.0 | 249 ms | 45 B | 1 | no | 200 | GET employee_user_roles?employee_id=eq.{id}&order=is_primary.desc | user_role,is_primary |
| 3.0 | 272 ms | 2 B | — | no | 200 | GET employee_customer_permissions?employee_id=eq.{id} | permissions |
| 3.0 | 258 ms | 2 B | — | no | 200 | GET employee_settings_permissions?employee_id=eq.{id} | permissions |
| 3.0 | 256 ms | 2 B | — | no | 200 | GET employee_reports_permissions?employee_id=eq.{id} | permissions |
| 3.0 | 256 ms | 2 B | — | no | 200 | GET employee_material_permissions?employee_id=eq.{id} | permissions |
| 3.0 | 254 ms | 2 B | — | no | 200 | GET employee_supplier_permissions?employee_id=eq.{id} | permissions |
| 3.0 | 253 ms | 2 B | — | no | 200 | GET employee_order_permissions?employee_id=eq.{id} | permissions |
| 3.0 | 252 ms | 2 B | — | no | 200 | GET employee_finance_permissions?employee_id=eq.{id} | permissions |
| 3.0 | 251 ms | 2 B | — | no | 200 | GET employee_inter_branch_request_permissions?employee_id=eq.{id} | permissions |
| 3.0 | 250 ms | 2 B | — | no | 200 | GET employee_logistics_permissions?employee_id=eq.{id} | permissions |
| 3.0 | 250 ms | 2 B | — | no | 200 | GET employee_employees_permissions?employee_id=eq.{id} | permissions |
| 3.0 | 248 ms | 5 B | 1 | no | 200 | POST rpc/my_access_revoked?body={} | — |
| 3.0 | 245 ms | 2 B | — | no | 200 | GET employee_production_request_permissions?employee_id=eq.{id} | permissions |
| 3.0 | 245 ms | 2 B | — | no | 200 | GET employee_agent_analytics_permissions?employee_id=eq.{id} | permissions |
| 3.0 | 245 ms | 2 B | — | no | 200 | GET employee_purchase_order_permissions?employee_id=eq.{id} | permissions |
| 3.0 | 244 ms | 2 B | — | no | 200 | GET employee_warehouse_permissions?employee_id=eq.{id} | permissions |
| 3.0 | 239 ms | 2 B | — | no | 200 | GET employee_product_permissions?employee_id=eq.{id} | permissions |
| 3.0 | 226 ms | 156 B | 1 | no | 200 | GET employees?auth_user_id=eq.{id} | id,employee_name,user_role,role,branches(name) |
| 2.0 | 245 ms | 4.6 KB | 31 | no | 200 | GET raw_materials?category_id=in.({id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id})&status=neq.Discontinued | id,name,total_stock,reorder_point,status |
| 2.0 | 243 ms | 5.9 KB | 31 | no | 200 | GET raw_materials?category_id=in.({id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id})&status=neq.Discontinued | id,total_stock,cost_per_unit,reorder_point,status,category_id |
| 2.0 | 243 ms | 47.9 KB | 50 | no | 200 | GET notifications?limit=50&order=created_at.desc&user_id=eq.{id} | id,user_id,category,title,message,urgent,read,action_url,action_label,branch_id,metadata,event_type,created_at |
| 2.0 | 241 ms | 82 B | 4 | no | 200 | GET branches?is_active=eq.true&order=name.asc | name |
| 2.0 | 227 ms | 6.9 KB | 14 | no | 200 | GET material_categories?branch_id=eq.{id}&is_active=eq.true&order=sort_order.asc | *,branches(name) |
| 2.0 | 225 ms | 13.0 KB | 111 | no | 200 | GET raw_materials?status=neq.Discontinued | id,category_id,status |
| 2.0 | 215 ms | 47 B | 1 | no | 200 | GET branches?name=eq.Manila | id |
| 1.0 | 5 ms | 57.5 KB | — | no | 200 | GET storage/object/public/images/raw-materials/low-density-polyethylene.webp | — |
| 1.0 | 4 ms | 78.9 KB | — | no | 200 | GET storage/object/public/images/raw-materials/polypropylene.webp | — |
| 1.0 | 4 ms | 79.4 KB | — | no | 200 | GET storage/object/public/images/raw-materials/polyethylene-terephthalate.webp | — |
| 1.0 | 4 ms | 28.2 KB | — | no | 200 | GET storage/object/public/images/raw-materials/polyvinyl-chloride.webp | — |
| 1.0 | 4 ms | 7.9 KB | — | no | 200 | GET storage/object/public/images/raw-materials/j-70.webp | — |
| 1.0 | 2 ms | 50.9 KB | — | no | 200 | GET storage/object/public/images/raw-materials/resin-powder.webp | — |

## Logistics

Path `/logistics`. Role Executive. Opened by reload.
Date controls set to All time: Last 365 days.

### Default filters

Mean wall time **11.9 s** (min 10.9 s, max 13.3 s). Runs: 12.9 s, 13.3 s, 11.3 s, 11.2 s, 10.9 s.
Mean Supabase calls **32.0**. Mean transfer **519.3 KB**.

| Calls/run | Mean time | Mean size | Rows | Capped | Status | API call | Select |
| ---: | ---: | ---: | ---: | --- | --- | --- | --- |
| 3.0 | 1.44 s | 455 B | 5 | no | 200 | GET vehicles?id=in.({id},{id},{id},{id},{id}) | id,type,plate_number |
| 2.0 | 1.92 s | 67 B | 1 | no | 200 | GET company_addresses?settings_id=eq.{id} | latitude,longitude,is_primary |
| 2.0 | 1.92 s | 350 B | 4 | no | 200 | GET trips?id=in.({id},{id},{id},{id}) | id,trip_number |
| 2.0 | 1.21 s | 1.4 KB | 4 | no | 200 | GET orders?branch_id=eq.{id}&status=in.(Approved,Partially Fulfilled) | id,order_number,customer_id,customer_name,required_date,delivery_address,delivery_type,urgency,volume_cbm,weight_kg,status |
| 2.0 | 1.21 s | 295 B | 3 | no | 200 | GET employees?branch_id=eq.{id}&order=employee_name.asc&role=eq.Truck Driver | id,employee_name,status |
| 2.0 | 1.06 s | 31.6 KB | 247 | no | 200 | GET trips?branch_id=eq.{id} | order_ids,status,vehicle_id |
| 2.0 | 1.06 s | 99 B | 1 | no | 200 | GET company_settings?branch_id=eq.{id} | id,hq_latitude,hq_longitude |
| 2.0 | 1.06 s | 3.7 KB | 4 | no | 200 | GET vehicles?branch_id=eq.{id}&order=vehicle_id.asc&type=eq.Truck | *,branches(name) |
| 2.0 | 1.05 s | 0 B | 4 | no | 200 | HEAD vehicles?branch_id=eq.{id}&type=eq.Truck | id |
| 2.0 | 812 ms | 366 B | 4 | no | 200 | GET customers?id=in.({id},{id},{id},{id}) | id,map_lat,map_lng |
| 2.0 | 770 ms | 1.6 KB | 8 | no | 200 | GET order_line_items?order_id=in.({id},{id},{id}) | order_id,quantity,quantity_delivered,product_variants(weight_kg,volume_cbm,outer_diameter_mm,length_m) |
| 2.0 | 757 ms | 13.3 KB | 99 | no | 200 | GET orders?id=in.({id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},… | id,customer_name,order_number |
| 1.0 | 1.25 s | 5 B | 1 | no | 200 | POST rpc/my_access_revoked?body={} | — |
| 1.0 | 1.25 s | 310 B | 4 | no | 200 | GET branches?is_active=eq.true&order=name.asc | id,name,code |
| 1.0 | 1.08 s | 47.9 KB | 50 | no | 200 | GET notifications?limit=50&order=created_at.desc&user_id=eq.{id} | id,user_id,category,title,message,urgent,read,action_url,action_label,branch_id,metadata,event_type,created_at |
| 1.0 | 1.07 s | 30.6 KB | 198 | no | 200 | GET orders?id=in.({id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},… | id,status,order_number,customer_name |
| 1.0 | 1.07 s | 164.0 KB | 247 | no | 200 | GET trips?branch_id=eq.{id}&limit=500&order=scheduled_date.asc,departure_time.asc&scheduled_date=lte.2026-12-31&status=not.eq.Failed | id,trip_number,status,scheduled_date,departure_time,eta,actual_arrival,delay_reason,vehicle_id,vehicle_name,driver_id,driver_name,destinations,order_ids,capacity_used_percent,weig… |
| 1.0 | 768 ms | 156 B | 1 | no | 200 | GET employees?auth_user_id=eq.{id} | id,employee_name,user_role,role,branches(name) |
| 1.0 | 739 ms | 169.5 KB | 247 | no | 200 | GET trips?branch_id=eq.{id}&order=scheduled_date.asc | id,trip_number,vehicle_id,vehicle_name,driver_id,driver_name,status,scheduled_date,departure_time,destinations,order_ids,capacity_used_percent,weight_used_kg,volume_used_cbm,max_w… |

### All time

The date control was set to All time and no new Supabase calls started.

## Trips

Path `/trips`. Role Executive. Opened by reload.

### Default filters

Mean wall time **3.76 s** (min 3.68 s, max 3.97 s). Runs: 3.68 s, 3.69 s, 3.78 s, 3.68 s, 3.97 s.
Mean Supabase calls **160.0**. Mean transfer **555.5 KB**.

| Calls/run | Mean time | Mean size | Rows | Capped | Status | API call | Select |
| ---: | ---: | ---: | ---: | --- | --- | --- | --- |
| 48.0 | 252 ms | 45 B | 1 | no | 200 | GET employee_user_roles?employee_id=eq.{id}&order=is_primary.desc | user_role,is_primary |
| 45.0 | 250 ms | 48 B | 1 | no | 200 | GET employees?id=eq.{id} | user_role,role |
| 4.0 | 274 ms | 13.3 KB | 99 | no | 200 | GET orders?id=in.({id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},… | id,customer_name,order_number |
| 3.0 | 257 ms | 2 B | — | no | 200 | GET employee_agent_analytics_permissions?employee_id=eq.{id} | permissions |
| 3.0 | 256 ms | 2 B | — | no | 200 | GET employee_warehouse_permissions?employee_id=eq.{id} | permissions |
| 3.0 | 253 ms | 2 B | — | no | 200 | GET employee_logistics_permissions?employee_id=eq.{id} | permissions |
| 3.0 | 253 ms | 2 B | — | no | 200 | GET employee_finance_permissions?employee_id=eq.{id} | permissions |
| 3.0 | 252 ms | 2 B | — | no | 200 | GET employee_employees_permissions?employee_id=eq.{id} | permissions |
| 3.0 | 251 ms | 2 B | — | no | 200 | GET employee_reports_permissions?employee_id=eq.{id} | permissions |
| 3.0 | 248 ms | 2 B | — | no | 200 | GET employee_purchase_order_permissions?employee_id=eq.{id} | permissions |
| 3.0 | 246 ms | 2 B | — | no | 200 | GET employee_supplier_permissions?employee_id=eq.{id} | permissions |
| 3.0 | 244 ms | 2 B | — | no | 200 | GET employee_settings_permissions?employee_id=eq.{id} | permissions |
| 3.0 | 243 ms | 2 B | — | no | 200 | GET employee_customer_permissions?employee_id=eq.{id} | permissions |
| 3.0 | 243 ms | 2 B | — | no | 200 | GET employee_inter_branch_request_permissions?employee_id=eq.{id} | permissions |
| 3.0 | 243 ms | 2 B | — | no | 200 | GET employee_material_permissions?employee_id=eq.{id} | permissions |
| 3.0 | 243 ms | 2 B | — | no | 200 | GET employee_production_request_permissions?employee_id=eq.{id} | permissions |
| 3.0 | 241 ms | 2 B | — | no | 200 | GET employee_order_permissions?employee_id=eq.{id} | permissions |
| 3.0 | 238 ms | 2 B | — | no | 200 | GET employee_product_permissions?employee_id=eq.{id} | permissions |
| 2.0 | 351 ms | 30.6 KB | 198 | no | 200 | GET orders?id=in.({id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},… | id,status,order_number,customer_name |
| 3.0 | 228 ms | 5 B | 1 | no | 200 | POST rpc/my_access_revoked?body={} | — |
| 3.0 | 221 ms | 156 B | 1 | no | 200 | GET employees?auth_user_id=eq.{id} | id,employee_name,user_role,role,branches(name) |
| 2.0 | 291 ms | 169.5 KB | 247 | no | 200 | GET trips?branch_id=eq.{id}&order=scheduled_date.asc | id,trip_number,vehicle_id,vehicle_name,driver_id,driver_name,status,scheduled_date,departure_time,destinations,order_ids,capacity_used_percent,weight_used_kg,volume_used_cbm,max_w… |
| 2.0 | 264 ms | 47.9 KB | 50 | no | 200 | GET notifications?limit=50&order=created_at.desc&user_id=eq.{id} | id,user_id,category,title,message,urgent,read,action_url,action_label,branch_id,metadata,event_type,created_at |
| 2.0 | 231 ms | 82 B | 4 | no | 200 | GET branches?is_active=eq.true&order=name.asc | name |
| 2.0 | 229 ms | 258 B | 4 | no | 200 | GET branches?is_active=eq.true | id,name |
| 2.0 | 221 ms | 455 B | 5 | no | 200 | GET vehicles?id=in.({id},{id},{id},{id},{id}) | id,type,plate_number |

## Warehouse

Path `/warehouse`. Role Executive. Opened by reload.

### Default filters

Mean wall time **8.71 s** (min 8.52 s, max 8.81 s). Runs: 8.52 s, 8.65 s, 8.81 s, 8.80 s, 8.76 s.
Mean Supabase calls **20.0**. Mean transfer **114.4 KB**.

| Calls/run | Mean time | Mean size | Rows | Capped | Status | API call | Select |
| ---: | ---: | ---: | ---: | --- | --- | --- | --- |
| 2.0 | 1.08 s | 45 B | 1 | no | 200 | GET branches?name=eq.Manila | id |
| 2.0 | 771 ms | 9.0 KB | 31 | no | 200 | GET raw_materials?category_id=in.({id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id})&status=neq.Discontinued | id,name,sku,total_stock,reorder_point,last_restock_date,status,unit_of_measure,material_categories(name,slug) |
| 2.0 | 771 ms | 964 B | 4 | no | 200 | GET production_request_items?product_variant_id=in.({id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},…&quantity_completed=gt.0 | product_variant_id,quantity_completed,production_requests!inner(updated_at,request_date,branch_id) |
| 2.0 | 771 ms | 530 B | 2 | no | 200 | GET purchase_order_items?material_id=in.({id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id})&quantity_received=gt.0 | material_id,quantity_received,purchase_orders!inner(updated_at,order_date,actual_delivery_date,branch_id) |
| 2.0 | 770 ms | 3.4 KB | 48 | no | 200 | GET product_variant_stock?branch_id=eq.{id}&variant_id=in.({id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},… | variant_id,quantity |
| 2.0 | 770 ms | 2.3 KB | 30 | no | 200 | GET material_stock?branch_id=eq.{id}&material_id=in.({id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id}) | material_id,quantity |
| 2.0 | 749 ms | 4.1 KB | 55 | no | 200 | GET material_categories?is_active=eq.true | id,branches(name) |
| 2.0 | 742 ms | 12.7 KB | 17 | no | 200 | GET products?branch=eq.Manila&status=neq.Discontinued | id,name,status,total_stock,product_categories(name,slug),product_variants(id,sku,size,reorder_point,safety_stock,last_restocked,status,total_stock) |
| 1.0 | 1.08 s | 47.9 KB | 50 | no | 200 | GET notifications?limit=50&order=created_at.desc&user_id=eq.{id} | id,user_id,category,title,message,urgent,read,action_url,action_label,branch_id,metadata,event_type,created_at |
| 1.0 | 974 ms | 310 B | 4 | no | 200 | GET branches?is_active=eq.true&order=name.asc | id,name,code |
| 1.0 | 974 ms | 5 B | 1 | no | 200 | POST rpc/my_access_revoked?body={} | — |
| 1.0 | 768 ms | 156 B | 1 | no | 200 | GET employees?auth_user_id=eq.{id} | id,employee_name,user_role,role,branches(name) |

## Customers

Path `/customers`. Role Executive. Opened by reload.

### Default filters

Mean wall time **2.75 s** (min 2.63 s, max 3.17 s). Runs: 2.63 s, 3.17 s, 2.65 s, 2.66 s, 2.63 s.
Mean Supabase calls **152.0**. Mean transfer **386.7 KB**.

| Calls/run | Mean time | Mean size | Rows | Capped | Status | API call | Select |
| ---: | ---: | ---: | ---: | --- | --- | --- | --- |
| 48.0 | 251 ms | 45 B | 1 | no | 200 | GET employee_user_roles?employee_id=eq.{id}&order=is_primary.desc | user_role,is_primary |
| 45.0 | 241 ms | 48 B | 1 | no | 200 | GET employees?id=eq.{id} | user_role,role |
| 3.0 | 267 ms | 2 B | — | no | 200 | GET employee_production_request_permissions?employee_id=eq.{id} | permissions |
| 3.0 | 267 ms | 2 B | — | no | 200 | GET employee_warehouse_permissions?employee_id=eq.{id} | permissions |
| 3.0 | 260 ms | 2 B | — | no | 200 | GET employee_inter_branch_request_permissions?employee_id=eq.{id} | permissions |
| 3.0 | 259 ms | 2 B | — | no | 200 | GET employee_customer_permissions?employee_id=eq.{id} | permissions |
| 3.0 | 259 ms | 2 B | — | no | 200 | GET employee_reports_permissions?employee_id=eq.{id} | permissions |
| 3.0 | 259 ms | 2 B | — | no | 200 | GET employee_agent_analytics_permissions?employee_id=eq.{id} | permissions |
| 3.0 | 258 ms | 2 B | — | no | 200 | GET employee_supplier_permissions?employee_id=eq.{id} | permissions |
| 3.0 | 257 ms | 2 B | — | no | 200 | GET employee_logistics_permissions?employee_id=eq.{id} | permissions |
| 3.0 | 256 ms | 2 B | — | no | 200 | GET employee_finance_permissions?employee_id=eq.{id} | permissions |
| 3.0 | 256 ms | 2 B | — | no | 200 | GET employee_employees_permissions?employee_id=eq.{id} | permissions |
| 3.0 | 254 ms | 2 B | — | no | 200 | GET employee_settings_permissions?employee_id=eq.{id} | permissions |
| 3.0 | 254 ms | 2 B | — | no | 200 | GET employee_purchase_order_permissions?employee_id=eq.{id} | permissions |
| 3.0 | 253 ms | 2 B | — | no | 200 | GET employee_material_permissions?employee_id=eq.{id} | permissions |
| 3.0 | 247 ms | 5 B | 1 | no | 200 | POST rpc/my_access_revoked?body={} | — |
| 3.0 | 243 ms | 2 B | — | no | 200 | GET employee_product_permissions?employee_id=eq.{id} | permissions |
| 3.0 | 240 ms | 2 B | — | no | 200 | GET employee_order_permissions?employee_id=eq.{id} | permissions |
| 3.0 | 232 ms | 156 B | 1 | no | 200 | GET employees?auth_user_id=eq.{id} | id,employee_name,user_role,role,branches(name) |
| 2.0 | 331 ms | 143.0 KB | 235 | no | 200 | GET customers?branches.name=eq.Manila&order=name.asc | id,customer_code,name,type,status,risk_level,payment_behavior,contact_person,phone,email,outstanding_balance,overdue_amount,total_purchases_ytd,order_count,last_order_date,assigne… |
| 2.0 | 250 ms | 47.9 KB | 50 | no | 200 | GET notifications?limit=50&order=created_at.desc&user_id=eq.{id} | id,user_id,category,title,message,urgent,read,action_url,action_label,branch_id,metadata,event_type,created_at |
| 2.0 | 230 ms | 82 B | 4 | no | 200 | GET branches?is_active=eq.true&order=name.asc | name |
| 0.2 | 358 ms | 0 B | 54 | no | 204 | PATCH customers?id=in.({id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},…&body={"status":"Dormant","updated_at":"2026-12-11T06:24:15.343Z"} | — |
| 0.2 | 341 ms | 0 B | 54 | no | 204 | PATCH customers?id=in.({id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},…&body={"status":"Dormant","updated_at":"2026-12-11T06:24:07.470Z"} | — |
| 0.2 | 319 ms | 0 B | 54 | no | 204 | PATCH customers?id=in.({id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},…&body={"status":"Dormant","updated_at":"2026-12-11T06:24:03.539Z"} | — |
| 0.2 | 293 ms | 0 B | 54 | no | 204 | PATCH customers?id=in.({id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},…&body={"status":"Dormant","updated_at":"2026-12-11T06:24:11.480Z"} | — |
| 0.2 | 291 ms | 0 B | 54 | no | 204 | PATCH customers?id=in.({id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},…&body={"status":"Dormant","updated_at":"2026-12-11T06:24:03.489Z"} | — |
| 0.2 | 284 ms | 0 B | 54 | no | 204 | PATCH customers?id=in.({id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},…&body={"status":"Dormant","updated_at":"2026-12-11T06:24:15.327Z"} | — |
| 0.2 | 267 ms | 0 B | 54 | no | 204 | PATCH customers?id=in.({id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},…&body={"status":"Dormant","updated_at":"2026-12-11T06:23:59.049Z"} | — |
| 0.2 | 256 ms | 0 B | 54 | no | 204 | PATCH customers?id=in.({id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},…&body={"status":"Dormant","updated_at":"2026-12-11T06:23:58.999Z"} | — |
| 0.2 | 253 ms | 0 B | 54 | no | 204 | PATCH customers?id=in.({id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},…&body={"status":"Dormant","updated_at":"2026-12-11T06:24:11.435Z"} | — |
| 0.2 | 233 ms | 0 B | 54 | no | 204 | PATCH customers?id=in.({id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},…&body={"status":"Dormant","updated_at":"2026-12-11T06:24:07.502Z"} | — |

## Suppliers

Path `/suppliers`. Role Executive. Opened by reload.

### Default filters

Mean wall time **2.58 s** (min 2.53 s, max 2.63 s). Runs: 2.58 s, 2.62 s, 2.57 s, 2.63 s, 2.53 s.
Mean Supabase calls **153.0**. Mean transfer **263.1 KB**.

| Calls/run | Mean time | Mean size | Rows | Capped | Status | API call | Select |
| ---: | ---: | ---: | ---: | --- | --- | --- | --- |
| 48.0 | 239 ms | 45 B | 1 | no | 200 | GET employee_user_roles?employee_id=eq.{id}&order=is_primary.desc | user_role,is_primary |
| 45.0 | 242 ms | 48 B | 1 | no | 200 | GET employees?id=eq.{id} | user_role,role |
| 3.0 | 253 ms | 2 B | — | no | 200 | GET employee_logistics_permissions?employee_id=eq.{id} | permissions |
| 3.0 | 251 ms | 2 B | — | no | 200 | GET employee_production_request_permissions?employee_id=eq.{id} | permissions |
| 3.0 | 250 ms | 2 B | — | no | 200 | GET employee_finance_permissions?employee_id=eq.{id} | permissions |
| 3.0 | 250 ms | 2 B | — | no | 200 | GET employee_employees_permissions?employee_id=eq.{id} | permissions |
| 3.0 | 250 ms | 2 B | — | no | 200 | GET employee_settings_permissions?employee_id=eq.{id} | permissions |
| 3.0 | 249 ms | 2 B | — | no | 200 | GET employee_warehouse_permissions?employee_id=eq.{id} | permissions |
| 3.0 | 249 ms | 5 B | 1 | no | 200 | POST rpc/my_access_revoked?body={} | — |
| 3.0 | 248 ms | 2 B | — | no | 200 | GET employee_agent_analytics_permissions?employee_id=eq.{id} | permissions |
| 3.0 | 246 ms | 2 B | — | no | 200 | GET employee_supplier_permissions?employee_id=eq.{id} | permissions |
| 3.0 | 246 ms | 2 B | — | no | 200 | GET employee_reports_permissions?employee_id=eq.{id} | permissions |
| 3.0 | 245 ms | 2 B | — | no | 200 | GET employee_material_permissions?employee_id=eq.{id} | permissions |
| 3.0 | 244 ms | 2 B | — | no | 200 | GET employee_customer_permissions?employee_id=eq.{id} | permissions |
| 3.0 | 244 ms | 2 B | — | no | 200 | GET employee_inter_branch_request_permissions?employee_id=eq.{id} | permissions |
| 3.0 | 242 ms | 2 B | — | no | 200 | GET employee_purchase_order_permissions?employee_id=eq.{id} | permissions |
| 3.0 | 241 ms | 2 B | — | no | 200 | GET employee_product_permissions?employee_id=eq.{id} | permissions |
| 3.0 | 239 ms | 2 B | — | no | 200 | GET employee_order_permissions?employee_id=eq.{id} | permissions |
| 3.0 | 233 ms | 156 B | 1 | no | 200 | GET employees?auth_user_id=eq.{id} | id,employee_name,user_role,role,branches(name) |
| 2.0 | 348 ms | 80.2 KB | 21 | no | 200 | GET suppliers?order=preferred_supplier.desc,name.asc | *,supplier_branches(branch_id,is_primary,branches(name,code)),supplier_materials(id,material_id,unit_price,lead_time_days,min_order_qty,is_preferred,notes,raw_materials(name,sku,u… |
| 2.0 | 261 ms | 47.9 KB | 50 | no | 200 | GET notifications?limit=50&order=created_at.desc&user_id=eq.{id} | id,user_id,category,title,message,urgent,read,action_url,action_label,branch_id,metadata,event_type,created_at |
| 2.0 | 252 ms | 82 B | 4 | no | 200 | GET branches?is_active=eq.true&order=name.asc | name |
| 2.0 | 225 ms | 45 B | 1 | no | 200 | GET branches?name=eq.Manila | id |
| 1.0 | 225 ms | 1.9 KB | 11 | no | 200 | GET purchase_orders?branch_id=eq.{id}&supplier_id=not.is.null | supplier_id,total_amount,order_date,status,branch_id |

## Finance

Path `/finance`. Role Executive. Opened by reload.
Date controls set to All time: Last 30 days.

### Default filters

Mean wall time **11.9 s** (min 3.58 s, max 24.4 s). Runs: 24.3 s, 24.4 s, 3.58 s, 3.66 s, 3.78 s.
Mean Supabase calls **34.8**. Mean transfer **1.96 MB**.

| Calls/run | Mean time | Mean size | Rows | Capped | Status | API call | Select |
| ---: | ---: | ---: | ---: | --- | --- | --- | --- |
| 16.8 | 770 ms | 7.5 KB | 40 | no | 200 | GET trips?order_ids=ov.{{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},… | id,trip_number,status,scheduled_date,order_ids |
| 2.8 | 1.19 s | 2 B | — | no | 200 | POST rpc/process_newly_overdue_orders?body={} | — |
| 2.0 | 1.33 s | 729.4 KB | 847 | no | 200 | GET orders?order=order_date.desc&payment_status=in.(Unbilled,Invoiced,Partially Paid,Paid,Overdue,On Credit)&status=in.(Partially Fulfilled,Delivered,Completed) | id,order_number,customer_id,customer_name,agent_id,agent_name,branch_id,order_date,due_date,actual_delivery,payment_terms,payment_method,status,payment_status,total_amount,amount_… |
| 2.0 | 1.10 s | 137.3 KB | 728 | no | 200 | GET order_proof_documents?type=eq.payment | payment_cash_amount,payment_credit_amount,payment_adjustment,notes,commission_paid_at,orders(customers(client_type)) |
| 2.0 | 1.10 s | 39.9 KB | 314 | no | 200 | GET orders?balance_due=gt.0&status=in.(Approved,Scheduled,Loading,Packed,Ready,In Transit,Partially Fulfilled,Delivered,Completed) | balance_due,actual_delivery,payment_terms,payment_status,status |
| 2.0 | 1.09 s | 2 B | — | no | 200 | GET payment_transactions?paid_at=gte.2026-11-30T16:00:00.000Z&paid_at=lt.2026-12-31T16:00:00.000Z&status=eq.completed | total_paid,paid_at,status |
| 2.0 | 1.09 s | 0 B | — | no | 200 | HEAD order_proof_documents?status=eq.pending&type=eq.payment | id |
| 1.4 | 1.01 s | 47.9 KB | 50 | no | 200 | GET notifications?limit=50&order=created_at.desc&user_id=eq.{id} | id,user_id,category,title,message,urgent,read,action_url,action_label,branch_id,metadata,event_type,created_at |
| 1.0 | 942 ms | 5 B | 1 | no | 200 | POST rpc/my_access_revoked?body={} | — |
| 1.0 | 942 ms | 310 B | 4 | no | 200 | GET branches?is_active=eq.true&order=name.asc | id,name,code |
| 0.8 | 1.15 s | 1.3 KB | 7 | no | 200 | GET trips?order_ids=ov.{{id},{id},{id},{id},{id},{id},{id}} | id,trip_number,status,scheduled_date,order_ids |
| 1.0 | 767 ms | 156 B | 1 | no | 200 | GET employees?auth_user_id=eq.{id} | id,employee_name,user_role,role,branches(name) |

### All time

Mean wall time **19.3 s** (min 18.4 s, max 20.3 s). Runs: —, —, 19.2 s, 18.4 s, 20.3 s.
Mean Supabase calls **28.2**. Mean transfer **219.2 KB**.

| Calls/run | Mean time | Mean size | Rows | Capped | Status | API call | Select |
| ---: | ---: | ---: | ---: | --- | --- | --- | --- |
| 25.2 | 795 ms | 7.5 KB | 40 | no | 200 | GET trips?order_ids=ov.{{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},… | id,trip_number,status,scheduled_date,order_ids |
| 1.2 | 773 ms | 1.3 KB | 7 | no | 200 | GET trips?order_ids=ov.{{id},{id},{id},{id},{id},{id},{id}} | id,trip_number,status,scheduled_date,order_ids |
| 1.2 | 751 ms | 2 B | — | no | 200 | POST rpc/process_newly_overdue_orders?body={} | — |
| 0.6 | 793 ms | 47.9 KB | 50 | no | 200 | GET notifications?limit=50&order=created_at.desc&user_id=eq.{id} | id,user_id,category,title,message,urgent,read,action_url,action_label,branch_id,metadata,event_type,created_at |

## Employees

Path `/employees`. Role Executive. Opened by reload.

### Default filters

Mean wall time **3.14 s** (min 2.92 s, max 3.27 s). Runs: 2.92 s, 3.27 s, 3.08 s, 3.25 s, 3.17 s.
Mean Supabase calls **176.0**. Mean transfer **671.3 KB**.

| Calls/run | Mean time | Mean size | Rows | Capped | Status | API call | Select |
| ---: | ---: | ---: | ---: | --- | --- | --- | --- |
| 48.0 | 247 ms | 45 B | 1 | no | 200 | GET employee_user_roles?employee_id=eq.{id}&order=is_primary.desc | user_role,is_primary |
| 45.0 | 241 ms | 48 B | 1 | no | 200 | GET employees?id=eq.{id} | user_role,role |
| 3.0 | 274 ms | 2 B | — | no | 200 | GET employee_customer_permissions?employee_id=eq.{id} | permissions |
| 3.0 | 269 ms | 2 B | — | no | 200 | GET employee_reports_permissions?employee_id=eq.{id} | permissions |
| 3.0 | 269 ms | 2 B | — | no | 200 | GET employee_settings_permissions?employee_id=eq.{id} | permissions |
| 3.0 | 269 ms | 2 B | — | no | 200 | GET employee_employees_permissions?employee_id=eq.{id} | permissions |
| 3.0 | 267 ms | 2 B | — | no | 200 | GET employee_finance_permissions?employee_id=eq.{id} | permissions |
| 3.0 | 267 ms | 2 B | — | no | 200 | GET employee_inter_branch_request_permissions?employee_id=eq.{id} | permissions |
| 3.0 | 266 ms | 2 B | — | no | 200 | GET employee_supplier_permissions?employee_id=eq.{id} | permissions |
| 3.0 | 265 ms | 2 B | — | no | 200 | GET employee_purchase_order_permissions?employee_id=eq.{id} | permissions |
| 3.0 | 263 ms | 2 B | — | no | 200 | GET employee_logistics_permissions?employee_id=eq.{id} | permissions |
| 3.0 | 262 ms | 2 B | — | no | 200 | GET employee_agent_analytics_permissions?employee_id=eq.{id} | permissions |
| 3.0 | 261 ms | 2 B | — | no | 200 | GET employee_product_permissions?employee_id=eq.{id} | permissions |
| 3.0 | 260 ms | 2 B | — | no | 200 | GET employee_warehouse_permissions?employee_id=eq.{id} | permissions |
| 3.0 | 260 ms | 2 B | — | no | 200 | GET employee_production_request_permissions?employee_id=eq.{id} | permissions |
| 3.0 | 253 ms | 2 B | — | no | 200 | GET employee_material_permissions?employee_id=eq.{id} | permissions |
| 3.0 | 252 ms | 2 B | — | no | 200 | GET employee_order_permissions?employee_id=eq.{id} | permissions |
| 3.0 | 243 ms | 5 B | 1 | no | 200 | POST rpc/my_access_revoked?body={} | — |
| 3.0 | 232 ms | 156 B | 1 | no | 200 | GET employees?auth_user_id=eq.{id} | id,employee_name,user_role,role,branches(name) |
| 2.0 | 275 ms | 67.6 KB | 900 | no | 200 | GET trips?driver_id=in.({id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id}) | driver_id,status |
| 2.0 | 273 ms | 91.9 KB | 947 | no | 200 | GET orders?agent_id=in.({id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id}) | agent_id,status,total_amount |
| 2.0 | 269 ms | 75.6 KB | 900 | no | 200 | GET trips?branch_id=in.({id},{id},{id},{id}) | branch_id,scheduled_date |
| 2.0 | 260 ms | 5.4 KB | 65 | no | 200 | GET agent_commissions?employee_id=in.({id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id}) | employee_id,commission_earned |
| 2.0 | 259 ms | 17.9 KB | 223 | no | 200 | GET customers?assigned_agent_id=in.({id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id}) | assigned_agent_id,status |
| 2.0 | 258 ms | 24.9 KB | 47 | no | 200 | GET employees?order=employee_name.asc | id,employee_id,employee_name,role,user_role,department,branch_id,status,access_revoked,profile_photo,join_date,tenure_months,email,phone,branches(id,name),employee_compensation(co… |
| 2.0 | 253 ms | 193 B | 1 | no | 200 | GET orders?actual_delivery=gte.2026-09-12&actual_delivery=not.is.null&branch_id=in.({id},{id},{id},{id})&status=in.(Delivered,Completed) | branch_id,required_date,scheduled_departure_date,estimated_delivery,actual_delivery,status |
| 2.0 | 252 ms | 47.9 KB | 50 | no | 200 | GET notifications?limit=50&order=created_at.desc&user_id=eq.{id} | id,user_id,category,title,message,urgent,read,action_url,action_label,branch_id,metadata,event_type,created_at |
| 2.0 | 249 ms | 1.4 KB | 14 | no | 200 | GET vehicles?branch_id=in.({id},{id},{id},{id}) | branch_id,utilization_percent,status |
| 2.0 | 240 ms | 98 B | 1 | no | 200 | GET orders?branch_id=in.({id},{id},{id},{id})&status=eq.Partially Fulfilled | id,branch_id |
| 2.0 | 237 ms | 82 B | 4 | no | 200 | GET branches?is_active=eq.true&order=name.asc | name |
| 2.0 | 237 ms | 258 B | 4 | no | 200 | GET branches?order=name.asc | id,name |
| 2.0 | 227 ms | 2 B | — | no | 200 | GET purchase_orders?actual_delivery_date=gte.2026-09-12&actual_delivery_date=not.is.null&branch_id=in.({id},{id},{id},{id})&expected_delivery_date=not.is.null&status=eq.Completed | branch_id,expected_delivery_date,actual_delivery_date |
| 0.2 | 278 ms | 2 B | — | no | 200 | GET production_requests?branch_id=in.({id},{id},{id},{id})&created_at=gte.2026-09-12T06:26:42.441Z | branch_id,status |
| 0.2 | 276 ms | 2 B | — | no | 200 | GET production_requests?branch_id=in.({id},{id},{id},{id})&created_at=gte.2026-09-12T06:26:56.056Z | branch_id,status |
| 0.2 | 273 ms | 2 B | — | no | 200 | GET production_requests?branch_id=in.({id},{id},{id},{id})&created_at=gte.2026-09-12T06:26:42.438Z | branch_id,status |
| 0.2 | 269 ms | 75 B | 1 | no | 200 | GET purchase_orders?branch_id=in.({id},{id},{id},{id})&created_at=gte.2026-09-12T06:26:42.438Z | branch_id,status |
| 0.2 | 264 ms | 2 B | — | no | 200 | GET production_requests?branch_id=in.({id},{id},{id},{id})&created_at=gte.2026-09-12T06:27:00.615Z | branch_id,status |
| 0.2 | 261 ms | 75 B | 1 | no | 200 | GET purchase_orders?branch_id=in.({id},{id},{id},{id})&created_at=gte.2026-09-12T06:26:42.441Z | branch_id,status |
| 0.2 | 258 ms | 2 B | — | no | 200 | GET production_requests?branch_id=in.({id},{id},{id},{id})&expected_completion_date=not.is.null&status=eq.Completed&updated_at=gte.2026-09-12T06:26:47.057Z | branch_id,expected_completion_date,updated_at |
| 0.2 | 256 ms | 2 B | — | no | 200 | GET production_requests?branch_id=in.({id},{id},{id},{id})&created_at=gte.2026-09-12T06:26:47.057Z | branch_id,status |
| 0.2 | 255 ms | 2 B | — | no | 200 | GET production_requests?branch_id=in.({id},{id},{id},{id})&created_at=gte.2026-09-12T06:26:47.112Z | branch_id,status |
| 0.2 | 253 ms | 75 B | 1 | no | 200 | GET purchase_orders?branch_id=in.({id},{id},{id},{id})&created_at=gte.2026-09-12T06:26:47.112Z | branch_id,status |
| 0.2 | 253 ms | 2 B | — | no | 200 | GET production_requests?branch_id=in.({id},{id},{id},{id})&created_at=gte.2026-09-12T06:26:55.984Z | branch_id,status |
| 0.2 | 253 ms | 2 B | — | no | 200 | GET production_requests?branch_id=in.({id},{id},{id},{id})&expected_completion_date=not.is.null&status=eq.Completed&updated_at=gte.2026-09-12T06:26:56.056Z | branch_id,expected_completion_date,updated_at |
| 0.2 | 251 ms | 75 B | 1 | no | 200 | GET purchase_orders?branch_id=in.({id},{id},{id},{id})&created_at=gte.2026-09-12T06:27:00.620Z | branch_id,status |
| 0.2 | 249 ms | 2 B | — | no | 200 | GET production_requests?branch_id=in.({id},{id},{id},{id})&created_at=gte.2026-09-12T06:26:51.577Z | branch_id,status |
| 0.2 | 249 ms | 75 B | 1 | no | 200 | GET purchase_orders?branch_id=in.({id},{id},{id},{id})&created_at=gte.2026-09-12T06:26:56.056Z | branch_id,status |
| 0.2 | 247 ms | 75 B | 1 | no | 200 | GET purchase_orders?branch_id=in.({id},{id},{id},{id})&created_at=gte.2026-09-12T06:27:00.615Z | branch_id,status |
| 0.2 | 246 ms | 75 B | 1 | no | 200 | GET purchase_orders?branch_id=in.({id},{id},{id},{id})&created_at=gte.2026-09-12T06:26:51.615Z | branch_id,status |
| 0.2 | 242 ms | 2 B | — | no | 200 | GET production_requests?branch_id=in.({id},{id},{id},{id})&expected_completion_date=not.is.null&status=eq.Completed&updated_at=gte.2026-09-12T06:26:51.577Z | branch_id,expected_completion_date,updated_at |
| 0.2 | 241 ms | 75 B | 1 | no | 200 | GET purchase_orders?branch_id=in.({id},{id},{id},{id})&created_at=gte.2026-09-12T06:26:47.057Z | branch_id,status |
| 0.2 | 237 ms | 2 B | — | no | 200 | GET production_requests?branch_id=in.({id},{id},{id},{id})&created_at=gte.2026-09-12T06:26:51.615Z | branch_id,status |
| 0.2 | 237 ms | 75 B | 1 | no | 200 | GET purchase_orders?branch_id=in.({id},{id},{id},{id})&created_at=gte.2026-09-12T06:26:55.984Z | branch_id,status |
| 0.2 | 236 ms | 2 B | — | no | 200 | GET production_requests?branch_id=in.({id},{id},{id},{id})&created_at=gte.2026-09-12T06:27:00.620Z | branch_id,status |
| 0.2 | 234 ms | 2 B | — | no | 200 | GET production_requests?branch_id=in.({id},{id},{id},{id})&expected_completion_date=not.is.null&status=eq.Completed&updated_at=gte.2026-09-12T06:26:42.438Z | branch_id,expected_completion_date,updated_at |
| 0.2 | 234 ms | 2 B | — | no | 200 | GET production_requests?branch_id=in.({id},{id},{id},{id})&expected_completion_date=not.is.null&status=eq.Completed&updated_at=gte.2026-09-12T06:27:00.615Z | branch_id,expected_completion_date,updated_at |
| 0.2 | 229 ms | 2 B | — | no | 200 | GET production_requests?branch_id=in.({id},{id},{id},{id})&expected_completion_date=not.is.null&status=eq.Completed&updated_at=gte.2026-09-12T06:26:47.112Z | branch_id,expected_completion_date,updated_at |
| 0.2 | 228 ms | 75 B | 1 | no | 200 | GET purchase_orders?branch_id=in.({id},{id},{id},{id})&created_at=gte.2026-09-12T06:26:51.577Z | branch_id,status |
| 0.2 | 226 ms | 2 B | — | no | 200 | GET production_requests?branch_id=in.({id},{id},{id},{id})&expected_completion_date=not.is.null&status=eq.Completed&updated_at=gte.2026-09-12T06:26:55.984Z | branch_id,expected_completion_date,updated_at |
| 0.2 | 226 ms | 2 B | — | no | 200 | GET production_requests?branch_id=in.({id},{id},{id},{id})&expected_completion_date=not.is.null&status=eq.Completed&updated_at=gte.2026-09-12T06:27:00.620Z | branch_id,expected_completion_date,updated_at |
| 0.2 | 220 ms | 2 B | — | no | 200 | GET production_requests?branch_id=in.({id},{id},{id},{id})&expected_completion_date=not.is.null&status=eq.Completed&updated_at=gte.2026-09-12T06:26:51.615Z | branch_id,expected_completion_date,updated_at |
| 0.2 | 219 ms | 2 B | — | no | 200 | GET production_requests?branch_id=in.({id},{id},{id},{id})&expected_completion_date=not.is.null&status=eq.Completed&updated_at=gte.2026-09-12T06:26:42.441Z | branch_id,expected_completion_date,updated_at |

## Agent analytics

Path `/agents`. Role Executive. Opened by reload.
Date controls set to All time: Last 30 days.

### Default filters

Mean wall time **6.66 s** (min 6.08 s, max 7.20 s). Runs: 6.08 s, 6.72 s, 6.41 s, 6.87 s, 7.20 s.
Mean Supabase calls **34.0**. Mean transfer **59.8 KB**.

| Calls/run | Mean time | Mean size | Rows | Capped | Status | API call | Select |
| ---: | ---: | ---: | ---: | --- | --- | --- | --- |
| 2.0 | 1.19 s | 2 B | — | no | 200 | GET orders?limit=500&offset=0&order=order_date.asc&order_date=gte.2026-11-12&order_date=lte.2026-12-11&status=not.in.("Cancelled","Rejected","Draft") | agent_id,agent_name,branch_id,order_date,total_amount,amount_paid,balance_due,discount_percent,customer_id,payment_status,status,customers(assigned_agent_id) |
| 2.0 | 1.19 s | 2 B | — | no | 200 | GET agent_alerts?limit=50&order=created_at.desc | id,agent_id,type,severity,title,message,branch_id,action_required,created_at |
| 2.0 | 1.19 s | 388 B | 1 | no | 200 | GET orders?limit=500&offset=0&order=order_date.asc&order_date=gte.2026-10-01&order_date=lte.2026-10-31&status=not.in.("Cancelled","Rejected","Draft") | agent_id,branch_id,customers(assigned_agent_id),order_line_items(quantity,line_total,variant_id) |
| 2.0 | 1.19 s | 2 B | — | no | 200 | GET orders?limit=500&offset=0&order=order_date.asc&order_date=gte.2026-11-12&order_date=lte.2026-12-11&status=not.in.("Cancelled","Rejected","Draft") | agent_id,branch_id,customers(assigned_agent_id),order_line_items(quantity,line_total,variant_id) |
| 2.0 | 1.11 s | 427 B | 1 | no | 200 | GET orders?limit=500&offset=0&order=order_date.asc&order_date=gte.2026-10-01&order_date=lte.2026-10-31&status=not.in.("Cancelled","Rejected","Draft") | agent_id,agent_name,branch_id,order_date,total_amount,amount_paid,balance_due,discount_percent,customer_id,payment_status,status,customers(assigned_agent_id) |
| 2.0 | 1.11 s | 2 B | — | no | 200 | GET customers?assigned_agent_id=is.null&limit=50&order=name.asc | id,name,city,type,branches(name) |
| 2.0 | 1.11 s | 2 B | — | no | 200 | GET customers?created_at=gte.2026-11-12&created_at=lte.2026-12-11T23:59:59 | id,assigned_agent_id,created_at |
| 2.0 | 1.08 s | 2 B | — | no | 200 | GET order_proof_documents?commission_paid_at=gte.2026-11-12T00:00:00.000Z&commission_paid_at=lte.2026-12-11T23:59:59.999Z&commission_paid_at=not.is.null&limit=400&offset=0&order=commission_paid_at.asc,id.asc&type=eq.payment | id,order_id,payment_cash_amount,payment_credit_amount,payment_adjustment,notes,commission_paid_at |
| 2.0 | 1.08 s | 4.8 KB | 18 | no | 200 | GET employees?order=employee_name.asc&role=eq.Sales Agent | id,employee_id,employee_name,email,branch_id,status,join_date,branches(name) |
| 2.0 | 1.03 s | 2 B | — | no | 200 | GET orders?limit=500&offset=0&order=order_date.asc,id.asc&order_date=gte.2026-11-12&order_date=lte.2026-12-11&status=not.in.("Cancelled","Rejected","Draft") | id |
| 2.0 | 810 ms | 2 B | — | no | 200 | GET customers?created_at=gte.2026-11-12&created_at=lte.2026-12-11T23:59:59 | created_at,branch_id |
| 2.0 | 772 ms | 2 B | — | no | 200 | GET customers?created_at=gte.2026-11-12&created_at=lte.2026-12-11T23:59:59&limit=100&order=created_at.desc | id,customer_code,name,type,created_at,branch_id,branches(name),employees!assigned_agent_id(employee_name) |
| 2.0 | 772 ms | 2 B | — | no | 200 | GET orders?limit=500&offset=0&order_date=gte.2026-11-12&order_date=lte.2026-12-11&status=not.in.("Cancelled","Rejected","Draft") | order_date,total_amount,amount_paid,branch_id,payment_status,status |
| 2.0 | 770 ms | 2 B | — | no | 200 | GET branch_sales_targets?limit=500&offset=0&order=branch_id.asc,period.asc | branch_id,period,monthly_sales_target,quarterly_sales_target,stretch_goal_status |
| 2.0 | 755 ms | 136 B | 2 | no | 200 | GET product_variants?id=in.({id},{id}) | id,cost_price |
| 1.0 | 1.00 s | 310 B | 4 | no | 200 | GET branches?is_active=eq.true&order=name.asc | id,name,code |
| 1.0 | 1.00 s | 5 B | 1 | no | 200 | POST rpc/my_access_revoked?body={} | — |
| 1.0 | 888 ms | 47.9 KB | 50 | no | 200 | GET notifications?limit=50&order=created_at.desc&user_id=eq.{id} | id,user_id,category,title,message,urgent,read,action_url,action_label,branch_id,metadata,event_type,created_at |
| 1.0 | 768 ms | 156 B | 1 | no | 200 | GET employees?auth_user_id=eq.{id} | id,employee_name,user_role,role,branches(name) |

### All time

Mean wall time **22.9 s** (min 20.7 s, max 26.0 s). Runs: 26.0 s, 25.0 s, 20.7 s, 21.5 s, 21.4 s.
Mean Supabase calls **47.0**. Mean transfer **1.91 MB**.

| Calls/run | Mean time | Mean size | Rows | Capped | Status | API call | Select |
| ---: | ---: | ---: | ---: | --- | --- | --- | --- |
| 13.0 | 841 ms | 24.4 KB | 100 | no | 200 | GET orders?id=in.({id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},… | id,branch_id,agent_id,customers(assigned_agent_id,client_type) |
| 9.0 | 821 ms | 18.6 KB | 80 | no | 200 | GET order_proof_documents?order_id=in.({id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},…&type=eq.payment | id,order_id,payment_cash_amount,payment_credit_amount,payment_adjustment,notes,commission_paid_at |
| 2.0 | 970 ms | 208.4 KB | 500 | no | 200 | GET orders?limit=500&offset=0&order=order_date.asc&order_date=gte.2020-01-01&order_date=lte.2026-12-11&status=not.in.("Cancelled","Rejected","Draft") | agent_id,agent_name,branch_id,order_date,total_amount,amount_paid,balance_due,discount_percent,customer_id,payment_status,status,customers(assigned_agent_id) |
| 2.0 | 843 ms | 175.0 KB | 420 | no | 200 | GET orders?limit=500&offset=500&order=order_date.asc&order_date=gte.2020-01-01&order_date=lte.2026-12-11&status=not.in.("Cancelled","Rejected","Draft") | agent_id,agent_name,branch_id,order_date,total_amount,amount_paid,balance_due,discount_percent,customer_id,payment_status,status,customers(assigned_agent_id) |
| 1.0 | 1.39 s | 215.2 KB | 500 | no | 200 | GET orders?limit=500&offset=0&order=order_date.asc&order_date=gte.2020-01-01&order_date=lte.2026-12-11&status=not.in.("Cancelled","Rejected","Draft") | agent_id,branch_id,customers(assigned_agent_id),order_line_items(quantity,line_total,variant_id) |
| 1.0 | 1.23 s | 20.1 KB | 420 | no | 200 | GET orders?limit=500&offset=500&order=order_date.asc,id.asc&order_date=gte.2020-01-01&order_date=lte.2026-12-11&status=not.in.("Cancelled","Rejected","Draft") | id |
| 1.0 | 1.09 s | 96.2 KB | 400 | no | 200 | GET order_proof_documents?commission_paid_at=gte.2020-01-01T00:00:00.000Z&commission_paid_at=lte.2026-12-11T23:59:59.999Z&commission_paid_at=not.is.null&limit=400&offset=0&order=commission_paid_at.asc,id.asc&type=eq.payment | id,order_id,payment_cash_amount,payment_credit_amount,payment_adjustment,notes,commission_paid_at |
| 1.0 | 998 ms | 181.1 KB | 420 | no | 200 | GET orders?limit=500&offset=500&order=order_date.asc&order_date=gte.2020-01-01&order_date=lte.2026-12-11&status=not.in.("Cancelled","Rejected","Draft") | agent_id,branch_id,customers(assigned_agent_id),order_line_items(quantity,line_total,variant_id) |
| 1.0 | 929 ms | 2 B | — | no | 200 | GET customers?assigned_agent_id=is.null&limit=50&order=name.asc | id,name,city,type,branches(name) |
| 1.0 | 867 ms | 4.8 KB | 18 | no | 200 | GET employees?order=employee_name.asc&role=eq.Sales Agent | id,employee_id,employee_name,email,branch_id,status,join_date,branches(name) |
| 1.0 | 860 ms | 2 B | — | no | 200 | GET orders?limit=500&offset=0&order=order_date.asc&order_date=gte.2013-01-20&order_date=lte.2019-12-31&status=not.in.("Cancelled","Rejected","Draft") | agent_id,agent_name,branch_id,order_date,total_amount,amount_paid,balance_due,discount_percent,customer_id,payment_status,status,customers(assigned_agent_id) |
| 1.0 | 860 ms | 23.9 KB | 500 | no | 200 | GET orders?limit=500&offset=0&order=order_date.asc,id.asc&order_date=gte.2020-01-01&order_date=lte.2026-12-11&status=not.in.("Cancelled","Rejected","Draft") | id |
| 1.0 | 854 ms | 2 B | — | no | 200 | GET agent_alerts?limit=50&order=created_at.desc | id,agent_id,type,severity,title,message,branch_id,action_required,created_at |
| 1.0 | 854 ms | 35.8 KB | 235 | no | 200 | GET customers?created_at=gte.2020-01-01&created_at=lte.2026-12-11T23:59:59 | id,assigned_agent_id,created_at |
| 1.0 | 854 ms | 2 B | — | no | 200 | GET orders?limit=500&offset=0&order=order_date.asc&order_date=gte.2013-01-20&order_date=lte.2019-12-31&status=not.in.("Cancelled","Rejected","Draft") | agent_id,branch_id,customers(assigned_agent_id),order_line_items(quantity,line_total,variant_id) |
| 1.0 | 809 ms | 47.9 KB | 50 | no | 200 | GET notifications?limit=50&order=created_at.desc&user_id=eq.{id} | id,user_id,category,title,message,urgent,read,action_url,action_label,branch_id,metadata,event_type,created_at |
| 1.0 | 773 ms | 2 B | — | no | 200 | GET agent_targets?period=in.(2020-01,2020-02,2020-03,2020-04,2020-05,2020-06,2020-07,2020-08,2020-09,2020-10,2020-11,2020-12,2021-01,2021-02,2021-03,2021-04,2021-05,2021-06,2021-07,202… | employee_id,period,monthly_sales_target |
| 1.0 | 773 ms | 1.3 KB | 6 | no | 200 | GET order_proof_documents?order_id=in.({id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id})&type=eq.payment | id,order_id,payment_cash_amount,payment_credit_amount,payment_adjustment,notes,commission_paid_at |
| 1.0 | 772 ms | 23.8 KB | 235 | no | 200 | GET customers?created_at=gte.2020-01-01&created_at=lte.2026-12-11T23:59:59 | created_at,branch_id |
| 1.0 | 771 ms | 31.9 KB | 100 | no | 200 | GET customers?created_at=gte.2020-01-01&created_at=lte.2026-12-11T23:59:59&limit=100&order=created_at.desc | id,customer_code,name,type,created_at,branch_id,branches(name),employees!assigned_agent_id(employee_name) |
| 1.0 | 771 ms | 5.8 KB | 24 | no | 200 | GET orders?id=in.({id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id}) | id,branch_id,agent_id,customers(assigned_agent_id,client_type) |
| 1.0 | 770 ms | 4.9 KB | 20 | no | 200 | GET orders?id=in.({id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id}) | id,branch_id,agent_id,customers(assigned_agent_id,client_type) |
| 1.0 | 770 ms | 5.8 KB | 24 | no | 200 | GET order_proof_documents?commission_paid_at=gte.2020-01-01T00:00:00.000Z&commission_paid_at=lte.2026-12-11T23:59:59.999Z&commission_paid_at=not.is.null&limit=400&offset=400&order=commission_paid_at.asc,id.asc&type=eq.payment | id,order_id,payment_cash_amount,payment_credit_amount,payment_adjustment,notes,commission_paid_at |
| 1.0 | 769 ms | 2 B | — | no | 200 | GET branch_sales_targets?limit=500&offset=0&order=branch_id.asc,period.asc | branch_id,period,monthly_sales_target,quarterly_sales_target,stretch_goal_status |
| 1.0 | 768 ms | 9.9 KB | 148 | no | 200 | GET product_variants?id=in.({id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},… | id,cost_price |

## Reports

Path `/reports`. Role Executive. Opened by reload.
Date controls set to All time: Last 180 days.

### Default filters

Mean wall time **34.7 s** (min 33.5 s, max 38.1 s). Runs: 38.1 s, 34.3 s, 33.5 s, 34.3 s, 33.5 s.
Mean Supabase calls **271.0**. Mean transfer **10.59 MB**.
5 of 5 runs hit the wait cap or a 1,000-row response.

| Calls/run | Mean time | Mean size | Rows | Capped | Status | API call | Select |
| ---: | ---: | ---: | ---: | --- | --- | --- | --- |
| 40.0 | 1.72 s | 23.0 KB | 95 | no | 200 | GET orders?id=in.({id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},… | id,branch_id,agent_id,customers(assigned_agent_id,client_type) |
| 12.0 | 2.67 s | 41.7 KB | 302 | no | 200 | GET order_line_items?order_id=in.({id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},… | quantity,line_total,order_id,variant_id |
| 24.0 | 1.33 s | 16.6 KB | 72 | no | 200 | GET order_proof_documents?order_id=in.({id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},…&type=eq.payment | id,order_id,payment_cash_amount,payment_credit_amount,payment_adjustment,notes,commission_paid_at |
| 10.0 | 2.94 s | 17.1 KB | 234 | no | 200 | GET orders?branch_id=eq.{id}&order_date=gte.2026-06-15&order_date=lte.2026-12-11&status=in.(Approved,Scheduled,Loading,Packed,Ready,In Transit,Delivered,Completed) | id,order_date |
| 10.0 | 1.80 s | 14.1 KB | 45 | no | 200 | GET product_variants?id=in.({id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},… | id,sku,size,cost_price,product_id,products(id,name,product_categories(name,slug)) |
| 6.0 | 2.82 s | 5.2 KB | 77 | no | 200 | GET product_variants?id=in.({id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},… | id,cost_price |
| 4.0 | 3.96 s | 2 B | — | no | 200 | POST rpc/process_newly_overdue_orders?body={} | — |
| 8.0 | 1.90 s | 208.4 KB | 500 | no | 200 | GET orders?limit=500&offset=0&order=order_date.asc&order_date=gte.2026-06-15&order_date=lte.2026-12-11&status=not.in.("Cancelled","Rejected","Draft") | agent_id,agent_name,branch_id,order_date,total_amount,amount_paid,balance_due,discount_percent,customer_id,payment_status,status,customers(assigned_agent_id) |
| 4.0 | 3.55 s | 10.8 KB | 85 | no | 200 | GET orders?balance_due=gt.0&branch_id=eq.{id}&status=in.(Approved,Scheduled,Loading,Packed,Ready,In Transit,Partially Fulfilled,Delivered,Completed) | balance_due,actual_delivery,payment_terms,payment_status,status |
| 4.0 | 3.35 s | 0 B | — | no | 200 | HEAD order_proof_documents?status=eq.pending&type=eq.payment | id |
| 4.0 | 3.32 s | 137.3 KB | 728 | no | 200 | GET order_proof_documents?type=eq.payment | payment_cash_amount,payment_credit_amount,payment_adjustment,notes,commission_paid_at,orders(customers(client_type)) |
| 4.0 | 3.06 s | 53.7 KB | 302 | no | 200 | GET order_line_items?order_id=in.({id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},… | quantity,line_total,order_id,variant_id,product_name |
| 8.0 | 1.53 s | 147.9 KB | 355 | no | 200 | GET orders?limit=500&offset=500&order=order_date.asc&order_date=gte.2026-06-15&order_date=lte.2026-12-11&status=not.in.("Cancelled","Rejected","Draft") | agent_id,agent_name,branch_id,order_date,total_amount,amount_paid,balance_due,discount_percent,customer_id,payment_status,status,customers(assigned_agent_id) |
| 4.0 | 3.02 s | 2 B | — | no | 200 | GET agent_alerts?limit=50&order=created_at.desc | id,agent_id,type,severity,title,message,branch_id,action_required,created_at |
| 4.0 | 2.97 s | 2 B | — | no | 200 | GET payment_transactions?paid_at=gte.2026-11-30T16:00:00.000Z&paid_at=lt.2026-12-31T16:00:00.000Z&status=eq.completed | total_paid,paid_at,status |
| 4.0 | 2.96 s | 53.7 KB | 302 | no | 200 | GET order_line_items?order_id=in.({id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},… | product_name,quantity,line_total,order_id,variant_id |
| 4.0 | 2.92 s | 33.0 KB | 117 | no | 200 | GET orders?id=in.({id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},… | id,customer_id,customer_name,agent_id,agent_name,customers(customer_code) |
| 4.0 | 2.82 s | 16 B | 1 | no | 200 | GET branches?id=eq.{id} | code |
| 4.0 | 2.75 s | 96.2 KB | 400 | no | 200 | GET order_proof_documents?commission_paid_at=gte.2026-06-15T00:00:00.000Z&commission_paid_at=lte.2026-12-11T23:59:59.999Z&commission_paid_at=not.is.null&limit=400&offset=0&order=commission_paid_at.asc,id.asc&type=eq.payment | id,order_id,payment_cash_amount,payment_credit_amount,payment_adjustment,notes,commission_paid_at |
| 4.0 | 2.67 s | 35.0 KB | 230 | no | 200 | GET customers?created_at=gte.2026-06-15&created_at=lte.2026-12-11T23:59:59 | id,assigned_agent_id,created_at |
| 4.0 | 2.59 s | 7.5 KB | 18 | no | 200 | GET orders?limit=500&offset=0&order=order_date.asc&order_date=gte.2025-12-15&order_date=lte.2026-06-11&status=not.in.("Cancelled","Rejected","Draft") | agent_id,agent_name,branch_id,order_date,total_amount,amount_paid,balance_due,discount_percent,customer_id,payment_status,status,customers(assigned_agent_id) |
| 2.0 | 4.14 s | 89.4 KB | 142 | no | 200 | GET product_variants?is_hidden=eq.false&limit=500&reorder_point=gt.0 | id,sku,size,total_stock,reorder_point,safety_stock,branch,product_variant_stock(branch_id,quantity,branches(name)),products(id,name,is_hidden,product_categories(slug)) |
| 2.0 | 4.10 s | 728 B | 2 | no | 200 | GET inter_branch_requests?limit=5&or=(requesting_branch_id.eq.{id},fulfilling_branch_id.eq.{id})&order=created_at.desc&status=eq.Pending | id,ibr_number,created_by,created_at,scheduled_departure_date,requesting_branch_id,fulfilling_branch_id,req_br:branches!requesting_branch_id(name),ful_br:branches!fulfilling_branch… |
| 2.0 | 3.95 s | 13.5 KB | 50 | no | 200 | GET raw_materials?limit=50&order=total_stock.asc&reorder_point=gt.0 | id,name,sku,unit_of_measure,total_stock,reorder_point,safety_stock,monthly_consumption,primary_supplier,status |
| 2.0 | 3.91 s | 668 B | 1 | no | 200 | GET orders?branch_id=eq.{id}&limit=50&order=order_date.asc&status=eq.Pending | id,order_number,customer_id,customer_name,agent_id,agent_name,branch_id,status,order_date,required_date,total_amount,discount_percent,discount_amount,branches(name),order_line_ite… |
| 2.0 | 3.79 s | 869 B | 2 | no | 200 | GET purchase_orders?branch_id=eq.{id}&limit=5&order=order_date.asc&status=eq.Requested | id,po_number,order_date,expected_delivery_date,total_amount,branch_id,branches:branches!branch_id(name),suppliers(id,name),purchase_order_items(id) |
| 2.0 | 3.68 s | 654 B | 2 | no | 200 | GET production_requests?branch_id=eq.{id}&limit=5&order=request_date.asc&status=eq.Requested | id,pr_number,request_date,expected_completion_date,created_by,branch_id,branches:branches!branch_id(name),production_request_items(id) |
| 2.0 | 3.26 s | 7.0 KB | 11 | no | 200 | GET purchase_orders?branch_id=eq.{id}&order=order_date.desc&order_date=gte.2026-06-15&order_date=lte.2026-12-11 | id,po_number,order_date,status,total_amount,amount_paid,payment_status,supplier_id,suppliers(id,name,type,category),purchase_order_items(id,quantity_ordered,unit_price,material_id… |
| 2.0 | 3.26 s | 143 B | 2 | no | 200 | GET purchase_orders?branch_id=eq.{id}&status=eq.Requested | id,total_amount |
| 2.0 | 3.23 s | 90.5 KB | 846 | no | 200 | GET orders?order_date=gte.2026-06-15&order_date=lte.2026-12-11&status=in.(Approved,Scheduled,Loading,Packed,Ready,In Transit,Delivered,Completed) | total_amount,branch_id,branches(name) |
| 2.0 | 3.15 s | 1.2 KB | 18 | no | 200 | GET product_variants?id=in.({id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id}) | id,cost_price |
| 2.0 | 3.08 s | 1.1 KB | 4 | no | 200 | GET employees?branch_id=eq.{id}&order=employee_name.asc&role=eq.Sales Agent | id,employee_id,employee_name,email,branch_id,status,join_date,branches(name) |
| 2.0 | 3.07 s | 2.8 KB | 10 | no | 200 | GET production_requests?branch_id=eq.{id}&order=request_date.desc&request_date=gte.2026-06-15&request_date=lte.2026-12-11 | id,pr_number,request_date,status,expected_completion_date,created_by,production_request_items(id,quantity) |
| 2.0 | 3.04 s | 23.9 KB | 500 | no | 200 | GET orders?limit=500&offset=0&order=order_date.asc,id.asc&order_date=gte.2026-06-15&order_date=lte.2026-12-11&status=not.in.("Cancelled","Rejected","Draft") | id |
| 2.0 | 2.99 s | 17.3 KB | 234 | no | 200 | GET orders?branch_id=eq.{id}&order_date=gte.2026-06-15&order_date=lte.2026-12-11&status=in.(Approved,Scheduled,Loading,Packed,Ready,In Transit,Delivered,Completed) | order_date,total_amount,status |
| 2.0 | 2.95 s | 67.0 KB | 650 | no | 200 | GET orders?order_date=gte.2026-07-01&order_date=lt.2027-01-01&status=in.(Approved,Scheduled,Loading,Packed,Ready,In Transit,Delivered,Completed) | order_date,total_amount,branch_id |
| 2.0 | 2.92 s | 684 B | 14 | no | 200 | GET material_categories?branch_id=eq.{id}&is_active=eq.true | id |
| 2.0 | 2.88 s | 102.1 KB | 236 | no | 200 | GET orders?branch_id=eq.{id}&limit=500&offset=0&order=order_date.asc&order_date=gte.2026-06-15&order_date=lte.2026-12-11&status=not.in.("Cancelled","Rejected","Draft") | agent_id,branch_id,customers(assigned_agent_id),order_line_items(quantity,line_total,variant_id) |
| 2.0 | 2.80 s | 11.3 KB | 236 | no | 200 | GET orders?branch_id=eq.{id}&limit=500&offset=0&order=order_date.asc,id.asc&order_date=gte.2026-06-15&order_date=lte.2026-12-11&status=not.in.("Cancelled","Rejected","Draft") | id |
| 2.0 | 2.80 s | 8.0 KB | 18 | no | 200 | GET orders?limit=500&offset=0&order=order_date.asc&order_date=gte.2025-12-15&order_date=lte.2026-06-11&status=not.in.("Cancelled","Rejected","Draft") | agent_id,branch_id,customers(assigned_agent_id),order_line_items(quantity,line_total,variant_id) |
| 2.0 | 2.72 s | 96 B | 2 | no | 200 | GET production_requests?branch_id=eq.{id}&status=eq.Requested | id |
| 2.0 | 2.69 s | 214.3 KB | 500 | no | 200 | GET orders?limit=500&offset=0&order=order_date.asc&order_date=gte.2026-06-15&order_date=lte.2026-12-11&status=not.in.("Cancelled","Rejected","Draft") | agent_id,branch_id,customers(assigned_agent_id),order_line_items(quantity,line_total,variant_id) |
| 2.0 | 2.65 s | 434.3 KB | 1000 | yes | 200 | GET material_consumption?branch=eq.MNL&consumption_date=gte.2026-06-15&consumption_date=lte.2026-12-11&limit=1000&offset=0&order=consumption_date.desc,id.asc | id,material_id,material_name,unit_of_measure,consumption_date,quantity_consumed,total_cost,cost_per_unit,product_id,product_name,remarks,branch |
| 2.0 | 2.65 s | 67 B | 1 | no | 200 | GET product_variants?id=in.({id}) | id,cost_price |
| 2.0 | 2.47 s | 2 B | — | no | 200 | GET customers?assigned_agent_id=is.null&branch_id=eq.{id}&limit=50&order=name.asc | id,name,city,type,branches(name) |
| 2.0 | 2.46 s | 152.3 KB | 355 | no | 200 | GET orders?limit=500&offset=500&order=order_date.asc&order_date=gte.2026-06-15&order_date=lte.2026-12-11&status=not.in.("Cancelled","Rejected","Draft") | agent_id,branch_id,customers(assigned_agent_id),order_line_items(quantity,line_total,variant_id) |
| 2.0 | 2.46 s | 4.8 KB | 18 | no | 200 | GET employees?order=employee_name.asc&role=eq.Sales Agent | id,employee_id,employee_name,email,branch_id,status,join_date,branches(name) |
| 2.0 | 2.46 s | 3.4 KB | 8 | no | 200 | GET orders?branch_id=eq.{id}&limit=500&offset=0&order=order_date.asc&order_date=gte.2025-12-15&order_date=lte.2026-06-11&status=not.in.("Cancelled","Rejected","Draft") | agent_id,branch_id,customers(assigned_agent_id),order_line_items(quantity,line_total,variant_id) |
| 2.0 | 2.27 s | 29.9 KB | 69 | no | 200 | GET raw_materials?id=in.({id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},…&status=neq.Discontinued | id,name,sku,unit_of_measure,total_stock,reorder_point,safety_stock,monthly_consumption,total_value,cost_per_unit,primary_supplier,supplier_id,status,material_categories(name,slug) |
| 2.0 | 2.26 s | 2 B | — | no | 200 | GET customers?assigned_agent_id=is.null&limit=50&order=name.asc | id,name,city,type,branches(name) |
| 2.0 | 2.19 s | 17.0 KB | 355 | no | 200 | GET orders?limit=500&offset=500&order=order_date.asc,id.asc&order_date=gte.2026-06-15&order_date=lte.2026-12-11&status=not.in.("Cancelled","Rejected","Draft") | id |
| 4.0 | 1.08 s | 5.8 KB | 24 | no | 200 | GET orders?id=in.({id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id}) | id,branch_id,agent_id,customers(assigned_agent_id,client_type) |
| 2.0 | 2.11 s | 3.2 KB | 8 | no | 200 | GET raw_materials?sku=ilike.LMX-%&status=neq.Discontinued | id,name,sku,unit_of_measure,total_stock,reorder_point,safety_stock,monthly_consumption,total_value,cost_per_unit,primary_supplier,supplier_id,status,material_categories(name,slug) |
| 4.0 | 996 ms | 5.8 KB | 24 | no | 200 | GET order_proof_documents?commission_paid_at=gte.2026-06-15T00:00:00.000Z&commission_paid_at=lte.2026-12-11T23:59:59.999Z&commission_paid_at=not.is.null&limit=400&offset=400&order=commission_paid_at.asc,id.asc&type=eq.payment | id,order_id,payment_cash_amount,payment_credit_amount,payment_adjustment,notes,commission_paid_at |
| 2.0 | 1.98 s | 434.1 KB | 1000 | yes | 200 | GET material_consumption?branch=eq.MNL&consumption_date=gte.2026-06-15&consumption_date=lte.2026-12-11&limit=1000&offset=1000&order=consumption_date.desc,id.asc | id,material_id,material_name,unit_of_measure,consumption_date,quantity_consumed,total_cost,cost_per_unit,product_id,product_name,remarks,branch |
| 2.0 | 1.96 s | 3.9 KB | 69 | no | 200 | GET material_stock?branch_id=eq.{id} | material_id |
| 2.0 | 1.96 s | 13.5 KB | 31 | no | 200 | GET raw_materials?category_id=in.({id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id})&status=neq.Discontinued | id,name,sku,unit_of_measure,total_stock,reorder_point,safety_stock,monthly_consumption,total_value,cost_per_unit,primary_supplier,supplier_id,status,material_categories(name,slug) |
| 2.0 | 1.92 s | 487 B | 6 | no | 200 | GET suppliers?id=in.({id},{id},{id},{id},{id},{id}) | id,name |
| 4.0 | 846 ms | 2 B | — | no | 200 | GET branch_sales_targets?limit=500&offset=0&order=branch_id.asc,period.asc | branch_id,period,monthly_sales_target,quarterly_sales_target,stretch_goal_status |
| 4.0 | 808 ms | 2 B | — | no | 200 | GET agent_targets?period=in.(2026-06,2026-07,2026-08,2026-09,2026-10,2026-11,2026-12) | employee_id,period,monthly_sales_target |
| 2.0 | 1.46 s | 47.9 KB | 50 | no | 200 | GET notifications?limit=50&order=created_at.desc&user_id=eq.{id} | id,user_id,category,title,message,urgent,read,action_url,action_label,branch_id,metadata,event_type,created_at |
| 2.0 | 1.29 s | 163.4 KB | 376 | no | 200 | GET material_consumption?branch=eq.MNL&consumption_date=gte.2026-06-15&consumption_date=lte.2026-12-11&limit=1000&offset=2000&order=consumption_date.desc,id.asc | id,material_id,material_name,unit_of_measure,consumption_date,quantity_consumed,total_cost,cost_per_unit,product_id,product_name,remarks,branch |
| 2.0 | 885 ms | 16.8 KB | 52 | no | 200 | GET customers?branch_id=eq.{id}&created_at=gte.2026-06-15&created_at=lte.2026-12-11T23:59:59&limit=100&order=created_at.desc | id,customer_code,name,type,created_at,branch_id,branches(name),employees!assigned_agent_id(employee_name) |
| 2.0 | 844 ms | 5.3 KB | 52 | no | 200 | GET customers?branch_id=eq.{id}&created_at=gte.2026-06-15&created_at=lte.2026-12-11T23:59:59 | created_at,branch_id |
| 2.0 | 771 ms | 31.9 KB | 100 | no | 200 | GET customers?created_at=gte.2026-06-15&created_at=lte.2026-12-11T23:59:59&limit=100&order=created_at.desc | id,customer_code,name,type,created_at,branch_id,branches(name),employees!assigned_agent_id(employee_name) |
| 2.0 | 771 ms | 23.3 KB | 230 | no | 200 | GET customers?created_at=gte.2026-06-15&created_at=lte.2026-12-11T23:59:59 | created_at,branch_id |
| 1.0 | 988 ms | 310 B | 4 | no | 200 | GET branches?is_active=eq.true&order=name.asc | id,name,code |
| 1.0 | 988 ms | 5 B | 1 | no | 200 | POST rpc/my_access_revoked?body={} | — |
| 1.0 | 768 ms | 156 B | 1 | no | 200 | GET employees?auth_user_id=eq.{id} | id,employee_name,user_role,role,branches(name) |

### All time

Mean wall time **27.3 s** (min 25.0 s, max 28.5 s). Runs: 27.4 s, 25.0 s, 28.0 s, 27.7 s, 28.5 s.
Mean Supabase calls **134.8**. Mean transfer **5.55 MB**.
5 of 5 runs hit the wait cap or a 1,000-row response.

| Calls/run | Mean time | Mean size | Rows | Capped | Status | API call | Select |
| ---: | ---: | ---: | ---: | --- | --- | --- | --- |
| 20.0 | 1.37 s | 23.8 KB | 98 | no | 200 | GET orders?id=in.({id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},… | id,branch_id,agent_id,customers(assigned_agent_id,client_type) |
| 12.0 | 1.03 s | 17.8 KB | 77 | no | 200 | GET order_proof_documents?order_id=in.({id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},…&type=eq.payment | id,order_id,payment_cash_amount,payment_credit_amount,payment_adjustment,notes,commission_paid_at |
| 6.0 | 1.67 s | 44.6 KB | 322 | no | 200 | GET order_line_items?order_id=in.({id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},… | quantity,line_total,order_id,variant_id |
| 5.0 | 1.78 s | 18.2 KB | 249 | no | 200 | GET orders?branch_id=eq.{id}&order_date=gte.2020-01-01&order_date=lte.2026-12-11&status=in.(Approved,Scheduled,Loading,Packed,Ready,In Transit,Delivered,Completed) | id,order_date |
| 5.0 | 1.29 s | 14.1 KB | 45 | no | 200 | GET product_variants?id=in.({id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},… | id,sku,size,cost_price,product_id,products(id,name,product_categories(name,slug)) |
| 4.0 | 1.47 s | 208.4 KB | 500 | no | 200 | GET orders?limit=500&offset=0&order=order_date.asc&order_date=gte.2020-01-01&order_date=lte.2026-12-11&status=not.in.("Cancelled","Rejected","Draft") | agent_id,agent_name,branch_id,order_date,total_amount,amount_paid,balance_due,discount_percent,customer_id,payment_status,status,customers(assigned_agent_id) |
| 4.0 | 1.21 s | 175.0 KB | 420 | no | 200 | GET orders?limit=500&offset=500&order=order_date.asc&order_date=gte.2020-01-01&order_date=lte.2026-12-11&status=not.in.("Cancelled","Rejected","Draft") | agent_id,agent_name,branch_id,order_date,total_amount,amount_paid,balance_due,discount_percent,customer_id,payment_status,status,customers(assigned_agent_id) |
| 2.0 | 2.03 s | 0 B | — | no | 200 | HEAD order_proof_documents?status=eq.pending&type=eq.payment | id |
| 2.0 | 1.99 s | 2 B | — | no | 200 | GET payment_transactions?paid_at=gte.2026-11-30T16:00:00.000Z&paid_at=lt.2026-12-31T16:00:00.000Z&status=eq.completed | total_paid,paid_at,status |
| 2.0 | 1.96 s | 57.3 KB | 322 | no | 200 | GET order_line_items?order_id=in.({id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},… | quantity,line_total,order_id,variant_id,product_name |
| 2.0 | 1.92 s | 35.1 KB | 125 | no | 200 | GET orders?id=in.({id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},… | id,customer_id,customer_name,agent_id,agent_name,customers(customer_code) |
| 2.0 | 1.92 s | 137.3 KB | 728 | no | 200 | GET order_proof_documents?type=eq.payment | payment_cash_amount,payment_credit_amount,payment_adjustment,notes,commission_paid_at,orders(customers(client_type)) |
| 2.0 | 1.84 s | 10.8 KB | 85 | no | 200 | GET orders?balance_due=gt.0&branch_id=eq.{id}&status=in.(Approved,Scheduled,Loading,Packed,Ready,In Transit,Partially Fulfilled,Delivered,Completed) | balance_due,actual_delivery,payment_terms,payment_status,status |
| 2.0 | 1.83 s | 2 B | — | no | 200 | POST rpc/process_newly_overdue_orders?body={} | — |
| 2.0 | 1.81 s | 6.5 KB | 97 | no | 200 | GET product_variants?id=in.({id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},… | id,cost_price |
| 2.0 | 1.81 s | 57.3 KB | 322 | no | 200 | GET order_line_items?order_id=in.({id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},… | product_name,quantity,line_total,order_id,variant_id |
| 2.0 | 1.76 s | 16 B | 1 | no | 200 | GET branches?id=eq.{id} | code |
| 2.0 | 1.58 s | 2 B | — | no | 200 | GET orders?limit=500&offset=0&order=order_date.asc&order_date=gte.2013-01-20&order_date=lte.2019-12-31&status=not.in.("Cancelled","Rejected","Draft") | agent_id,agent_name,branch_id,order_date,total_amount,amount_paid,balance_due,discount_percent,customer_id,payment_status,status,customers(assigned_agent_id) |
| 2.0 | 1.58 s | 96.2 KB | 400 | no | 200 | GET order_proof_documents?commission_paid_at=gte.2020-01-01T00:00:00.000Z&commission_paid_at=lte.2026-12-11T23:59:59.999Z&commission_paid_at=not.is.null&limit=400&offset=0&order=commission_paid_at.asc,id.asc&type=eq.payment | id,order_id,payment_cash_amount,payment_credit_amount,payment_adjustment,notes,commission_paid_at |
| 2.0 | 1.38 s | 2 B | — | no | 200 | GET agent_alerts?limit=50&order=created_at.desc | id,agent_id,type,severity,title,message,branch_id,action_required,created_at |
| 2.0 | 1.23 s | 35.8 KB | 235 | no | 200 | GET customers?created_at=gte.2020-01-01&created_at=lte.2026-12-11T23:59:59 | id,assigned_agent_id,created_at |
| 1.0 | 2.22 s | 13.5 KB | 50 | no | 200 | GET raw_materials?limit=50&order=total_stock.asc&reorder_point=gt.0 | id,name,sku,unit_of_measure,total_stock,reorder_point,safety_stock,monthly_consumption,primary_supplier,status |
| 1.0 | 2.07 s | 434.3 KB | 1000 | yes | 200 | GET material_consumption?branch=eq.MNL&consumption_date=gte.2020-01-01&consumption_date=lte.2026-12-11&limit=1000&offset=0&order=consumption_date.desc,id.asc | id,material_id,material_name,unit_of_measure,consumption_date,quantity_consumed,total_cost,cost_per_unit,product_id,product_name,remarks,branch |
| 1.0 | 2.07 s | 89.4 KB | 142 | no | 200 | GET product_variants?is_hidden=eq.false&limit=500&reorder_point=gt.0 | id,sku,size,total_stock,reorder_point,safety_stock,branch,product_variant_stock(branch_id,quantity,branches(name)),products(id,name,is_hidden,product_categories(slug)) |
| 1.0 | 2.00 s | 2 B | — | no | 200 | GET orders?branch_id=eq.{id}&limit=500&offset=0&order=order_date.asc&order_date=gte.2013-01-20&order_date=lte.2019-12-31&status=not.in.("Cancelled","Rejected","Draft") | agent_id,branch_id,customers(assigned_agent_id),order_line_items(quantity,line_total,variant_id) |
| 1.0 | 2.00 s | 7.0 KB | 11 | no | 200 | GET purchase_orders?branch_id=eq.{id}&order=order_date.desc&order_date=gte.2020-01-01&order_date=lte.2026-12-11 | id,po_number,order_date,status,total_amount,amount_paid,payment_status,supplier_id,suppliers(id,name,type,category),purchase_order_items(id,quantity_ordered,unit_price,material_id… |
| 1.0 | 1.99 s | 654 B | 2 | no | 200 | GET production_requests?branch_id=eq.{id}&limit=5&order=request_date.asc&status=eq.Requested | id,pr_number,request_date,expected_completion_date,created_by,branch_id,branches:branches!branch_id(name),production_request_items(id) |
| 1.0 | 1.93 s | 181.1 KB | 420 | no | 200 | GET orders?limit=500&offset=500&order=order_date.asc&order_date=gte.2020-01-01&order_date=lte.2026-12-11&status=not.in.("Cancelled","Rejected","Draft") | agent_id,branch_id,customers(assigned_agent_id),order_line_items(quantity,line_total,variant_id) |
| 2.0 | 961 ms | 5.8 KB | 24 | no | 200 | GET order_proof_documents?commission_paid_at=gte.2020-01-01T00:00:00.000Z&commission_paid_at=lte.2026-12-11T23:59:59.999Z&commission_paid_at=not.is.null&limit=400&offset=400&order=commission_paid_at.asc,id.asc&type=eq.payment | id,order_id,payment_cash_amount,payment_credit_amount,payment_adjustment,notes,commission_paid_at |
| 1.0 | 1.92 s | 67.0 KB | 650 | no | 200 | GET orders?order_date=gte.2026-07-01&order_date=lt.2027-01-01&status=in.(Approved,Scheduled,Loading,Packed,Ready,In Transit,Delivered,Completed) | order_date,total_amount,branch_id |
| 1.0 | 1.91 s | 869 B | 2 | no | 200 | GET purchase_orders?branch_id=eq.{id}&limit=5&order=order_date.asc&status=eq.Requested | id,po_number,order_date,expected_delivery_date,total_amount,branch_id,branches:branches!branch_id(name),suppliers(id,name),purchase_order_items(id) |
| 1.0 | 1.85 s | 108.8 KB | 251 | no | 200 | GET orders?branch_id=eq.{id}&limit=500&offset=0&order=order_date.asc&order_date=gte.2020-01-01&order_date=lte.2026-12-11&status=not.in.("Cancelled","Rejected","Draft") | agent_id,branch_id,customers(assigned_agent_id),order_line_items(quantity,line_total,variant_id) |
| 1.0 | 1.84 s | 18.4 KB | 249 | no | 200 | GET orders?branch_id=eq.{id}&order_date=gte.2020-01-01&order_date=lte.2026-12-11&status=in.(Approved,Scheduled,Loading,Packed,Ready,In Transit,Delivered,Completed) | order_date,total_amount,status |
| 1.0 | 1.84 s | 97.4 KB | 911 | no | 200 | GET orders?order_date=gte.2020-01-01&order_date=lte.2026-12-11&status=in.(Approved,Scheduled,Loading,Packed,Ready,In Transit,Delivered,Completed) | total_amount,branch_id,branches(name) |
| 1.0 | 1.84 s | 2.8 KB | 10 | no | 200 | GET production_requests?branch_id=eq.{id}&order=request_date.desc&request_date=gte.2020-01-01&request_date=lte.2026-12-11 | id,pr_number,request_date,status,expected_completion_date,created_by,production_request_items(id,quantity) |
| 1.8 | 997 ms | 47.9 KB | 50 | no | 200 | GET notifications?limit=50&order=created_at.desc&user_id=eq.{id} | id,user_id,category,title,message,urgent,read,action_url,action_label,branch_id,metadata,event_type,created_at |
| 1.0 | 1.77 s | 20.1 KB | 420 | no | 200 | GET orders?limit=500&offset=500&order=order_date.asc,id.asc&order_date=gte.2020-01-01&order_date=lte.2026-12-11&status=not.in.("Cancelled","Rejected","Draft") | id |
| 1.0 | 1.77 s | 67 B | 1 | no | 200 | GET product_variants?id=in.({id}) | id,cost_price |
| 1.0 | 1.76 s | 668 B | 1 | no | 200 | GET orders?branch_id=eq.{id}&limit=50&order=order_date.asc&status=eq.Pending | id,order_number,customer_id,customer_name,agent_id,agent_name,branch_id,status,order_date,required_date,total_amount,discount_percent,discount_amount,branches(name),order_line_ite… |
| 1.0 | 1.69 s | 143 B | 2 | no | 200 | GET purchase_orders?branch_id=eq.{id}&status=eq.Requested | id,total_amount |
| 1.0 | 1.68 s | 728 B | 2 | no | 200 | GET inter_branch_requests?limit=5&or=(requesting_branch_id.eq.{id},fulfilling_branch_id.eq.{id})&order=created_at.desc&status=eq.Pending | id,ibr_number,created_by,created_at,scheduled_departure_date,requesting_branch_id,fulfilling_branch_id,req_br:branches!requesting_branch_id(name),ful_br:branches!fulfilling_branch… |
| 1.0 | 1.61 s | 23.9 KB | 500 | no | 200 | GET orders?limit=500&offset=0&order=order_date.asc,id.asc&order_date=gte.2020-01-01&order_date=lte.2026-12-11&status=not.in.("Cancelled","Rejected","Draft") | id |
| 2.0 | 807 ms | 5.8 KB | 24 | no | 200 | GET orders?id=in.({id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id}) | id,branch_id,agent_id,customers(assigned_agent_id,client_type) |
| 1.0 | 1.61 s | 2 B | — | no | 200 | GET customers?assigned_agent_id=is.null&limit=50&order=name.asc | id,name,city,type,branches(name) |
| 1.0 | 1.61 s | 96 B | 2 | no | 200 | GET production_requests?branch_id=eq.{id}&status=eq.Requested | id |
| 2.0 | 773 ms | 2 B | — | no | 200 | GET agent_targets?period=in.(2020-01,2020-02,2020-03,2020-04,2020-05,2020-06,2020-07,2020-08,2020-09,2020-10,2020-11,2020-12,2021-01,2021-02,2021-03,2021-04,2021-05,2021-06,2021-07,202… | employee_id,period,monthly_sales_target |
| 2.0 | 769 ms | 2 B | — | no | 200 | GET branch_sales_targets?limit=500&offset=0&order=branch_id.asc,period.asc | branch_id,period,monthly_sales_target,quarterly_sales_target,stretch_goal_status |
| 1.0 | 1.53 s | 3.9 KB | 69 | no | 200 | GET material_stock?branch_id=eq.{id} | material_id |
| 1.0 | 1.53 s | 684 B | 14 | no | 200 | GET material_categories?branch_id=eq.{id}&is_active=eq.true | id |
| 1.0 | 1.46 s | 12.0 KB | 251 | no | 200 | GET orders?branch_id=eq.{id}&limit=500&offset=0&order=order_date.asc,id.asc&order_date=gte.2020-01-01&order_date=lte.2026-12-11&status=not.in.("Cancelled","Rejected","Draft") | id |
| 1.0 | 1.46 s | 3.2 KB | 8 | no | 200 | GET raw_materials?sku=ilike.LMX-%&status=neq.Discontinued | id,name,sku,unit_of_measure,total_stock,reorder_point,safety_stock,monthly_consumption,total_value,cost_per_unit,primary_supplier,supplier_id,status,material_categories(name,slug) |
| 1.0 | 1.46 s | 29.9 KB | 69 | no | 200 | GET raw_materials?id=in.({id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},…&status=neq.Discontinued | id,name,sku,unit_of_measure,total_stock,reorder_point,safety_stock,monthly_consumption,total_value,cost_per_unit,primary_supplier,supplier_id,status,material_categories(name,slug) |
| 1.0 | 1.46 s | 215.2 KB | 500 | no | 200 | GET orders?limit=500&offset=0&order=order_date.asc&order_date=gte.2020-01-01&order_date=lte.2026-12-11&status=not.in.("Cancelled","Rejected","Draft") | agent_id,branch_id,customers(assigned_agent_id),order_line_items(quantity,line_total,variant_id) |
| 1.0 | 1.39 s | 1.1 KB | 4 | no | 200 | GET employees?branch_id=eq.{id}&order=employee_name.asc&role=eq.Sales Agent | id,employee_id,employee_name,email,branch_id,status,join_date,branches(name) |
| 1.0 | 1.38 s | 4.8 KB | 18 | no | 200 | GET employees?order=employee_name.asc&role=eq.Sales Agent | id,employee_id,employee_name,email,branch_id,status,join_date,branches(name) |
| 1.0 | 1.38 s | 13.5 KB | 31 | no | 200 | GET raw_materials?category_id=in.({id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id})&status=neq.Discontinued | id,name,sku,unit_of_measure,total_stock,reorder_point,safety_stock,monthly_consumption,total_value,cost_per_unit,primary_supplier,supplier_id,status,material_categories(name,slug) |
| 1.0 | 1.37 s | 434.1 KB | 1000 | yes | 200 | GET material_consumption?branch=eq.MNL&consumption_date=gte.2020-01-01&consumption_date=lte.2026-12-11&limit=1000&offset=1000&order=consumption_date.desc,id.asc | id,material_id,material_name,unit_of_measure,consumption_date,quantity_consumed,total_cost,cost_per_unit,product_id,product_name,remarks,branch |
| 1.0 | 1.30 s | 2 B | — | no | 200 | GET orders?limit=500&offset=0&order=order_date.asc&order_date=gte.2013-01-20&order_date=lte.2019-12-31&status=not.in.("Cancelled","Rejected","Draft") | agent_id,branch_id,customers(assigned_agent_id),order_line_items(quantity,line_total,variant_id) |
| 1.0 | 1.23 s | 2 B | — | no | 200 | GET customers?assigned_agent_id=is.null&branch_id=eq.{id}&limit=50&order=name.asc | id,name,city,type,branches(name) |
| 1.0 | 1.14 s | 182.9 KB | 421 | no | 200 | GET material_consumption?branch=eq.MNL&consumption_date=gte.2020-01-01&consumption_date=lte.2026-12-11&limit=1000&offset=2000&order=consumption_date.desc,id.asc | id,material_id,material_name,unit_of_measure,consumption_date,quantity_consumed,total_cost,cost_per_unit,product_id,product_name,remarks,branch |
| 1.0 | 996 ms | 487 B | 6 | no | 200 | GET suppliers?id=in.({id},{id},{id},{id},{id},{id}) | id,name |
| 1.0 | 773 ms | 5.5 KB | 54 | no | 200 | GET customers?branch_id=eq.{id}&created_at=gte.2020-01-01&created_at=lte.2026-12-11T23:59:59 | created_at,branch_id |
| 1.0 | 772 ms | 23.8 KB | 235 | no | 200 | GET customers?created_at=gte.2020-01-01&created_at=lte.2026-12-11T23:59:59 | created_at,branch_id |
| 1.0 | 772 ms | 1.3 KB | 6 | no | 200 | GET order_proof_documents?order_id=in.({id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id})&type=eq.payment | id,order_id,payment_cash_amount,payment_credit_amount,payment_adjustment,notes,commission_paid_at |
| 1.0 | 771 ms | 17.5 KB | 54 | no | 200 | GET customers?branch_id=eq.{id}&created_at=gte.2020-01-01&created_at=lte.2026-12-11T23:59:59&limit=100&order=created_at.desc | id,customer_code,name,type,created_at,branch_id,branches(name),employees!assigned_agent_id(employee_name) |
| 1.0 | 771 ms | 4.9 KB | 20 | no | 200 | GET orders?id=in.({id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id}) | id,branch_id,agent_id,customers(assigned_agent_id,client_type) |
| 1.0 | 770 ms | 31.9 KB | 100 | no | 200 | GET customers?created_at=gte.2020-01-01&created_at=lte.2026-12-11T23:59:59&limit=100&order=created_at.desc | id,customer_code,name,type,created_at,branch_id,branches(name),employees!assigned_agent_id(employee_name) |

## Settings

Path `/settings`. Role Executive. Opened by reload.

### Default filters

Mean wall time **2.98 s** (min 2.91 s, max 3.03 s). Runs: 2.98 s, 3.03 s, 2.91 s, 2.97 s, 3.02 s.
Mean Supabase calls **5.0**. Mean transfer **48.6 KB**.

| Calls/run | Mean time | Mean size | Rows | Capped | Status | API call | Select |
| ---: | ---: | ---: | ---: | --- | --- | --- | --- |
| 1.0 | 1.00 s | 310 B | 4 | no | 200 | GET branches?is_active=eq.true&order=name.asc | id,name,code |
| 1.0 | 1.00 s | 5 B | 1 | no | 200 | POST rpc/my_access_revoked?body={} | — |
| 1.0 | 768 ms | 156 B | 1 | no | 200 | GET employees?auth_user_id=eq.{id} | id,employee_name,user_role,role,branches(name) |
| 1.0 | 732 ms | 47.9 KB | 50 | no | 200 | GET notifications?limit=50&order=created_at.desc&user_id=eq.{id} | id,user_id,category,title,message,urgent,read,action_url,action_label,branch_id,metadata,event_type,created_at |
| 1.0 | 731 ms | 267 B | 1 | no | 200 | GET company_settings?branch_id=eq.{id} | company_name,registration_number,tax_id,industry,founded_year,date_established,employee_count,company_description |

## Audit log

Path `/audit`. Role Executive. Opened by reload.

### Default filters

Mean wall time **2.98 s** (min 2.83 s, max 3.33 s). Runs: 2.96 s, 2.90 s, 3.33 s, 2.88 s, 2.83 s.
Mean Supabase calls **4.0**. Mean transfer **48.3 KB**.

| Calls/run | Mean time | Mean size | Rows | Capped | Status | API call | Select |
| ---: | ---: | ---: | ---: | --- | --- | --- | --- |
| 1.0 | 953 ms | 310 B | 4 | no | 200 | GET branches?is_active=eq.true&order=name.asc | id,name,code |
| 1.0 | 952 ms | 5 B | 1 | no | 200 | POST rpc/my_access_revoked?body={} | — |
| 1.0 | 768 ms | 156 B | 1 | no | 200 | GET employees?auth_user_id=eq.{id} | id,employee_name,user_role,role,branches(name) |
| 1.0 | 736 ms | 47.9 KB | 50 | no | 200 | GET notifications?limit=50&order=created_at.desc&user_id=eq.{id} | id,user_id,category,title,message,urgent,read,action_url,action_label,branch_id,metadata,event_type,created_at |

## Purchase requests

Path `/purchase-requests`. Role Executive. Opened by reload.

### Default filters

Mean wall time **3.29 s** (min 3.26 s, max 3.31 s). Runs: 3.31 s, 3.29 s, 3.31 s, 3.26 s, 3.26 s.
Mean Supabase calls **4.0**. Mean transfer **48.3 KB**.

| Calls/run | Mean time | Mean size | Rows | Capped | Status | API call | Select |
| ---: | ---: | ---: | ---: | --- | --- | --- | --- |
| 1.0 | 1.09 s | 47.9 KB | 50 | no | 200 | GET notifications?limit=50&order=created_at.desc&user_id=eq.{id} | id,user_id,category,title,message,urgent,read,action_url,action_label,branch_id,metadata,event_type,created_at |
| 1.0 | 960 ms | 310 B | 4 | no | 200 | GET branches?is_active=eq.true&order=name.asc | id,name,code |
| 1.0 | 959 ms | 5 B | 1 | no | 200 | POST rpc/my_access_revoked?body={} | — |
| 1.0 | 768 ms | 156 B | 1 | no | 200 | GET employees?auth_user_id=eq.{id} | id,employee_name,user_role,role,branches(name) |

## Purchase orders

Path `/purchase-orders`. Role Executive. Opened by reload.
Date controls set to All time: Last 30 days.

### Default filters

Mean wall time **2.50 s** (min 2.39 s, max 2.73 s). Runs: 2.39 s, 2.44 s, 2.41 s, 2.73 s, 2.52 s.
Mean Supabase calls **152.0**. Mean transfer **195.1 KB**.

| Calls/run | Mean time | Mean size | Rows | Capped | Status | API call | Select |
| ---: | ---: | ---: | ---: | --- | --- | --- | --- |
| 48.0 | 252 ms | 45 B | 1 | no | 200 | GET employee_user_roles?employee_id=eq.{id}&order=is_primary.desc | user_role,is_primary |
| 45.0 | 240 ms | 48 B | 1 | no | 200 | GET employees?id=eq.{id} | user_role,role |
| 3.0 | 267 ms | 2 B | — | no | 200 | GET employee_finance_permissions?employee_id=eq.{id} | permissions |
| 3.0 | 262 ms | 2 B | — | no | 200 | GET employee_settings_permissions?employee_id=eq.{id} | permissions |
| 3.0 | 261 ms | 2 B | — | no | 200 | GET employee_supplier_permissions?employee_id=eq.{id} | permissions |
| 3.0 | 257 ms | 2 B | — | no | 200 | GET employee_purchase_order_permissions?employee_id=eq.{id} | permissions |
| 3.0 | 256 ms | 2 B | — | no | 200 | GET employee_customer_permissions?employee_id=eq.{id} | permissions |
| 3.0 | 256 ms | 2 B | — | no | 200 | GET employee_employees_permissions?employee_id=eq.{id} | permissions |
| 3.0 | 256 ms | 2 B | — | no | 200 | GET employee_logistics_permissions?employee_id=eq.{id} | permissions |
| 3.0 | 255 ms | 2 B | — | no | 200 | GET employee_reports_permissions?employee_id=eq.{id} | permissions |
| 3.0 | 254 ms | 2 B | — | no | 200 | GET employee_production_request_permissions?employee_id=eq.{id} | permissions |
| 3.0 | 254 ms | 2 B | — | no | 200 | GET employee_agent_analytics_permissions?employee_id=eq.{id} | permissions |
| 3.0 | 252 ms | 2 B | — | no | 200 | GET employee_material_permissions?employee_id=eq.{id} | permissions |
| 3.0 | 251 ms | 5 B | 1 | no | 200 | POST rpc/my_access_revoked?body={} | — |
| 3.0 | 251 ms | 2 B | — | no | 200 | GET employee_inter_branch_request_permissions?employee_id=eq.{id} | permissions |
| 3.0 | 250 ms | 2 B | — | no | 200 | GET employee_product_permissions?employee_id=eq.{id} | permissions |
| 3.0 | 247 ms | 2 B | — | no | 200 | GET employee_order_permissions?employee_id=eq.{id} | permissions |
| 3.0 | 247 ms | 2 B | — | no | 200 | GET employee_warehouse_permissions?employee_id=eq.{id} | permissions |
| 3.0 | 229 ms | 156 B | 1 | no | 200 | GET employees?auth_user_id=eq.{id} | id,employee_name,user_role,role,branches(name) |
| 2.0 | 264 ms | 47.9 KB | 50 | no | 200 | GET notifications?limit=50&order=created_at.desc&user_id=eq.{id} | id,user_id,category,title,message,urgent,read,action_url,action_label,branch_id,metadata,event_type,created_at |
| 2.0 | 262 ms | 47.2 KB | 41 | no | 200 | GET purchase_orders?order=created_at.desc | *,suppliers(name),branches:branches!branch_id(name),purchase_order_items(id,raw_materials(name,brand)) |
| 2.0 | 246 ms | 82 B | 4 | no | 200 | GET branches?is_active=eq.true&order=name.asc | name |
| 2.0 | 222 ms | 45 B | 1 | no | 200 | GET branches?name=eq.Manila | id |

### All time

The date control was set to All time and no new Supabase calls started.

## Production requests

Path `/production-requests`. Role Executive. Opened by reload.
Date controls set to All time: Last 30 days.

### Default filters

Mean wall time **2.58 s** (min 2.43 s, max 2.93 s). Runs: 2.43 s, 2.61 s, 2.45 s, 2.47 s, 2.93 s.
Mean Supabase calls **152.0**. Mean transfer **141.8 KB**.

| Calls/run | Mean time | Mean size | Rows | Capped | Status | API call | Select |
| ---: | ---: | ---: | ---: | --- | --- | --- | --- |
| 48.0 | 235 ms | 45 B | 1 | no | 200 | GET employee_user_roles?employee_id=eq.{id}&order=is_primary.desc | user_role,is_primary |
| 45.0 | 230 ms | 48 B | 1 | no | 200 | GET employees?id=eq.{id} | user_role,role |
| 3.0 | 279 ms | 2 B | — | no | 200 | GET employee_customer_permissions?employee_id=eq.{id} | permissions |
| 3.0 | 278 ms | 2 B | — | no | 200 | GET employee_finance_permissions?employee_id=eq.{id} | permissions |
| 3.0 | 277 ms | 2 B | — | no | 200 | GET employee_employees_permissions?employee_id=eq.{id} | permissions |
| 3.0 | 275 ms | 2 B | — | no | 200 | GET employee_settings_permissions?employee_id=eq.{id} | permissions |
| 3.0 | 274 ms | 2 B | — | no | 200 | GET employee_reports_permissions?employee_id=eq.{id} | permissions |
| 3.0 | 274 ms | 2 B | — | no | 200 | GET employee_logistics_permissions?employee_id=eq.{id} | permissions |
| 3.0 | 273 ms | 2 B | — | no | 200 | GET employee_inter_branch_request_permissions?employee_id=eq.{id} | permissions |
| 3.0 | 272 ms | 2 B | — | no | 200 | GET employee_supplier_permissions?employee_id=eq.{id} | permissions |
| 3.0 | 272 ms | 2 B | — | no | 200 | GET employee_warehouse_permissions?employee_id=eq.{id} | permissions |
| 3.0 | 272 ms | 2 B | — | no | 200 | GET employee_agent_analytics_permissions?employee_id=eq.{id} | permissions |
| 3.0 | 269 ms | 2 B | — | no | 200 | GET employee_production_request_permissions?employee_id=eq.{id} | permissions |
| 3.0 | 267 ms | 2 B | — | no | 200 | GET employee_order_permissions?employee_id=eq.{id} | permissions |
| 3.0 | 267 ms | 2 B | — | no | 200 | GET employee_purchase_order_permissions?employee_id=eq.{id} | permissions |
| 3.0 | 259 ms | 2 B | — | no | 200 | GET employee_product_permissions?employee_id=eq.{id} | permissions |
| 3.0 | 259 ms | 2 B | — | no | 200 | GET employee_material_permissions?employee_id=eq.{id} | permissions |
| 3.0 | 249 ms | 5 B | 1 | no | 200 | POST rpc/my_access_revoked?body={} | — |
| 3.0 | 232 ms | 156 B | 1 | no | 200 | GET employees?auth_user_id=eq.{id} | id,employee_name,user_role,role,branches(name) |
| 2.0 | 295 ms | 20.5 KB | 40 | no | 200 | GET production_requests?order=created_at.desc | id,pr_number,branch_id,status,request_date,expected_completion_date,created_by,created_at,is_transfer_request,transfer_requesting_branch_id,inter_branch_request_id,branches:branch… |
| 2.0 | 277 ms | 47.9 KB | 50 | no | 200 | GET notifications?limit=50&order=created_at.desc&user_id=eq.{id} | id,user_id,category,title,message,urgent,read,action_url,action_label,branch_id,metadata,event_type,created_at |
| 2.0 | 247 ms | 82 B | 4 | no | 200 | GET branches?is_active=eq.true&order=name.asc | name |
| 2.0 | 231 ms | 45 B | 1 | no | 200 | GET branches?name=eq.Manila | id |

### All time

The date control was set to All time and no new Supabase calls started.

## Inter-branch requests

Path `/inter-branch-requests`. Role Executive. Opened by reload.
Date controls set to All time: Last 30 days.

### Default filters

Mean wall time **2.44 s** (min 2.32 s, max 2.56 s). Runs: 2.39 s, 2.32 s, 2.56 s, 2.53 s, 2.40 s.
Mean Supabase calls **152.0**. Mean transfer **112.6 KB**.

| Calls/run | Mean time | Mean size | Rows | Capped | Status | API call | Select |
| ---: | ---: | ---: | ---: | --- | --- | --- | --- |
| 48.0 | 243 ms | 45 B | 1 | no | 200 | GET employee_user_roles?employee_id=eq.{id}&order=is_primary.desc | user_role,is_primary |
| 45.0 | 231 ms | 48 B | 1 | no | 200 | GET employees?id=eq.{id} | user_role,role |
| 3.0 | 275 ms | 2 B | — | no | 200 | GET employee_agent_analytics_permissions?employee_id=eq.{id} | permissions |
| 3.0 | 269 ms | 2 B | — | no | 200 | GET employee_inter_branch_request_permissions?employee_id=eq.{id} | permissions |
| 3.0 | 264 ms | 2 B | — | no | 200 | GET employee_purchase_order_permissions?employee_id=eq.{id} | permissions |
| 3.0 | 261 ms | 2 B | — | no | 200 | GET employee_finance_permissions?employee_id=eq.{id} | permissions |
| 3.0 | 261 ms | 2 B | — | no | 200 | GET employee_settings_permissions?employee_id=eq.{id} | permissions |
| 3.0 | 260 ms | 2 B | — | no | 200 | GET employee_reports_permissions?employee_id=eq.{id} | permissions |
| 3.0 | 260 ms | 2 B | — | no | 200 | GET employee_employees_permissions?employee_id=eq.{id} | permissions |
| 3.0 | 258 ms | 2 B | — | no | 200 | GET employee_production_request_permissions?employee_id=eq.{id} | permissions |
| 3.0 | 257 ms | 2 B | — | no | 200 | GET employee_customer_permissions?employee_id=eq.{id} | permissions |
| 3.0 | 257 ms | 2 B | — | no | 200 | GET employee_warehouse_permissions?employee_id=eq.{id} | permissions |
| 3.0 | 255 ms | 2 B | — | no | 200 | GET employee_material_permissions?employee_id=eq.{id} | permissions |
| 3.0 | 255 ms | 2 B | — | no | 200 | GET employee_order_permissions?employee_id=eq.{id} | permissions |
| 3.0 | 255 ms | 2 B | — | no | 200 | GET employee_supplier_permissions?employee_id=eq.{id} | permissions |
| 3.0 | 252 ms | 2 B | — | no | 200 | GET employee_logistics_permissions?employee_id=eq.{id} | permissions |
| 3.0 | 244 ms | 2 B | — | no | 200 | GET employee_product_permissions?employee_id=eq.{id} | permissions |
| 3.0 | 240 ms | 5 B | 1 | no | 200 | POST rpc/my_access_revoked?body={} | — |
| 3.0 | 232 ms | 156 B | 1 | no | 200 | GET employees?auth_user_id=eq.{id} | id,employee_name,user_role,role,branches(name) |
| 2.0 | 272 ms | 47.9 KB | 50 | no | 200 | GET notifications?limit=50&order=created_at.desc&user_id=eq.{id} | id,user_id,category,title,message,urgent,read,action_url,action_label,branch_id,metadata,event_type,created_at |
| 2.0 | 258 ms | 5.9 KB | 13 | no | 200 | GET inter_branch_requests?order=created_at.desc | id,ibr_number,status,requesting_branch_id,fulfilling_branch_id,created_at,created_by,scheduled_departure_date,req_br:branches!requesting_branch_id(name),ful_br:branches!fulfilling… |
| 2.0 | 258 ms | 82 B | 4 | no | 200 | GET branches?is_active=eq.true&order=name.asc | name |
| 2.0 | 233 ms | 45 B | 1 | no | 200 | GET branches?name=eq.Manila | id |

### All time

The date control was set to All time and no new Supabase calls started.

## Chats

Path `/chats`. Role Executive. Opened by reload.

### Default filters

Mean wall time **3.81 s** (min 3.63 s, max 3.97 s). Runs: 3.97 s, 3.80 s, 3.94 s, 3.69 s, 3.63 s.
Mean Supabase calls **165.0**. Mean transfer **136.9 KB**.

| Calls/run | Mean time | Mean size | Rows | Capped | Status | API call | Select |
| ---: | ---: | ---: | ---: | --- | --- | --- | --- |
| 48.0 | 263 ms | 45 B | 1 | no | 200 | GET employee_user_roles?employee_id=eq.{id}&order=is_primary.desc | user_role,is_primary |
| 45.0 | 268 ms | 48 B | 1 | no | 200 | GET employees?id=eq.{id} | user_role,role |
| 4.0 | 257 ms | 82 B | 4 | no | 200 | GET branches?is_active=eq.true&order=name.asc | name |
| 3.0 | 302 ms | 2 B | — | no | 200 | GET employee_finance_permissions?employee_id=eq.{id} | permissions |
| 3.0 | 295 ms | 2 B | — | no | 200 | GET employee_settings_permissions?employee_id=eq.{id} | permissions |
| 3.0 | 290 ms | 2 B | — | no | 200 | GET employee_reports_permissions?employee_id=eq.{id} | permissions |
| 3.0 | 286 ms | 2 B | — | no | 200 | GET employee_purchase_order_permissions?employee_id=eq.{id} | permissions |
| 3.0 | 284 ms | 2 B | — | no | 200 | GET employee_order_permissions?employee_id=eq.{id} | permissions |
| 3.0 | 277 ms | 2 B | — | no | 200 | GET employee_agent_analytics_permissions?employee_id=eq.{id} | permissions |
| 3.0 | 277 ms | 2 B | — | no | 200 | GET employee_production_request_permissions?employee_id=eq.{id} | permissions |
| 3.0 | 275 ms | 2 B | — | no | 200 | GET employee_customer_permissions?employee_id=eq.{id} | permissions |
| 3.0 | 275 ms | 2 B | — | no | 200 | GET employee_employees_permissions?employee_id=eq.{id} | permissions |
| 3.0 | 272 ms | 2 B | — | no | 200 | GET employee_logistics_permissions?employee_id=eq.{id} | permissions |
| 3.0 | 271 ms | 2 B | — | no | 200 | GET employee_inter_branch_request_permissions?employee_id=eq.{id} | permissions |
| 3.0 | 271 ms | 2 B | — | no | 200 | GET employee_material_permissions?employee_id=eq.{id} | permissions |
| 3.0 | 270 ms | 2 B | — | no | 200 | GET employee_product_permissions?employee_id=eq.{id} | permissions |
| 3.0 | 270 ms | 2 B | — | no | 200 | GET employee_warehouse_permissions?employee_id=eq.{id} | permissions |
| 3.0 | 268 ms | 2 B | — | no | 200 | GET employee_supplier_permissions?employee_id=eq.{id} | permissions |
| 3.0 | 256 ms | 156 B | 1 | no | 200 | GET employees?auth_user_id=eq.{id} | id,employee_name,user_role,role,branches(name) |
| 3.0 | 250 ms | 5 B | 1 | no | 200 | POST rpc/my_access_revoked?body={} | — |
| 2.0 | 314 ms | 6.3 KB | 44 | no | 200 | GET employees?auth_user_id=not.is.null&order=employee_name.asc&status=eq.active | auth_user_id,employee_name,role,branches(name) |
| 2.0 | 300 ms | 0 B | — | no | 200 | HEAD chat_messages?conversation_id=eq.{id}&created_at=gt.2026-10-16T11:46:15.796+00:00&deleted=eq.false&sender_id=neq.{id} | id |
| 2.0 | 285 ms | 0 B | — | no | 200 | HEAD chat_messages?conversation_id=eq.{id}&created_at=gt.2026-10-16T11:45:54.298+00:00&deleted=eq.false&sender_id=neq.{id} | id |
| 2.0 | 284 ms | 47.9 KB | 50 | no | 200 | GET notifications?limit=50&order=created_at.desc&user_id=eq.{id} | id,user_id,category,title,message,urgent,read,action_url,action_label,branch_id,metadata,event_type,created_at |
| 2.0 | 279 ms | 819 B | 2 | no | 200 | GET chat_conversations?id=in.({id},{id})&order=last_message_at.desc | id,type,name,avatar_url,created_by,last_message_at,last_message_preview,last_message_sender_id,created_at |
| 2.0 | 277 ms | 216 B | 2 | no | 200 | GET chat_participants?user_id=eq.{id} | conversation_id,last_read_at |
| 2.0 | 263 ms | 438 B | 3 | no | 200 | GET employees?auth_user_id=in.({id},{id},{id}) | auth_user_id,employee_name,role,branches(name) |
| 2.0 | 256 ms | 871 B | 5 | no | 200 | GET chat_participants?conversation_id=in.({id},{id}) | conversation_id,user_id,last_read_at,role |
| 1.0 | 0 ms | 18.9 KB | — | no | 200 | GET storage/object/public/images/chat-attachments/group-avatars/1782824616023_ijx75.webp | — |

## Product family

Path `/products/category/m-pressure-line/family/024dff19-6f86-4348-90aa-40b977a3f6f5`. Role Executive. Opened by reload.
Date controls set to All time: YTD 2026.

### Default filters

Mean wall time **3.62 s** (min 3.35 s, max 4.11 s). Runs: 3.35 s, 3.44 s, 3.76 s, 3.43 s, 4.11 s.
Mean Supabase calls **158.6**. Mean transfer **228.1 KB**.

| Calls/run | Mean time | Mean size | Rows | Capped | Status | API call | Select |
| ---: | ---: | ---: | ---: | --- | --- | --- | --- |
| 45.0 | 370 ms | 48 B | 1 | no | 200 | GET employees?id=eq.{id} | user_role,role |
| 48.0 | 265 ms | 45 B | 1 | no | 200 | GET employee_user_roles?employee_id=eq.{id}&order=is_primary.desc | user_role,is_primary |
| 3.0 | 269 ms | 2 B | — | no | 200 | GET employee_purchase_order_permissions?employee_id=eq.{id} | permissions |
| 3.0 | 267 ms | 2 B | — | no | 200 | GET employee_production_request_permissions?employee_id=eq.{id} | permissions |
| 3.0 | 265 ms | 2 B | — | no | 200 | GET employee_settings_permissions?employee_id=eq.{id} | permissions |
| 3.0 | 261 ms | 2 B | — | no | 200 | GET employee_agent_analytics_permissions?employee_id=eq.{id} | permissions |
| 3.0 | 261 ms | 2 B | — | no | 200 | GET employee_inter_branch_request_permissions?employee_id=eq.{id} | permissions |
| 3.0 | 259 ms | 5 B | 1 | no | 200 | POST rpc/my_access_revoked?body={} | — |
| 3.0 | 258 ms | 2 B | — | no | 200 | GET employee_customer_permissions?employee_id=eq.{id} | permissions |
| 3.0 | 258 ms | 2 B | — | no | 200 | GET employee_logistics_permissions?employee_id=eq.{id} | permissions |
| 3.0 | 253 ms | 2 B | — | no | 200 | GET employee_order_permissions?employee_id=eq.{id} | permissions |
| 3.0 | 253 ms | 2 B | — | no | 200 | GET employee_supplier_permissions?employee_id=eq.{id} | permissions |
| 3.0 | 252 ms | 2 B | — | no | 200 | GET employee_reports_permissions?employee_id=eq.{id} | permissions |
| 3.0 | 251 ms | 2 B | — | no | 200 | GET employee_material_permissions?employee_id=eq.{id} | permissions |
| 3.0 | 251 ms | 2 B | — | no | 200 | GET employee_employees_permissions?employee_id=eq.{id} | permissions |
| 3.0 | 250 ms | 2 B | — | no | 200 | GET employee_finance_permissions?employee_id=eq.{id} | permissions |
| 3.0 | 248 ms | 2 B | — | no | 200 | GET employee_warehouse_permissions?employee_id=eq.{id} | permissions |
| 3.0 | 244 ms | 2 B | — | no | 200 | GET employee_product_permissions?employee_id=eq.{id} | permissions |
| 3.0 | 243 ms | 156 B | 1 | no | 200 | GET employees?auth_user_id=eq.{id} | id,employee_name,user_role,role,branches(name) |
| 2.0 | 330 ms | 9.6 KB | 5 | no | 200 | GET product_variants?order=size.asc&product_id=eq.{id} | id,sku,size,is_hidden,unit_price,cost_price,total_stock,reorder_point,status,units_sold_ytd,revenue_ytd,weight_kg,length_m,volume_cbm,wall_thickness_mm,lead_time_days,min_order_qt… |
| 2.0 | 288 ms | 525 B | 1 | no | 200 | GET products?id=eq.{id} | id,name,description,image_url,images,status,branch,product_categories(name,is_active) |
| 2.0 | 287 ms | 19.7 KB | 39 | no | 200 | GET product_logs?limit=150&order=created_at.desc | id,action,description,performed_by,performed_by_role,created_at,old_value,new_value,metadata |
| 2.0 | 267 ms | 82 B | 4 | no | 200 | GET branches?is_active=eq.true&order=name.asc | name |
| 2.0 | 266 ms | 47.9 KB | 50 | no | 200 | GET notifications?limit=50&order=created_at.desc&user_id=eq.{id} | id,user_id,category,title,message,urgent,read,action_url,action_label,branch_id,metadata,event_type,created_at |
| 1.8 | 267 ms | 20.7 KB | 103 | no | 200 | GET order_line_items?variant_id=in.({id},{id},{id},{id},{id}) | variant_id,quantity,line_total,orders!inner(order_date,status,branch_id) |
| 1.8 | 241 ms | 258 B | 4 | no | 200 | GET branches | id,name |
| 1.0 | 1 ms | 30.1 KB | — | no | 200 | GET storage/object/public/images/product-images/pipes.webp | — |

### All time

Mean wall time **951 ms** (min 943 ms, max 958 ms). Runs: 956 ms, 950 ms, 943 ms, 948 ms, 958 ms.
Mean Supabase calls **2.0**. Mean transfer **21.0 KB**.

| Calls/run | Mean time | Mean size | Rows | Capped | Status | API call | Select |
| ---: | ---: | ---: | ---: | --- | --- | --- | --- |
| 1.0 | 255 ms | 20.7 KB | 103 | no | 200 | GET order_line_items?variant_id=in.({id},{id},{id},{id},{id}) | variant_id,quantity,line_total,orders!inner(order_date,status,branch_id) |
| 1.0 | 240 ms | 258 B | 4 | no | 200 | GET branches | id,name |

## Customer detail

Path `/customers/8b646f4a-7336-4aa5-bc09-2adb2b8b7f89`. Role Executive. Opened by reload.

### Default filters

Mean wall time **4.03 s** (min 3.83 s, max 4.42 s). Runs: 3.83 s, 4.14 s, 4.42 s, 3.84 s, 3.90 s.
Mean Supabase calls **164.0**. Mean transfer **120.6 KB**.

| Calls/run | Mean time | Mean size | Rows | Capped | Status | API call | Select |
| ---: | ---: | ---: | ---: | --- | --- | --- | --- |
| 45.0 | 265 ms | 48 B | 1 | no | 200 | GET employees?id=eq.{id} | user_role,role |
| 48.0 | 248 ms | 45 B | 1 | no | 200 | GET employee_user_roles?employee_id=eq.{id}&order=is_primary.desc | user_role,is_primary |
| 3.0 | 283 ms | 2 B | — | no | 200 | GET employee_reports_permissions?employee_id=eq.{id} | permissions |
| 3.0 | 274 ms | 2 B | — | no | 200 | GET employee_customer_permissions?employee_id=eq.{id} | permissions |
| 3.0 | 272 ms | 2 B | — | no | 200 | GET employee_employees_permissions?employee_id=eq.{id} | permissions |
| 3.0 | 271 ms | 2 B | — | no | 200 | GET employee_agent_analytics_permissions?employee_id=eq.{id} | permissions |
| 3.0 | 266 ms | 2 B | — | no | 200 | GET employee_finance_permissions?employee_id=eq.{id} | permissions |
| 3.0 | 263 ms | 2 B | — | no | 200 | GET employee_settings_permissions?employee_id=eq.{id} | permissions |
| 3.0 | 263 ms | 2 B | — | no | 200 | GET employee_logistics_permissions?employee_id=eq.{id} | permissions |
| 3.0 | 262 ms | 2 B | — | no | 200 | GET employee_production_request_permissions?employee_id=eq.{id} | permissions |
| 3.0 | 261 ms | 2 B | — | no | 200 | GET employee_supplier_permissions?employee_id=eq.{id} | permissions |
| 3.0 | 261 ms | 2 B | — | no | 200 | GET employee_warehouse_permissions?employee_id=eq.{id} | permissions |
| 3.0 | 260 ms | 2 B | — | no | 200 | GET employee_material_permissions?employee_id=eq.{id} | permissions |
| 3.0 | 258 ms | 2 B | — | no | 200 | GET employee_inter_branch_request_permissions?employee_id=eq.{id} | permissions |
| 3.0 | 256 ms | 2 B | — | no | 200 | GET employee_order_permissions?employee_id=eq.{id} | permissions |
| 3.0 | 255 ms | 2 B | — | no | 200 | GET employee_purchase_order_permissions?employee_id=eq.{id} | permissions |
| 3.0 | 246 ms | 2 B | — | no | 200 | GET employee_product_permissions?employee_id=eq.{id} | permissions |
| 3.0 | 245 ms | 5 B | 1 | no | 200 | POST rpc/my_access_revoked?body={} | — |
| 3.0 | 230 ms | 156 B | 1 | no | 200 | GET employees?auth_user_id=eq.{id} | id,employee_name,user_role,role,branches(name) |
| 2.0 | 262 ms | 47.9 KB | 50 | no | 200 | GET notifications?limit=50&order=created_at.desc&user_id=eq.{id} | id,user_id,category,title,message,urgent,read,action_url,action_label,branch_id,metadata,event_type,created_at |
| 2.0 | 257 ms | 1.5 KB | 8 | no | 200 | GET trips?order_ids=ov.{{id},{id},{id},{id},{id},{id},{id},{id}} | id,trip_number,status,scheduled_date,order_ids |
| 2.0 | 249 ms | 82 B | 4 | no | 200 | GET branches?is_active=eq.true&order=name.asc | name |
| 2.0 | 246 ms | 3.4 KB | 8 | no | 200 | GET orders?customer_id=eq.{id}&order=order_date.desc | id,order_number,order_date,required_date,status,payment_status,subtotal,discount_percent,discount_amount,total_amount,amount_paid,balance_due,agent_id,agent_name,employees!agent_i… |
| 2.0 | 239 ms | 2.3 KB | 8 | no | 200 | GET orders?customer_id=eq.{id}&order_date=gte.2025-06-11&status=neq.Cancelled&status=neq.Draft | id,order_date,actual_delivery,due_date,payment_terms,payment_status,total_amount,amount_paid,balance_due,updated_at |
| 2.0 | 234 ms | 1.2 KB | 1 | no | 200 | GET customers?id=eq.{id} | *,employees!assigned_agent_id(employee_name,employee_id) |
| 2.0 | 233 ms | 1.5 KB | 7 | no | 200 | GET order_proof_documents?order_id=in.({id},{id},{id},{id},{id},{id},{id},{id})&type=eq.payment | order_id,type,uploaded_at,notes,payment_cash_amount,payment_credit_amount,payment_adjustment |
| 2.0 | 229 ms | 55 B | 1 | no | 200 | GET company_settings?branch_id=eq.{id} | hq_latitude,hq_longitude |
| 2.0 | 223 ms | 69 B | 1 | no | 200 | GET customers?id=eq.{id} | id,payment_terms |
| 0.2 | 290 ms | 0 B | 1 | no | 204 | PATCH customers?id=eq.{id}&body={"payment_score":44,"avg_payment_days":6,"payment_behavior":"Risk","overdue_amount":67325,"updated_at":"2026-12-11T06:36:56.636Z"} | — |
| 0.2 | 277 ms | 0 B | 1 | no | 204 | PATCH customers?id=eq.{id}&body={"payment_score":44,"avg_payment_days":6,"payment_behavior":"Risk","overdue_amount":67325,"updated_at":"2026-12-11T06:37:13.012Z"} | — |
| 0.2 | 276 ms | 0 B | 1 | no | 204 | PATCH customers?id=eq.{id}&body={"payment_score":44,"avg_payment_days":6,"payment_behavior":"Risk","overdue_amount":67325,"updated_at":"2026-12-11T06:37:18.300Z"} | — |
| 0.2 | 274 ms | 0 B | 1 | no | 204 | PATCH customers?id=eq.{id}&body={"payment_score":44,"avg_payment_days":6,"payment_behavior":"Risk","overdue_amount":67325,"updated_at":"2026-12-11T06:36:56.599Z"} | — |
| 0.2 | 273 ms | 0 B | 1 | no | 204 | PATCH customers?id=eq.{id}&body={"payment_score":44,"avg_payment_days":6,"payment_behavior":"Risk","overdue_amount":67325,"updated_at":"2026-12-11T06:37:02.151Z"} | — |
| 0.2 | 266 ms | 0 B | 1 | no | 204 | PATCH customers?id=eq.{id}&body={"payment_score":44,"avg_payment_days":6,"payment_behavior":"Risk","overdue_amount":67325,"updated_at":"2026-12-11T06:37:08.015Z"} | — |
| 0.2 | 256 ms | 0 B | 1 | no | 204 | PATCH customers?id=eq.{id}&body={"payment_score":44,"avg_payment_days":6,"payment_behavior":"Risk","overdue_amount":67325,"updated_at":"2026-12-11T06:37:02.202Z"} | — |
| 0.2 | 255 ms | 0 B | 1 | no | 204 | PATCH customers?id=eq.{id}&body={"payment_score":44,"avg_payment_days":6,"payment_behavior":"Risk","overdue_amount":67325,"updated_at":"2026-12-11T06:37:08.001Z"} | — |
| 0.2 | 225 ms | 0 B | 1 | no | 204 | PATCH customers?id=eq.{id}&body={"payment_score":44,"avg_payment_days":6,"payment_behavior":"Risk","overdue_amount":67325,"updated_at":"2026-12-11T06:37:13.081Z"} | — |
| 0.2 | 219 ms | 0 B | 1 | no | 204 | PATCH customers?id=eq.{id}&body={"payment_score":44,"avg_payment_days":6,"payment_behavior":"Risk","overdue_amount":67325,"updated_at":"2026-12-11T06:37:18.287Z"} | — |

## Employee detail

Path `/employees/0a443ceb-5405-4b20-93ac-449703316147`. Role Executive. Opened by reload.

### Default filters

Mean wall time **4.39 s** (min 4.26 s, max 4.62 s). Runs: 4.31 s, 4.45 s, 4.62 s, 4.26 s, 4.33 s.
Mean Supabase calls **242.0**. Mean transfer **215.6 KB**.

| Calls/run | Mean time | Mean size | Rows | Capped | Status | API call | Select |
| ---: | ---: | ---: | ---: | --- | --- | --- | --- |
| 64.0 | 252 ms | 44 B | 1 | no | 200 | GET employee_user_roles?employee_id=eq.{id}&order=is_primary.desc | user_role,is_primary |
| 60.0 | 261 ms | 47 B | 1 | no | 200 | GET employees?id=eq.{id} | user_role,role |
| 4.0 | 271 ms | 2 B | — | no | 200 | GET employee_finance_permissions?employee_id=eq.{id} | permissions |
| 4.0 | 269 ms | 2 B | — | no | 200 | GET employee_inter_branch_request_permissions?employee_id=eq.{id} | permissions |
| 4.0 | 268 ms | 2 B | — | no | 200 | GET employee_reports_permissions?employee_id=eq.{id} | permissions |
| 4.0 | 268 ms | 2 B | — | no | 200 | GET employee_supplier_permissions?employee_id=eq.{id} | permissions |
| 4.0 | 267 ms | 2 B | — | no | 200 | GET employee_employees_permissions?employee_id=eq.{id} | permissions |
| 4.0 | 266 ms | 2 B | — | no | 200 | GET employee_customer_permissions?employee_id=eq.{id} | permissions |
| 4.0 | 266 ms | 2 B | — | no | 200 | GET employee_agent_analytics_permissions?employee_id=eq.{id} | permissions |
| 4.0 | 265 ms | 2 B | — | no | 200 | GET employee_settings_permissions?employee_id=eq.{id} | permissions |
| 4.0 | 265 ms | 2 B | — | no | 200 | GET employee_production_request_permissions?employee_id=eq.{id} | permissions |
| 4.0 | 265 ms | 2 B | — | no | 200 | GET employee_purchase_order_permissions?employee_id=eq.{id} | permissions |
| 4.0 | 262 ms | 2 B | — | no | 200 | GET employee_warehouse_permissions?employee_id=eq.{id} | permissions |
| 4.0 | 261 ms | 2 B | — | no | 200 | GET employee_logistics_permissions?employee_id=eq.{id} | permissions |
| 4.0 | 260 ms | 2 B | — | no | 200 | GET employee_material_permissions?employee_id=eq.{id} | permissions |
| 4.0 | 254 ms | 2 B | — | no | 200 | GET employee_product_permissions?employee_id=eq.{id} | permissions |
| 4.0 | 253 ms | 2 B | — | no | 200 | GET employee_order_permissions?employee_id=eq.{id} | permissions |
| 3.0 | 250 ms | 156 B | 1 | no | 200 | GET employees?auth_user_id=eq.{id} | id,employee_name,user_role,role,branches(name) |
| 3.0 | 242 ms | 5 B | 1 | no | 200 | POST rpc/my_access_revoked?body={} | — |
| 2.0 | 256 ms | 47.9 KB | 50 | no | 200 | GET notifications?limit=50&order=created_at.desc&user_id=eq.{id} | id,user_id,category,title,message,urgent,read,action_url,action_label,branch_id,metadata,event_type,created_at |
| 2.0 | 245 ms | 193 B | 1 | no | 200 | GET orders?actual_delivery=gte.2026-09-12&actual_delivery=not.is.null&branch_id=in.({id})&status=in.(Delivered,Completed) | branch_id,required_date,scheduled_departure_date,estimated_delivery,actual_delivery,status |
| 2.0 | 241 ms | 1.1 KB | 14 | no | 200 | GET customers?assigned_agent_id=in.({id}) | assigned_agent_id,status |
| 2.0 | 240 ms | 82 B | 4 | no | 200 | GET branches?is_active=eq.true&order=name.asc | name |
| 2.0 | 240 ms | 513 B | 5 | no | 200 | GET vehicles?branch_id=in.({id}) | branch_id,utilization_percent,status |
| 2.0 | 238 ms | 550 B | 1 | no | 200 | GET employees?id=eq.{id} | id,employee_id,employee_name,role,user_role,department,branch_id,status,access_revoked,profile_photo,join_date,tenure_months,email,phone,branches(id,name),employee_compensation(co… |
| 2.0 | 237 ms | 20.7 KB | 247 | no | 200 | GET trips?branch_id=in.({id}) | branch_id,scheduled_date |
| 2.0 | 237 ms | 341 B | 4 | no | 200 | GET agent_commissions?employee_id=in.({id}) | employee_id,commission_earned |
| 2.0 | 234 ms | 2 B | — | no | 200 | GET purchase_orders?actual_delivery_date=gte.2026-09-12&actual_delivery_date=not.is.null&branch_id=in.({id})&expected_delivery_date=not.is.null&status=eq.Completed | branch_id,expected_delivery_date,actual_delivery_date |
| 2.0 | 232 ms | 7.6 KB | 78 | no | 200 | GET orders?agent_id=in.({id}) | agent_id,status,total_amount |
| 2.0 | 228 ms | 98 B | 1 | no | 200 | GET orders?branch_id=in.({id})&status=eq.Partially Fulfilled | id,branch_id |
| 1.0 | 288 ms | 9.8 KB | 78 | no | 200 | GET orders?customer_id=in.({id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id}) | customer_id,total_amount,order_date,status |
| 1.0 | 277 ms | 365 B | 1 | no | 200 | GET employee_addresses?employee_id=eq.{id}&order=is_current.desc | * |
| 1.0 | 276 ms | 1.3 KB | 4 | no | 200 | GET employee_trainings?employee_id=eq.{id}&order=completion_date.desc | * |
| 1.0 | 274 ms | 8.3 KB | 14 | no | 200 | GET customer_assignments?employee_id=eq.{id}&order=assigned_date.desc | *,customers(client_type) |
| 1.0 | 269 ms | 2.8 KB | 8 | no | 200 | GET employee_skills?employee_id=eq.{id}&order=skill_name.asc | * |
| 1.0 | 267 ms | 2 B | — | no | 200 | GET employee_notes?employee_id=eq.{id}&limit=50&order=created_at.desc | * |
| 1.0 | 264 ms | 3.9 KB | 14 | no | 200 | GET customers?assigned_agent_id=eq.{id} | id,name,phone,email,contact_person,city,province,status,client_type |
| 1.0 | 263 ms | 2 B | — | no | 200 | GET employee_activities?employee_id=eq.{id}&limit=200&order=timestamp.desc | * |
| 1.0 | 261 ms | 2 B | — | no | 200 | GET employee_assets?employee_id=eq.{id}&order=assigned_date.desc | * |
| 1.0 | 260 ms | 338 B | 1 | no | 200 | GET employee_government_ids?employee_id=eq.{id} | * |
| 1.0 | 257 ms | 469 B | 1 | no | 200 | GET employee_contact_info?employee_id=eq.{id} | * |
| 1.0 | 256 ms | 2 B | — | no | 200 | GET employee_documents?employee_id=eq.{id}&order=upload_date.desc | * |
| 1.0 | 253 ms | 506 B | 1 | no | 200 | GET employee_employment_info?employee_id=eq.{id} | * |
| 1.0 | 251 ms | 982 B | 3 | no | 200 | GET employee_certifications?employee_id=eq.{id}&order=issue_date.desc | * |
| 1.0 | 250 ms | 329 B | 1 | no | 200 | GET employee_bank_details?employee_id=eq.{id} | * |
| 1.0 | 248 ms | 21.1 KB | 77 | no | 200 | GET order_logs?limit=200&order=timestamp.desc&performed_by=in.(Manila - Ana Reyes,ana.reyes.manila@lamtex.com) | id,order_id,action,description,timestamp,orders(order_number,branches(name)) |
| 1.0 | 242 ms | 524 B | 1 | no | 200 | GET employee_compensation?employee_id=eq.{id} | * |
| 1.0 | 241 ms | 2 B | — | no | 200 | GET purchase_order_logs?limit=200&order=created_at.desc&performed_by=in.(Manila - Ana Reyes,ana.reyes.manila@lamtex.com) | id,order_id,action,description,created_at,purchase_orders(po_number,branches:branches!branch_id(name)) |
| 1.0 | 240 ms | 2 B | — | no | 200 | GET product_logs?limit=200&order=created_at.desc&performed_by=in.(Manila - Ana Reyes,ana.reyes.manila@lamtex.com) | id,action,description,created_at,products(name) |
| 1.0 | 240 ms | 346 B | 1 | no | 200 | GET employee_personal_info?employee_id=eq.{id} | * |
| 1.0 | 239 ms | 2 B | — | no | 200 | GET production_request_logs?limit=200&order=created_at.desc&performed_by=in.(Manila - Ana Reyes,ana.reyes.manila@lamtex.com) | id,action,description,created_at |
| 1.0 | 237 ms | 2 B | — | no | 200 | GET raw_material_logs?limit=200&order=created_at.desc&performed_by=in.(Manila - Ana Reyes,ana.reyes.manila@lamtex.com) | id,action,description,created_at,raw_materials(name,sku) |
| 1.0 | 237 ms | 2 B | — | no | 200 | GET inter_branch_request_logs?limit=200&order=created_at.desc&performed_by=in.(Manila - Ana Reyes,ana.reyes.manila@lamtex.com) | id,action,description,created_at,inter_branch_requests(ibr_number) |
| 1.0 | 233 ms | 152 B | 1 | no | 200 | GET employees?id=eq.{id} | employee_name,email,auth_user_id,user_role |
| 0.2 | 304 ms | 2 B | — | no | 200 | GET production_requests?branch_id=in.({id})&created_at=gte.2026-09-12T06:37:34.587Z | branch_id,status |
| 0.2 | 302 ms | 75 B | 1 | no | 200 | GET purchase_orders?branch_id=in.({id})&created_at=gte.2026-09-12T06:37:34.587Z | branch_id,status |
| 0.2 | 289 ms | 2 B | — | no | 200 | GET production_requests?branch_id=in.({id})&created_at=gte.2026-09-12T06:37:28.750Z | branch_id,status |
| 0.2 | 287 ms | 2 B | — | no | 200 | GET production_requests?branch_id=in.({id})&created_at=gte.2026-09-12T06:37:28.752Z | branch_id,status |
| 0.2 | 284 ms | 75 B | 1 | no | 200 | GET purchase_orders?branch_id=in.({id})&created_at=gte.2026-09-12T06:37:28.752Z | branch_id,status |
| 0.2 | 268 ms | 2 B | — | no | 200 | GET production_requests?branch_id=in.({id})&expected_completion_date=not.is.null&status=eq.Completed&updated_at=gte.2026-09-12T06:37:28.750Z | branch_id,expected_completion_date,updated_at |
| 0.2 | 251 ms | 2 B | — | no | 200 | GET production_requests?branch_id=in.({id})&expected_completion_date=not.is.null&status=eq.Completed&updated_at=gte.2026-09-12T06:37:51.594Z | branch_id,expected_completion_date,updated_at |
| 0.2 | 244 ms | 75 B | 1 | no | 200 | GET purchase_orders?branch_id=in.({id})&created_at=gte.2026-09-12T06:37:51.594Z | branch_id,status |
| 0.2 | 240 ms | 2 B | — | no | 200 | GET production_requests?branch_id=in.({id})&expected_completion_date=not.is.null&status=eq.Completed&updated_at=gte.2026-09-12T06:37:34.557Z | branch_id,expected_completion_date,updated_at |
| 0.2 | 240 ms | 2 B | — | no | 200 | GET production_requests?branch_id=in.({id})&created_at=gte.2026-09-12T06:37:51.602Z | branch_id,status |
| 0.2 | 239 ms | 2 B | — | no | 200 | GET production_requests?branch_id=in.({id})&expected_completion_date=not.is.null&status=eq.Completed&updated_at=gte.2026-09-12T06:37:28.752Z | branch_id,expected_completion_date,updated_at |
| 0.2 | 239 ms | 75 B | 1 | no | 200 | GET purchase_orders?branch_id=in.({id})&created_at=gte.2026-09-12T06:37:34.557Z | branch_id,status |
| 0.2 | 239 ms | 2 B | — | no | 200 | GET production_requests?branch_id=in.({id})&created_at=gte.2026-09-12T06:37:34.557Z | branch_id,status |
| 0.2 | 238 ms | 75 B | 1 | no | 200 | GET purchase_orders?branch_id=in.({id})&created_at=gte.2026-09-12T06:37:51.602Z | branch_id,status |
| 0.2 | 237 ms | 75 B | 1 | no | 200 | GET purchase_orders?branch_id=in.({id})&created_at=gte.2026-09-12T06:37:28.750Z | branch_id,status |
| 0.2 | 236 ms | 2 B | — | no | 200 | GET production_requests?branch_id=in.({id})&created_at=gte.2026-09-12T06:37:46.169Z | branch_id,status |
| 0.2 | 236 ms | 2 B | — | no | 200 | GET production_requests?branch_id=in.({id})&created_at=gte.2026-09-12T06:37:51.594Z | branch_id,status |
| 0.2 | 235 ms | 2 B | — | no | 200 | GET production_requests?branch_id=in.({id})&created_at=gte.2026-09-12T06:37:40.639Z | branch_id,status |
| 0.2 | 235 ms | 75 B | 1 | no | 200 | GET purchase_orders?branch_id=in.({id})&created_at=gte.2026-09-12T06:37:40.639Z | branch_id,status |
| 0.2 | 234 ms | 2 B | — | no | 200 | GET production_requests?branch_id=in.({id})&created_at=gte.2026-09-12T06:37:40.601Z | branch_id,status |
| 0.2 | 232 ms | 75 B | 1 | no | 200 | GET purchase_orders?branch_id=in.({id})&created_at=gte.2026-09-12T06:37:40.601Z | branch_id,status |
| 0.2 | 232 ms | 75 B | 1 | no | 200 | GET purchase_orders?branch_id=in.({id})&created_at=gte.2026-09-12T06:37:46.169Z | branch_id,status |
| 0.2 | 231 ms | 2 B | — | no | 200 | GET production_requests?branch_id=in.({id})&expected_completion_date=not.is.null&status=eq.Completed&updated_at=gte.2026-09-12T06:37:34.587Z | branch_id,expected_completion_date,updated_at |
| 0.2 | 231 ms | 75 B | 1 | no | 200 | GET purchase_orders?branch_id=in.({id})&created_at=gte.2026-09-12T06:37:46.192Z | branch_id,status |
| 0.2 | 229 ms | 2 B | — | no | 200 | GET production_requests?branch_id=in.({id})&expected_completion_date=not.is.null&status=eq.Completed&updated_at=gte.2026-09-12T06:37:51.602Z | branch_id,expected_completion_date,updated_at |
| 0.2 | 228 ms | 2 B | — | no | 200 | GET production_requests?branch_id=in.({id})&expected_completion_date=not.is.null&status=eq.Completed&updated_at=gte.2026-09-12T06:37:46.192Z | branch_id,expected_completion_date,updated_at |
| 0.2 | 227 ms | 2 B | — | no | 200 | GET production_requests?branch_id=in.({id})&expected_completion_date=not.is.null&status=eq.Completed&updated_at=gte.2026-09-12T06:37:40.601Z | branch_id,expected_completion_date,updated_at |
| 0.2 | 224 ms | 2 B | — | no | 200 | GET production_requests?branch_id=in.({id})&created_at=gte.2026-09-12T06:37:46.192Z | branch_id,status |
| 0.2 | 223 ms | 2 B | — | no | 200 | GET production_requests?branch_id=in.({id})&expected_completion_date=not.is.null&status=eq.Completed&updated_at=gte.2026-09-12T06:37:40.639Z | branch_id,expected_completion_date,updated_at |
| 0.2 | 223 ms | 2 B | — | no | 200 | GET production_requests?branch_id=in.({id})&expected_completion_date=not.is.null&status=eq.Completed&updated_at=gte.2026-09-12T06:37:46.169Z | branch_id,expected_completion_date,updated_at |

## Order detail

Path `/orders/1873337f-288e-4282-8660-e773b10e1e10`. Role Executive. Opened by reload.

### Default filters

Mean wall time **4.49 s** (min 4.38 s, max 4.66 s). Runs: 4.42 s, 4.66 s, 4.42 s, 4.38 s, 4.56 s.
Mean Supabase calls **165.0**. Mean transfer **132.1 KB**.

| Calls/run | Mean time | Mean size | Rows | Capped | Status | API call | Select |
| ---: | ---: | ---: | ---: | --- | --- | --- | --- |
| 48.0 | 284 ms | 45 B | 1 | no | 200 | GET employee_user_roles?employee_id=eq.{id}&order=is_primary.desc | user_role,is_primary |
| 45.0 | 276 ms | 48 B | 1 | no | 200 | GET employees?id=eq.{id} | user_role,role |
| 3.0 | 309 ms | 2 B | — | no | 200 | GET employee_settings_permissions?employee_id=eq.{id} | permissions |
| 3.0 | 306 ms | 2 B | — | no | 200 | GET employee_finance_permissions?employee_id=eq.{id} | permissions |
| 3.0 | 298 ms | 2 B | — | no | 200 | GET employee_reports_permissions?employee_id=eq.{id} | permissions |
| 3.0 | 292 ms | 2 B | — | no | 200 | GET employee_inter_branch_request_permissions?employee_id=eq.{id} | permissions |
| 3.0 | 292 ms | 2 B | — | no | 200 | GET employee_agent_analytics_permissions?employee_id=eq.{id} | permissions |
| 3.0 | 288 ms | 2 B | — | no | 200 | GET employee_purchase_order_permissions?employee_id=eq.{id} | permissions |
| 3.0 | 287 ms | 2 B | — | no | 200 | GET employee_warehouse_permissions?employee_id=eq.{id} | permissions |
| 3.0 | 287 ms | 2 B | — | no | 200 | GET employee_customer_permissions?employee_id=eq.{id} | permissions |
| 3.0 | 286 ms | 2 B | — | no | 200 | GET employee_employees_permissions?employee_id=eq.{id} | permissions |
| 3.0 | 282 ms | 2 B | — | no | 200 | GET employee_supplier_permissions?employee_id=eq.{id} | permissions |
| 3.0 | 280 ms | 2 B | — | no | 200 | GET employee_production_request_permissions?employee_id=eq.{id} | permissions |
| 3.0 | 278 ms | 2 B | — | no | 200 | GET employee_logistics_permissions?employee_id=eq.{id} | permissions |
| 3.0 | 273 ms | 2 B | — | no | 200 | GET employee_product_permissions?employee_id=eq.{id} | permissions |
| 3.0 | 272 ms | 2 B | — | no | 200 | GET employee_order_permissions?employee_id=eq.{id} | permissions |
| 3.0 | 270 ms | 2 B | — | no | 200 | GET employee_material_permissions?employee_id=eq.{id} | permissions |
| 3.0 | 242 ms | 5 B | 1 | no | 200 | POST rpc/my_access_revoked?body={} | — |
| 3.0 | 229 ms | 156 B | 1 | no | 200 | GET employees?auth_user_id=eq.{id} | id,employee_name,user_role,role,branches(name) |
| 2.0 | 269 ms | 47.9 KB | 50 | no | 200 | GET notifications?limit=50&order=created_at.desc&user_id=eq.{id} | id,user_id,category,title,message,urgent,read,action_url,action_label,branch_id,metadata,event_type,created_at |
| 2.0 | 260 ms | 2 B | — | no | 200 | GET trips?order_ids=cs.{{id}} | id,trip_number,status,order_ids,delay_reason |
| 2.0 | 254 ms | 1.2 KB | 1 | no | 200 | GET orders?id=eq.{id} | id,order_number,branch_id,customer_id,customer_name,agent_id,agent_name,order_date,required_date,urgency,delivery_type,payment_terms,payment_method,status,payment_status,subtotal,… |
| 2.0 | 241 ms | 82 B | 4 | no | 200 | GET branches?is_active=eq.true&order=name.asc | name |
| 2.0 | 239 ms | 1.1 KB | 2 | no | 200 | GET order_line_items?order=created_at.asc&order_id=eq.{id} | id,sku,variant_id,product_name,variant_description,quantity,unit_price,original_price,negotiated_price,discount_percent,discount_amount,batch_discount,discounts_breakdown,line_tot… |
| 2.0 | 235 ms | 1.6 KB | 2 | no | 200 | GET order_proof_documents?order=uploaded_at.desc&order_id=eq.{id} | * |
| 2.0 | 233 ms | 582 B | 2 | no | 200 | GET product_variants?id=in.({id},{id}) | id,product_id,products(image_url,product_categories(slug)) |
| 2.0 | 231 ms | 3.9 KB | 9 | no | 200 | GET order_logs?order=timestamp.desc&order_id=eq.{id} | id,order_id,action,performed_by,performed_by_role,description,old_value,new_value,metadata,timestamp |
| 2.0 | 230 ms | 561 B | 1 | no | 200 | GET order_customer_portals?order_id=eq.{id} | * |
| 2.0 | 224 ms | 91 B | 1 | no | 200 | GET customers?id=eq.{id} | email,client_type |
| 1.0 | 0 ms | 13.5 KB | — | no | 200 | GET storage/object/public/images/product-images/electric-conduit-pipe.webp | — |

## Product category

Path `/products/category/m-hdpe-pipes`. Role Executive. Opened by reload.

### Default filters

Mean wall time **2.98 s** (min 2.80 s, max 3.30 s). Runs: 3.30 s, 2.80 s, 2.96 s, 3.01 s, 2.82 s.
Mean Supabase calls **157.0**. Mean transfer **195.0 KB**.

| Calls/run | Mean time | Mean size | Rows | Capped | Status | API call | Select |
| ---: | ---: | ---: | ---: | --- | --- | --- | --- |
| 48.0 | 260 ms | 45 B | 1 | no | 200 | GET employee_user_roles?employee_id=eq.{id}&order=is_primary.desc | user_role,is_primary |
| 45.0 | 254 ms | 48 B | 1 | no | 200 | GET employees?id=eq.{id} | user_role,role |
| 3.0 | 276 ms | 2 B | — | no | 200 | GET employee_supplier_permissions?employee_id=eq.{id} | permissions |
| 3.0 | 267 ms | 2 B | — | no | 200 | GET employee_reports_permissions?employee_id=eq.{id} | permissions |
| 3.0 | 266 ms | 2 B | — | no | 200 | GET employee_customer_permissions?employee_id=eq.{id} | permissions |
| 3.0 | 265 ms | 2 B | — | no | 200 | GET employee_agent_analytics_permissions?employee_id=eq.{id} | permissions |
| 3.0 | 263 ms | 2 B | — | no | 200 | GET employee_material_permissions?employee_id=eq.{id} | permissions |
| 3.0 | 262 ms | 2 B | — | no | 200 | GET employee_inter_branch_request_permissions?employee_id=eq.{id} | permissions |
| 3.0 | 261 ms | 2 B | — | no | 200 | GET employee_employees_permissions?employee_id=eq.{id} | permissions |
| 3.0 | 260 ms | 2 B | — | no | 200 | GET employee_warehouse_permissions?employee_id=eq.{id} | permissions |
| 3.0 | 260 ms | 2 B | — | no | 200 | GET employee_settings_permissions?employee_id=eq.{id} | permissions |
| 3.0 | 258 ms | 2 B | — | no | 200 | GET employee_logistics_permissions?employee_id=eq.{id} | permissions |
| 3.0 | 257 ms | 2 B | — | no | 200 | GET employee_purchase_order_permissions?employee_id=eq.{id} | permissions |
| 3.0 | 257 ms | 2 B | — | no | 200 | GET employee_finance_permissions?employee_id=eq.{id} | permissions |
| 3.0 | 256 ms | 2 B | — | no | 200 | GET employee_order_permissions?employee_id=eq.{id} | permissions |
| 3.0 | 254 ms | 2 B | — | no | 200 | GET employee_product_permissions?employee_id=eq.{id} | permissions |
| 3.0 | 253 ms | 2 B | — | no | 200 | GET employee_production_request_permissions?employee_id=eq.{id} | permissions |
| 3.0 | 226 ms | 5 B | 1 | no | 200 | POST rpc/my_access_revoked?body={} | — |
| 3.0 | 225 ms | 156 B | 1 | no | 200 | GET employees?auth_user_id=eq.{id} | id,employee_name,user_role,role,branches(name) |
| 2.0 | 252 ms | 47.9 KB | 50 | no | 200 | GET notifications?limit=50&order=created_at.desc&user_id=eq.{id} | id,user_id,category,title,message,urgent,read,action_url,action_label,branch_id,metadata,event_type,created_at |
| 2.0 | 242 ms | 6.7 KB | 3 | no | 200 | GET products?branch=eq.Manila&category_id=eq.{id} | id,name,category_id,family_code,description,image_url,status,total_variants,total_stock,avg_price,total_revenue,total_units_sold,branch,product_variants(id,is_hidden,status,total_… |
| 2.0 | 240 ms | 82 B | 4 | no | 200 | GET branches?is_active=eq.true&order=name.asc | name |
| 2.0 | 230 ms | 1.3 KB | 12 | no | 200 | GET product_categories?branch=eq.Manila&order=sort_order.asc | id,name,slug,sort_order |
| 2.0 | 228 ms | 126 B | 1 | no | 200 | GET product_categories?slug=eq.m-hdpe-pipes | id,name,is_active,branch,slug |
| 1.0 | 1 ms | 61.2 KB | — | no | 200 | GET storage/object/public/images/product-images/garden-hose.webp | — |
| 1.0 | 0 ms | 13.5 KB | — | no | 200 | GET storage/object/public/images/product-images/electric-conduit-pipe.webp | — |
| 1.0 | 0 ms | 3.3 KB | — | no | 200 | GET storage/object/public/images/product-images/elbow-pipe.webp | — |

## Material detail

Path `/materials/045b9b6f-0818-4653-9bed-c0e15d402ffe`. Role Executive. Opened by reload.

### Default filters

Mean wall time **2.51 s** (min 2.34 s, max 2.82 s). Runs: 2.48 s, 2.46 s, 2.82 s, 2.34 s, 2.42 s.
Mean Supabase calls **157.0**. Mean transfer **172.9 KB**.

| Calls/run | Mean time | Mean size | Rows | Capped | Status | API call | Select |
| ---: | ---: | ---: | ---: | --- | --- | --- | --- |
| 48.0 | 306 ms | 45 B | 1 | no | 200 | GET employee_user_roles?employee_id=eq.{id}&order=is_primary.desc | user_role,is_primary |
| 45.0 | 266 ms | 48 B | 1 | no | 200 | GET employees?id=eq.{id} | user_role,role |
| 3.0 | 271 ms | 2 B | — | no | 200 | GET employee_reports_permissions?employee_id=eq.{id} | permissions |
| 3.0 | 271 ms | 2 B | — | no | 200 | GET employee_settings_permissions?employee_id=eq.{id} | permissions |
| 3.0 | 271 ms | 2 B | — | no | 200 | GET employee_purchase_order_permissions?employee_id=eq.{id} | permissions |
| 3.0 | 271 ms | 2 B | — | no | 200 | GET employee_customer_permissions?employee_id=eq.{id} | permissions |
| 3.0 | 270 ms | 2 B | — | no | 200 | GET employee_supplier_permissions?employee_id=eq.{id} | permissions |
| 3.0 | 269 ms | 2 B | — | no | 200 | GET employee_employees_permissions?employee_id=eq.{id} | permissions |
| 3.0 | 264 ms | 2 B | — | no | 200 | GET employee_agent_analytics_permissions?employee_id=eq.{id} | permissions |
| 3.0 | 263 ms | 2 B | — | no | 200 | GET employee_production_request_permissions?employee_id=eq.{id} | permissions |
| 3.0 | 261 ms | 2 B | — | no | 200 | GET employee_inter_branch_request_permissions?employee_id=eq.{id} | permissions |
| 3.0 | 259 ms | 2 B | — | no | 200 | GET employee_finance_permissions?employee_id=eq.{id} | permissions |
| 3.0 | 259 ms | 2 B | — | no | 200 | GET employee_logistics_permissions?employee_id=eq.{id} | permissions |
| 3.0 | 257 ms | 2 B | — | no | 200 | GET employee_material_permissions?employee_id=eq.{id} | permissions |
| 3.0 | 257 ms | 2 B | — | no | 200 | GET employee_order_permissions?employee_id=eq.{id} | permissions |
| 3.0 | 256 ms | 2 B | — | no | 200 | GET employee_warehouse_permissions?employee_id=eq.{id} | permissions |
| 3.0 | 252 ms | 2 B | — | no | 200 | GET employee_product_permissions?employee_id=eq.{id} | permissions |
| 3.0 | 230 ms | 156 B | 1 | no | 200 | GET employees?auth_user_id=eq.{id} | id,employee_name,user_role,role,branches(name) |
| 3.0 | 229 ms | 5 B | 1 | no | 200 | POST rpc/my_access_revoked?body={} | — |
| 2.0 | 272 ms | 290 B | 1 | no | 200 | GET supplier_materials?material_id=eq.{id}&order=is_preferred.desc,unit_price.asc | id,unit_price,lead_time_days,min_order_qty,is_preferred,suppliers!inner(id,name,payment_terms,preferred_supplier,status) |
| 2.0 | 271 ms | 2 B | — | no | 200 | GET product_variant_raw_materials?raw_material_id=eq.{id} | id,quantity_needed,unit_of_measure,product_variants!inner(id,sku,size,products!inner(id,name,product_categories(slug,name))) |
| 2.0 | 262 ms | 47.9 KB | 50 | no | 200 | GET notifications?limit=50&order=created_at.desc&user_id=eq.{id} | id,user_id,category,title,message,urgent,read,action_url,action_label,branch_id,metadata,event_type,created_at |
| 2.0 | 257 ms | 976 B | 1 | no | 200 | GET raw_materials?id=eq.{id} | id,name,sku,brand,category_id,description,image_url,unit_of_measure,total_stock,reorder_point,safety_stock,cost_per_unit,monthly_consumption,status,created_at,specifications,mater… |
| 2.0 | 245 ms | 9.4 KB | 23 | no | 200 | GET raw_material_logs?limit=150&order=created_at.desc | id,action,description,performed_by,performed_by_role,created_at,old_value,new_value,metadata |
| 2.0 | 225 ms | 82 B | 4 | no | 200 | GET branches?is_active=eq.true&order=name.asc | name |
| 1.0 | 0 ms | 50.9 KB | — | no | 200 | GET storage/object/public/images/raw-materials/resin-powder.webp | — |

## Material category

Path `/materials/category/m-pvc-resin`. Role Executive. Opened by reload.

### Default filters

Mean wall time **2.54 s** (min 2.38 s, max 2.85 s). Runs: 2.85 s, 2.46 s, 2.38 s, 2.54 s, 2.49 s.
Mean Supabase calls **155.0**. Mean transfer **271.2 KB**.

| Calls/run | Mean time | Mean size | Rows | Capped | Status | API call | Select |
| ---: | ---: | ---: | ---: | --- | --- | --- | --- |
| 48.0 | 231 ms | 45 B | 1 | no | 200 | GET employee_user_roles?employee_id=eq.{id}&order=is_primary.desc | user_role,is_primary |
| 45.0 | 232 ms | 48 B | 1 | no | 200 | GET employees?id=eq.{id} | user_role,role |
| 3.0 | 250 ms | 2 B | — | no | 200 | GET employee_settings_permissions?employee_id=eq.{id} | permissions |
| 3.0 | 248 ms | 2 B | — | no | 200 | GET employee_agent_analytics_permissions?employee_id=eq.{id} | permissions |
| 3.0 | 248 ms | 2 B | — | no | 200 | GET employee_employees_permissions?employee_id=eq.{id} | permissions |
| 3.0 | 245 ms | 2 B | — | no | 200 | GET employee_inter_branch_request_permissions?employee_id=eq.{id} | permissions |
| 3.0 | 244 ms | 2 B | — | no | 200 | GET employee_finance_permissions?employee_id=eq.{id} | permissions |
| 3.0 | 243 ms | 2 B | — | no | 200 | GET employee_reports_permissions?employee_id=eq.{id} | permissions |
| 3.0 | 242 ms | 2 B | — | no | 200 | GET employee_customer_permissions?employee_id=eq.{id} | permissions |
| 3.0 | 241 ms | 2 B | — | no | 200 | GET employee_logistics_permissions?employee_id=eq.{id} | permissions |
| 3.0 | 241 ms | 2 B | — | no | 200 | GET employee_purchase_order_permissions?employee_id=eq.{id} | permissions |
| 3.0 | 240 ms | 2 B | — | no | 200 | GET employee_production_request_permissions?employee_id=eq.{id} | permissions |
| 3.0 | 239 ms | 2 B | — | no | 200 | GET employee_supplier_permissions?employee_id=eq.{id} | permissions |
| 3.0 | 239 ms | 2 B | — | no | 200 | GET employee_warehouse_permissions?employee_id=eq.{id} | permissions |
| 3.0 | 238 ms | 2 B | — | no | 200 | GET employee_order_permissions?employee_id=eq.{id} | permissions |
| 3.0 | 236 ms | 2 B | — | no | 200 | GET employee_material_permissions?employee_id=eq.{id} | permissions |
| 3.0 | 234 ms | 2 B | — | no | 200 | GET employee_product_permissions?employee_id=eq.{id} | permissions |
| 3.0 | 226 ms | 5 B | 1 | no | 200 | POST rpc/my_access_revoked?body={} | — |
| 3.0 | 212 ms | 156 B | 1 | no | 200 | GET employees?auth_user_id=eq.{id} | id,employee_name,user_role,role,branches(name) |
| 2.0 | 237 ms | 47.9 KB | 50 | no | 200 | GET notifications?limit=50&order=created_at.desc&user_id=eq.{id} | id,user_id,category,title,message,urgent,read,action_url,action_label,branch_id,metadata,event_type,created_at |
| 2.0 | 235 ms | 2.6 KB | 3 | no | 200 | GET raw_materials?category_id=eq.{id}&order=name.asc | id,name,sku,brand,category_id,description,image_url,unit_of_measure,total_stock,reorder_point,cost_per_unit,monthly_consumption,status,specifications,material_stock(quantity,branc… |
| 2.0 | 222 ms | 82 B | 4 | no | 200 | GET branches?is_active=eq.true&order=name.asc | name |
| 2.0 | 219 ms | 68 B | 1 | no | 200 | GET material_categories?slug=eq.m-pvc-resin | id,name |
| 1.0 | 0 ms | 57.5 KB | — | no | 200 | GET storage/object/public/images/raw-materials/low-density-polyethylene.webp | — |
| 1.0 | 0 ms | 79.4 KB | — | no | 200 | GET storage/object/public/images/raw-materials/polyethylene-terephthalate.webp | — |
| 1.0 | 0 ms | 28.2 KB | — | no | 200 | GET storage/object/public/images/raw-materials/polyvinyl-chloride.webp | — |

## Supplier detail

Path `/suppliers/358a72da-1f4d-4f36-b37d-b2c9788d5e1c`. Role Executive. Opened by reload.

### Default filters

Mean wall time **2.28 s** (min 2.21 s, max 2.38 s). Runs: 2.29 s, 2.21 s, 2.38 s, 2.23 s, 2.28 s.
Mean Supabase calls **152.0**. Mean transfer **105.2 KB**.

| Calls/run | Mean time | Mean size | Rows | Capped | Status | API call | Select |
| ---: | ---: | ---: | ---: | --- | --- | --- | --- |
| 48.0 | 230 ms | 45 B | 1 | no | 200 | GET employee_user_roles?employee_id=eq.{id}&order=is_primary.desc | user_role,is_primary |
| 45.0 | 238 ms | 48 B | 1 | no | 200 | GET employees?id=eq.{id} | user_role,role |
| 3.0 | 269 ms | 2 B | — | no | 200 | GET employee_customer_permissions?employee_id=eq.{id} | permissions |
| 3.0 | 258 ms | 2 B | — | no | 200 | GET employee_employees_permissions?employee_id=eq.{id} | permissions |
| 3.0 | 257 ms | 2 B | — | no | 200 | GET employee_material_permissions?employee_id=eq.{id} | permissions |
| 3.0 | 256 ms | 2 B | — | no | 200 | GET employee_agent_analytics_permissions?employee_id=eq.{id} | permissions |
| 3.0 | 256 ms | 2 B | — | no | 200 | GET employee_purchase_order_permissions?employee_id=eq.{id} | permissions |
| 3.0 | 254 ms | 2 B | — | no | 200 | GET employee_finance_permissions?employee_id=eq.{id} | permissions |
| 3.0 | 254 ms | 2 B | — | no | 200 | GET employee_warehouse_permissions?employee_id=eq.{id} | permissions |
| 3.0 | 252 ms | 2 B | — | no | 200 | GET employee_reports_permissions?employee_id=eq.{id} | permissions |
| 3.0 | 252 ms | 2 B | — | no | 200 | GET employee_supplier_permissions?employee_id=eq.{id} | permissions |
| 3.0 | 251 ms | 2 B | — | no | 200 | GET employee_settings_permissions?employee_id=eq.{id} | permissions |
| 3.0 | 250 ms | 2 B | — | no | 200 | GET employee_production_request_permissions?employee_id=eq.{id} | permissions |
| 3.0 | 250 ms | 2 B | — | no | 200 | GET employee_inter_branch_request_permissions?employee_id=eq.{id} | permissions |
| 3.0 | 248 ms | 2 B | — | no | 200 | GET employee_logistics_permissions?employee_id=eq.{id} | permissions |
| 3.0 | 245 ms | 2 B | — | no | 200 | GET employee_product_permissions?employee_id=eq.{id} | permissions |
| 3.0 | 242 ms | 2 B | — | no | 200 | GET employee_order_permissions?employee_id=eq.{id} | permissions |
| 3.0 | 238 ms | 156 B | 1 | no | 200 | GET employees?auth_user_id=eq.{id} | id,employee_name,user_role,role,branches(name) |
| 3.0 | 222 ms | 5 B | 1 | no | 200 | POST rpc/my_access_revoked?body={} | — |
| 2.0 | 242 ms | 2.3 KB | 1 | no | 200 | GET suppliers?id=eq.{id} | *,supplier_branches(branch_id,is_primary,branches(name,code)),supplier_materials(id,material_id,unit_price,lead_time_days,min_order_qty,is_preferred,notes,raw_materials(name,sku,u… |
| 2.0 | 241 ms | 47.9 KB | 50 | no | 200 | GET notifications?limit=50&order=created_at.desc&user_id=eq.{id} | id,user_id,category,title,message,urgent,read,action_url,action_label,branch_id,metadata,event_type,created_at |
| 2.0 | 234 ms | 2 B | — | no | 200 | GET purchase_orders?limit=150&order=order_date.desc,created_at.desc&supplier_id=eq.{id} | id,po_number,status,order_date,expected_delivery_date,actual_delivery_date,total_amount,currency,inter_branch_request_id,is_transfer_request,branches:branches!branch_id(name),purc… |
| 2.0 | 225 ms | 82 B | 4 | no | 200 | GET branches?is_active=eq.true&order=name.asc | name |

## Purchase order detail

Path `/purchase-orders/698225a5-c8e5-4c05-91f4-18c9c2c6bc2c`. Role Executive. Opened by reload.

### Default filters

Mean wall time **2.69 s** (min 2.54 s, max 2.93 s). Runs: 2.64 s, 2.71 s, 2.54 s, 2.64 s, 2.93 s.
Mean Supabase calls **161.0**. Mean transfer **227.2 KB**.

| Calls/run | Mean time | Mean size | Rows | Capped | Status | API call | Select |
| ---: | ---: | ---: | ---: | --- | --- | --- | --- |
| 45.0 | 246 ms | 48 B | 1 | no | 200 | GET employees?id=eq.{id} | user_role,role |
| 48.0 | 231 ms | 45 B | 1 | no | 200 | GET employee_user_roles?employee_id=eq.{id}&order=is_primary.desc | user_role,is_primary |
| 3.0 | 248 ms | 2 B | — | no | 200 | GET employee_finance_permissions?employee_id=eq.{id} | permissions |
| 3.0 | 240 ms | 2 B | — | no | 200 | GET employee_employees_permissions?employee_id=eq.{id} | permissions |
| 3.0 | 239 ms | 2 B | — | no | 200 | GET employee_supplier_permissions?employee_id=eq.{id} | permissions |
| 3.0 | 239 ms | 2 B | — | no | 200 | GET employee_purchase_order_permissions?employee_id=eq.{id} | permissions |
| 3.0 | 238 ms | 2 B | — | no | 200 | GET employee_agent_analytics_permissions?employee_id=eq.{id} | permissions |
| 3.0 | 238 ms | 2 B | — | no | 200 | GET employee_settings_permissions?employee_id=eq.{id} | permissions |
| 3.0 | 237 ms | 156 B | 1 | no | 200 | GET employees?auth_user_id=eq.{id} | id,employee_name,user_role,role,branches(name) |
| 3.0 | 235 ms | 2 B | — | no | 200 | GET employee_reports_permissions?employee_id=eq.{id} | permissions |
| 3.0 | 233 ms | 2 B | — | no | 200 | GET employee_production_request_permissions?employee_id=eq.{id} | permissions |
| 3.0 | 233 ms | 2 B | — | no | 200 | GET employee_product_permissions?employee_id=eq.{id} | permissions |
| 3.0 | 232 ms | 2 B | — | no | 200 | GET employee_logistics_permissions?employee_id=eq.{id} | permissions |
| 3.0 | 232 ms | 2 B | — | no | 200 | GET employee_order_permissions?employee_id=eq.{id} | permissions |
| 3.0 | 232 ms | 5 B | 1 | no | 200 | POST rpc/my_access_revoked?body={} | — |
| 3.0 | 232 ms | 2 B | — | no | 200 | GET employee_customer_permissions?employee_id=eq.{id} | permissions |
| 3.0 | 231 ms | 2 B | — | no | 200 | GET employee_inter_branch_request_permissions?employee_id=eq.{id} | permissions |
| 3.0 | 231 ms | 2 B | — | no | 200 | GET employee_warehouse_permissions?employee_id=eq.{id} | permissions |
| 3.0 | 226 ms | 2 B | — | no | 200 | GET employee_material_permissions?employee_id=eq.{id} | permissions |
| 2.0 | 252 ms | 1.3 KB | 2 | no | 200 | GET purchase_order_items?order=created_at.asc&order_id=eq.{id} | *,sync_price_on_receive,raw_materials(id,name,sku,unit_of_measure,image_url,brand) |
| 2.0 | 244 ms | 1.3 KB | 3 | no | 200 | GET purchase_order_logs?order=created_at.desc&order_id=eq.{id} | id,order_id,action,performed_by,performed_by_role,description,old_value,new_value,metadata,created_at |
| 2.0 | 240 ms | 1.1 KB | 1 | no | 200 | GET purchase_orders?id=eq.{id} | *,suppliers(name),branches:branches!branch_id(name) |
| 2.0 | 239 ms | 47.9 KB | 50 | no | 200 | GET notifications?limit=50&order=created_at.desc&user_id=eq.{id} | id,user_id,category,title,message,urgent,read,action_url,action_label,branch_id,metadata,event_type,created_at |
| 2.0 | 232 ms | 2 B | — | no | 200 | GET purchase_order_proof_documents?order=uploaded_at.desc&purchase_order_id=eq.{id} | * |
| 2.0 | 231 ms | 82 B | 4 | no | 200 | GET branches?is_active=eq.true&order=name.asc | name |
| 2.0 | 226 ms | 5.4 KB | 17 | no | 200 | GET suppliers?order=preferred_supplier.desc,name.asc&status=eq.Active | id,name,payment_terms,preferred_supplier,supplier_branches(branch_id) |
| 1.0 | 216 ms | 664 B | 6 | no | 200 | GET supplier_materials?material_id=in.({id},{id}) | supplier_id,material_id |
| 1.0 | 0 ms | 79.4 KB | — | no | 200 | GET storage/object/public/images/raw-materials/polyethylene-terephthalate.webp | — |
| 1.0 | 0 ms | 28.2 KB | — | no | 200 | GET storage/object/public/images/raw-materials/polyvinyl-chloride.webp | — |

## Production request detail

Path `/production-requests/efb1e21c-dc09-4c16-90cb-cf010dd2c42a`. Role Executive. Opened by reload.

### Default filters

Mean wall time **2.56 s** (min 2.45 s, max 2.70 s). Runs: 2.52 s, 2.45 s, 2.70 s, 2.59 s, 2.53 s.
Mean Supabase calls **154.0**. Mean transfer **103.4 KB**.

| Calls/run | Mean time | Mean size | Rows | Capped | Status | API call | Select |
| ---: | ---: | ---: | ---: | --- | --- | --- | --- |
| 48.0 | 264 ms | 45 B | 1 | no | 200 | GET employee_user_roles?employee_id=eq.{id}&order=is_primary.desc | user_role,is_primary |
| 45.0 | 236 ms | 48 B | 1 | no | 200 | GET employees?id=eq.{id} | user_role,role |
| 3.0 | 240 ms | 156 B | 1 | no | 200 | GET employees?auth_user_id=eq.{id} | id,employee_name,user_role,role,branches(name) |
| 3.0 | 240 ms | 2 B | — | no | 200 | GET employee_finance_permissions?employee_id=eq.{id} | permissions |
| 3.0 | 239 ms | 2 B | — | no | 200 | GET employee_agent_analytics_permissions?employee_id=eq.{id} | permissions |
| 3.0 | 239 ms | 2 B | — | no | 200 | GET employee_reports_permissions?employee_id=eq.{id} | permissions |
| 3.0 | 238 ms | 2 B | — | no | 200 | GET employee_inter_branch_request_permissions?employee_id=eq.{id} | permissions |
| 3.0 | 236 ms | 2 B | — | no | 200 | GET employee_logistics_permissions?employee_id=eq.{id} | permissions |
| 3.0 | 236 ms | 2 B | — | no | 200 | GET employee_customer_permissions?employee_id=eq.{id} | permissions |
| 3.0 | 236 ms | 2 B | — | no | 200 | GET employee_settings_permissions?employee_id=eq.{id} | permissions |
| 3.0 | 236 ms | 2 B | — | no | 200 | GET employee_production_request_permissions?employee_id=eq.{id} | permissions |
| 3.0 | 235 ms | 2 B | — | no | 200 | GET employee_warehouse_permissions?employee_id=eq.{id} | permissions |
| 3.0 | 235 ms | 2 B | — | no | 200 | GET employee_employees_permissions?employee_id=eq.{id} | permissions |
| 3.0 | 235 ms | 2 B | — | no | 200 | GET employee_supplier_permissions?employee_id=eq.{id} | permissions |
| 3.0 | 232 ms | 2 B | — | no | 200 | GET employee_product_permissions?employee_id=eq.{id} | permissions |
| 3.0 | 230 ms | 2 B | — | no | 200 | GET employee_material_permissions?employee_id=eq.{id} | permissions |
| 3.0 | 230 ms | 2 B | — | no | 200 | GET employee_order_permissions?employee_id=eq.{id} | permissions |
| 3.0 | 229 ms | 2 B | — | no | 200 | GET employee_purchase_order_permissions?employee_id=eq.{id} | permissions |
| 3.0 | 220 ms | 5 B | 1 | no | 200 | POST rpc/my_access_revoked?body={} | — |
| 2.0 | 249 ms | 1.1 KB | 1 | no | 200 | GET production_requests?id=eq.{id} | id,pr_number,branch_id,status,request_date,expected_completion_date,notes,created_by,created_by_auth_user_id,created_by_employee_id,submitted_by,accepted_by,accepted_at,rejected_b… |
| 2.0 | 240 ms | 47.9 KB | 50 | no | 200 | GET notifications?limit=50&order=created_at.desc&user_id=eq.{id} | id,user_id,category,title,message,urgent,read,action_url,action_label,branch_id,metadata,event_type,created_at |
| 2.0 | 230 ms | 2 B | — | no | 200 | GET production_request_orders?request_id=eq.{id} | id,order_id,orders(id,order_number,status,customer_name,required_date,estimated_delivery,order_line_items(id,product_name,variant_description,sku,quantity)) |
| 2.0 | 228 ms | 82 B | 4 | no | 200 | GET branches?is_active=eq.true&order=name.asc | name |
| 2.0 | 225 ms | 253 B | 1 | no | 200 | GET production_request_logs?order=created_at.desc&request_id=eq.{id} | id,action,performed_by,description,created_at,performed_by_role,old_value,new_value,metadata |

## Inter-branch request detail

Path `/inter-branch-requests/064c5a2d-9ac0-4522-81e9-758e490af878`. Role Executive. Opened by reload.

### Default filters

Mean wall time **3.86 s** (min 3.62 s, max 4.14 s). Runs: 3.62 s, 3.72 s, 3.93 s, 4.14 s, 3.89 s.
Mean Supabase calls **165.8**. Mean transfer **104.3 KB**.

| Calls/run | Mean time | Mean size | Rows | Capped | Status | API call | Select |
| ---: | ---: | ---: | ---: | --- | --- | --- | --- |
| 48.0 | 289 ms | 45 B | 1 | no | 200 | GET employee_user_roles?employee_id=eq.{id}&order=is_primary.desc | user_role,is_primary |
| 45.0 | 289 ms | 48 B | 1 | no | 200 | GET employees?id=eq.{id} | user_role,role |
| 4.0 | 230 ms | 2 B | — | no | 200 | GET inter_branch_delivery_proofs?inter_branch_request_id=eq.{id}&order=created_at.desc | id,inter_branch_request_id,proof_type,file_url,file_name,file_size,note,uploaded_by,created_at |
| 3.0 | 279 ms | 2 B | — | no | 200 | GET employee_settings_permissions?employee_id=eq.{id} | permissions |
| 3.0 | 279 ms | 2 B | — | no | 200 | GET employee_reports_permissions?employee_id=eq.{id} | permissions |
| 3.0 | 276 ms | 2 B | — | no | 200 | GET employee_employees_permissions?employee_id=eq.{id} | permissions |
| 3.0 | 275 ms | 2 B | — | no | 200 | GET employee_production_request_permissions?employee_id=eq.{id} | permissions |
| 3.0 | 275 ms | 2 B | — | no | 200 | GET employee_agent_analytics_permissions?employee_id=eq.{id} | permissions |
| 3.0 | 274 ms | 2 B | — | no | 200 | GET employee_finance_permissions?employee_id=eq.{id} | permissions |
| 3.0 | 273 ms | 2 B | — | no | 200 | GET employee_customer_permissions?employee_id=eq.{id} | permissions |
| 3.0 | 271 ms | 2 B | — | no | 200 | GET employee_logistics_permissions?employee_id=eq.{id} | permissions |
| 3.0 | 269 ms | 2 B | — | no | 200 | GET employee_inter_branch_request_permissions?employee_id=eq.{id} | permissions |
| 3.0 | 268 ms | 2 B | — | no | 200 | GET employee_supplier_permissions?employee_id=eq.{id} | permissions |
| 3.0 | 266 ms | 2 B | — | no | 200 | GET employee_purchase_order_permissions?employee_id=eq.{id} | permissions |
| 3.0 | 264 ms | 2 B | — | no | 200 | GET employee_product_permissions?employee_id=eq.{id} | permissions |
| 3.0 | 263 ms | 2 B | — | no | 200 | GET employee_material_permissions?employee_id=eq.{id} | permissions |
| 3.0 | 262 ms | 2 B | — | no | 200 | GET employee_warehouse_permissions?employee_id=eq.{id} | permissions |
| 3.0 | 257 ms | 2 B | — | no | 200 | GET employee_order_permissions?employee_id=eq.{id} | permissions |
| 3.0 | 218 ms | 5 B | 1 | no | 200 | POST rpc/my_access_revoked?body={} | — |
| 3.0 | 217 ms | 156 B | 1 | no | 200 | GET employees?auth_user_id=eq.{id} | id,employee_name,user_role,role,branches(name) |
| 2.0 | 231 ms | 47.9 KB | 50 | no | 200 | GET notifications?limit=50&order=created_at.desc&user_id=eq.{id} | id,user_id,category,title,message,urgent,read,action_url,action_label,branch_id,metadata,event_type,created_at |
| 2.0 | 226 ms | 198 B | 1 | no | 200 | GET product_variants?id=in.({id}) | id,sku,size,product_id,products!inner(name,specifications) |
| 2.0 | 224 ms | 257 B | 1 | no | 200 | GET inter_branch_request_logs?inter_branch_request_id=eq.{id}&order=created_at.desc | id,action,performed_by,performed_by_role,description,created_at,old_value,new_value,metadata |
| 2.0 | 223 ms | 589 B | 1 | no | 200 | GET inter_branch_requests?id=eq.{id} | ibr_number,status,notes,created_by,created_by_auth_user_id,created_at,submitted_at,approved_by,approved_at,rejected_by,rejection_reason,linked_purchase_order_id,linked_production_… |
| 2.0 | 222 ms | 45 B | 1 | no | 200 | GET branches?name=eq.Manila | id |
| 2.0 | 221 ms | 82 B | 4 | no | 200 | GET branches?is_active=eq.true&order=name.asc | name |
| 2.0 | 219 ms | 271 B | 1 | no | 200 | GET inter_branch_request_items?request_id=eq.{id} | id,line_kind,raw_material_id,product_id,product_variant_id,quantity,quantity_shipped,quantity_delivered |
| 2.0 | 213 ms | 258 B | 4 | no | 200 | GET branches?is_active=eq.true&order=name.asc | id,name |
| 1.8 | 235 ms | 242 B | 2 | no | 200 | GET product_variant_stock?branch_id=in.({id},{id})&variant_id=in.({id}) | variant_id,branch_id,quantity |

## Warehouse overview

Path `/`. Role Warehouse. Opened by role switch.
Date controls set to All time: Last 30 days.

### Default filters

Mean wall time **1.44 s** (min 1.39 s, max 1.57 s). Runs: 1.40 s, 1.57 s, 1.40 s, 1.46 s, 1.39 s.
Mean Supabase calls **35.0**. Mean transfer **508.4 KB**.

| Calls/run | Mean time | Mean size | Rows | Capped | Status | API call | Select |
| ---: | ---: | ---: | ---: | --- | --- | --- | --- |
| 3.0 | 368 ms | 15.2 KB | 146 | no | 200 | GET product_variants?id=in.({id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},… | id,total_stock,unit_price,cost_price |
| 3.0 | 275 ms | 79.5 KB | 147 | no | 200 | GET product_variants?is_hidden=eq.false&limit=500 | id,sku,size,total_stock,reorder_point,safety_stock,last_restocked,product_variant_stock(branch_id,quantity),products!inner(id,name,is_hidden,product_categories(slug)) |
| 3.0 | 267 ms | 386 B | 1 | no | 200 | GET purchase_orders?branch_id=eq.{id}&created_by=in.(Executive Admin)&limit=50&order=created_at.desc | id,po_number,status,order_date,expected_delivery_date,total_amount,created_by,suppliers(name),purchase_order_items(id) |
| 3.0 | 264 ms | 2.7 KB | 7 | no | 200 | GET orders?branch_id=eq.{id}&limit=50&order=required_date.asc&status=in.(Approved,Loading,Packed,Ready) | id,order_number,status,customer_name,agent_name,required_date,total_amount,order_line_items(id) |
| 3.0 | 264 ms | 440 B | 2 | no | 200 | GET inter_branch_requests?fulfilling_branch_id=eq.{id}&limit=20&order=scheduled_departure_date.asc&status=in.(Pending,Approved,Scheduled,Loading,Packed,Ready) | id,ibr_number,status,scheduled_departure_date,req_br:branches!requesting_branch_id(name),inter_branch_request_items(line_kind) |
| 3.0 | 260 ms | 2 B | — | no | 200 | GET production_requests?branch_id=eq.{id}&created_by=in.(Executive Admin)&limit=50&order=created_at.desc | id,pr_number,status,request_date,expected_completion_date,created_by,production_request_items(id) |
| 3.0 | 258 ms | 33.1 KB | 111 | no | 200 | GET raw_materials?limit=500&order=total_stock.asc&status=neq.Discontinued | id,name,sku,unit_of_measure,total_stock,reorder_point,safety_stock,monthly_consumption,cost_per_unit,primary_supplier,status |
| 3.0 | 258 ms | 1001 B | 3 | no | 200 | GET purchase_orders?branch_id=eq.{id}&limit=20&order=expected_delivery_date.asc&status=in.(Sent,Confirmed,Partially Received) | id,po_number,status,expected_delivery_date,total_amount,suppliers(name),purchase_order_items(id,quantity_ordered,quantity_received) |
| 3.0 | 249 ms | 758 B | 4 | no | 200 | GET trips?order_ids=ov.{{id},{id},{id},{id},{id},{id},{id}} | id,trip_number,status,scheduled_date,order_ids |
| 2.0 | 254 ms | 21.6 KB | 40 | no | 200 | GET production_requests?order=created_at.desc | id,pr_number,branch_id,status,request_date,expected_completion_date,created_by,created_at,is_transfer_request,inter_branch_request_id,production_request_items(id,quantity,product_… |
| 2.0 | 254 ms | 6.6 KB | 13 | no | 200 | GET inter_branch_requests?order=created_at.desc | id,ibr_number,status,scheduled_departure_date,created_at,submitted_at,approved_at,fulfilled_at,requesting_branch_id,fulfilling_branch_id,req_br:branches!requesting_branch_id(name)… |
| 2.0 | 247 ms | 26.4 KB | 41 | no | 200 | GET purchase_orders?order=created_at.desc | id,po_number,branch_id,status,order_date,expected_delivery_date,actual_delivery_date,created_by,created_at,is_transfer_request,inter_branch_request_id,suppliers(name),purchase_ord… |
| 1.0 | 245 ms | 2 B | — | no | 200 | GET employee_product_assignments?employee_id=eq.{id} | product_id |
| 1.0 | 237 ms | 2 B | — | no | 200 | GET employee_material_assignments?employee_id=eq.{id} | material_id |

### All time

Mean wall time **4.54 s** (min 4.02 s, max 4.91 s). Runs: 4.02 s, —, 4.91 s, —, 4.67 s.
Mean Supabase calls **0.6**. Mean transfer **28.7 KB**.

| Calls/run | Mean time | Mean size | Rows | Capped | Status | API call | Select |
| ---: | ---: | ---: | ---: | --- | --- | --- | --- |
| 0.6 | 239 ms | 47.9 KB | 50 | no | 200 | GET notifications?limit=50&order=created_at.desc&user_id=eq.{id} | id,user_id,category,title,message,urgent,read,action_url,action_label,branch_id,metadata,event_type,created_at |

## Logistics overview

Path `/`. Role Logistics. Opened by role switch.
Date controls set to All time: Last 30 days.

### Default filters

Mean wall time **950 ms** (min 888 ms, max 1.08 s). Runs: 945 ms, 933 ms, 1.08 s, 905 ms, 888 ms.
Mean Supabase calls **12.0**. Mean transfer **391.5 KB**.

| Calls/run | Mean time | Mean size | Rows | Capped | Status | API call | Select |
| ---: | ---: | ---: | ---: | --- | --- | --- | --- |
| 2.0 | 312 ms | 164.0 KB | 247 | no | 200 | GET trips?branch_id=eq.{id}&limit=500&order=scheduled_date.asc,departure_time.asc&scheduled_date=lte.2026-12-31&status=not.eq.Failed | id,trip_number,status,scheduled_date,departure_time,eta,actual_arrival,delay_reason,vehicle_id,vehicle_name,driver_id,driver_name,destinations,order_ids,capacity_used_percent,weig… |
| 2.0 | 266 ms | 10.5 KB | 17 | no | 200 | GET trips?branch_id=eq.{id}&limit=100&order=scheduled_date.asc,departure_time.asc&scheduled_date=lte.2026-12-11&status=not.in.("Completed","Failed") | id,trip_number,status,scheduled_date,departure_time,eta,actual_arrival,delay_reason,vehicle_id,vehicle_name,driver_id,driver_name,destinations,order_ids,capacity_used_percent,weig… |
| 2.0 | 260 ms | 19.0 KB | 247 | no | 200 | GET trips?branch_id=eq.{id} | order_ids,status |
| 2.0 | 250 ms | 668 B | 2 | no | 200 | GET delay_exceptions?branch_id=eq.{id}&order=reported_date.desc&status=in.(Open,In Progress,Escalated) | id,type,affected_trip,trip_id,days_late,owner,status,reported_date,affected_orders,customers_affected |
| 2.0 | 247 ms | 281 B | 1 | no | 200 | GET trips?branch_id=eq.{id}&status=eq.Delayed | id,trip_number,delay_reason,order_ids,scheduled_date,driver_name,updated_at |
| 2.0 | 238 ms | 1.3 KB | 4 | no | 200 | GET orders?branch_id=eq.{id}&limit=50&order=required_date.asc&status=in.(Approved,Partially Fulfilled) | id,order_number,customer_id,customer_name,delivery_address,required_date,urgency,status,volume_cbm,weight_kg |

### All time

Mean wall time **1.41 s** (min 1.36 s, max 1.56 s). Runs: 1.56 s, 1.37 s, 1.38 s, 1.36 s, 1.38 s.
Mean Supabase calls **7.4**. Mean transfer **378.8 KB**.

| Calls/run | Mean time | Mean size | Rows | Capped | Status | API call | Select |
| ---: | ---: | ---: | ---: | --- | --- | --- | --- |
| 2.0 | 343 ms | 164.0 KB | 247 | no | 200 | GET trips?branch_id=eq.{id}&limit=500&order=scheduled_date.asc,departure_time.asc&scheduled_date=lte.2026-12-31&status=not.eq.Failed | id,trip_number,status,scheduled_date,departure_time,eta,actual_arrival,delay_reason,vehicle_id,vehicle_name,driver_id,driver_name,destinations,order_ids,capacity_used_percent,weig… |
| 1.0 | 240 ms | 10.5 KB | 17 | no | 200 | GET trips?branch_id=eq.{id}&limit=100&order=scheduled_date.asc,departure_time.asc&scheduled_date=lte.2026-12-11&status=not.in.("Completed","Failed") | id,trip_number,status,scheduled_date,departure_time,eta,actual_arrival,delay_reason,vehicle_id,vehicle_name,driver_id,driver_name,destinations,order_ids,capacity_used_percent,weig… |
| 1.0 | 238 ms | 668 B | 2 | no | 200 | GET delay_exceptions?branch_id=eq.{id}&order=reported_date.desc&status=in.(Open,In Progress,Escalated) | id,type,affected_trip,trip_id,days_late,owner,status,reported_date,affected_orders,customers_affected |
| 1.0 | 233 ms | 19.0 KB | 247 | no | 200 | GET trips?branch_id=eq.{id} | order_ids,status |
| 1.0 | 230 ms | 281 B | 1 | no | 200 | GET trips?branch_id=eq.{id}&status=eq.Delayed | id,trip_number,delay_reason,order_ids,scheduled_date,driver_name,updated_at |
| 1.0 | 228 ms | 1.3 KB | 4 | no | 200 | GET orders?branch_id=eq.{id}&limit=50&order=required_date.asc&status=in.(Approved,Partially Fulfilled) | id,order_number,customer_id,customer_name,delivery_address,required_date,urgency,status,volume_cbm,weight_kg |
| 0.4 | 235 ms | 47.9 KB | 50 | no | 200 | GET notifications?limit=50&order=created_at.desc&user_id=eq.{id} | id,user_id,category,title,message,urgent,read,action_url,action_label,branch_id,metadata,event_type,created_at |

## Agent overview

Path `/`. Role Agent. Opened by role switch.
Date controls set to All time: Last 30 days.

### Default filters

Mean wall time **2.22 s** (min 1.78 s, max 3.38 s). Runs: 1.90 s, 2.06 s, 1.98 s, 1.78 s, 3.38 s.
Mean Supabase calls **46.2**. Mean transfer **85.5 KB**.

| Calls/run | Mean time | Mean size | Rows | Capped | Status | API call | Select |
| ---: | ---: | ---: | ---: | --- | --- | --- | --- |
| 2.0 | 309 ms | 388 B | 1 | no | 200 | GET orders?branch_id=eq.{id}&limit=500&offset=0&order=order_date.asc&order_date=gte.2026-10-13&order_date=lte.2026-11-11&status=not.in.("Cancelled","Rejected","Draft") | agent_id,branch_id,customers(assigned_agent_id),order_line_items(quantity,line_total,variant_id) |
| 2.0 | 305 ms | 4.4 KB | 17 | no | 200 | GET order_proof_documents?commission_paid_at=is.null&order_id=in.({id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},…&type=eq.payment | id,order_id,uploaded_at,payment_cash_amount,payment_credit_amount,payment_adjustment,notes,commission_paid_at |
| 2.0 | 290 ms | 2 B | — | no | 200 | GET orders?limit=500&offset=0&order=order_date.asc&order_date=gte.2026-11-12&order_date=lte.2026-12-11&status=not.in.("Cancelled","Rejected","Draft") | agent_id,agent_name,branch_id,order_date,total_amount,amount_paid,balance_due,discount_percent,customer_id,payment_status,status,customers(assigned_agent_id) |
| 2.0 | 286 ms | 2 B | — | no | 200 | GET orders?agent_id=eq.{id}&branch_id=eq.{id}&limit=80&order=order_date.desc&order_date=gte.2026-11-12&order_date=lte.2026-12-11 | id,order_number,customer_name,status,payment_status,total_amount,balance_due,order_date,required_date,branch_id,agent_id |
| 2.0 | 285 ms | 2 B | — | no | 200 | GET agent_alerts?limit=50&order=created_at.desc | id,agent_id,type,severity,title,message,branch_id,action_required,created_at |
| 2.0 | 281 ms | 2 B | — | no | 200 | GET orders?branch_id=eq.{id}&limit=500&offset=0&order=order_date.asc&order_date=gte.2026-11-12&order_date=lte.2026-12-11&status=not.in.("Cancelled","Rejected","Draft") | agent_id,branch_id,customers(assigned_agent_id),order_line_items(quantity,line_total,variant_id) |
| 2.0 | 280 ms | 427 B | 1 | no | 200 | GET orders?limit=500&offset=0&order=order_date.asc&order_date=gte.2026-10-13&order_date=lte.2026-11-11&status=not.in.("Cancelled","Rejected","Draft") | agent_id,agent_name,branch_id,order_date,total_amount,amount_paid,balance_due,discount_percent,customer_id,payment_status,status,customers(assigned_agent_id) |
| 2.0 | 272 ms | 2 B | — | no | 200 | GET order_proof_documents?commission_paid_at=gte.2026-11-12T00:00:00.000Z&commission_paid_at=lte.2026-12-11T23:59:59.999Z&commission_paid_at=not.is.null&limit=400&offset=0&order=commission_paid_at.asc,id.asc&type=eq.payment | id,order_id,payment_cash_amount,payment_credit_amount,payment_adjustment,notes,commission_paid_at |
| 2.0 | 270 ms | 2 B | — | no | 200 | GET customers?created_at=gte.2026-11-12&created_at=lte.2026-12-11T23:59:59 | id,assigned_agent_id,created_at |
| 2.0 | 267 ms | 2 B | — | no | 200 | GET customers?assigned_agent_id=is.null&branch_id=eq.{id}&limit=50&order=name.asc | id,name,city,type,branches(name) |
| 2.0 | 265 ms | 1.1 KB | 4 | no | 200 | GET employees?branch_id=eq.{id}&order=employee_name.asc&role=eq.Sales Agent | id,employee_id,employee_name,email,branch_id,status,join_date,branches(name) |
| 2.0 | 264 ms | 2 B | — | no | 200 | GET orders?branch_id=eq.{id}&limit=500&offset=0&order=order_date.asc,id.asc&order_date=gte.2026-11-12&order_date=lte.2026-12-11&status=not.in.("Cancelled","Rejected","Draft") | id |
| 2.0 | 262 ms | 378 B | 4 | no | 200 | GET branches?is_active=eq.true&order=name.asc | id,code,name,is_active |
| 2.0 | 245 ms | 2 B | — | no | 200 | GET orders?branch_id=eq.{id}&limit=500&offset=0&order_date=gte.2026-11-12&order_date=lte.2026-12-11&status=not.in.("Cancelled","Rejected","Draft") | order_date,total_amount,amount_paid,branch_id,payment_status,status |
| 2.0 | 240 ms | 136 B | 2 | no | 200 | GET product_variants?id=in.({id},{id}) | id,cost_price |
| 2.0 | 238 ms | 5.7 KB | 15 | no | 200 | GET orders?agent_id=eq.{id}&branch_id=eq.{id}&limit=200&offset=0&order=required_date.asc.nullslast&payment_status=eq.Overdue&status=not.in.("Cancelled","Rejected","Draft") | id,order_number,customer_name,status,payment_status,total_amount,balance_due,order_date,required_date,branch_id,agent_id |
| 2.0 | 236 ms | 6.0 KB | 60 | no | 200 | GET orders?customer_id=in.({id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id})&status=not.in.("Cancelled","Rejected","Draft") | customer_id,balance_due,payment_status |
| 2.0 | 230 ms | 2 B | — | no | 200 | GET orders?agent_id=eq.{id}&branch_id=eq.{id}&order_date=gte.2026-11-12&order_date=lte.2026-12-11&status=not.in.("Cancelled","Rejected","Draft") | order_date,total_amount,amount_paid,agent_id,branch_id |
| 2.0 | 227 ms | 18.1 KB | 67 | no | 200 | GET orders?agent_id=eq.{id}&branch_id=eq.{id}&limit=200&offset=0&order=order_date.desc | id,order_number,customer_name,branch_id,agent_id,customers(client_type) |
| 2.0 | 224 ms | 2 B | — | no | 200 | GET customers?branch_id=eq.{id}&created_at=gte.2026-11-12&created_at=lte.2026-12-11T23:59:59&limit=100&order=created_at.desc | id,customer_code,name,type,created_at,branch_id,branches(name),employees!assigned_agent_id(employee_name) |
| 2.0 | 222 ms | 2 B | — | no | 200 | GET customers?branch_id=eq.{id}&created_at=gte.2026-11-12&created_at=lte.2026-12-11T23:59:59 | created_at,branch_id |
| 2.0 | 221 ms | 1.3 KB | 12 | no | 200 | GET customers?assigned_agent_id=eq.{id}&branch_id=eq.{id}&limit=50&order=name.asc | id,name,city |
| 2.0 | 220 ms | 2 B | — | no | 200 | GET branch_sales_targets?limit=500&offset=0&order=branch_id.asc,period.asc | branch_id,period,monthly_sales_target,quarterly_sales_target,stretch_goal_status |
| 0.2 | 236 ms | 47.9 KB | 50 | no | 200 | GET notifications?limit=50&order=created_at.desc&user_id=eq.{id} | id,user_id,category,title,message,urgent,read,action_url,action_label,branch_id,metadata,event_type,created_at |

### All time

Mean wall time **4.16 s** (min 4.06 s, max 4.26 s). Runs: 4.26 s, 4.15 s, 4.06 s, 4.12 s, 4.19 s.
Mean Supabase calls **38.4**. Mean transfer **1.32 MB**.

| Calls/run | Mean time | Mean size | Rows | Capped | Status | API call | Select |
| ---: | ---: | ---: | ---: | --- | --- | --- | --- |
| 7.0 | 307 ms | 22.7 KB | 93 | no | 200 | GET orders?id=in.({id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},… | id,branch_id,agent_id,customers(assigned_agent_id,client_type) |
| 3.0 | 299 ms | 15.4 KB | 66 | no | 200 | GET order_proof_documents?order_id=in.({id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},…&type=eq.payment | id,order_id,payment_cash_amount,payment_credit_amount,payment_adjustment,notes,commission_paid_at |
| 2.0 | 319 ms | 208.4 KB | 500 | no | 200 | GET orders?limit=500&offset=0&order=order_date.asc&order_date=gte.2020-01-01&order_date=lte.2026-12-11&status=not.in.("Cancelled","Rejected","Draft") | agent_id,agent_name,branch_id,order_date,total_amount,amount_paid,balance_due,discount_percent,customer_id,payment_status,status,customers(assigned_agent_id) |
| 2.0 | 306 ms | 175.0 KB | 420 | no | 200 | GET orders?limit=500&offset=500&order=order_date.asc&order_date=gte.2020-01-01&order_date=lte.2026-12-11&status=not.in.("Cancelled","Rejected","Draft") | agent_id,agent_name,branch_id,order_date,total_amount,amount_paid,balance_due,discount_percent,customer_id,payment_status,status,customers(assigned_agent_id) |
| 1.0 | 339 ms | 108.8 KB | 251 | no | 200 | GET orders?branch_id=eq.{id}&limit=500&offset=0&order=order_date.asc&order_date=gte.2020-01-01&order_date=lte.2026-12-11&status=not.in.("Cancelled","Rejected","Draft") | agent_id,branch_id,customers(assigned_agent_id),order_line_items(quantity,line_total,variant_id) |
| 1.0 | 326 ms | 96.2 KB | 400 | no | 200 | GET order_proof_documents?commission_paid_at=gte.2020-01-01T00:00:00.000Z&commission_paid_at=lte.2026-12-11T23:59:59.999Z&commission_paid_at=not.is.null&limit=400&offset=0&order=commission_paid_at.asc,id.asc&type=eq.payment | id,order_id,payment_cash_amount,payment_credit_amount,payment_adjustment,notes,commission_paid_at |
| 1.0 | 283 ms | 4.4 KB | 17 | no | 200 | GET order_proof_documents?commission_paid_at=is.null&order_id=in.({id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},…&type=eq.payment | id,order_id,uploaded_at,payment_cash_amount,payment_credit_amount,payment_adjustment,notes,commission_paid_at |
| 1.0 | 266 ms | 2 B | — | no | 200 | GET orders?limit=500&offset=0&order=order_date.asc&order_date=gte.2013-01-20&order_date=lte.2019-12-31&status=not.in.("Cancelled","Rejected","Draft") | agent_id,agent_name,branch_id,order_date,total_amount,amount_paid,balance_due,discount_percent,customer_id,payment_status,status,customers(assigned_agent_id) |
| 1.0 | 259 ms | 3.0 KB | 45 | no | 200 | GET product_variants?id=in.({id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},… | id,cost_price |
| 1.0 | 254 ms | 2 B | — | no | 200 | GET orders?branch_id=eq.{id}&limit=500&offset=0&order=order_date.asc&order_date=gte.2013-01-20&order_date=lte.2019-12-31&status=not.in.("Cancelled","Rejected","Draft") | agent_id,branch_id,customers(assigned_agent_id),order_line_items(quantity,line_total,variant_id) |
| 1.0 | 254 ms | 5.8 KB | 24 | no | 200 | GET orders?id=in.({id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id}) | id,branch_id,agent_id,customers(assigned_agent_id,client_type) |
| 1.0 | 250 ms | 2 B | — | no | 200 | GET agent_alerts?limit=50&order=created_at.desc | id,agent_id,type,severity,title,message,branch_id,action_required,created_at |
| 1.0 | 249 ms | 12.0 KB | 251 | no | 200 | GET orders?branch_id=eq.{id}&limit=500&offset=0&order=order_date.asc,id.asc&order_date=gte.2020-01-01&order_date=lte.2026-12-11&status=not.in.("Cancelled","Rejected","Draft") | id |
| 1.0 | 249 ms | 35.8 KB | 235 | no | 200 | GET customers?created_at=gte.2020-01-01&created_at=lte.2026-12-11T23:59:59 | id,assigned_agent_id,created_at |
| 1.0 | 248 ms | 1.1 KB | 4 | no | 200 | GET employees?branch_id=eq.{id}&order=employee_name.asc&role=eq.Sales Agent | id,employee_id,employee_name,email,branch_id,status,join_date,branches(name) |
| 1.0 | 243 ms | 2 B | — | no | 200 | GET agent_targets?period=in.(2020-01,2020-02,2020-03,2020-04,2020-05,2020-06,2020-07,2020-08,2020-09,2020-10,2020-11,2020-12,2021-01,2021-02,2021-03,2021-04,2021-05,2021-06,2021-07,202… | employee_id,period,monthly_sales_target |
| 1.0 | 241 ms | 2 B | — | no | 200 | GET customers?assigned_agent_id=is.null&branch_id=eq.{id}&limit=50&order=name.asc | id,name,city,type,branches(name) |
| 1.0 | 237 ms | 25.1 KB | 67 | no | 200 | GET orders?agent_id=eq.{id}&branch_id=eq.{id}&limit=80&order=order_date.desc&order_date=gte.2020-01-01&order_date=lte.2026-12-11 | id,order_number,customer_name,status,payment_status,total_amount,balance_due,order_date,required_date,branch_id,agent_id |
| 1.0 | 235 ms | 2 B | — | no | 200 | GET branch_sales_targets?limit=500&offset=0&order=branch_id.asc,period.asc | branch_id,period,monthly_sales_target,quarterly_sales_target,stretch_goal_status |
| 1.0 | 233 ms | 378 B | 4 | no | 200 | GET branches?is_active=eq.true&order=name.asc | id,code,name,is_active |
| 1.0 | 233 ms | 6.0 KB | 60 | no | 200 | GET orders?customer_id=in.({id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id},{id})&status=not.in.("Cancelled","Rejected","Draft") | customer_id,balance_due,payment_status |
| 1.0 | 231 ms | 5.7 KB | 15 | no | 200 | GET orders?agent_id=eq.{id}&branch_id=eq.{id}&limit=200&offset=0&order=required_date.asc.nullslast&payment_status=eq.Overdue&status=not.in.("Cancelled","Rejected","Draft") | id,order_number,customer_name,status,payment_status,total_amount,balance_due,order_date,required_date,branch_id,agent_id |
| 1.0 | 230 ms | 5.5 KB | 54 | no | 200 | GET customers?branch_id=eq.{id}&created_at=gte.2020-01-01&created_at=lte.2026-12-11T23:59:59 | created_at,branch_id |
| 1.0 | 230 ms | 18.1 KB | 67 | no | 200 | GET orders?agent_id=eq.{id}&branch_id=eq.{id}&limit=200&offset=0&order=order_date.desc | id,order_number,customer_name,branch_id,agent_id,customers(client_type) |
| 1.0 | 230 ms | 5.8 KB | 24 | no | 200 | GET order_proof_documents?commission_paid_at=gte.2020-01-01T00:00:00.000Z&commission_paid_at=lte.2026-12-11T23:59:59.999Z&commission_paid_at=not.is.null&limit=400&offset=400&order=commission_paid_at.asc,id.asc&type=eq.payment | id,order_id,payment_cash_amount,payment_credit_amount,payment_adjustment,notes,commission_paid_at |
| 1.0 | 230 ms | 10.4 KB | 60 | no | 200 | GET orders?agent_id=eq.{id}&branch_id=eq.{id}&order_date=gte.2020-01-01&order_date=lte.2026-12-11&status=not.in.("Cancelled","Rejected","Draft") | order_date,total_amount,amount_paid,agent_id,branch_id |
| 1.0 | 220 ms | 17.5 KB | 54 | no | 200 | GET customers?branch_id=eq.{id}&created_at=gte.2020-01-01&created_at=lte.2026-12-11T23:59:59&limit=100&order=created_at.desc | id,customer_code,name,type,created_at,branch_id,branches(name),employees!assigned_agent_id(employee_name) |
| 1.0 | 219 ms | 1.3 KB | 12 | no | 200 | GET customers?assigned_agent_id=eq.{id}&branch_id=eq.{id}&limit=50&order=name.asc | id,name,city |
| 0.4 | 222 ms | 47.9 KB | 50 | no | 200 | GET notifications?limit=50&order=created_at.desc&user_id=eq.{id} | id,user_id,category,title,message,urgent,read,action_url,action_label,branch_id,metadata,event_type,created_at |

## Driver overview

Path `/`. Role Driver. Opened by role switch.
Date controls set to All time: Last 30 days.

### Default filters

Mean wall time **781 ms** (min 701 ms, max 882 ms). Runs: 814 ms, 715 ms, 794 ms, 882 ms, 701 ms.
Mean Supabase calls **6.0**. Mean transfer **272 B**.

| Calls/run | Mean time | Mean size | Rows | Capped | Status | API call | Select |
| ---: | ---: | ---: | ---: | --- | --- | --- | --- |
| 2.0 | 242 ms | 2 B | — | no | 200 | GET trips?driver_id=eq.{id}&order=scheduled_date.asc | id,trip_number,status,scheduled_date,departure_time,eta,delay_reason,vehicle_id,vehicle_name,driver_id,driver_name,destinations,order_ids,capacity_used_percent,branch_id |
| 2.0 | 237 ms | 2 B | — | no | 200 | GET trips?driver_name=eq.Executive Admin&order=scheduled_date.asc | id,trip_number,status,scheduled_date,departure_time,eta,delay_reason,vehicle_id,vehicle_name,driver_id,driver_name,destinations,order_ids,capacity_used_percent,branch_id |
| 2.0 | 231 ms | 132 B | 1 | no | 200 | GET employees?id=eq.{id} | id,employee_name,branch_id |

### All time

Mean wall time **1.80 s** (min 429 ms, max 3.16 s). Runs: 429 ms, —, 3.16 s, —, —.
Mean Supabase calls **0.4**. Mean transfer **19.1 KB**.

| Calls/run | Mean time | Mean size | Rows | Capped | Status | API call | Select |
| ---: | ---: | ---: | ---: | --- | --- | --- | --- |
| 0.4 | 229 ms | 47.9 KB | 50 | no | 200 | GET notifications?limit=50&order=created_at.desc&user_id=eq.{id} | id,user_id,category,title,message,urgent,read,action_url,action_label,branch_id,metadata,event_type,created_at |

