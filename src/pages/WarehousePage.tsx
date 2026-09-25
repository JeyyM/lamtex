import React, { useState, useEffect, useCallback, useMemo, useRef } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { Package, FileText, Truck, Calendar, History, Search, AlertTriangle, CheckCircle, X, Factory, ShoppingCart, Clock, TrendingUp, Activity, RefreshCw, GitBranch, Loader2, ArrowUpDown, ChevronLeft, ChevronRight, Camera, CheckCircle2, Box, DollarSign, CalendarRange, ClipboardList, Send } from 'lucide-react';
import { FulfillOrderModal, type FulfillmentData, type DeliveryProofDetails } from '@/src/components/orders/FulfillOrderModal';
import { MarkInTransitModal } from '@/src/components/orders/MarkInTransitModal';
import type { OrderLineItem } from '@/src/types/orders';
import { Button } from '@/src/components/ui/Button';
import { StatKpiCard, STAT_KPI_GRID_CLASS } from '@/src/components/ui/StatKpiCard';
import { Card, CardContent } from '@/src/components/ui/Card';
import { WarehousePrPoCalendar } from '@/src/components/warehouse/WarehousePrPoCalendar';
import { PortalModalOverlay } from '@/src/components/ui/PortalModalOverlay';
import { ModalPortal } from '@/src/components/ui/ModalPortal';
import { TablePagination, TABLE_PAGE_SIZE } from '@/src/components/ui/TablePagination';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';
import OrderDetailModal from '../components/logistics/OrderDetailModal';
import {
  WarehouseTripLoadingModal,
  type WarehouseTripSummary,
  type WarehouseOrderRowLite,
} from '@/src/components/warehouse/WarehouseTripLoadingModal';
import { EditTripModal } from '@/src/components/logistics/EditTripModal';
import type { Trip, Vehicle, OrderReadyForDispatch, DriverOption } from '@/src/types/logistics';
import {
  tripStatusBadgeClass,
  fetchTripById,
  updateTrip,
  fetchLogisticsOrderQueue,
  fetchDriversForBranch,
  tryCompleteTripsForDeliveredOrder,
} from '@/src/lib/logisticsScheduling';
import { fetchFleetTrucksForBranch } from '@/src/lib/fleetTrucks';
import { supabase } from '@/src/lib/supabase';
import { deriveOrderDueDateForPersistence } from '@/src/lib/financeData';
import { attachOrderDeliveryProofsAndNotify } from '@/src/lib/notifications/notificationsData';
import { deductVariantBranchStock } from '@/src/lib/productVariantStock';
import { useAppContext } from '@/src/store/AppContext';
import { useWarehousePermissions } from '@/src/lib/permissions/warehousePermissions';
import { useProductionRequestPermissions } from '@/src/lib/permissions/productionRequestPermissions';
import { usePurchaseOrderPermissions } from '@/src/lib/permissions/purchaseOrderPermissions';
import { useInterBranchRequestPermissions } from '@/src/lib/permissions/interBranchRequestPermissions';
import { ModuleAccessDenied } from '@/src/components/permissions/ModuleAccessDenied';
import { scopedMaterialIdList, scopedProductIdList } from '@/src/lib/warehouseScope';
import {
  fetchLatestRestockDatesForMaterials,
  fetchLatestRestockDatesForVariants,
  formatRestockDateLabel,
} from '@/src/lib/warehouseInventoryRestockDates';
import { effectiveInventoryBranch } from '@/src/lib/inventoryAccess';
import { computeStockStatus } from '@/src/lib/stockStatus';
import { reportTripDelay } from '@/src/lib/orderTripDelay';
import { resolveBranchIdByName } from '@/src/lib/branchCompanySettings';
import { notifyLogisticsOrderLoading, notifyOrderPacked, notifyOrderInTransit, notifyOrderDeliveryRecorded } from '@/src/lib/notifications/notificationsData';
import { finishedGoodProductHref, materialCategoryHref, productCategoryHref } from '@/src/lib/productRoutes';
import {
  OrderProductSelectionModal,
  type OrderProductSelectionConfirm,
} from '@/src/components/orders/OrderProductSelectionModal';
import { OrderTripIdCell } from '@/src/components/orders/OrderTripIdCell';
import RawMaterialPickerModal from '@/src/components/products/RawMaterialPickerModal';
import {
  fetchVariantMonthlyOrderMetrics,
  fetchMaterialMonthlyUsageFromConsumption,
  fetchVariantInvolvedOrders,
  fetchMaterialUsageRows,
  resolveBranchCode,
  fetchVariantStockAtBranch,
  fetchMaterialStockAtBranch,
  type MonthlyMovementChartRow,
  type MonthlyRevenueChartRow,
  type VariantInvolvedOrderRow,
  type MaterialUsageRow,
} from '@/src/lib/warehouseMovementsData';
import {
  DATE_PERIOD_OPTIONS,
  inDatePeriodRange,
  periodTriggerLabel,
  resolveDatePeriodQuery,
  todayIsoLocal,
  type DatePeriodKind,
} from '@/src/lib/datePeriodQuery';

type TabType = 'inventory' | 'requests' | 'orders' | 'movements';
type StockStatus = 'healthy' | 'warning' | 'critical';
type RequestType = 'production' | 'purchase';
type FinishedSortKey =
  | 'productName'
  | 'variantSize'
  | 'category'
  | 'currentStock'
  | 'quota'
  | 'status'
  | 'lastRestocked';
type RawSortKey = 'name' | 'category' | 'currentStock' | 'status' | 'lastRestocked';
type PrScheduleSortKey =
  | 'productName'
  | 'productSku'
  | 'quantity'
  | 'requestDateIso'
  | 'expectedCompletionIso'
  | 'status'
  | 'requestedBy';
type PoScheduleSortKey =
  | 'materialName'
  | 'materialCode'
  | 'quantity'
  | 'supplier'
  | 'requestedDeliveryFmt'
  | 'estimatedArrivalFmt'
  | 'status'
  | 'requestedBy'
  | 'orderDateIso';

function WarehouseCardMeta({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="min-w-0">
      <div className="text-[11px] font-medium uppercase tracking-wide text-gray-400">{label}</div>
      <div className="mt-0.5 text-sm text-gray-900">{children}</div>
    </div>
  );
}

function quotaBarClass(pct: number): string {
  if (pct > 60) return 'bg-green-500';
  if (pct > 30) return 'bg-yellow-500';
  return 'bg-red-500';
}

type MovementsTabSelection =
  | {
      kind: 'variant';
      variantId: string;
      productId: string;
      productName: string;
      variantLabel: string;
      sku: string;
      productImageUrl: string | null;
    }
  | {
      kind: 'material';
      materialId: string;
      name: string;
      sku: string;
      unit: string;
      imageUrl: string | null;
    };

function MovementsCatalogThumb({
  imageUrl,
  label,
  kind,
}: {
  imageUrl: string | null | undefined;
  label: string;
  kind: 'variant' | 'material';
}) {
  const [broken, setBroken] = useState(false);
  const show = Boolean(imageUrl && !broken);
  const PlaceholderIcon = kind === 'variant' ? Package : Factory;
  return show ? (
    <img
      src={imageUrl!}
      alt={label}
      className="w-14 h-14 rounded-lg object-cover border border-gray-200 shrink-0 bg-white"
      onError={() => setBroken(true)}
    />
  ) : (
    <div
      className="w-14 h-14 rounded-lg bg-gray-100 border border-gray-200 flex items-center justify-center shrink-0"
      aria-hidden
    >
      <PlaceholderIcon className="w-7 h-7 text-gray-400" />
    </div>
  );
}

interface FinishedGood {
  /** Variant id (unique per inventory row). */
  id: string;
  /** Product / family id for links to ProductFamilyPage. */
  productId: string;
  sku: string;
  /** Variant size label (e.g. 20mm). */
  variantSize: string;
  /** Product family display name. */
  productName: string;
  /** Full row label for search and modals: product — size. */
  name: string;
  category: string;
  /** `product_categories.slug` for routing to ProductFamilyPage */
  categorySlug: string;
  currentStock: number;
  unit: string;
  reorderPoint: number;
  quota: number;
  location: string;
  lastRestocked: string;
  status: StockStatus;
}

interface RawMaterial {
  id: string;
  /** SKU — used for search only */
  code: string;
  name: string;
  category: string;
  /** `material_categories.slug` for routing to MaterialCategoryPage */
  categorySlug: string;
  currentStock: number;
  unit: string;
  lastRestocked: string;
  status: StockStatus;
}

/** One table row = one production_request_items line (with parent PR context). */
interface WarehouseProductionLineRow {
  rowKey: string;
  prId: string;
  prNumber: string;
  productSku: string;
  productName: string;
  quantity: number;
  unit: string;
  requestDateFmt: string;
  expectedCompletionFmt: string;
  status: string;
  requestedBy: string;
  requestDateIso: string;
  expectedCompletionIso: string | null;
  /** For calendar cell key */
  calendarAnchorIso: string | null;
}

/** One table row = one purchase_order_items line (with parent PO context). */
interface WarehousePurchaseLineRow {
  rowKey: string;
  poId: string;
  poNumber: string;
  materialCode: string;
  materialName: string;
  quantity: number;
  unit: string;
  supplier: string;
  requestedDeliveryFmt: string;
  estimatedArrivalFmt: string;
  status: string;
  requestedBy: string;
  orderDateIso: string;
  calendarAnchorIso: string | null;
}

function scheduleAsOne<T>(v: T | T[] | null | undefined): T | null {
  if (v == null) return null;
  return Array.isArray(v) ? (v[0] ?? null) : v;
}

function fmtScheduleDate(date: string | null | undefined): string {
  if (!date) return '—';
  const d = new Date(date);
  if (Number.isNaN(d.getTime())) return '—';
  return d.toLocaleDateString('en-PH', { year: 'numeric', month: 'short', day: 'numeric' });
}

function calendarDayKeyFromIso(iso: string | null | undefined): string | null {
  if (!iso) return null;
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return null;
  return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
}

function isIbrFlowProductionRequest(r: { inter_branch_request_id: string | null; pr_number: string }): boolean {
  return r.inter_branch_request_id != null || r.pr_number.startsWith('PR-IBR-');
}

function hidePoFromSchedule(po: {
  inter_branch_request_id: string | null;
  po_number: string;
  is_transfer_request: boolean;
}): boolean {
  return (
    po.inter_branch_request_id != null || po.po_number.startsWith('PO-IBR-') || po.is_transfer_request === true
  );
}

function prScheduleBadgeClass(status: string): string {
  switch (status) {
    case 'Completed':
      return 'bg-green-100 text-green-800 border-green-300';
    case 'In Progress':
      return 'bg-purple-100 text-purple-800 border-purple-300';
    case 'Accepted':
      return 'bg-blue-100 text-blue-800 border-blue-300';
    case 'Requested':
      return 'bg-yellow-100 text-yellow-800 border-yellow-300';
    case 'Draft':
      return 'bg-gray-100 text-gray-800 border-gray-300';
    case 'Rejected':
    case 'Cancelled':
      return 'bg-red-100 text-red-800 border-red-300';
    default:
      return 'bg-gray-100 text-gray-800 border-gray-300';
  }
}

function poScheduleBadgeClass(status: string): string {
  switch (status) {
    case 'Completed':
      return 'bg-green-100 text-green-800 border-green-300';
    case 'Received':
      return 'bg-blue-100 text-blue-800 border-blue-300';
    case 'Partially Received':
      return 'bg-amber-100 text-amber-900 border-amber-300';
    case 'Sent':
    case 'Confirmed':
      return 'bg-indigo-100 text-indigo-800 border-indigo-300';
    case 'Accepted':
      return 'bg-blue-100 text-blue-800 border-blue-300';
    case 'Requested':
      return 'bg-yellow-100 text-yellow-800 border-yellow-300';
    case 'Draft':
      return 'bg-gray-100 text-gray-800 border-gray-300';
    case 'Rejected':
    case 'Cancelled':
      return 'bg-red-100 text-red-800 border-red-300';
    default:
      return 'bg-gray-100 text-gray-800 border-gray-300';
  }
}

/** Local calendar day key YYYY-MM-DD (avoids UTC shift for date-only strings). */
function dateKeyLocalFromDate(d: Date): string {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

function dateKeyLocalFromIso(iso: string | null | undefined): string | null {
  if (!iso) return null;
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return null;
  return dateKeyLocalFromDate(d);
}

/** DB `DATE` or ISO timestamp → anchor key. */
function normalizeAnchorDateKey(isoOrYmd: string | null | undefined): string | null {
  if (!isoOrYmd) return null;
  const s = String(isoOrYmd).trim();
  if (/^\d{4}-\d{2}-\d{2}$/.test(s)) return s;
  return dateKeyLocalFromIso(s);
}

// ── Order Delivery Calendar ────────────────────────────────────────────────
interface OrderDeliveryCalEvent {
  id: string;
  orderNumber: string;
  customer: string;
  dateKey: string;        // YYYY-MM-DD
  dateType: 'required' | 'scheduled' | 'delivered';
  status: string;
  urgency: string;
}

/** A live order row for the Orders & Loading tab. */
/** Order statuses shown on Orders & Loading (warehouse + handoff). */
const WAREHOUSE_LOADING_TAB_STATUSES = [
  'Approved',
  'Scheduled',
  'Loading',
  'Packed',
  'Ready',
  'In Transit',
  'Partially Fulfilled',
] as const;

interface WarehouseOrderRow {
  id: string;
  orderNumber: string;
  customerName: string;
  deliveryAddress: string | null;
  requiredDate: string | null;
  status: string;
  urgency: string;
  branchId: string | null;
  branchCode: string;
  items: OrderLineItem[];
  /** True when branch stock cannot cover remaining qty to ship for any line. */
  hasShortage: boolean;
  /** Trip linked in `trips.order_ids` for this branch, if any. */
  tripId: string | null;
}

function warehouseOrderToLite(o: WarehouseOrderRow): WarehouseOrderRowLite {
  return {
    id: o.id,
    orderNumber: o.orderNumber,
    customerName: o.customerName,
    deliveryAddress: o.deliveryAddress,
    requiredDate: o.requiredDate,
    status: o.status,
    urgency: o.urgency,
    items: o.items,
    hasShortage: o.hasShortage,
  };
}

function warehouseOrderHasShortage(order: WarehouseOrderRow, onHandByVariant: Map<string, number>): boolean {
  return order.items.some((li) => {
    if (!li.variantId) return false;
    const rem = Math.max(0, li.quantity - (li.quantityShipped ?? 0));
    if (rem <= 0) return false;
    return (onHandByVariant.get(li.variantId) ?? 0) < rem;
  });
}

/**
 * Use line-level `quantity_delivered` when `orders.status` is stale (e.g. trip marked completed
 * in Logistics but the order row was not updated).
 */
function warehouseOrderStatusResolved(dbStatus: string, items: OrderLineItem[]): string {
  if (
    dbStatus === 'Cancelled' ||
    dbStatus === 'Rejected' ||
    dbStatus === 'Delivered' ||
    dbStatus === 'Partially Fulfilled' ||
    dbStatus === 'Completed'
  ) {
    return dbStatus;
  }
  if (items.length === 0) return dbStatus;
  const allDelivered = items.every((l) => (l.quantityDelivered ?? 0) >= l.quantity);
  const anyDelivered = items.some((l) => (l.quantityDelivered ?? 0) > 0);
  if (anyDelivered && allDelivered) return 'Delivered';
  if (anyDelivered && !allDelivered) return 'Partially Fulfilled';
  return dbStatus;
}

/** Load full `WarehouseOrderRow` lists for arbitrary order IDs (any status). */
async function loadWarehouseOrderRowsByIds(
  orderIds: string[],
  bid: string | null,
  bcode: string,
  tripIdByOrderId: Map<string, string>,
): Promise<WarehouseOrderRow[]> {
  const uniq = [...new Set(orderIds)].filter(Boolean);
  if (uniq.length === 0) return [];

  let oq = supabase
    .from('orders')
    .select('id, order_number, customer_name, delivery_address, required_date, status, urgency, branch_id')
    .in('id', uniq);
  if (bid) oq = (oq as typeof oq).eq('branch_id', bid);

  const { data: orderRows, error } = await oq;
  if (error) throw error;
  if (!orderRows?.length) return [];

  const ids = (orderRows as any[]).map((o) => o.id as string);
  const { data: lineRows } = await supabase
    .from('order_line_items')
    .select(
      'id, order_id, product_name, variant_description, quantity, unit_price, quantity_shipped, quantity_delivered, variant_id, sku, line_total, discount_percent, discount_amount',
    )
    .in('order_id', ids);

  const linesByOrder: Record<string, OrderLineItem[]> = {};
  for (const lr of (lineRows ?? []) as any[]) {
    const oid = lr.order_id as string;
    if (!linesByOrder[oid]) linesByOrder[oid] = [];
    linesByOrder[oid].push({
      id: lr.id,
      sku: lr.sku ?? '',
      variantId: lr.variant_id ?? undefined,
      productName: lr.product_name ?? '',
      variantDescription: lr.variant_description ?? '',
      quantity: Number(lr.quantity ?? 0),
      unitPrice: Number(lr.unit_price ?? 0),
      discountPercent: Number(lr.discount_percent ?? 0),
      discountAmount: Number(lr.discount_amount ?? 0),
      lineTotal: Number(lr.line_total ?? 0),
      stockHint: 'Available',
      quantityShipped: Number(lr.quantity_shipped ?? 0),
      quantityDelivered: Number(lr.quantity_delivered ?? 0),
    });
  }

  const variantIds = new Set<string>();
  for (const oid of ids) {
    for (const li of linesByOrder[oid] ?? []) {
      if (li.variantId) variantIds.add(li.variantId);
    }
  }

  const imageByVariant = new Map<string, string>();
  const productLinkByVariant = new Map<string, { productId: string; categorySlug: string }>();
  if (variantIds.size > 0) {
    const { data: vimgs } = await supabase
      .from('product_variants')
      .select('id, product_id, products(image_url, product_categories(slug))')
      .in('id', [...variantIds]);
    for (const raw of (vimgs ?? []) as any[]) {
      const rowId = String(raw.id);
      const pid = raw.product_id != null ? String(raw.product_id) : null;
      const prod = Array.isArray(raw.products) ? raw.products[0] : raw.products;
      const u = prod?.image_url;
      if (typeof u === 'string' && u) imageByVariant.set(rowId, u);
      if (pid) {
        const cat = prod?.product_categories;
        const catRow = Array.isArray(cat) ? cat[0] : cat;
        const slug = catRow?.slug;
        productLinkByVariant.set(rowId, {
          productId: pid,
          categorySlug: typeof slug === 'string' ? slug : '',
        });
      }
    }
  }

  for (const oid of ids) {
    const list = linesByOrder[oid];
    if (!list?.length) continue;
    linesByOrder[oid] = list.map((li) => {
      const link = li.variantId ? productLinkByVariant.get(li.variantId) : undefined;
      return {
        ...li,
        imageUrl: li.variantId ? imageByVariant.get(li.variantId) : undefined,
        productId: link?.productId,
        categorySlug: link?.categorySlug || undefined,
      };
    });
  }

  const onHandByVariant = new Map<string, number>();
  if (bid && variantIds.size > 0) {
    const { data: pvsData } = await supabase
      .from('product_variant_stock')
      .select('variant_id, quantity')
      .eq('branch_id', bid)
      .in('variant_id', [...variantIds]);
    for (const row of (pvsData ?? []) as { variant_id: string; quantity: unknown }[]) {
      onHandByVariant.set(row.variant_id, Number(row.quantity ?? 0));
    }
  }

  return (orderRows as any[]).map((o) => {
    const items = linesByOrder[o.id] ?? [];
    const resolvedStatus = warehouseOrderStatusResolved(String(o.status ?? ''), items);
    const base: WarehouseOrderRow = {
      id: o.id,
      orderNumber: o.order_number ?? '—',
      customerName: o.customer_name ?? '—',
      deliveryAddress: o.delivery_address ?? null,
      requiredDate: o.required_date ?? null,
      status: resolvedStatus,
      urgency: o.urgency ?? '',
      branchId: o.branch_id ?? null,
      branchCode: bcode,
      items,
      hasShortage: false,
      tripId: tripIdByOrderId.get(o.id) ?? null,
    };
    return { ...base, hasShortage: warehouseOrderHasShortage(base, onHandByVariant) };
  });
}

function orderDeliveryChipClass(ev: OrderDeliveryCalEvent): string {
  if (ev.dateType === 'delivered') return 'bg-green-600 text-white';
  if (ev.dateType === 'scheduled') return 'bg-blue-600 text-white';
  // required date — colour by urgency
  switch (ev.urgency) {
    case 'High':
    case 'Critical':
      return 'bg-red-500 text-white';
    case 'Medium':
      return 'bg-amber-500 text-white';
    default:
      return 'bg-gray-500 text-white';
  }
}

function orderDeliveryStatusBadge(status: string): string {
  switch (status) {
    case 'Delivered':
    case 'Completed':
      return 'bg-green-100 text-green-800 border-green-300';
    case 'In Transit':
      return 'bg-blue-100 text-blue-800 border-blue-300';
    case 'Ready':
      return 'bg-emerald-100 text-emerald-900 border-emerald-300';
    case 'Packed':
      return 'bg-violet-100 text-violet-900 border-violet-300';
    case 'Loading':
      return 'bg-orange-100 text-orange-900 border-orange-300';
    case 'Scheduled':
    case 'Partially Fulfilled':
      return 'bg-amber-100 text-amber-900 border-amber-300';
    case 'Approved':
      return 'bg-indigo-100 text-indigo-800 border-indigo-300';
    case 'Cancelled':
    case 'Rejected':
      return 'bg-red-100 text-red-800 border-red-300';
    default:
      return 'bg-gray-100 text-gray-800 border-gray-300';
  }
}

/* ── Legacy mock demand forecast (disabled — Movements tab uses live DB data; see warehouseMovementsData.ts)
interface DemandDataPoint {
  date: string;
  actual?: number;
  forecast?: number;
  confidenceLow?: number;
  confidenceHigh?: number;
}
interface ForecastItem {
  id: string;
  name: string;
  sku: string;
  category: string;
  currentStock: number;
  avgDailyDemand: number;
  forecastedDailyDemand: number;
  daysOfCover: number;
  predictedStockoutDate: string;
  recommendedReorderDate: string;
  recommendedQuantity: number;
}
const mockForecastItems: ForecastItem[] = [];
const generateDemandData = (_itemId: string): DemandDataPoint[] => [];
*/

function stockComputeToUi(computed: string): StockStatus {
  if (computed === 'Critical' || computed === 'Out of Stock') return 'critical';
  if (computed === 'Low Stock') return 'warning';
  return 'healthy';
}

export default function WarehousePage() {
  const navigate = useNavigate();
  const { branch, addAuditLog, session, employeeName, employeeId, role, warehouseScope } = useAppContext();
  const warehousePerms = useWarehousePermissions();
  const productionRequestPerms = useProductionRequestPermissions();
  const purchaseOrderPerms = usePurchaseOrderPermissions();
  const interBranchRequestPerms = useInterBranchRequestPermissions();
  const canOpenWarehouseRecord = useCallback(
    (route: 'production' | 'purchase' | 'interbranch') => {
      if (route === 'production') return productionRequestPerms.pageAccess;
      if (route === 'purchase') return purchaseOrderPerms.pageAccess;
      return interBranchRequestPerms.pageAccess;
    },
    [productionRequestPerms.pageAccess, purchaseOrderPerms.pageAccess, interBranchRequestPerms.pageAccess],
  );
  const scopedProductIds = scopedProductIdList(warehouseScope);
  const scopedMaterialIds = scopedMaterialIdList(warehouseScope);
  const [activeTab, setActiveTab] = useState<TabType>('inventory');
  const [searchQuery, setSearchQuery] = useState('');
  const [categoryFilter, setCategoryFilter] = useState<string>('all');
  const [statusFilter, setStatusFilter] = useState<StockStatus | 'all'>('all');
  const [viewMode, setViewMode] = useState<'finished' | 'raw'>('finished');
  const [requestType, setRequestType] = useState<RequestType>('production');
  const [showOrderDetailModal, setShowOrderDetailModal] = useState(false);
  const [selectedOrder, setSelectedOrder] = useState<any>(null);
  const [warehouseBranchId, setWarehouseBranchId] = useState<string | null>(null);

  const [schedulePrLines, setSchedulePrLines] = useState<WarehouseProductionLineRow[]>([]);
  const [schedulePoLines, setSchedulePoLines] = useState<WarehousePurchaseLineRow[]>([]);
  const [scheduleLoading, setScheduleLoading] = useState(false);
  const [scheduleError, setScheduleError] = useState<string | null>(null);
  const [scheduleSearch, setScheduleSearch] = useState('');
  const [scheduleStatusFilter, setScheduleStatusFilter] = useState('');
  const [schedulePeriodKind, setSchedulePeriodKind] = useState<DatePeriodKind>('month');
  const [scheduleCustomStart, setScheduleCustomStart] = useState('');
  const [scheduleCustomEnd, setScheduleCustomEnd] = useState('');
  const [schedulePeriodModalOpen, setSchedulePeriodModalOpen] = useState(false);
  const [draftSchedulePeriodKind, setDraftSchedulePeriodKind] = useState<DatePeriodKind>('month');
  const [draftScheduleCustomStart, setDraftScheduleCustomStart] = useState('');
  const [draftScheduleCustomEnd, setDraftScheduleCustomEnd] = useState('');
  const [prScheduleSortKey, setPrScheduleSortKey] = useState<PrScheduleSortKey>('requestDateIso');
  const [prScheduleSortDir, setPrScheduleSortDir] = useState<'asc' | 'desc'>('desc');
  const [poScheduleSortKey, setPoScheduleSortKey] = useState<PoScheduleSortKey>('orderDateIso');
  const [poScheduleSortDir, setPoScheduleSortDir] = useState<'asc' | 'desc'>('desc');
  const [prSchedulePage, setPrSchedulePage] = useState(1);
  const [poSchedulePage, setPoSchedulePage] = useState(1);

  // Orders Delivery Calendar
  const [ordersCalOpen, setOrdersCalOpen] = useState(false);
  const [ordersCalYear, setOrdersCalYear] = useState(() => new Date().getFullYear());
  const [ordersCalMonth, setOrdersCalMonth] = useState(() => new Date().getMonth());
  const [ordersCalEvents, setOrdersCalEvents] = useState<OrderDeliveryCalEvent[]>([]);
  const [ordersCalLoading, setOrdersCalLoading] = useState(false);
  const [ordersCalSelectedKey, setOrdersCalSelectedKey] = useState<string | null>(null);

  // Orders & Loading tab — live order rows + modals
  const [tripActionFilter, setTripActionFilter] = useState<'all' | 'pending'>('all');
  const [warehouseOrders, setWarehouseOrders] = useState<WarehouseOrderRow[]>([]);
  const [warehouseTrips, setWarehouseTrips] = useState<WarehouseTripSummary[]>([]);
  /** On-hand qty by variant for the active warehouse branch (loading pipeline). */
  const [warehouseStockByVariant, setWarehouseStockByVariant] = useState<Record<string, number>>({});
  const [warehouseOrdersLoading, setWarehouseOrdersLoading] = useState(false);
  const [pastTripGroups, setPastTripGroups] = useState<Array<{ trip: WarehouseTripSummary; orders: WarehouseOrderRow[] }>>(
    [],
  );
  const [pastTripsTotal, setPastTripsTotal] = useState(0);
  const [pastTripsPage, setPastTripsPage] = useState(1);
  const [pastTripsLoading, setPastTripsLoading] = useState(false);
  const [tripLoadingModalOpen, setTripLoadingModalOpen] = useState(false);
  const tripLoadingModalOpenRef = useRef(false);
  tripLoadingModalOpenRef.current = tripLoadingModalOpen;
  const [tripLoadingModalTrip, setTripLoadingModalTrip] = useState<WarehouseTripSummary | null>(null);
  const [tripLoadingModalOrderIds, setTripLoadingModalOrderIds] = useState<string[]>([]);
  const pastTripOrderById = useMemo(() => {
    const m = new Map<string, WarehouseOrderRow>();
    for (const g of pastTripGroups) {
      for (const o of g.orders) m.set(o.id, o);
    }
    return m;
  }, [pastTripGroups]);
  const tripLoadingModalOrders = useMemo(() => {
    if (!tripLoadingModalOpen || tripLoadingModalOrderIds.length === 0) return [];
    return tripLoadingModalOrderIds
      .map((id) => warehouseOrders.find((o) => o.id === id) ?? pastTripOrderById.get(id))
      .filter((o): o is WarehouseOrderRow => Boolean(o));
  }, [tripLoadingModalOpen, tripLoadingModalOrderIds, warehouseOrders, pastTripOrderById]);
  /** Order id while advancing Scheduled→Loading or Packed→Ready (Loading→Packed uses shipment modal). */
  const [warehouseStatusOrderId, setWarehouseStatusOrderId] = useState<string | null>(null);
  const [inTransitSubmitting, setInTransitSubmitting] = useState(false);
  const [warehouseFleetVehicles, setWarehouseFleetVehicles] = useState<Vehicle[]>([]);
  const [warehousePlanningDrivers, setWarehousePlanningDrivers] = useState<DriverOption[]>([]);
  const [warehousePlanningOrders, setWarehousePlanningOrders] = useState<OrderReadyForDispatch[]>([]);
  const [warehouseEditTrip, setWarehouseEditTrip] = useState<Trip | null>(null);
  const [showWarehouseEditTrip, setShowWarehouseEditTrip] = useState(false);
  const [warehouseEditTripOpening, setWarehouseEditTripOpening] = useState(false);

  const warehouseOrdersOnOngoingTrips = useMemo(() => {
    const tripIds = new Set(warehouseTrips.map((t) => t.id));
    return warehouseOrders.filter((o) => o.tripId != null && tripIds.has(o.tripId));
  }, [warehouseOrders, warehouseTrips]);

  const warehouseLoadingStats = useMemo(() => {
    const rows = warehouseOrdersOnOngoingTrips;
    return {
      readyToLoad: rows.filter((o) => o.status === 'Scheduled').length,
      readyToDepart: rows.filter((o) => o.status === 'Ready').length,
      stockIssues: rows.filter((o) => o.hasShortage).length,
      awaitingSchedule: rows.filter((o) => o.status === 'Approved').length,
    };
  }, [warehouseOrdersOnOngoingTrips]);

  /** Approved pipeline orders not linked to any trip yet (banner — not the trip-scoped cards). */
  const approvedAwaitingTripAssignment = useMemo(
    () => warehouseOrders.filter((o) => o.status === 'Approved' && !o.tripId).length,
    [warehouseOrders],
  );

  const warehouseTripGroups = useMemo(() => {
    const byTrip = new Map<string, WarehouseOrderRow[]>();
    for (const t of warehouseTrips) byTrip.set(t.id, []);
    for (const o of warehouseOrders) {
      if (o.tripId && byTrip.has(o.tripId)) {
        byTrip.get(o.tripId)!.push(o);
      }
    }
    return warehouseTrips
      .map((trip) => ({ trip, orders: byTrip.get(trip.id) ?? [] }))
      .filter((g) => g.orders.length > 0)
      .sort((a, b) => {
        const da = a.trip.scheduledDate ?? '';
        const db = b.trip.scheduledDate ?? '';
        if (da !== db) return db.localeCompare(da);
        return b.trip.tripNumber.localeCompare(a.trip.tripNumber);
      });
  }, [warehouseOrders, warehouseTrips]);

  /** Trips visible under the current filter (all vs. pending-action). */
  const visibleTripGroups = useMemo(() => {
    if (tripActionFilter === 'all') return warehouseTripGroups;
    const actionableStatuses = new Set(['Scheduled', 'Loading', 'Packed']);
    return warehouseTripGroups.filter(({ orders }) =>
      orders.some((o) => actionableStatuses.has(o.status)),
    );
  }, [warehouseTripGroups, tripActionFilter]);

  const resolveWarehouseOrderRow = useCallback(
    (id: string) => warehouseOrders.find((o) => o.id === id) ?? pastTripOrderById.get(id),
    [warehouseOrders, pastTripOrderById],
  );
  const [showProofModal, setShowProofModal] = useState(false);
  const [proofOrder, setProofOrder] = useState<WarehouseOrderRow | null>(null);
  /** Loading→Packed: same per-line qty flow as Order detail / trip logistics (`MarkInTransitModal`). */
  const [warehouseMarkPackedOpen, setWarehouseMarkPackedOpen] = useState(false);
  const [warehouseMarkPackedOrder, setWarehouseMarkPackedOrder] = useState<WarehouseOrderRow | null>(null);

  const [finishedGoodsRows, setFinishedGoodsRows] = useState<FinishedGood[]>([]);
  const [rawMaterialsRows, setRawMaterialsRows] = useState<RawMaterial[]>([]);
  const [inventoryLoading, setInventoryLoading] = useState(true);
  
  // Movements tab — live stock movements & same data sources as Product analytics / Material analytics
  const [movementsSelected, setMovementsSelected] = useState<MovementsTabSelection | null>(null);
  const [movementsShowVariantPicker, setMovementsShowVariantPicker] = useState(false);
  const [movementsShowMaterialPicker, setMovementsShowMaterialPicker] = useState(false);
  const [movementsChartData, setMovementsChartData] = useState<MonthlyMovementChartRow[]>([]);
  const [movementsRevenueChartData, setMovementsRevenueChartData] = useState<MonthlyRevenueChartRow[]>([]);
  const [movementsChartLoading, setMovementsChartLoading] = useState(false);
  const [movementsStockQty, setMovementsStockQty] = useState<number | null>(null);
  const [movementsVariantOrderRows, setMovementsVariantOrderRows] = useState<VariantInvolvedOrderRow[]>([]);
  const [movementsMaterialUsageRows, setMovementsMaterialUsageRows] = useState<MaterialUsageRow[]>([]);
  const [movementsHistoryLoading, setMovementsHistoryLoading] = useState(false);
  const [movementsLoadTick, setMovementsLoadTick] = useState(0);
  const [movementsPeriodKind, setMovementsPeriodKind] = useState<DatePeriodKind>('sixMonths');
  const [movementsCustomStart, setMovementsCustomStart] = useState('');
  const [movementsCustomEnd, setMovementsCustomEnd] = useState('');
  const [movementsPeriodModalOpen, setMovementsPeriodModalOpen] = useState(false);
  const [draftMovementsPeriodKind, setDraftMovementsPeriodKind] = useState<DatePeriodKind>('sixMonths');
  const [draftMovementsCustomStart, setDraftMovementsCustomStart] = useState('');
  const [draftMovementsCustomEnd, setDraftMovementsCustomEnd] = useState('');

  const movementsPeriodQuery = useMemo(
    () => resolveDatePeriodQuery(movementsPeriodKind, movementsCustomStart, movementsCustomEnd),
    [movementsPeriodKind, movementsCustomStart, movementsCustomEnd],
  );

  const maxMovementsCustomDate = useMemo(() => todayIsoLocal(), []);

  const draftMovementsCustomInvalid = Boolean(
    draftMovementsCustomStart && draftMovementsCustomEnd && draftMovementsCustomStart > draftMovementsCustomEnd,
  );

  const openMovementsPeriodModal = () => {
    setDraftMovementsPeriodKind(movementsPeriodKind);
    setDraftMovementsCustomStart(movementsCustomStart);
    setDraftMovementsCustomEnd(movementsCustomEnd);
    setMovementsPeriodModalOpen(true);
  };

  const handleMovementsPeriodChange = (kind: DatePeriodKind) => {
    setMovementsPeriodKind(kind);
    if (kind === 'custom') {
      const t = new Date();
      const iso = todayIsoLocal();
      const start = `${t.getFullYear()}-${String(t.getMonth() + 1).padStart(2, '0')}-01`;
      setMovementsCustomStart(start);
      setMovementsCustomEnd(iso);
    }
  };

  const handleMovementsModalPresetPick = (kind: DatePeriodKind) => {
    if (kind !== 'custom') {
      handleMovementsPeriodChange(kind);
      setMovementsPeriodModalOpen(false);
      return;
    }
    setDraftMovementsPeriodKind('custom');
    const t = new Date();
    const iso = todayIsoLocal();
    const start = `${t.getFullYear()}-${String(t.getMonth() + 1).padStart(2, '0')}-01`;
    setDraftMovementsCustomStart((prev) => prev || movementsCustomStart || start);
    setDraftMovementsCustomEnd((prev) => prev || movementsCustomEnd || iso);
  };

  const applyMovementsModalCustomRange = () => {
    setMovementsPeriodKind('custom');
    setMovementsCustomStart(draftMovementsCustomStart);
    setMovementsCustomEnd(draftMovementsCustomEnd);
    setMovementsPeriodModalOpen(false);
  };

  useEffect(() => {
    if (!movementsPeriodModalOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setMovementsPeriodModalOpen(false);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [movementsPeriodModalOpen]);

  const getStatusColor = (status: StockStatus) => {
    switch (status) {
      case 'healthy': return 'bg-green-100 text-green-800 border-green-300';
      case 'warning': return 'bg-yellow-100 text-yellow-800 border-yellow-300';
      case 'critical': return 'bg-red-100 text-red-800 border-red-300';
    }
  };

  const getStatusIcon = (status: StockStatus) => {
    switch (status) {
      case 'healthy': return <CheckCircle className="w-4 h-4" />;
      case 'warning': return <AlertTriangle className="w-4 h-4" />;
      case 'critical': return <AlertTriangle className="w-4 h-4" />;
    }
  };

  const getStatusText = (status: StockStatus) => {
    switch (status) {
      case 'healthy': return 'Healthy';
      case 'warning': return 'Low Stock';
      case 'critical': return 'Critical';
    }
  };

  const fetchWarehouseInventory = useCallback(async () => {
    setInventoryLoading(true);
    try {
      const inventoryBranch = effectiveInventoryBranch(role, branch);
      let branchId: string | null = null;
      if (branch?.trim()) {
        const { data: branchRow } = await supabase.from('branches').select('id').eq('name', branch.trim()).single();
        branchId = branchRow?.id ?? null;
      }

      let pQuery = supabase
        .from('products')
        .select(`
          id,
          name,
          status,
          total_stock,
          product_categories ( name, slug ),
          product_variants (
            id,
            sku,
            size,
            reorder_point,
            safety_stock,
            last_restocked,
            status,
            total_stock
          )
        `)
        .neq('status', 'Discontinued');
      if (inventoryBranch) pQuery = pQuery.eq('branch', inventoryBranch);
      if (scopedProductIds) pQuery = pQuery.in('id', scopedProductIds);
      const { data: prodRows, error: prodErr } = await pQuery;
      if (prodErr) throw prodErr;

      const allVariantIds: string[] = [];
      for (const p of prodRows ?? []) {
        const vars = ((p as Record<string, unknown>).product_variants as Record<string, unknown>[] | undefined) ?? [];
        for (const v of vars) {
          if ((v.status as string) !== 'Discontinued' && v.id) allVariantIds.push(String(v.id));
        }
      }

      const stockByVariant: Record<string, number> = {};
      if (branchId && allVariantIds.length > 0) {
        const { data: stRows, error: stErr } = await supabase
          .from('product_variant_stock')
          .select('variant_id, quantity')
          .eq('branch_id', branchId)
          .in('variant_id', allVariantIds);
        if (stErr) throw stErr;
        for (const r of stRows ?? []) {
          stockByVariant[r.variant_id] = r.quantity ?? 0;
        }
      }

      const finished: FinishedGood[] = [];
      for (const p of prodRows ?? []) {
        const row = p as Record<string, unknown>;
        const productId = String(row.id);
        const productName = String(row.name ?? '');
        const variants = ((row.product_variants as Record<string, unknown>[] | undefined) ?? []).filter(
          (v) => v.status !== 'Discontinued',
        );

        const cat = row.product_categories as { name?: string; slug?: string } | null;
        const categoryName = cat?.name ?? 'Uncategorized';
        const categorySlug = (cat?.slug?.trim() || categoryName
          .toLowerCase()
          .trim()
          .replace(/[^a-z0-9]+/g, '-')
          .replace(/^-+|-+$/g, '')) || 'uncategorized';

        for (const v of variants) {
          const variantId = String(v.id ?? '');
          if (!variantId) continue;

          const branchStock = branchId
            ? stockByVariant[variantId] ?? 0
            : Number(v.total_stock) || 0;
          const reorderPoint = Number(v.reorder_point) || 0;
          const computed = computeStockStatus(branchStock, reorderPoint);
          const uiStatus = stockComputeToUi(computed);

          const sizeLabel = String(v.size ?? '').trim();
          const sku = String(v.sku ?? '—');
          const rowName = sizeLabel ? `${productName} — ${sizeLabel}` : productName;

          const lr = v.last_restocked;
          const fallbackRestock = lr ? formatRestockDateLabel(String(lr)) : '—';

          const quota = Math.max(100, reorderPoint * 4, branchStock + 1);

          finished.push({
            id: variantId,
            productId,
            sku,
            variantSize: sizeLabel || '—',
            productName,
            name: rowName,
            category: categoryName,
            categorySlug,
            currentStock: branchStock,
            unit: 'pcs',
            reorderPoint,
            quota,
            location: '',
            lastRestocked: fallbackRestock,
            status: uiStatus,
          });
        }
      }

      const variantRestockById = await fetchLatestRestockDatesForVariants(
        finished.map((row) => row.id),
        branchId,
      );
      for (const row of finished) {
        const fromPr = variantRestockById.get(row.id);
        const fallback = row.lastRestocked !== '—' ? row.lastRestocked : null;
        if (fromPr && fallback) {
          row.lastRestocked = fromPr >= fallback ? fromPr : fallback;
        } else if (fromPr) {
          row.lastRestocked = fromPr;
        }
      }

      setFinishedGoodsRows(
        finished.sort((a, b) => {
          const byProd = a.productName.localeCompare(b.productName);
          if (byProd !== 0) return byProd;
          return a.sku.localeCompare(b.sku);
        }),
      );

      const { data: catRows } = await supabase
        .from('material_categories')
        .select('id, branches ( name )')
        .eq('is_active', true);

      const branchCategoryIds = inventoryBranch
        ? (catRows ?? []).filter((c) => {
            const br = (c as { branches?: { name?: string } | { name?: string }[] | null }).branches;
            const n = Array.isArray(br) ? br[0]?.name : br?.name;
            return n === inventoryBranch;
          }).map((c: { id: string }) => c.id)
        : (catRows ?? []).map((c: { id: string }) => c.id);

      let rawList: RawMaterial[] = [];
      if (branchCategoryIds.length > 0) {
        let matQuery = supabase
          .from('raw_materials')
          .select(`
            id,
            name,
            sku,
            total_stock,
            reorder_point,
            last_restock_date,
            status,
            unit_of_measure,
            material_categories ( name, slug )
          `)
          .in('category_id', branchCategoryIds)
          .neq('status', 'Discontinued');
        if (scopedMaterialIds) matQuery = matQuery.in('id', scopedMaterialIds);
        const { data: matRows, error: matErr } = await matQuery;

        if (!matErr && matRows) {
          const matIds = matRows.map((m: { id: string }) => m.id);
          const matQtyById: Record<string, number> = {};
          if (branchId && matIds.length > 0) {
            const { data: msRows } = await supabase
              .from('material_stock')
              .select('material_id, quantity')
              .eq('branch_id', branchId)
              .in('material_id', matIds);
            for (const r of msRows ?? []) {
              matQtyById[r.material_id] = Number(r.quantity) ?? 0;
            }
          }

          rawList = matRows.map((m: Record<string, unknown>) => {
            const id = String(m.id);
            const totalAgg = Number(m.total_stock) || 0;
            const stock =
              branchId
                ? (id in matQtyById ? matQtyById[id] : totalAgg)
                : totalAgg;
            const reorderPoint = Number(m.reorder_point) || 0;
            const computed = computeStockStatus(stock, reorderPoint);
            const uiStatus = stockComputeToUi(computed);
            const uom = m.unit_of_measure ?? 'kg';
            const cat = m.material_categories as { name?: string; slug?: string } | null;
            const categoryName = cat?.name ?? 'Uncategorized';
            const categorySlug = (cat?.slug?.trim() || categoryName
              .toLowerCase()
              .trim()
              .replace(/[^a-z0-9]+/g, '-')
              .replace(/^-+|-+$/g, '')) || 'uncategorized';
            return {
              id,
              code: String(m.sku ?? ''),
              name: String(m.name ?? ''),
              category: categoryName,
              categorySlug,
              currentStock: stock,
              unit: String(uom),
              lastRestocked: formatRestockDateLabel(
                m.last_restock_date ? String(m.last_restock_date) : null,
              ),
              status: uiStatus,
            };
          });

          const materialRestockById = await fetchLatestRestockDatesForMaterials(
            rawList.map((row) => row.id),
            branchId,
          );
          rawList = rawList.map((row) => {
            const fromPo = materialRestockById.get(row.id);
            if (!fromPo) return row;
            const fallback = row.lastRestocked !== '—' ? row.lastRestocked : null;
            const lastRestocked =
              fallback && fromPo >= fallback ? fromPo : fallback ?? fromPo;
            return { ...row, lastRestocked };
          });
        }
      }

      setRawMaterialsRows(rawList.sort((a, b) => a.name.localeCompare(b.name)));
    } catch (e) {
      console.error('[Warehouse inventory]', e);
      setFinishedGoodsRows([]);
      setRawMaterialsRows([]);
    } finally {
      setInventoryLoading(false);
    }
  }, [branch, role, scopedProductIds?.join('|') ?? '', scopedMaterialIds?.join('|') ?? '']);

  const fetchSchedule = useCallback(async () => {
    setScheduleLoading(true);
    setScheduleError(null);
    try {
      const branchResult = branch
        ? await supabase.from('branches').select('id').eq('name', branch).maybeSingle()
        : { data: null as { id: string } | null };
      const resolvedBranchId = branchResult.data?.id ?? null;

      const [prRes, poRes] = await Promise.all([
        supabase
          .from('production_requests')
          .select(
            `id, pr_number, branch_id, status, request_date, expected_completion_date, created_by, created_at,
            is_transfer_request, inter_branch_request_id,
            branches:branches!branch_id(name),
            production_request_items(
              id, quantity,
              product_variants(sku, size, products(name))
            )`,
          )
          .order('created_at', { ascending: false }),
        supabase
          .from('purchase_orders')
          .select(
            `id, po_number, branch_id, status, order_date, expected_delivery_date, actual_delivery_date, created_by, created_at,
            is_transfer_request, inter_branch_request_id,
            suppliers(name),
            branches:branches!branch_id(name),
            purchase_order_items(
              id, quantity_ordered, unit_of_measure,
              raw_materials(name, sku, unit_of_measure)
            )`,
          )
          .order('created_at', { ascending: false }),
      ]);

      if (prRes.error) throw prRes.error;
      if (poRes.error) throw poRes.error;

      const prRows = (prRes.data ?? []) as Array<{
        id: string;
        pr_number: string;
        branch_id: string | null;
        status: string;
        request_date: string;
        expected_completion_date: string | null;
        created_by: string | null;
        inter_branch_request_id: string | null;
        production_request_items: Array<{
          id: string;
          quantity: number | string;
          product_variants: { sku?: string; size?: string; products?: { name?: string } | { name?: string }[] } | { sku?: string; size?: string; products?: { name?: string } | { name?: string }[] }[] | null;
        }> | null;
      }>;

      const poRows = (poRes.data ?? []) as Array<{
        id: string;
        po_number: string;
        branch_id: string | null;
        status: string;
        order_date: string;
        expected_delivery_date: string | null;
        actual_delivery_date: string | null;
        created_by: string | null;
        is_transfer_request: boolean;
        inter_branch_request_id: string | null;
        suppliers: { name?: string } | null;
        purchase_order_items: Array<{
          id: string;
          quantity_ordered: number | string;
          unit_of_measure?: string | null;
          raw_materials: { name?: string; sku?: string; unit_of_measure?: string } | null;
        }> | null;
      }>;

      const prLines: WarehouseProductionLineRow[] = [];
      for (const pr of prRows) {
        if (isIbrFlowProductionRequest(pr)) continue;
        if (resolvedBranchId && pr.branch_id !== resolvedBranchId) continue;
        const items = pr.production_request_items ?? [];
        for (const it of items) {
          const pv = scheduleAsOne(it.product_variants as Parameters<typeof scheduleAsOne>[0]);
          const prod = pv ? scheduleAsOne(pv.products as Parameters<typeof scheduleAsOne>[0]) : null;
          const productName = prod?.name ? String(prod.name) : '—';
          const size = pv?.size ? String(pv.size) : '';
          const sku = pv?.sku ? String(pv.sku) : '';
          const displayName = size ? `${productName} — ${size}` : productName;
          const requestDateIso = pr.request_date;
          const exp = pr.expected_completion_date;
          const calendarAnchorIso = exp || requestDateIso || null;
          prLines.push({
            rowKey: `${pr.id}-${it.id}`,
            prId: pr.id,
            prNumber: pr.pr_number,
            productSku: sku,
            productName: displayName,
            quantity: Number(it.quantity) || 0,
            unit: 'pcs',
            requestDateFmt: fmtScheduleDate(requestDateIso),
            expectedCompletionFmt: fmtScheduleDate(exp),
            status: pr.status,
            requestedBy: pr.created_by?.trim() || '—',
            requestDateIso,
            expectedCompletionIso: exp,
            calendarAnchorIso,
          });
        }
      }

      const poLines: WarehousePurchaseLineRow[] = [];
      for (const po of poRows) {
        if (hidePoFromSchedule(po)) continue;
        if (resolvedBranchId && po.branch_id !== resolvedBranchId) continue;
        const supplier = po.suppliers?.name?.trim() || '—';
        const items = po.purchase_order_items ?? [];
        for (const it of items) {
          const rm = it.raw_materials;
          const uom =
            (it.unit_of_measure && String(it.unit_of_measure).trim()) ||
            rm?.unit_of_measure ||
            'units';
          const calendarAnchorIso = po.expected_delivery_date || po.order_date || null;
          poLines.push({
            rowKey: `${po.id}-${it.id}`,
            poId: po.id,
            poNumber: po.po_number,
            materialCode: rm?.sku?.trim() || '—',
            materialName: rm?.name?.trim() || '—',
            quantity: Number(it.quantity_ordered) || 0,
            unit: String(uom),
            supplier,
            requestedDeliveryFmt: fmtScheduleDate(po.expected_delivery_date),
            estimatedArrivalFmt: fmtScheduleDate(po.expected_delivery_date || po.actual_delivery_date),
            status: po.status,
            requestedBy: po.created_by?.trim() || '—',
            orderDateIso: po.order_date,
            calendarAnchorIso,
          });
        }
      }

      setSchedulePrLines(prLines);
      setSchedulePoLines(poLines);
    } catch (e: unknown) {
      const msg = e instanceof Error ? e.message : 'Failed to load schedule';
      setScheduleError(msg);
      setSchedulePrLines([]);
      setSchedulePoLines([]);
    } finally {
      setScheduleLoading(false);
    }
  }, [branch]);


  const fetchOrdersCalendarEvents = useCallback(async () => {
    setOrdersCalLoading(true);
    try {
      const branchResult = branch
        ? await supabase.from('branches').select('id').eq('name', branch).maybeSingle()
        : null;
      const bid = branchResult?.data?.id ?? null;

      let q = supabase
        .from('orders')
        .select('id, order_number, customer_name, required_date, scheduled_departure_date, actual_delivery, status, urgency')
        .not('status', 'in', '("Draft","Cancelled","Rejected")');
      if (bid) q = (q as typeof q).eq('branch_id', bid);

      const { data, error } = await q;
      if (error) throw error;

      const events: OrderDeliveryCalEvent[] = [];
      for (const o of (data ?? []) as Array<Record<string, unknown>>) {
        const base = {
          id: String(o.id ?? ''),
          orderNumber: String(o.order_number ?? '—'),
          customer: String(o.customer_name ?? '—'),
          status: String(o.status ?? ''),
          urgency: String(o.urgency ?? ''),
        };
        const req = normalizeAnchorDateKey(o.required_date as string | null);
        if (req) events.push({ ...base, dateKey: req, dateType: 'required' });
        const sched = normalizeAnchorDateKey(o.scheduled_departure_date as string | null);
        if (sched && sched !== req) events.push({ ...base, dateKey: sched, dateType: 'scheduled' });
        const del = normalizeAnchorDateKey(o.actual_delivery as string | null);
        if (del && del !== req && del !== sched) events.push({ ...base, dateKey: del, dateType: 'delivered' });
      }
      setOrdersCalEvents(events);
    } catch (e: unknown) {
      console.error('Failed to load orders calendar:', e);
      setOrdersCalEvents([]);
    } finally {
      setOrdersCalLoading(false);
    }
  }, [branch]);

  const fetchWarehouseOrders = useCallback(async (opts?: { silent?: boolean }) => {
    const silent = opts?.silent ?? false;
    if (!silent) setWarehouseOrdersLoading(true);
    try {
      const branchResult = branch
        ? await supabase.from('branches').select('id, code').eq('name', branch).maybeSingle()
        : null;
      const bid = branchResult?.data?.id ?? null;
      const bcode = (branchResult?.data as { code?: string } | null)?.code ?? '';

      let q = supabase
        .from('orders')
        .select('id, order_number, customer_name, delivery_address, required_date, status, urgency, branch_id')
        .in('status', [...WAREHOUSE_LOADING_TAB_STATUSES])
        .order('required_date', { ascending: true });
      if (bid) q = (q as typeof q).eq('branch_id', bid);

      const { data: orderRows, error } = await q;
      if (error) throw error;
      if (!orderRows?.length) {
        setWarehouseOrders([]);
        setWarehouseTrips([]);
        setWarehouseStockByVariant({});
        return;
      }

      const orderIds = (orderRows as any[]).map((o) => o.id as string);
      const orderIdSet = new Set(orderIds);
      const { data: lineRows } = await supabase
        .from('order_line_items')
        .select('id, order_id, product_name, variant_description, quantity, unit_price, quantity_shipped, quantity_delivered, variant_id, sku, line_total, discount_percent, discount_amount')
        .in('order_id', orderIds);

      const linesByOrder: Record<string, OrderLineItem[]> = {};
      for (const lr of (lineRows ?? []) as any[]) {
        const oid = lr.order_id as string;
        if (!linesByOrder[oid]) linesByOrder[oid] = [];
        linesByOrder[oid].push({
          id: lr.id,
          sku: lr.sku ?? '',
          variantId: lr.variant_id ?? undefined,
          productName: lr.product_name ?? '',
          variantDescription: lr.variant_description ?? '',
          quantity: Number(lr.quantity ?? 0),
          unitPrice: Number(lr.unit_price ?? 0),
          discountPercent: Number(lr.discount_percent ?? 0),
          discountAmount: Number(lr.discount_amount ?? 0),
          lineTotal: Number(lr.line_total ?? 0),
          stockHint: 'Available',
          quantityShipped: Number(lr.quantity_shipped ?? 0),
          quantityDelivered: Number(lr.quantity_delivered ?? 0),
        });
      }

      const variantIds = new Set<string>();
      for (const oid of orderIds) {
        for (const li of linesByOrder[oid] ?? []) {
          if (li.variantId) variantIds.add(li.variantId);
        }
      }

      const imageByVariant = new Map<string, string>();
      const productLinkByVariant = new Map<string, { productId: string; categorySlug: string }>();
      if (variantIds.size > 0) {
        const { data: vimgs } = await supabase
          .from('product_variants')
          .select('id, product_id, products(image_url, product_categories(slug))')
          .in('id', [...variantIds]);
        for (const raw of (vimgs ?? []) as any[]) {
          const rowId = String(raw.id);
          const pid = raw.product_id != null ? String(raw.product_id) : null;
          const prod = Array.isArray(raw.products) ? raw.products[0] : raw.products;
          const u = prod?.image_url;
          if (typeof u === 'string' && u) imageByVariant.set(rowId, u);
          if (pid) {
            const cat = prod?.product_categories;
            const catRow = Array.isArray(cat) ? cat[0] : cat;
            const slug = catRow?.slug;
            productLinkByVariant.set(rowId, {
              productId: pid,
              categorySlug: typeof slug === 'string' ? slug : '',
            });
          }
        }
      }

      for (const oid of orderIds) {
        const list = linesByOrder[oid];
        if (!list?.length) continue;
        linesByOrder[oid] = list.map((li) => {
          const link = li.variantId ? productLinkByVariant.get(li.variantId) : undefined;
          return {
            ...li,
            imageUrl: li.variantId ? imageByVariant.get(li.variantId) : undefined,
            productId: link?.productId,
            categorySlug: link?.categorySlug || undefined,
          };
        });
      }

      const onHandByVariant = new Map<string, number>();
      if (bid && variantIds.size > 0) {
        const { data: pvsData } = await supabase
          .from('product_variant_stock')
          .select('variant_id, quantity')
          .eq('branch_id', bid)
          .in('variant_id', [...variantIds]);
        for (const row of (pvsData ?? []) as { variant_id: string; quantity: unknown }[]) {
          onHandByVariant.set(row.variant_id, Number(row.quantity ?? 0));
        }
      }

      const orderIdToTripId = new Map<string, string>();
      const tripSummaries: WarehouseTripSummary[] = [];

      if (bid) {
        const { data: tripRows, error: tripErr } = await supabase
          .from('trips')
          .select('id, trip_number, vehicle_name, driver_name, status, scheduled_date, order_ids, delay_reason')
          .eq('branch_id', bid);
        if (tripErr) console.warn('Warehouse: could not load trips for grouping:', tripErr.message);
        for (const t of (tripRows ?? []) as any[]) {
          const tripStatus = String(t.status ?? '');
          if (tripStatus === 'Completed') continue;
          const oids = (t.order_ids as string[] | null) ?? [];
          if (!oids.some((id) => orderIdSet.has(id))) continue;
          tripSummaries.push({
            id: t.id,
            tripNumber: t.trip_number ?? '—',
            vehicleName: t.vehicle_name ?? '—',
            driverName: t.driver_name ?? '—',
            scheduledDate: t.scheduled_date ?? null,
            status: String(t.status ?? ''),
            delayReason:
              t.delay_reason != null && String(t.delay_reason).trim() !== ''
                ? String(t.delay_reason)
                : null,
          });
          for (const oid of oids) {
            if (orderIdSet.has(oid)) orderIdToTripId.set(oid, t.id as string);
          }
        }
        tripSummaries.sort((a, b) => {
          const da = a.scheduledDate ?? '';
          const db = b.scheduledDate ?? '';
          if (da !== db) return db.localeCompare(da);
          return b.tripNumber.localeCompare(a.tripNumber);
        });
      }

      setWarehouseStockByVariant(Object.fromEntries(onHandByVariant));
      setWarehouseTrips(tripSummaries);

      const rows: WarehouseOrderRow[] = (orderRows as any[]).map((o) => {
        const items = linesByOrder[o.id] ?? [];
        const resolvedStatus = warehouseOrderStatusResolved(String(o.status ?? ''), items);
        const base: WarehouseOrderRow = {
          id: o.id,
          orderNumber: o.order_number ?? '—',
          customerName: o.customer_name ?? '—',
          deliveryAddress: o.delivery_address ?? null,
          requiredDate: o.required_date ?? null,
          status: resolvedStatus,
          urgency: o.urgency ?? '',
          branchId: o.branch_id ?? null,
          branchCode: bcode,
          items,
          hasShortage: false,
          tripId: orderIdToTripId.get(o.id) ?? null,
        };
        return { ...base, hasShortage: warehouseOrderHasShortage(base, onHandByVariant) };
      });

      setWarehouseOrders(rows);

      setTripLoadingModalOrderIds((prev) => {
        if (!tripLoadingModalOpenRef.current || prev.length === 0) return prev;
        const idSet = new Set(rows.map((r) => r.id));
        const next = prev.filter((id) => idSet.has(id));
        return next.length > 0 ? next : prev;
      });
    } catch (e: unknown) {
      console.error('Failed to load warehouse orders:', e);
      setWarehouseOrders([]);
      setWarehouseTrips([]);
      setWarehouseStockByVariant({});
    } finally {
      if (!silent) setWarehouseOrdersLoading(false);
    }
  }, [branch]);

  const fetchPastTrips = useCallback(async () => {
    setPastTripsLoading(true);
    try {
      const branchResult = branch
        ? await supabase.from('branches').select('id, code').eq('name', branch).maybeSingle()
        : null;
      const bid = branchResult?.data?.id ?? null;
      const bcode = (branchResult?.data as { code?: string } | null)?.code ?? '';

      if (!bid) {
        setPastTripGroups([]);
        setPastTripsTotal(0);
        return;
      }

      const pageSize = TABLE_PAGE_SIZE;
      const from = (pastTripsPage - 1) * pageSize;
      const to = from + pageSize - 1;

      const { data: tripRows, count, error } = await supabase
        .from('trips')
        .select('id, trip_number, vehicle_name, driver_name, status, scheduled_date, order_ids, delay_reason', {
          count: 'exact',
        })
        .eq('branch_id', bid)
        .eq('status', 'Completed')
        .order('scheduled_date', { ascending: false })
        .range(from, to);

      if (error) throw error;

      setPastTripsTotal(count ?? 0);

      const trips = (tripRows ?? []) as any[];
      const orderIdToTripId = new Map<string, string>();
      const orderIdSet = new Set<string>();
      for (const t of trips) {
        const oids = (t.order_ids as string[] | null) ?? [];
        for (const oid of oids) {
          orderIdToTripId.set(oid, t.id);
          orderIdSet.add(oid);
        }
      }

      const rows = await loadWarehouseOrderRowsByIds([...orderIdSet], bid, bcode, orderIdToTripId);
      const rowById = new Map(rows.map((r) => [r.id, r]));

      const groups = trips.map((t) => {
        const trip: WarehouseTripSummary = {
          id: t.id,
          tripNumber: t.trip_number ?? '—',
          vehicleName: t.vehicle_name ?? '—',
          driverName: t.driver_name ?? '—',
          scheduledDate: t.scheduled_date ?? null,
          status: String(t.status ?? ''),
          delayReason:
            t.delay_reason != null && String(t.delay_reason).trim() !== ''
              ? String(t.delay_reason)
              : null,
        };
        const oids = (t.order_ids as string[] | null) ?? [];
        const orders = oids.map((oid) => rowById.get(oid)).filter((o): o is WarehouseOrderRow => Boolean(o));
        return { trip, orders };
      });

      setPastTripGroups(groups);
    } catch (e: unknown) {
      console.error('Failed to load past warehouse trips:', e);
      setPastTripGroups([]);
      setPastTripsTotal(0);
    } finally {
      setPastTripsLoading(false);
    }
  }, [branch, pastTripsPage]);

  useEffect(() => {
    if (activeTab === 'requests') void fetchSchedule();
  }, [activeTab, fetchSchedule]);

  useEffect(() => {
    let cancelled = false;
    void resolveBranchIdByName(branch ?? '').then((id) => {
      if (!cancelled) setWarehouseBranchId(id);
    });
    return () => {
      cancelled = true;
    };
  }, [branch]);

  useEffect(() => {
    if (activeTab === 'orders') void fetchOrdersCalendarEvents();
    if (activeTab === 'orders') void fetchWarehouseOrders();
  }, [activeTab, branch, fetchOrdersCalendarEvents, fetchWarehouseOrders]);

  useEffect(() => {
    if (activeTab !== 'orders' || !branch?.trim()) {
      setWarehouseFleetVehicles([]);
      setWarehousePlanningDrivers([]);
      setWarehousePlanningOrders([]);
      return;
    }
    let cancelled = false;
    void (async () => {
      const [fleet, drv, oq] = await Promise.all([
        fetchFleetTrucksForBranch(branch),
        fetchDriversForBranch(branch),
        fetchLogisticsOrderQueue(branch),
      ]);
      if (cancelled) return;
      setWarehouseFleetVehicles(fleet.vehicles);
      setWarehousePlanningDrivers(drv.drivers);
      setWarehousePlanningOrders(oq.orders);
    })();
    return () => {
      cancelled = true;
    };
  }, [activeTab, branch]);

  useEffect(() => {
    if (activeTab === 'orders') void fetchPastTrips();
  }, [activeTab, fetchPastTrips]);

  useEffect(() => {
    setPastTripsPage(1);
  }, [branch]);

  useEffect(() => {
    setScheduleSearch('');
    setScheduleStatusFilter('');
    setPrSchedulePage(1);
    setPoSchedulePage(1);
  }, [branch, requestType]);

  useEffect(() => {
    void fetchWarehouseInventory();
  }, [fetchWarehouseInventory]);

  useEffect(() => {
    if (activeTab !== 'movements' || !movementsSelected || movementsPeriodQuery.invalid) return;
    let cancelled = false;
    const periodOpts = {
      dateFrom: movementsPeriodQuery.from,
      dateTo: movementsPeriodQuery.to,
    };
    void (async () => {
      setMovementsChartLoading(true);
      setMovementsHistoryLoading(true);
      setMovementsChartData([]);
      setMovementsRevenueChartData([]);
      setMovementsVariantOrderRows([]);
      setMovementsMaterialUsageRows([]);
      setMovementsStockQty(null);
      try {
        if (movementsSelected.kind === 'variant') {
          const [metrics, stock, orders] = await Promise.all([
            fetchVariantMonthlyOrderMetrics(movementsSelected.variantId, branch, periodOpts),
            fetchVariantStockAtBranch(movementsSelected.variantId, branch),
            fetchVariantInvolvedOrders(movementsSelected.variantId, branch, periodOpts),
          ]);
          if (cancelled) return;
          setMovementsChartData(metrics.units);
          setMovementsRevenueChartData(metrics.revenue);
          setMovementsStockQty(stock);
          setMovementsVariantOrderRows(orders);
        } else {
          const bCode = await resolveBranchCode(branch);
          if (cancelled) return;
          const [chart, stock, usage] = await Promise.all([
            fetchMaterialMonthlyUsageFromConsumption(movementsSelected.materialId, bCode, periodOpts),
            fetchMaterialStockAtBranch(movementsSelected.materialId, branch),
            fetchMaterialUsageRows(movementsSelected.materialId, bCode, periodOpts),
          ]);
          if (cancelled) return;
          setMovementsChartData(chart);
          setMovementsRevenueChartData([]);
          setMovementsStockQty(stock);
          setMovementsMaterialUsageRows(usage);
        }
      } finally {
        if (!cancelled) {
          setMovementsChartLoading(false);
          setMovementsHistoryLoading(false);
        }
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [
    activeTab,
    movementsSelected,
    branch,
    movementsLoadTick,
    movementsPeriodQuery.from,
    movementsPeriodQuery.to,
    movementsPeriodQuery.invalid,
  ]);

  // ── Orders & Loading tab handlers ────────────────────────────────────────
  const applyWarehouseShipment = useCallback(
    async (
      rows: { itemId: string; shippedQuantity: number }[],
      order: WarehouseOrderRow,
      nextOrderStatus: 'Packed' | 'In Transit',
    ): Promise<boolean> => {
      const byLine = new Map(rows.map((r) => [r.itemId, r.shippedQuantity]));

      for (const li of order.items) {
        const ship = byLine.get(li.id);
        if (ship === undefined) continue;
        if (ship < 0) {
          alert('Each sent quantity must be 0 or more.');
          return false;
        }
        const prevCum = li.quantityShipped ?? 0;
        if (prevCum + ship > li.quantity) {
          alert(
            `"${li.productName}": cannot send more than the remaining to fulfill this line (ordered ${li.quantity}, already ${prevCum} recorded for this line, this shipment: ${ship}).`,
          );
          return false;
        }
      }

      if (!order.branchId) {
        alert('This order has no branch assigned.');
        return false;
      }

      const branchId = order.branchId;
      const branchCode = order.branchCode;
      const lineWithShip = order.items.map((li) => ({ line: li, ship: byLine.get(li.id) ?? 0 }));

      for (const { line: l, ship } of lineWithShip) {
        if (!l.variantId || ship <= 0) continue;
        const { data: pvs, error: pErr } = await supabase
          .from('product_variant_stock')
          .select('id, quantity')
          .eq('variant_id', l.variantId)
          .eq('branch_id', branchId)
          .maybeSingle();
        if (pErr) {
          alert(pErr.message);
          return false;
        }
        const onHand = pvs ? Number((pvs as { quantity?: unknown }).quantity) : 0;
        if (onHand < ship) {
          alert(`Not enough stock for "${l.productName}" at this branch. On hand: ${onHand}, sending: ${ship}.`);
          return false;
        }
      }

      const movementReason =
        nextOrderStatus === 'Packed' ? 'Order packed / loaded (shipment)' : 'Order in transit (shipment)';

      setInTransitSubmitting(true);
      try {
        for (const { line: l, ship } of lineWithShip) {
          if (l.variantId && ship > 0) {
            const { data: pvs } = await supabase
              .from('product_variant_stock')
              .select('id, quantity')
              .eq('variant_id', l.variantId)
              .eq('branch_id', branchId)
              .single();
            if (!pvs) throw new Error(`No inventory row for "${l.productName}" at this branch.`);
            await deductVariantBranchStock({
              variantId: l.variantId,
              branchId,
              quantity: ship,
            });

            const { data: vrow } = await supabase
              .from('product_variants')
              .select('sku')
              .eq('id', l.variantId)
              .single();

            const { error: mErr } = await supabase.from('product_stock_movements').insert({
              variant_id: l.variantId,
              variant_sku: (vrow as { sku?: string } | null)?.sku ?? l.sku,
              product_name: l.productName,
              movement_type: 'Out',
              quantity: ship,
              from_branch: branchCode || null,
              reason: movementReason,
              performed_by: employeeName || session?.user?.email || role,
              reference_number: order.id,
              timestamp: new Date().toISOString(),
            });
            if (mErr) throw mErr;
          }

          const prevCum = l.quantityShipped ?? 0;
          const add = byLine.get(l.id) ?? 0;
          const { error: lineErr } = await supabase
            .from('order_line_items')
            .update({ quantity_shipped: prevCum + add, updated_at: new Date().toISOString() })
            .eq('id', l.id);
          if (lineErr) throw lineErr;
        }

        const { error: ordErr } = await supabase
          .from('orders')
          .update({ status: nextOrderStatus, updated_at: new Date().toISOString() })
          .eq('id', order.id);
        if (ordErr) throw ordErr;

        setWarehouseOrders((prev) =>
          prev.map((o) =>
            o.id !== order.id
              ? o
              : {
                  ...o,
                  status: nextOrderStatus,
                  hasShortage: nextOrderStatus === 'In Transit' ? false : o.hasShortage,
                  items: o.items.map((li) => {
                    const ship = byLine.get(li.id) ?? 0;
                    return { ...li, quantityShipped: (li.quantityShipped ?? 0) + ship };
                  }),
                },
          ),
        );
        addAuditLog(
          nextOrderStatus === 'Packed' ? 'Packed / loaded (shipment)' : 'In transit (shipment)',
          'Order',
          `Order ${order.orderNumber} → ${nextOrderStatus} from Warehouse`,
        );
        if (nextOrderStatus === 'Packed') {
          void notifyOrderPacked(order.id, { markedBy: employeeName?.trim() || null }).catch(
            (notifyErr) => {
              console.warn('[WarehousePage] order packed notification failed', notifyErr);
            },
          );
        } else if (nextOrderStatus === 'In Transit') {
          void notifyOrderInTransit(order.id, { markedBy: employeeName?.trim() || null }).catch(
            (notifyErr) => {
              console.warn('[WarehousePage] order in transit notification failed', notifyErr);
            },
          );
        }
        void fetchWarehouseOrders({ silent: true });
        return true;
      } catch (e: unknown) {
        const msg = e instanceof Error ? e.message : 'Failed to update shipment';
        alert(msg);
        return false;
      } finally {
        setInTransitSubmitting(false);
      }
    },
    [addAuditLog, employeeName, fetchWarehouseOrders, role, session?.user?.email],
  );

  const handleConfirmInTransit = async (
    rows: { itemId: string; shippedQuantity: number }[],
    order: WarehouseOrderRow,
  ) => {
    await applyWarehouseShipment(rows, order, 'In Transit');
  };

  const advanceWarehouseOrderStatus = async (order: WarehouseOrderRow, nextStatus: string) => {
    const allowed: Record<string, string> = {
      Scheduled: 'Loading',
      Packed: 'Ready',
    };
    if (allowed[order.status] !== nextStatus) {
      alert(`Cannot move order from ${order.status} to ${nextStatus}.`);
      return;
    }
    setWarehouseStatusOrderId(order.id);
    try {
      const { error } = await supabase
        .from('orders')
        .update({ status: nextStatus, updated_at: new Date().toISOString() })
        .eq('id', order.id);
      if (error) throw error;
      setWarehouseOrders((prev) => prev.map((o) => (o.id === order.id ? { ...o, status: nextStatus } : o)));
      const label = nextStatus === 'Loading' ? 'Start loading' : 'Mark ready to depart';
      addAuditLog(
        `Order ${label}`,
        'Order',
        `${order.orderNumber} → ${nextStatus} (warehouse loading)`,
      );
      if (nextStatus === 'Loading') {
        void notifyLogisticsOrderLoading(order.id, { markedBy: employeeName?.trim() || null }).catch(
          (notifyErr) => {
            console.warn('[WarehousePage] logistics loading notification failed', notifyErr);
          },
        );
      }
    } catch (e: unknown) {
      const msg = e instanceof Error ? e.message : 'Could not update order status';
      alert(msg);
    } finally {
      setWarehouseStatusOrderId(null);
    }
  };

  const handleSendProof = (ord: WarehouseOrderRow) => {
    setProofOrder(ord);
    setShowProofModal(true);
  };

  const openTripLoadingModal = (trip: WarehouseTripSummary | null, orders: WarehouseOrderRow[]) => {
    setTripLoadingModalTrip(trip);
    setTripLoadingModalOrderIds(orders.map((o) => o.id));
    setTripLoadingModalOpen(true);
  };

  const openWarehouseEditTrip = useCallback(async (summary: WarehouseTripSummary) => {
    setWarehouseEditTripOpening(true);
    try {
      const { trip, error } = await fetchTripById(summary.id);
      if (error || !trip) {
        alert(error ?? 'Could not load trip for editing.');
        return;
      }
      setWarehouseEditTrip(trip);
      setShowWarehouseEditTrip(true);
    } finally {
      setWarehouseEditTripOpening(false);
    }
  }, []);

  const handleReportWarehouseTripDelay = useCallback(
    async (payload: { message: string }) => {
      const trip = tripLoadingModalTrip;
      if (!trip?.id) {
        alert('No trip in this session; open loading from an ongoing trip to report a delay.');
        throw new Error('No trip');
      }
      const delayReason = payload.message.trim();
      if (!delayReason) {
        alert('Enter a delay explanation.');
        throw new Error('Empty message');
      }
      const branchId = branch?.trim() ? await resolveBranchIdByName(branch.trim()) : null;
      const orderNumbers = tripLoadingModalOrders.map((o) => o.orderNumber).filter(Boolean);
      const customerNames = [
        ...new Set(tripLoadingModalOrders.map((o) => o.customerName).filter(Boolean)),
      ];
      const result = await reportTripDelay({
        tripId: trip.id,
        tripNumber: trip.tripNumber,
        branchId,
        delayReason,
        orderIds: tripLoadingModalOrderIds,
        orderNumbers,
        customerNames,
        owner: employeeName || session?.user?.email || role,
      });
      if (!result.ok) {
        alert(result.error ?? 'Could not report delay.');
        throw new Error(result.error ?? 'Could not report delay.');
      }
      addAuditLog('Reported trip delay', 'Warehouse', `${trip.tripNumber}: ${delayReason.slice(0, 200)}`);
      setTripLoadingModalTrip((t) =>
        t?.id === trip.id ? { ...t, status: 'Delayed', delayReason } : t,
      );
      void fetchWarehouseOrders({ silent: true });
    },
    [
      tripLoadingModalTrip,
      tripLoadingModalOrderIds,
      tripLoadingModalOrders,
      branch,
      employeeName,
      session,
      role,
      addAuditLog,
      fetchWarehouseOrders,
    ],
  );

  const handleFulfillOrder = useCallback(async (
    fulfillmentData: FulfillmentData[],
    proofImageUrls: string[],
    proofDetails?: DeliveryProofDetails,
  ) => {
    if (!proofOrder) return;
    const orderId = proofOrder.id;
    const items = proofOrder.items;
    const actorLabel = employeeName || session?.user?.email || role;

    const newDeliveredFor = (itemId: string) => {
      const line = items.find((l) => l.id === itemId);
      const fd = fulfillmentData.find((f) => f.itemId === itemId);
      return (line?.quantityDelivered ?? 0) + (fd?.deliveredQuantity ?? 0);
    };

    // Delivered only when every line matches original ordered qty
    const isComplete = items.every((l) => newDeliveredFor(l.id) >= l.quantity);
    const newStatus = isComplete ? 'Delivered' : 'Partially Fulfilled';
    const now = new Date().toISOString();

    for (const fd of fulfillmentData) {
      const line = items.find((l) => l.id === fd.itemId);
      if (!line) continue;
      const acc = (line.quantityDelivered ?? 0) + fd.deliveredQuantity;
      const { error } = await supabase
        .from('order_line_items')
        .update({ quantity_delivered: acc, updated_at: now })
        .eq('id', fd.itemId);
      if (error) { alert('Failed to save line items: ' + error.message); return; }
    }

    const updatePayload: Record<string, unknown> = { status: newStatus, updated_at: now };
    if (isComplete) updatePayload.actual_delivery = now.slice(0, 10);

    const { data: ordMeta } = await supabase
      .from('orders')
      .select('order_date, payment_terms, actual_delivery, customer_id')
      .eq('id', orderId)
      .maybeSingle();

    let whCustomerTerms: string | null = null;
    if (ordMeta?.customer_id) {
      const { data: cr } = await supabase
        .from('customers')
        .select('payment_terms')
        .eq('id', ordMeta.customer_id)
        .maybeSingle();
      whCustomerTerms = typeof cr?.payment_terms === 'string' ? cr.payment_terms.trim() || null : null;
    }

    const mergedActualDeliveryWh = isComplete
      ? now.slice(0, 10)
      : ordMeta?.actual_delivery != null && String(ordMeta.actual_delivery).trim() !== ''
        ? String(ordMeta.actual_delivery).slice(0, 10)
        : null;

    const whPersistedDue = deriveOrderDueDateForPersistence({
      order_date: ordMeta?.order_date ?? null,
      actual_delivery: mergedActualDeliveryWh,
      payment_terms: ordMeta?.payment_terms ?? null,
      customer_payment_terms: whCustomerTerms,
    });
    if (whPersistedDue) updatePayload.due_date = whPersistedDue;

    const { error: ordErr } = await supabase.from('orders').update(updatePayload).eq('id', orderId);
    if (ordErr) { alert('Failed to record delivery: ' + ordErr.message); return; }

    if (proofImageUrls.length > 0) {
      const uploaderRole = role === 'Logistics' || role === 'Driver' ? 'Logistics' : 'Agent';
      const proofResult = await attachOrderDeliveryProofsAndNotify(orderId, proofImageUrls, {
        uploadedBy: actorLabel,
        uploadedByRole: uploaderRole,
        title: proofDetails?.title ?? null,
        notes: proofDetails?.notes ?? null,
        uploaderEmployeeId: employeeId,
      });
      if (!proofResult.ok) {
        throw new Error(`Delivery saved but proof files could not be stored: ${proofResult.error ?? 'Unknown error'}`);
      }
      addAuditLog(
        'Proof of Delivery',
        'Order',
        `Attached ${proofImageUrls.length} image(s) with delivery for order ${proofOrder.orderNumber}`,
      );
    }

    addAuditLog('Recorded Delivery', 'Order', `Order ${proofOrder.orderNumber} marked ${newStatus} from Warehouse`);

    // Update local state
    setWarehouseOrders((prev) =>
      prev
        .map((o) => {
          if (o.id !== orderId) return o;
          const updatedItems = o.items.map((l) => {
            const fd = fulfillmentData.find((f) => f.itemId === l.id);
            return fd ? { ...l, quantityDelivered: (l.quantityDelivered ?? 0) + fd.deliveredQuantity } : l;
          });
          return { ...o, status: newStatus, items: updatedItems };
        })
        .filter((o) => (WAREHOUSE_LOADING_TAB_STATUSES as readonly string[]).includes(o.status)),
    );

    setShowProofModal(false);
    setProofOrder(null);

    void notifyOrderDeliveryRecorded(orderId, {
      recordedBy: employeeName?.trim() || null,
    }).catch((notifyErr) => {
      console.warn('[WarehousePage] delivery recorded notification failed', notifyErr);
    });

    void tryCompleteTripsForDeliveredOrder(orderId).catch((err) => {
      if (import.meta.env.DEV) console.warn('[WarehousePage] trip auto-complete failed', err);
    });
  }, [proofOrder, addAuditLog, employeeName, session, role, employeeId]);
  // ─────────────────────────────────────────────────────────────────────────

  const finishedGoodsCategories = ['all', ...Array.from(new Set(finishedGoodsRows.map((item) => item.category)))];
  const safeCategoryFilter = categoryFilter !== 'all' && !finishedGoodsCategories.includes(categoryFilter)
    ? 'all'
    : categoryFilter;

  const filteredFinishedGoods = finishedGoodsRows.filter((item) => {
    const q = searchQuery.toLowerCase();
    const matchesSearch =
      item.name.toLowerCase().includes(q) ||
      item.productName.toLowerCase().includes(q) ||
      item.sku.toLowerCase().includes(q) ||
      item.variantSize.toLowerCase().includes(q);
    const matchesCategory = safeCategoryFilter === 'all' || item.category === safeCategoryFilter;
    const matchesStatus = statusFilter === 'all' || item.status === statusFilter;
    return matchesSearch && matchesCategory && matchesStatus;
  });

  const filteredRawMaterials = rawMaterialsRows.filter((item) => {
    const matchesSearch = item.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         item.code.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesCategory = categoryFilter === 'all' || item.category === categoryFilter;
    const matchesStatus = statusFilter === 'all' || item.status === statusFilter;
    return matchesSearch && matchesCategory && matchesStatus;
  });

  const rawMaterialsCategories = ['all', ...Array.from(new Set(rawMaterialsRows.map((item) => item.category)))];

  const [finishedSortKey, setFinishedSortKey] = useState<FinishedSortKey>('productName');
  const [finishedSortDir, setFinishedSortDir] = useState<'asc' | 'desc'>('asc');
  const [finishedTablePage, setFinishedTablePage] = useState(1);
  const [rawSortKey, setRawSortKey] = useState<RawSortKey>('name');
  const [rawSortDir, setRawSortDir] = useState<'asc' | 'desc'>('asc');
  const [rawTablePage, setRawTablePage] = useState(1);

  const stockStatusRank: Record<StockStatus, number> = { healthy: 0, warning: 1, critical: 2 };

  const sortedFinishedGoods = useMemo(() => {
    return [...filteredFinishedGoods].sort((a, b) => {
      let av: string | number;
      let bv: string | number;
      switch (finishedSortKey) {
        case 'productName':
          av = a.productName.toLowerCase();
          bv = b.productName.toLowerCase();
          break;
        case 'variantSize':
          av = a.variantSize.toLowerCase();
          bv = b.variantSize.toLowerCase();
          break;
        case 'category':
          av = a.category.toLowerCase();
          bv = b.category.toLowerCase();
          break;
        case 'currentStock':
          av = a.currentStock;
          bv = b.currentStock;
          break;
        case 'quota': {
          const da = Math.max(a.quota, 1);
          const db = Math.max(b.quota, 1);
          av = a.currentStock / da;
          bv = b.currentStock / db;
          break;
        }
        case 'status':
          av = stockStatusRank[a.status];
          bv = stockStatusRank[b.status];
          break;
        case 'lastRestocked':
          av = a.lastRestocked === '—' ? '' : a.lastRestocked;
          bv = b.lastRestocked === '—' ? '' : b.lastRestocked;
          break;
        default:
          av = a.productName.toLowerCase();
          bv = b.productName.toLowerCase();
      }
      if (typeof av === 'number' && typeof bv === 'number') {
        if (av < bv) return finishedSortDir === 'asc' ? -1 : 1;
        if (av > bv) return finishedSortDir === 'asc' ? 1 : -1;
        return 0;
      }
      const as = String(av);
      const bs = String(bv);
      if (as < bs) return finishedSortDir === 'asc' ? -1 : 1;
      if (as > bs) return finishedSortDir === 'asc' ? 1 : -1;
      return 0;
    });
  }, [filteredFinishedGoods, finishedSortKey, finishedSortDir]);

  const sortedRawMaterials = useMemo(() => {
    return [...filteredRawMaterials].sort((a, b) => {
      let av: string | number;
      let bv: string | number;
      switch (rawSortKey) {
        case 'name':
          av = a.name.toLowerCase();
          bv = b.name.toLowerCase();
          break;
        case 'category':
          av = a.category.toLowerCase();
          bv = b.category.toLowerCase();
          break;
        case 'currentStock':
          av = a.currentStock;
          bv = b.currentStock;
          break;
        case 'status':
          av = stockStatusRank[a.status];
          bv = stockStatusRank[b.status];
          break;
        case 'lastRestocked':
          av = a.lastRestocked === '—' ? '' : a.lastRestocked;
          bv = b.lastRestocked === '—' ? '' : b.lastRestocked;
          break;
        default:
          av = a.name.toLowerCase();
          bv = b.name.toLowerCase();
      }
      if (typeof av === 'number' && typeof bv === 'number') {
        if (av < bv) return rawSortDir === 'asc' ? -1 : 1;
        if (av > bv) return rawSortDir === 'asc' ? 1 : -1;
        return 0;
      }
      const as = String(av);
      const bs = String(bv);
      if (as < bs) return rawSortDir === 'asc' ? -1 : 1;
      if (as > bs) return rawSortDir === 'asc' ? 1 : -1;
      return 0;
    });
  }, [filteredRawMaterials, rawSortKey, rawSortDir]);

  const finishedTotalListPages = Math.max(1, Math.ceil(sortedFinishedGoods.length / TABLE_PAGE_SIZE) || 1);
  const pagedFinishedGoods = useMemo(() => {
    const p = Math.min(finishedTablePage, finishedTotalListPages);
    const start = (p - 1) * TABLE_PAGE_SIZE;
    return sortedFinishedGoods.slice(start, start + TABLE_PAGE_SIZE);
  }, [sortedFinishedGoods, finishedTablePage, finishedTotalListPages]);

  const rawTotalListPages = Math.max(1, Math.ceil(sortedRawMaterials.length / TABLE_PAGE_SIZE) || 1);
  const pagedRawMaterials = useMemo(() => {
    const p = Math.min(rawTablePage, rawTotalListPages);
    const start = (p - 1) * TABLE_PAGE_SIZE;
    return sortedRawMaterials.slice(start, start + TABLE_PAGE_SIZE);
  }, [sortedRawMaterials, rawTablePage, rawTotalListPages]);

  useEffect(() => {
    if (finishedTablePage > finishedTotalListPages) setFinishedTablePage(finishedTotalListPages);
  }, [finishedTablePage, finishedTotalListPages]);

  useEffect(() => {
    if (rawTablePage > rawTotalListPages) setRawTablePage(rawTotalListPages);
  }, [rawTablePage, rawTotalListPages]);

  useEffect(() => {
    setFinishedTablePage(1);
    setRawTablePage(1);
  }, [searchQuery, categoryFilter, statusFilter, branch, viewMode, finishedSortKey, finishedSortDir, rawSortKey, rawSortDir]);

  useEffect(() => {
    setPrSchedulePage(1);
    setPoSchedulePage(1);
  }, [scheduleSearch, scheduleStatusFilter, schedulePeriodKind, scheduleCustomStart, scheduleCustomEnd, requestType, prScheduleSortKey, prScheduleSortDir, poScheduleSortKey, poScheduleSortDir]);

  const schedulePeriodQuery = useMemo(
    () => resolveDatePeriodQuery(schedulePeriodKind, scheduleCustomStart, scheduleCustomEnd),
    [schedulePeriodKind, scheduleCustomStart, scheduleCustomEnd],
  );

  const maxScheduleCustomDate = useMemo(() => todayIsoLocal(), []);

  const draftScheduleCustomInvalid = Boolean(
    draftScheduleCustomStart && draftScheduleCustomEnd && draftScheduleCustomStart > draftScheduleCustomEnd,
  );

  const openSchedulePeriodModal = () => {
    setDraftSchedulePeriodKind(schedulePeriodKind);
    setDraftScheduleCustomStart(scheduleCustomStart);
    setDraftScheduleCustomEnd(scheduleCustomEnd);
    setSchedulePeriodModalOpen(true);
  };

  const handleSchedulePeriodChange = (kind: DatePeriodKind) => {
    setSchedulePeriodKind(kind);
    if (kind === 'custom') {
      const t = new Date();
      const iso = todayIsoLocal();
      const start = `${t.getFullYear()}-${String(t.getMonth() + 1).padStart(2, '0')}-01`;
      setScheduleCustomStart(start);
      setScheduleCustomEnd(iso);
    }
  };

  const handleScheduleModalPresetPick = (kind: DatePeriodKind) => {
    if (kind !== 'custom') {
      handleSchedulePeriodChange(kind);
      setSchedulePeriodModalOpen(false);
      return;
    }
    setDraftSchedulePeriodKind('custom');
    const t = new Date();
    const iso = todayIsoLocal();
    const start = `${t.getFullYear()}-${String(t.getMonth() + 1).padStart(2, '0')}-01`;
    setDraftScheduleCustomStart((prev) => prev || scheduleCustomStart || start);
    setDraftScheduleCustomEnd((prev) => prev || scheduleCustomEnd || iso);
  };

  const applyScheduleModalCustomRange = () => {
    setSchedulePeriodKind('custom');
    setScheduleCustomStart(draftScheduleCustomStart);
    setScheduleCustomEnd(draftScheduleCustomEnd);
    setSchedulePeriodModalOpen(false);
  };

  useEffect(() => {
    if (!schedulePeriodModalOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setSchedulePeriodModalOpen(false);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [schedulePeriodModalOpen]);

  const filteredSchedulePr = useMemo(() => {
    const q = scheduleSearch.trim().toLowerCase();
    return schedulePrLines.filter((r) => {
      const matchesDate =
        schedulePeriodQuery.invalid ||
        inDatePeriodRange(r.requestDateIso, schedulePeriodQuery.from, schedulePeriodQuery.to);
      const matchesSearch =
        !q ||
        r.productName.toLowerCase().includes(q) ||
        r.productSku.toLowerCase().includes(q) ||
        r.prNumber.toLowerCase().includes(q) ||
        r.requestedBy.toLowerCase().includes(q);
      const matchesStatus = scheduleStatusFilter === '' || r.status === scheduleStatusFilter;
      return matchesDate && matchesSearch && matchesStatus;
    });
  }, [schedulePrLines, scheduleSearch, scheduleStatusFilter, schedulePeriodQuery]);

  const filteredSchedulePo = useMemo(() => {
    const q = scheduleSearch.trim().toLowerCase();
    return schedulePoLines.filter((r) => {
      const matchesDate =
        schedulePeriodQuery.invalid ||
        inDatePeriodRange(r.orderDateIso, schedulePeriodQuery.from, schedulePeriodQuery.to);
      const matchesSearch =
        !q ||
        r.materialName.toLowerCase().includes(q) ||
        r.materialCode.toLowerCase().includes(q) ||
        r.poNumber.toLowerCase().includes(q) ||
        r.supplier.toLowerCase().includes(q) ||
        r.requestedBy.toLowerCase().includes(q);
      const matchesStatus = scheduleStatusFilter === '' || r.status === scheduleStatusFilter;
      return matchesDate && matchesSearch && matchesStatus;
    });
  }, [schedulePoLines, scheduleSearch, scheduleStatusFilter, schedulePeriodQuery]);

  const schedulePrStatusOptions = useMemo(() => {
    const s = new Set(schedulePrLines.map((r) => r.status).filter(Boolean));
    return Array.from(s).sort((a, b) => a.localeCompare(b));
  }, [schedulePrLines]);

  const schedulePoStatusOptions = useMemo(() => {
    const s = new Set(schedulePoLines.map((r) => r.status).filter(Boolean));
    return Array.from(s).sort((a, b) => a.localeCompare(b));
  }, [schedulePoLines]);

  const prScheduleStats = useMemo(() => {
    const rows = filteredSchedulePr;
    return {
      total: rows.length,
      pending: rows.filter((r) => r.status === 'Draft' || r.status === 'Requested').length,
      approved: rows.filter((r) => r.status === 'Accepted').length,
      inProgress: rows.filter((r) => r.status === 'In Progress').length,
      completed: rows.filter((r) => r.status === 'Completed').length,
    };
  }, [filteredSchedulePr]);

  const poScheduleStats = useMemo(() => {
    const rows = filteredSchedulePo;
    return {
      total: rows.length,
      pending: rows.filter((r) => r.status === 'Draft' || r.status === 'Requested').length,
      approved: rows.filter((r) =>
        ['Accepted', 'Sent', 'Confirmed'].includes(r.status),
      ).length,
      inProgress: rows.filter((r) => r.status === 'Partially Received' || r.status === 'Received').length,
      completed: rows.filter((r) => r.status === 'Completed').length,
    };
  }, [filteredSchedulePo]);

  const sortedSchedulePr = useMemo(() => {
    return [...filteredSchedulePr].sort((a, b) => {
      let av: string | number;
      let bv: string | number;
      switch (prScheduleSortKey) {
        case 'productName':
          av = a.productName.toLowerCase();
          bv = b.productName.toLowerCase();
          break;
        case 'productSku':
          av = a.productSku.toLowerCase();
          bv = b.productSku.toLowerCase();
          break;
        case 'quantity':
          av = a.quantity;
          bv = b.quantity;
          break;
        case 'requestDateIso':
          av = a.requestDateIso;
          bv = b.requestDateIso;
          break;
        case 'expectedCompletionIso':
          av = a.expectedCompletionIso ?? '';
          bv = b.expectedCompletionIso ?? '';
          break;
        case 'status':
          av = a.status;
          bv = b.status;
          break;
        case 'requestedBy':
          av = a.requestedBy.toLowerCase();
          bv = b.requestedBy.toLowerCase();
          break;
        default:
          av = a.requestDateIso;
          bv = b.requestDateIso;
      }
      if (typeof av === 'number' && typeof bv === 'number') {
        if (av < bv) return prScheduleSortDir === 'asc' ? -1 : 1;
        if (av > bv) return prScheduleSortDir === 'asc' ? 1 : -1;
        return 0;
      }
      const as = String(av);
      const bs = String(bv);
      if (as < bs) return prScheduleSortDir === 'asc' ? -1 : 1;
      if (as > bs) return prScheduleSortDir === 'asc' ? 1 : -1;
      return 0;
    });
  }, [filteredSchedulePr, prScheduleSortKey, prScheduleSortDir]);

  const sortedSchedulePo = useMemo(() => {
    return [...filteredSchedulePo].sort((a, b) => {
      let av: string | number;
      let bv: string | number;
      switch (poScheduleSortKey) {
        case 'materialName':
          av = a.materialName.toLowerCase();
          bv = b.materialName.toLowerCase();
          break;
        case 'materialCode':
          av = a.materialCode.toLowerCase();
          bv = b.materialCode.toLowerCase();
          break;
        case 'quantity':
          av = a.quantity;
          bv = b.quantity;
          break;
        case 'supplier':
          av = a.supplier.toLowerCase();
          bv = b.supplier.toLowerCase();
          break;
        case 'requestedDeliveryFmt':
          av = a.requestedDeliveryFmt === '—' ? '' : a.requestedDeliveryFmt;
          bv = b.requestedDeliveryFmt === '—' ? '' : b.requestedDeliveryFmt;
          break;
        case 'estimatedArrivalFmt':
          av = a.estimatedArrivalFmt === '—' ? '' : a.estimatedArrivalFmt;
          bv = b.estimatedArrivalFmt === '—' ? '' : b.estimatedArrivalFmt;
          break;
        case 'status':
          av = a.status;
          bv = b.status;
          break;
        case 'requestedBy':
          av = a.requestedBy.toLowerCase();
          bv = b.requestedBy.toLowerCase();
          break;
        case 'orderDateIso':
          av = a.orderDateIso;
          bv = b.orderDateIso;
          break;
        default:
          av = a.orderDateIso;
          bv = b.orderDateIso;
      }
      if (typeof av === 'number' && typeof bv === 'number') {
        if (av < bv) return poScheduleSortDir === 'asc' ? -1 : 1;
        if (av > bv) return poScheduleSortDir === 'asc' ? 1 : -1;
        return 0;
      }
      const as = String(av);
      const bs = String(bv);
      if (as < bs) return poScheduleSortDir === 'asc' ? -1 : 1;
      if (as > bs) return poScheduleSortDir === 'asc' ? 1 : -1;
      return 0;
    });
  }, [filteredSchedulePo, poScheduleSortKey, poScheduleSortDir]);

  const prScheduleTotalPages = Math.max(1, Math.ceil(sortedSchedulePr.length / TABLE_PAGE_SIZE) || 1);
  const pagedSchedulePr = useMemo(() => {
    const p = Math.min(prSchedulePage, prScheduleTotalPages);
    const start = (p - 1) * TABLE_PAGE_SIZE;
    return sortedSchedulePr.slice(start, start + TABLE_PAGE_SIZE);
  }, [sortedSchedulePr, prSchedulePage, prScheduleTotalPages]);

  const poScheduleTotalPages = Math.max(1, Math.ceil(sortedSchedulePo.length / TABLE_PAGE_SIZE) || 1);
  const pagedSchedulePo = useMemo(() => {
    const p = Math.min(poSchedulePage, poScheduleTotalPages);
    const start = (p - 1) * TABLE_PAGE_SIZE;
    return sortedSchedulePo.slice(start, start + TABLE_PAGE_SIZE);
  }, [sortedSchedulePo, poSchedulePage, poScheduleTotalPages]);

  useEffect(() => {
    if (prSchedulePage > prScheduleTotalPages) setPrSchedulePage(prScheduleTotalPages);
  }, [prSchedulePage, prScheduleTotalPages]);

  useEffect(() => {
    if (poSchedulePage > poScheduleTotalPages) setPoSchedulePage(poScheduleTotalPages);
  }, [poSchedulePage, poScheduleTotalPages]);

  const openOrdersCalendar = () => {
    const t = new Date();
    setOrdersCalYear(t.getFullYear());
    setOrdersCalMonth(t.getMonth());
    setOrdersCalSelectedKey(dateKeyLocalFromDate(t));
    setOrdersCalOpen(true);
    void fetchOrdersCalendarEvents();
  };

  const shiftOrdersCalMonth = (delta: number) => {
    const d = new Date(ordersCalYear, ordersCalMonth + delta, 1);
    setOrdersCalYear(d.getFullYear());
    setOrdersCalMonth(d.getMonth());
  };

  // Group orders calendar events by dateKey
  const ordersCalByDateKey = useMemo(() => {
    const m: Record<string, OrderDeliveryCalEvent[]> = {};
    for (const ev of ordersCalEvents) {
      if (!m[ev.dateKey]) m[ev.dateKey] = [];
      m[ev.dateKey].push(ev);
    }
    return m;
  }, [ordersCalEvents]);

  const tabs = [
    { id: 'inventory' as TabType, label: 'Inventory', icon: Package },
    { id: 'requests' as TabType, label: 'Requests & Schedule', icon: FileText },
    { id: 'orders' as TabType, label: 'Orders & Loading', icon: Truck },
    { id: 'movements' as TabType, label: 'Movements', icon: History }
  ];

  const warehouseHeaderNavLinkClass =
    'inline-flex items-center justify-center gap-2 font-medium transition-colors rounded-lg border border-gray-300 text-gray-700 hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-gray-400 focus:ring-offset-2 h-8 px-3 text-xs';
  const canOpenPrScheduleLinks = productionRequestPerms.pageAccess;
  const canOpenPoScheduleLinks = purchaseOrderPerms.pageAccess;

  if (!warehousePerms.pageAccess) {
    return <ModuleAccessDenied moduleName="Warehouse" />;
  }

  return (
    <div className="min-h-screen bg-gray-50 w-full max-w-full overflow-x-hidden">
      {/* Header */}
      <div className="bg-white border-b border-gray-200 w-full max-w-full">
        <div className="px-4 md:px-6 py-4 w-full max-w-full">
          <div className="flex flex-col gap-3 min-[701px]:flex-row min-[701px]:items-start min-[701px]:gap-4 min-[1201px]:items-center">
            <div className="min-w-0 shrink-0">
              <h1 className="text-xl md:text-2xl font-bold text-gray-900">Warehouse Management</h1>
              <p className="text-sm text-gray-600 mt-1">Track inventory, manage requests, and coordinate logistics</p>
            </div>
            <div className="flex w-full flex-wrap justify-end gap-2 min-[701px]:ml-auto min-[701px]:w-auto min-[701px]:min-w-0 min-[701px]:shrink max-[1200px]:min-[701px]:flex-col max-[1200px]:min-[701px]:items-end min-[1201px]:flex-row min-[1201px]:items-center">
              <div className="flex flex-wrap justify-end gap-2 min-[1201px]:contents">
                {(productionRequestPerms.pageAccess || productionRequestPerms.creation) && (
                <Link to="/production-requests" className={warehouseHeaderNavLinkClass}>
                  <Factory className="h-4 w-4" />
                  Production requests
                </Link>
                )}
                {(purchaseOrderPerms.pageAccess || purchaseOrderPerms.creation) && (
                <Link to="/purchase-orders" className={warehouseHeaderNavLinkClass}>
                  <ShoppingCart className="h-4 w-4" />
                  Purchase orders
                </Link>
                )}
              </div>
              {(interBranchRequestPerms.pageAccess || interBranchRequestPerms.creation) && (
              <Link to="/inter-branch-requests" className={warehouseHeaderNavLinkClass}>
                <GitBranch className="h-4 w-4" />
                Inter-Branch
              </Link>
              )}
            </div>
          </div>
        </div>

        {/* Tabs — 2×2 grid below 769px; single row at 769px+ */}
        <div className="px-4 md:px-6 w-full max-w-full">
          <div className="grid grid-cols-2 gap-x-2 gap-y-1 border-b border-gray-200 min-[769px]:flex min-[769px]:flex-nowrap min-[769px]:gap-4">
            {tabs.map(tab => {
              const Icon = tab.icon;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setActiveTab(tab.id)}
                  className={`flex items-center justify-center min-[769px]:justify-start gap-2 px-3 min-[769px]:px-4 py-3 border-b-2 transition-colors whitespace-nowrap min-w-0 ${
                    activeTab === tab.id
                      ? 'border-blue-600 text-blue-600'
                      : 'border-transparent text-gray-600 hover:text-gray-900'
                  }`}
                >
                  <Icon className="w-4 h-4 shrink-0" />
                  <span className="font-medium text-sm min-[769px]:text-base truncate">{tab.label}</span>
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Content */}
      <div className="p-4 md:p-6 w-full max-w-full overflow-x-hidden">
        {activeTab === 'inventory' && (
          <div className="space-y-4">
            {/* Controls */}
            <div className="bg-white rounded-lg border border-gray-200 p-4">
              <div className="flex flex-wrap items-center gap-x-3 gap-y-3 mb-4">
                {/* View Mode Toggle */}
                <div className="flex bg-gray-100 rounded-lg p-1 w-full sm:w-auto shrink-0">
                  <button
                    onClick={() => setViewMode('finished')}
                    className={`flex-1 sm:flex-none px-3 md:px-4 py-2 rounded-md text-xs sm:text-sm font-medium transition-colors ${
                      viewMode === 'finished'
                        ? 'bg-white text-gray-900 shadow-sm'
                        : 'text-gray-600 hover:text-gray-900'
                    }`}
                  >
                    Finished Goods
                  </button>
                  <button
                    onClick={() => setViewMode('raw')}
                    className={`flex-1 sm:flex-none px-3 md:px-4 py-2 rounded-md text-xs sm:text-sm font-medium transition-colors ${
                      viewMode === 'raw'
                        ? 'bg-white text-gray-900 shadow-sm'
                        : 'text-gray-600 hover:text-gray-900'
                    }`}
                  >
                    Raw Materials
                  </button>
                </div>

                {/* Search — grows until filters need their own row */}
                <div className="relative flex-1 min-w-[12rem] basis-[min(100%,20rem)] sm:basis-auto sm:min-w-[16rem]">
                  <Search className="w-4 h-4 absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" />
                  <input
                    type="text"
                    placeholder="Search by name or code..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>

                {/* Category, status, sort — 2×2 below 1201px; single row when wide enough */}
                <div className="grid grid-cols-2 gap-3 w-full basis-full min-[1201px]:flex min-[1201px]:flex-nowrap min-[1201px]:w-auto min-[1201px]:basis-auto min-[1201px]:ml-auto items-center">
                  <select
                    value={viewMode === 'finished' ? safeCategoryFilter : categoryFilter}
                    onChange={(e) => setCategoryFilter(e.target.value)}
                    className="w-full min-w-0 min-[1201px]:w-auto border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white"
                  >
                    {(viewMode === 'finished' ? finishedGoodsCategories : rawMaterialsCategories).map(cat => (
                      <option key={cat} value={cat}>
                        {cat === 'all' ? 'All Categories' : cat}
                      </option>
                    ))}
                  </select>

                  <select
                    value={statusFilter}
                    onChange={(e) => setStatusFilter(e.target.value as StockStatus | 'all')}
                    className="w-full min-w-0 min-[1201px]:w-auto border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white"
                  >
                    <option value="all">All Status</option>
                    <option value="healthy">Healthy</option>
                    <option value="warning">Low Stock</option>
                    <option value="critical">Critical</option>
                  </select>

                  <div className="relative w-full min-w-0 min-[1201px]:w-auto min-[1201px]:min-w-[13.5rem]">
                    <ArrowUpDown className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400 pointer-events-none" />
                    {viewMode === 'finished' ? (
                      <select
                        aria-label="Sort finished goods by"
                        value={finishedSortKey}
                        onChange={(e) => setFinishedSortKey(e.target.value as FinishedSortKey)}
                        className="w-full pl-9 pr-3 py-2 text-sm text-gray-900 border border-gray-300 rounded-lg bg-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                      >
                        <option value="productName">Product</option>
                        <option value="variantSize">Size</option>
                        <option value="category">Category</option>
                        <option value="currentStock">Current Stock</option>
                        <option value="quota">Quota</option>
                        <option value="status">Status</option>
                        <option value="lastRestocked">Last Restocked</option>
                      </select>
                    ) : (
                      <select
                        aria-label="Sort raw materials by"
                        value={rawSortKey}
                        onChange={(e) => setRawSortKey(e.target.value as RawSortKey)}
                        className="w-full pl-9 pr-3 py-2 text-sm text-gray-900 border border-gray-300 rounded-lg bg-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                      >
                        <option value="name">Material Name</option>
                        <option value="category">Category</option>
                        <option value="currentStock">Current Stock</option>
                        <option value="status">Status</option>
                        <option value="lastRestocked">Last Restocked</option>
                      </select>
                    )}
                  </div>
                  <select
                    aria-label="Sort direction"
                    value={viewMode === 'finished' ? finishedSortDir : rawSortDir}
                    onChange={(e) => {
                      const dir = e.target.value as 'asc' | 'desc';
                      if (viewMode === 'finished') setFinishedSortDir(dir);
                      else setRawSortDir(dir);
                    }}
                    className="w-full min-w-0 min-[1201px]:w-auto text-sm text-gray-900 border border-gray-300 rounded-lg px-3 py-2 bg-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                  >
                    <option value="desc">Descending</option>
                    <option value="asc">Ascending</option>
                  </select>
                </div>
              </div>

              {/* Summary Stats */}
              <div className="grid grid-cols-2 md:grid-cols-4 gap-3 md:gap-4 pt-4 border-t border-gray-200 w-full">
                <div className="w-full">
                  <p className="text-sm text-gray-600">Total Items</p>
                  <p className="text-2xl font-bold text-gray-900">
                    {viewMode === 'finished' ? filteredFinishedGoods.length : filteredRawMaterials.length}
                  </p>
                </div>
                <div className="w-full">
                  <p className="text-sm text-gray-600">Healthy Stock</p>
                  <p className="text-2xl font-bold text-green-600">
                    {viewMode === 'finished' 
                      ? filteredFinishedGoods.filter(i => i.status === 'healthy').length
                      : filteredRawMaterials.filter(i => i.status === 'healthy').length
                    }
                  </p>
                </div>
                <div className="w-full">
                  <p className="text-sm text-gray-600">Low Stock</p>
                  <p className="text-2xl font-bold text-yellow-600">
                    {viewMode === 'finished' 
                      ? filteredFinishedGoods.filter(i => i.status === 'warning').length
                      : filteredRawMaterials.filter(i => i.status === 'warning').length
                    }
                  </p>
                </div>
                <div className="w-full">
                  <p className="text-sm text-gray-600">Critical</p>
                  <p className="text-2xl font-bold text-red-600">
                    {viewMode === 'finished' 
                      ? filteredFinishedGoods.filter(i => i.status === 'critical').length
                      : filteredRawMaterials.filter(i => i.status === 'critical').length
                    }
                  </p>
                </div>
              </div>
            </div>

            {/* Inventory cards */}
            {viewMode === 'finished' ? (
              <div className="bg-white rounded-lg border border-gray-200 overflow-hidden">
                <div className="p-4">
                  {inventoryLoading ? (
                    <div className="flex flex-col items-center justify-center py-16 text-gray-500">
                      <Loader2 className="w-8 h-8 animate-spin text-red-500" />
                      <p className="mt-2 text-sm">Loading inventory…</p>
                    </div>
                  ) : sortedFinishedGoods.length === 0 ? (
                    <div className="px-4 py-12 text-center text-sm text-gray-500">
                      No finished goods to show. Try another branch or filters.
                    </div>
                  ) : (
                    <div className="space-y-3">
                      {pagedFinishedGoods.map((item) => {
                        const quotaDenom = Math.max(item.quota, 1);
                        const pct = Math.min(100, Math.round((item.currentStock / quotaDenom) * 100));
                        const statusBadge = (
                          <span className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-medium border ${getStatusColor(item.status)}`}>
                            {getStatusIcon(item.status)}
                            {getStatusText(item.status)}
                          </span>
                        );
                        const productHref = finishedGoodProductHref(item.productId, item.categorySlug);
                        return (
                          <div
                            key={item.id}
                            className="relative rounded-xl border border-gray-200 bg-white p-4 transition-all hover:border-red-300 hover:shadow-sm focus-within:border-red-400 focus-within:ring-2 focus-within:ring-red-500/20"
                          >
                            <Link
                              to={productHref}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="absolute inset-0 z-0 rounded-xl outline-none"
                              aria-label={`Open product family ${item.productName}`}
                            />
                            <div className="relative z-10 pointer-events-none space-y-3">
                              <div className="flex flex-row items-start justify-between gap-3">
                                <div className="min-w-0 flex-1">
                                  <div className="font-semibold text-gray-900 truncate">{item.productName}</div>
                                  <div className="mt-0.5 flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs text-gray-500 max-[550px]:mt-1">
                                    {item.variantSize && item.variantSize !== '—' && (
                                      <>
                                        <span className="truncate">{item.variantSize}</span>
                                        <span aria-hidden className="text-gray-300">·</span>
                                      </>
                                    )}
                                    <Link
                                      to={productCategoryHref(item.categorySlug, item.category)}
                                      target="_blank"
                                      rel="noopener noreferrer"
                                      className="truncate text-blue-600 hover:text-blue-800 hover:underline pointer-events-auto"
                                    >
                                      {item.category}
                                    </Link>
                                  </div>
                                  <div className="mt-1 hidden max-[600px]:flex items-center gap-2 text-xs text-gray-500">
                                    <span className="text-[11px] font-medium uppercase tracking-wide text-gray-400">Quota</span>
                                    <div className="w-20 bg-gray-200 rounded-full h-2">
                                      <div className={`h-2 rounded-full ${quotaBarClass(pct)}`} style={{ width: `${pct}%` }} />
                                    </div>
                                    <span className="tabular-nums">{pct}%</span>
                                  </div>
                                </div>
                                <div className="flex flex-wrap items-center justify-end gap-1.5 shrink-0">
                                  {statusBadge}
                                </div>
                              </div>
                              <div className="grid gap-3 pt-3 border-t border-gray-100 grid-cols-3 max-[600px]:grid-cols-2 max-[400px]:grid-cols-1">
                                <WarehouseCardMeta label="Current Stock">
                                  <span className="font-semibold tabular-nums">
                                    {item.currentStock.toLocaleString()} {item.unit}
                                  </span>
                                </WarehouseCardMeta>
                                <div className="max-[600px]:hidden">
                                  <WarehouseCardMeta label="Quota">
                                    <div className="flex items-center gap-2">
                                      <div className="w-20 bg-gray-200 rounded-full h-2">
                                        <div className={`h-2 rounded-full ${quotaBarClass(pct)}`} style={{ width: `${pct}%` }} />
                                      </div>
                                      <span className="text-xs text-gray-500 tabular-nums">{pct}%</span>
                                    </div>
                                  </WarehouseCardMeta>
                                </div>
                                <WarehouseCardMeta label="Last Restocked">
                                  <span className="tabular-nums">{item.lastRestocked}</span>
                                </WarehouseCardMeta>
                              </div>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>
                {!inventoryLoading && sortedFinishedGoods.length > 0 && (
                  <TablePagination
                    page={finishedTablePage}
                    total={sortedFinishedGoods.length}
                    onPageChange={setFinishedTablePage}
                    className="flex-row items-center justify-between"
                  />
                )}
              </div>
            ) : (
              <div className="bg-white rounded-lg border border-gray-200 overflow-hidden">
                <div className="p-4">
                  {inventoryLoading ? (
                    <div className="flex flex-col items-center justify-center py-16 text-gray-500">
                      <Loader2 className="w-8 h-8 animate-spin text-red-500" />
                      <p className="mt-2 text-sm">Loading inventory…</p>
                    </div>
                  ) : sortedRawMaterials.length === 0 ? (
                    <div className="px-4 py-12 text-center text-sm text-gray-500">
                      No raw materials to show. Try another branch or filters.
                    </div>
                  ) : (
                    <div className="space-y-3">
                      {pagedRawMaterials.map((item) => {
                        const statusBadge = (
                          <span className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-medium border ${getStatusColor(item.status)}`}>
                            {getStatusIcon(item.status)}
                            {getStatusText(item.status)}
                          </span>
                        );
                        return (
                          <div
                            key={item.id}
                            className="relative rounded-xl border border-gray-200 bg-white p-4 transition-all hover:border-red-300 hover:shadow-sm focus-within:border-red-400 focus-within:ring-2 focus-within:ring-red-500/20"
                          >
                            <Link
                              to={`/materials/${item.id}`}
                              className="absolute inset-0 z-0 rounded-xl outline-none"
                              aria-label={`Open material ${item.name}`}
                            />
                            <div className="relative z-10 pointer-events-none space-y-3">
                              <div className="flex flex-row items-start justify-between gap-3">
                                <div className="min-w-0 flex-1">
                                  <div className="font-semibold text-gray-900 truncate">{item.name}</div>
                                  <div className="mt-0.5 flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs text-gray-500 max-[550px]:mt-1">
                                    <Link
                                      to={materialCategoryHref(item.categorySlug, item.category)}
                                      target="_blank"
                                      rel="noopener noreferrer"
                                      className="truncate text-blue-600 hover:text-blue-800 hover:underline pointer-events-auto"
                                    >
                                      {item.category}
                                    </Link>
                                  </div>
                                </div>
                                <div className="flex flex-wrap items-center justify-end gap-1.5 shrink-0">
                                  {statusBadge}
                                </div>
                              </div>
                              <div className="grid gap-3 pt-3 border-t border-gray-100 grid-cols-2 max-[400px]:grid-cols-1">
                                <WarehouseCardMeta label="Current Stock">
                                  <span className="font-semibold tabular-nums">
                                    {item.currentStock.toLocaleString()} {item.unit}
                                  </span>
                                </WarehouseCardMeta>
                                <WarehouseCardMeta label="Last Restocked">
                                  <span className="tabular-nums">{item.lastRestocked}</span>
                                </WarehouseCardMeta>
                              </div>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>
                {!inventoryLoading && sortedRawMaterials.length > 0 && (
                  <TablePagination
                    page={rawTablePage}
                    total={sortedRawMaterials.length}
                    onPageChange={setRawTablePage}
                    className="flex-row items-center justify-between"
                  />
                )}
              </div>
            )}
          </div>
        )}

        {activeTab === 'requests' && (
          <div className="space-y-4">
            <Card>
              <CardContent className="pt-6 space-y-4">
              {scheduleError && (
                <div className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-800">
                  {scheduleError}
                </div>
              )}

              <div className="flex flex-col sm:flex-row flex-wrap gap-3 items-stretch sm:items-center">
                <div className="relative flex-1 min-w-[200px]">
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                  <input
                    type="search"
                    placeholder="Search SKU, name, document #, requester, supplier…"
                    value={scheduleSearch}
                    onChange={(e) => setScheduleSearch(e.target.value)}
                    className="w-full pl-10 pr-3 py-2 border border-gray-200 rounded-lg text-sm focus:ring-2 focus:ring-red-500/20 focus:border-red-500"
                  />
                </div>
                <select
                  value={scheduleStatusFilter}
                  onChange={(e) => setScheduleStatusFilter(e.target.value)}
                  className="border border-gray-200 rounded-lg px-3 py-2 text-sm bg-white min-w-[160px]"
                >
                  <option value="">All statuses</option>
                  {(requestType === 'production' ? schedulePrStatusOptions : schedulePoStatusOptions).map((st) => (
                    <option key={st} value={st}>
                      {st}
                    </option>
                  ))}
                </select>
                <div className="relative min-w-0 flex-1 sm:flex-none sm:min-w-[13.5rem]">
                  <ArrowUpDown className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400 pointer-events-none" />
                  {requestType === 'production' ? (
                    <select
                      aria-label="Sort production requests by"
                      value={prScheduleSortKey}
                      onChange={(e) => setPrScheduleSortKey(e.target.value as PrScheduleSortKey)}
                      className="w-full pl-9 pr-3 py-2 text-sm text-gray-900 border border-gray-200 rounded-lg bg-white focus:ring-2 focus:ring-red-500/20 focus:border-red-500 outline-none"
                    >
                      <option value="requestDateIso">Request Date</option>
                      <option value="expectedCompletionIso">Est. Completion</option>
                      <option value="productName">Product</option>
                      <option value="productSku">SKU</option>
                      <option value="quantity">Quantity</option>
                      <option value="status">Status</option>
                      <option value="requestedBy">Requested By</option>
                    </select>
                  ) : (
                    <select
                      aria-label="Sort purchase orders by"
                      value={poScheduleSortKey}
                      onChange={(e) => setPoScheduleSortKey(e.target.value as PoScheduleSortKey)}
                      className="w-full pl-9 pr-3 py-2 text-sm text-gray-900 border border-gray-200 rounded-lg bg-white focus:ring-2 focus:ring-red-500/20 focus:border-red-500 outline-none"
                    >
                      <option value="orderDateIso">Order Date</option>
                      <option value="requestedDeliveryFmt">Req. Delivery</option>
                      <option value="estimatedArrivalFmt">Est. Arrival</option>
                      <option value="materialName">Material</option>
                      <option value="materialCode">SKU</option>
                      <option value="supplier">Supplier</option>
                      <option value="quantity">Quantity</option>
                      <option value="status">Status</option>
                      <option value="requestedBy">Requested By</option>
                    </select>
                  )}
                </div>
                <select
                  aria-label="Sort direction"
                  value={requestType === 'production' ? prScheduleSortDir : poScheduleSortDir}
                  onChange={(e) => {
                    const dir = e.target.value as 'asc' | 'desc';
                    if (requestType === 'production') setPrScheduleSortDir(dir);
                    else setPoScheduleSortDir(dir);
                  }}
                  className="text-sm text-gray-900 border border-gray-200 rounded-lg px-3 py-2 bg-white outline-none"
                >
                  <option value="desc">Descending</option>
                  <option value="asc">Ascending</option>
                </select>
                <Button
                  type="button"
                  variant="outline"
                  className="gap-2 border-gray-300 bg-white max-w-[18rem]"
                  aria-haspopup="dialog"
                  aria-expanded={schedulePeriodModalOpen}
                  aria-label="Choose schedule period"
                  onClick={openSchedulePeriodModal}
                >
                  <CalendarRange className="w-4 h-4 shrink-0 text-gray-600" aria-hidden />
                  <span className="truncate text-left text-sm font-normal">
                    {periodTriggerLabel(schedulePeriodKind, scheduleCustomStart, scheduleCustomEnd)}
                  </span>
                </Button>
              </div>

              <div className={`${STAT_KPI_GRID_CLASS} xl:grid-cols-5`}>
                <StatKpiCard
                  label="Total (lines)"
                  value={String(requestType === 'production' ? prScheduleStats.total : poScheduleStats.total)}
                  tone="blue"
                  icon={<ClipboardList />}
                  loading={scheduleLoading}
                />
                <StatKpiCard
                  label="Pending"
                  value={String(requestType === 'production' ? prScheduleStats.pending : poScheduleStats.pending)}
                  tone="amber"
                  icon={<Clock />}
                  loading={scheduleLoading}
                />
                <StatKpiCard
                  label="Approved / sent"
                  value={String(requestType === 'production' ? prScheduleStats.approved : poScheduleStats.approved)}
                  tone="indigo"
                  icon={<Send />}
                  loading={scheduleLoading}
                />
                <StatKpiCard
                  label="In progress"
                  value={String(requestType === 'production' ? prScheduleStats.inProgress : poScheduleStats.inProgress)}
                  tone="violet"
                  icon={<Activity />}
                  loading={scheduleLoading}
                />
                <StatKpiCard
                  label="Completed"
                  value={String(requestType === 'production' ? prScheduleStats.completed : poScheduleStats.completed)}
                  tone="emerald"
                  icon={<CheckCircle />}
                  loading={scheduleLoading}
                />
              </div>
              </CardContent>
            </Card>

            <WarehousePrPoCalendar
              branchId={warehouseBranchId}
              branchLabel={branch?.trim() || undefined}
              tab={requestType}
              onTabChange={setRequestType}
            />

            {requestType === 'production' && (
              <div className="bg-white rounded-lg border border-gray-200 overflow-hidden">
                <div className="p-4">
                  {scheduleLoading && sortedSchedulePr.length === 0 ? (
                    <div className="flex items-center justify-center py-16 gap-2 text-gray-500">
                      <Loader2 className="w-6 h-6 animate-spin text-gray-400" />
                      <span className="text-sm">Loading production schedule…</span>
                    </div>
                  ) : sortedSchedulePr.length === 0 ? (
                    <div className="px-4 py-12 text-center text-sm text-gray-500">
                      No production lines match your filters.
                    </div>
                  ) : (
                    <div className="space-y-3">
                      {pagedSchedulePr.map((row) => {
                        const statusBadge = (
                          <span className={`inline-flex items-center px-2.5 py-1 rounded-full text-xs font-medium border ${prScheduleBadgeClass(row.status)}`}>
                            {row.status}
                          </span>
                        );
                        return (
                          <div
                            key={row.rowKey}
                            className={`relative rounded-xl border border-gray-200 bg-white p-4 transition-all ${
                              canOpenPrScheduleLinks
                                ? 'hover:border-red-300 hover:shadow-sm focus-within:border-red-400 focus-within:ring-2 focus-within:ring-red-500/20'
                                : ''
                            }`}
                          >
                            {canOpenPrScheduleLinks && (
                              <Link
                                to={`/production-requests/${row.prId}`}
                                className="absolute inset-0 z-0 rounded-xl outline-none"
                                aria-label={`Open production request for ${row.productName}`}
                              />
                            )}
                            <div className="relative z-10 pointer-events-none space-y-3">
                              <div className="flex flex-row items-start justify-between gap-3">
                                <div className="min-w-0 flex-1">
                                  <div className="font-semibold text-gray-900 truncate">{row.productName}</div>
                                  <div className="mt-0.5 flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs text-gray-500 max-[550px]:mt-1">
                                    <span className="truncate">{row.productSku || '—'}</span>
                                    <span aria-hidden className="text-gray-300">·</span>
                                    <span className="truncate">{row.requestedBy}</span>
                                  </div>
                                  <div className="mt-1 hidden max-[600px]:flex items-center gap-1.5 text-xs text-gray-500">
                                    <span className="text-[11px] font-medium uppercase tracking-wide text-gray-400">Qty</span>
                                    <span className="font-semibold tabular-nums text-gray-900">
                                      {row.quantity.toLocaleString()} {row.unit}
                                    </span>
                                  </div>
                                </div>
                                <div className="flex flex-wrap items-center justify-end gap-1.5 shrink-0">
                                  {statusBadge}
                                </div>
                              </div>
                              <div className="grid gap-3 pt-3 border-t border-gray-100 grid-cols-3 max-[600px]:grid-cols-2 max-[400px]:grid-cols-1">
                                <div className="hidden max-[400px]:block min-w-0">
                                  <WarehouseCardMeta label="Dates">
                                    <div className="space-y-2">
                                      <div>
                                        <div className="text-xs text-gray-500">Request</div>
                                        <span className="tabular-nums">{row.requestDateFmt}</span>
                                      </div>
                                      <div>
                                        <div className="text-xs text-gray-500">Est. completion</div>
                                        <span className="tabular-nums">{row.expectedCompletionFmt}</span>
                                      </div>
                                    </div>
                                  </WarehouseCardMeta>
                                </div>
                                <div className="max-[400px]:hidden">
                                  <WarehouseCardMeta label="Request Date">
                                    <span className="tabular-nums">{row.requestDateFmt}</span>
                                  </WarehouseCardMeta>
                                </div>
                                <div className="max-[400px]:hidden">
                                  <WarehouseCardMeta label="Est. Completion">
                                    <span className="tabular-nums">{row.expectedCompletionFmt}</span>
                                  </WarehouseCardMeta>
                                </div>
                                <div className="max-[600px]:hidden">
                                  <WarehouseCardMeta label="Qty">
                                    <span className="font-semibold tabular-nums">
                                      {row.quantity.toLocaleString()} {row.unit}
                                    </span>
                                  </WarehouseCardMeta>
                                </div>
                              </div>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>
                {!scheduleLoading && sortedSchedulePr.length > 0 && (
                  <TablePagination
                    page={prSchedulePage}
                    total={sortedSchedulePr.length}
                    onPageChange={setPrSchedulePage}
                    className="flex-row items-center justify-between"
                  />
                )}
              </div>
            )}

            {requestType === 'purchase' && (
              <div className="bg-white rounded-lg border border-gray-200 overflow-hidden">
                <div className="p-4">
                  {scheduleLoading && sortedSchedulePo.length === 0 ? (
                    <div className="flex items-center justify-center py-16 gap-2 text-gray-500">
                      <Loader2 className="w-6 h-6 animate-spin text-gray-400" />
                      <span className="text-sm">Loading purchase schedule…</span>
                    </div>
                  ) : sortedSchedulePo.length === 0 ? (
                    <div className="px-4 py-12 text-center text-sm text-gray-500">
                      No purchase lines match your filters.
                    </div>
                  ) : (
                    <div className="space-y-3">
                      {pagedSchedulePo.map((row) => {
                        const statusBadge = (
                          <span className={`inline-flex items-center px-2.5 py-1 rounded-full text-xs font-medium border ${poScheduleBadgeClass(row.status)}`}>
                            {row.status}
                          </span>
                        );
                        return (
                          <div
                            key={row.rowKey}
                            className={`relative rounded-xl border border-gray-200 bg-white p-4 transition-all ${
                              canOpenPoScheduleLinks
                                ? 'hover:border-red-300 hover:shadow-sm focus-within:border-red-400 focus-within:ring-2 focus-within:ring-red-500/20'
                                : ''
                            }`}
                          >
                            {canOpenPoScheduleLinks && (
                              <Link
                                to={`/purchase-orders/${row.poId}`}
                                className="absolute inset-0 z-0 rounded-xl outline-none"
                                aria-label={`Open purchase order for ${row.materialName}`}
                              />
                            )}
                            <div className="relative z-10 pointer-events-none space-y-3">
                              <div className="flex flex-row items-start justify-between gap-3">
                                <div className="min-w-0 flex-1">
                                  <div className="font-semibold text-gray-900 truncate">{row.materialName}</div>
                                  <div className="mt-0.5 flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs text-gray-500 max-[550px]:mt-1">
                                    <span className="truncate">{row.materialCode || '—'}</span>
                                    <span aria-hidden className="text-gray-300">·</span>
                                    <span className="truncate">{row.supplier}</span>
                                  </div>
                                  <div className="mt-1 hidden max-[600px]:flex items-center gap-1.5 text-xs text-gray-500">
                                    <span className="text-[11px] font-medium uppercase tracking-wide text-gray-400">Qty</span>
                                    <span className="font-semibold tabular-nums text-gray-900">
                                      {row.quantity.toLocaleString()} {row.unit}
                                    </span>
                                  </div>
                                </div>
                                <div className="flex flex-wrap items-center justify-end gap-1.5 shrink-0">
                                  {statusBadge}
                                </div>
                              </div>
                              <div className="grid gap-3 pt-3 border-t border-gray-100 grid-cols-4 max-[700px]:grid-cols-3 max-[500px]:grid-cols-2">
                                <WarehouseCardMeta label="Order Date">
                                  <span className="tabular-nums">{fmtScheduleDate(row.orderDateIso)}</span>
                                </WarehouseCardMeta>
                                <WarehouseCardMeta label="Req. Delivery">
                                  <span className="tabular-nums">{row.requestedDeliveryFmt}</span>
                                </WarehouseCardMeta>
                                <WarehouseCardMeta label="Est. Arrival">
                                  <span className="tabular-nums">{row.estimatedArrivalFmt}</span>
                                </WarehouseCardMeta>
                                <div className="max-[600px]:hidden">
                                  <WarehouseCardMeta label="Qty">
                                    <span className="font-semibold tabular-nums">
                                      {row.quantity.toLocaleString()} {row.unit}
                                    </span>
                                  </WarehouseCardMeta>
                                </div>
                              </div>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>
                {!scheduleLoading && sortedSchedulePo.length > 0 && (
                  <TablePagination
                    page={poSchedulePage}
                    total={sortedSchedulePo.length}
                    onPageChange={setPoSchedulePage}
                    className="flex-row items-center justify-between"
                  />
                )}
              </div>
            )}
          </div>
        )}

        {activeTab === 'orders' && (
          <div className="space-y-6">
            <div
              className={`flex flex-wrap items-center gap-3 w-full ${
                approvedAwaitingTripAssignment > 0 ? '' : 'justify-end'
              }`}
            >
              {approvedAwaitingTripAssignment > 0 && (
                <div
                  role="status"
                  className="m-0 text-sm text-amber-800 bg-amber-50 border border-amber-200 rounded-lg px-3 min-h-10 min-w-0 mr-auto max-w-xl flex items-center"
                >
                  {approvedAwaitingTripAssignment === 1
                    ? '1 order is approved and waiting for a scheduled trip.'
                    : `${approvedAwaitingTripAssignment} orders are approved and waiting for a scheduled trip.`}
                </div>
              )}
              <button
                type="button"
                onClick={openOrdersCalendar}
                className="inline-flex items-center justify-center gap-2 px-4 min-h-10 border border-gray-200 rounded-lg text-sm font-medium hover:bg-gray-50 bg-white shadow-sm shrink-0"
              >
                <Calendar className="w-4 h-4 text-blue-600" />
                View Delivery Calendar
                {ordersCalLoading && <Loader2 className="w-3.5 h-3.5 animate-spin text-gray-400" />}
              </button>
            </div>

            {/* Header with Stats */}
            <div className="grid grid-cols-1 min-[501px]:grid-cols-2 lg:grid-cols-4 gap-3 md:gap-4">
              <StatKpiCard
                label="Waiting to be scheduled"
                value={String(warehouseLoadingStats.awaitingSchedule)}
                tone="amber"
                icon={<Clock />}
                sub="On a trip below — approved, not yet scheduled to load"
              />
              <StatKpiCard
                label="Ready to load"
                value={String(warehouseLoadingStats.readyToLoad)}
                tone="blue"
                icon={<Package />}
                sub="Scheduled — not yet loading"
              />
              <StatKpiCard
                label="Ready to depart"
                value={String(warehouseLoadingStats.readyToDepart)}
                tone="emerald"
                icon={<CheckCircle />}
                sub="Cleared — release when dispatch departs"
              />
              <StatKpiCard
                label="Stock issues"
                value={String(warehouseLoadingStats.stockIssues)}
                tone="rose"
                icon={<AlertTriangle />}
                sub="Short vs remaining to ship"
              />
            </div>

            {/* Orders — live from DB */}
            <div className="bg-white rounded-lg border border-gray-200">
              <div className="p-4 border-b border-gray-200 flex flex-wrap items-center gap-3">
                <h3 className="text-lg font-semibold text-gray-900 flex items-center gap-2 mr-auto">
                  <Truck className="w-5 h-5 text-blue-600 shrink-0" aria-hidden />
                  Ongoing Trips
                </h3>
                {/* Filter toggle */}
                <div className="flex items-center rounded-lg border border-gray-200 overflow-hidden text-xs font-medium">
                  <button
                    type="button"
                    onClick={() => setTripActionFilter('all')}
                    className={`px-3 py-1.5 transition-colors ${
                      tripActionFilter === 'all'
                        ? 'bg-blue-600 text-white'
                        : 'bg-white text-gray-600 hover:bg-gray-50'
                    }`}
                  >
                    All trips
                  </button>
                  <button
                    type="button"
                    onClick={() => setTripActionFilter('pending')}
                    className={`px-3 py-1.5 border-l border-gray-200 transition-colors ${
                      tripActionFilter === 'pending'
                        ? 'bg-blue-600 text-white'
                        : 'bg-white text-gray-600 hover:bg-gray-50'
                    }`}
                  >
                    Needs loading
                  </button>
                </div>
                <div className="flex items-center gap-2">
                  {warehouseOrdersLoading && <Loader2 className="w-4 h-4 animate-spin text-gray-400" />}
                  <button
                    type="button"
                    onClick={() => {
                      void fetchWarehouseOrders();
                      void fetchPastTrips();
                    }}
                    className="inline-flex items-center gap-1 px-2 py-1 text-xs text-gray-500 hover:text-gray-700 border border-gray-200 rounded hover:bg-gray-50 transition-colors"
                  >
                    <RefreshCw className="w-3 h-3" />
                    Refresh
                  </button>
                </div>
              </div>

              {warehouseOrdersLoading ? (
                <div className="py-12 text-center text-gray-500">
                  <Loader2 className="w-8 h-8 mx-auto mb-2 animate-spin text-gray-400" />
                  <p className="text-sm">Loading orders…</p>
                </div>
              ) : warehouseOrders.length === 0 ? (
                <div className="py-12 text-center text-gray-400 px-4">
                  <Package className="w-10 h-10 mx-auto mb-2 text-gray-300" />
                  <p className="text-sm font-medium text-gray-700">No orders in the loading pipeline</p>
                  <p className="text-xs mt-2 text-gray-500 max-w-lg mx-auto">
                    After logistics schedules a trip, orders move to <strong>Scheduled</strong> and show up here for loading, packing, and ready-to-depart steps.
                  </p>
                </div>
              ) : warehouseTripGroups.length === 0 ? (
                <div className="py-12 text-center text-gray-500 px-4">
                  <Package className="w-10 h-10 mx-auto mb-2 text-gray-300" />
                  <p className="text-sm font-medium text-gray-700">No orders linked to a trip yet</p>
                  <p className="text-xs mt-2 text-gray-500 max-w-lg mx-auto">
                    This list only shows orders assigned to a logistics trip. Use <strong>Logistics</strong> to plan trips and attach orders—they will appear here under each trip.
                  </p>
                </div>
              ) : visibleTripGroups.length === 0 ? (
                <div className="py-10 text-center text-gray-500 px-4">
                  <Package className="w-10 h-10 mx-auto mb-2 text-gray-300" />
                  <p className="text-sm font-medium text-gray-700">No trips need loading right now</p>
                  <p className="text-xs mt-2 text-gray-500">
                    All scheduled orders have been packed or are already in transit. Switch to{' '}
                    <button
                      type="button"
                      className="underline hover:text-gray-700"
                      onClick={() => setTripActionFilter('all')}
                    >
                      All trips
                    </button>{' '}
                    to see the full list.
                  </p>
                </div>
              ) : (
                <>
                  <WarehouseTripLoadingModal
                    isOpen={tripLoadingModalOpen}
                    onClose={() => {
                      setTripLoadingModalOpen(false);
                      setTripLoadingModalTrip(null);
                      setTripLoadingModalOrderIds([]);
                    }}
                    trip={tripLoadingModalTrip}
                    orders={tripLoadingModalOrders.map(warehouseOrderToLite)}
                    stockByVariant={warehouseStockByVariant}
                    onReportTripDelay={handleReportWarehouseTripDelay}
                    warehouseStatusOrderId={warehouseStatusOrderId}
                    inTransitSubmitting={inTransitSubmitting}
                    advanceWarehouseOrderStatus={(lite, next) => {
                      const full =
                        tripLoadingModalOrders.find((o) => o.id === lite.id) ?? resolveWarehouseOrderRow(lite.id);
                      if (!full) {
                        alert('Could not load this order. Close the trip window and open it again, then retry.');
                        return;
                      }
                      if (next === 'Packed') {
                        setWarehouseMarkPackedOrder(full);
                        setWarehouseMarkPackedOpen(true);
                        return;
                      }
                      void advanceWarehouseOrderStatus(full, next);
                    }}
                    onEditTrip={
                      tripLoadingModalTrip ? () => void openWarehouseEditTrip(tripLoadingModalTrip) : undefined
                    }
                    editTripOpening={warehouseEditTripOpening}
                  />

                  {warehouseEditTrip && (
                    <EditTripModal
                      isOpen={showWarehouseEditTrip}
                      onClose={() => {
                        setShowWarehouseEditTrip(false);
                        setWarehouseEditTrip(null);
                      }}
                      trip={warehouseEditTrip}
                      drivers={warehousePlanningDrivers}
                      vehicles={warehouseFleetVehicles}
                      availableOrders={warehousePlanningOrders}
                      onSave={async (params) => {
                        const tid = warehouseEditTrip.id;
                        const result = await updateTrip({
                          tripId: tid,
                          ...params,
                          scheduledBy: employeeName?.trim() || null,
                        });
                        if (!result.ok) throw new Error(result.error ?? 'Failed to save trip');
                        setShowWarehouseEditTrip(false);
                        setWarehouseEditTrip(null);
                        void fetchWarehouseOrders({ silent: true });
                        void fetchPastTrips();
                      }}
                    />
                  )}

                  <div className="hidden md:block divide-y divide-gray-200">
                    {visibleTripGroups.map(({ trip, orders }) => {
                      const tripShortage = orders.some((o) => o.hasShortage);
                      return (
                        <div key={trip.id} className="p-4 space-y-3">
                          <button
                            type="button"
                            className="w-full flex flex-wrap items-center gap-3 text-left rounded-lg border border-gray-200 bg-gray-50 px-4 py-3 hover:bg-gray-100 transition-colors"
                            onClick={() => openTripLoadingModal(trip, orders)}
                          >
                            <div className="min-w-0 flex-1">
                              <div className="flex items-center gap-2 flex-wrap">
                                <span className="font-semibold text-gray-900">Trip {trip.tripNumber}</span>
                                <span className="text-sm text-gray-600">
                                  {trip.vehicleName} · {trip.driverName}
                                </span>
                                {trip.scheduledDate && (
                                  <span className="text-sm text-gray-500">
                                    {new Date(trip.scheduledDate).toLocaleDateString('en-PH', {
                                      month: 'short',
                                      day: 'numeric',
                                      year: 'numeric',
                                    })}
                                  </span>
                                )}
                                <span
                                  className={`inline-block text-[10px] font-semibold uppercase px-2 py-0.5 rounded border ${tripStatusBadgeClass(trip.status)}`}
                                >
                                  {trip.status}
                                </span>
                                {tripShortage && (
                                  <span
                                    className="inline-flex items-center gap-1 text-xs font-medium text-red-600"
                                    title="At least one order line is short on hand for remaining qty to ship"
                                  >
                                    <AlertTriangle className="w-3.5 h-3.5" />
                                    Stock issue
                                  </span>
                                )}
                              </div>
                            </div>
                            <span className="inline-flex items-center gap-1 text-sm font-medium text-blue-700 shrink-0">
                              Loading & stock
                              <ChevronRight className="w-4 h-4" />
                            </span>
                          </button>
                          <div className="overflow-x-auto rounded-lg border border-gray-100">
                            <table className="w-full">
                              <thead className="bg-white border-b border-gray-100">
                                <tr>
                                  <th className="px-4 py-2 text-left text-xs font-medium text-gray-600 uppercase">Order</th>
                                  <th className="px-4 py-2 text-left text-xs font-medium text-gray-600 uppercase">Customer</th>
                                  <th className="px-4 py-2 text-left text-xs font-medium text-gray-600 uppercase">Status</th>
                                  <th className="px-4 py-2 text-left text-xs font-medium text-gray-600 uppercase">Required</th>
                                  <th className="px-4 py-2 text-left text-xs font-medium text-gray-600 uppercase">Urgency</th>
                                </tr>
                              </thead>
                              <tbody className="divide-y divide-gray-100 bg-white">
                                {orders.map((ord) => (
                                  <tr
                                    key={ord.id}
                                    role="button"
                                    tabIndex={0}
                                    className="hover:bg-blue-50/60 cursor-pointer"
                                    onClick={() => openTripLoadingModal(trip, orders)}
                                    onKeyDown={(e) => {
                                      if (e.key === 'Enter' || e.key === ' ') {
                                        e.preventDefault();
                                        openTripLoadingModal(trip, orders);
                                      }
                                    }}
                                  >
                                    <td className="px-4 py-2">
                                      <div className="flex items-center gap-2">
                                        <span className="font-medium text-gray-900 text-sm">{ord.orderNumber}</span>
                                        {ord.hasShortage && (
                                          <span className="inline-flex" title="Not enough stock at this branch for remaining qty to ship">
                                            <AlertTriangle className="w-4 h-4 text-red-500" />
                                          </span>
                                        )}
                                      </div>
                                    </td>
                                    <td className="px-4 py-2 text-sm text-gray-900">{ord.customerName}</td>
                                    <td className="px-4 py-2">
                                      <span className={`inline-block text-xs font-semibold uppercase px-2 py-0.5 rounded border ${orderDeliveryStatusBadge(ord.status)}`}>
                                        {ord.status}
                                      </span>
                                    </td>
                                    <td className="px-4 py-2">
                                      <div className="flex items-center gap-1">
                                        <Calendar className="w-4 h-4 text-gray-400" />
                                        <span className="text-sm">
                                          {ord.requiredDate
                                            ? new Date(ord.requiredDate).toLocaleDateString('en-PH', { month: 'short', day: 'numeric' })
                                            : '—'}
                                        </span>
                                      </div>
                                    </td>
                                    <td className="px-4 py-2">
                                      {ord.urgency ? (
                                        <span
                                          className={`px-2 py-1 rounded text-xs font-medium ${
                                            ord.urgency === 'High' || ord.urgency === 'Critical'
                                              ? 'bg-red-50 text-red-700'
                                              : ord.urgency === 'Medium'
                                                ? 'bg-yellow-50 text-yellow-700'
                                                : 'bg-gray-100 text-gray-700'
                                          }`}
                                        >
                                          {ord.urgency}
                                        </span>
                                      ) : (
                                        <span className="text-gray-400 text-xs">—</span>
                                      )}
                                    </td>
                                  </tr>
                                ))}
                              </tbody>
                            </table>
                          </div>
                        </div>
                      );
                    })}

                  </div>

                  <div className="md:hidden divide-y divide-gray-200">
                    {visibleTripGroups.map(({ trip, orders }) => {
                      const tripShortage = orders.some((o) => o.hasShortage);
                      return (
                        <div key={trip.id} className="p-4 space-y-3">
                          <button
                            type="button"
                            className="w-full text-left rounded-lg border border-gray-200 bg-gray-50 px-3 py-3 hover:bg-gray-100 transition-colors"
                            onClick={() => openTripLoadingModal(trip, orders)}
                          >
                            <div className="flex items-start justify-between gap-2">
                              <div className="min-w-0">
                                <p className="font-semibold text-gray-900">Trip {trip.tripNumber}</p>
                                <p className="text-xs text-gray-600 mt-1">
                                  {trip.vehicleName} · {trip.driverName}
                                  {trip.scheduledDate
                                    ? ` · ${new Date(trip.scheduledDate).toLocaleDateString('en-PH', { month: 'short', day: 'numeric' })}`
                                    : ''}
                                </p>
                                <p className="text-xs text-gray-500 mt-1">
                                  {orders.length} order{orders.length !== 1 ? 's' : ''}
                                  {tripShortage ? ' · stock issue' : ''}
                                </p>
                              </div>
                              <ChevronRight className="w-5 h-5 text-blue-600 shrink-0 mt-0.5" />
                            </div>
                          </button>
                          {orders.map((ord) => (
                            <button
                              key={ord.id}
                              type="button"
                              className="w-full text-left rounded-lg border border-gray-100 bg-white px-3 py-2.5 hover:bg-blue-50/50 transition-colors"
                              onClick={() => openTripLoadingModal(trip, orders)}
                            >
                              <div className="flex items-start justify-between gap-2">
                                <div>
                                  <p className="font-medium text-gray-900 text-sm flex items-center gap-2">
                                    {ord.orderNumber}
                                    {ord.hasShortage && <AlertTriangle className="w-4 h-4 text-red-500" />}
                                  </p>
                                  <p className="text-xs text-gray-600">{ord.customerName}</p>
                                </div>
                                <span className={`inline-block text-[10px] font-semibold uppercase px-2 py-0.5 rounded border flex-shrink-0 ${orderDeliveryStatusBadge(ord.status)}`}>
                                  {ord.status}
                                </span>
                              </div>
                            </button>
                          ))}
                        </div>
                      );
                    })}

                  </div>
                </>
              )}
            </div>

            <div className="bg-white rounded-lg border border-gray-200">
              <div className="p-4 border-b border-gray-200 flex items-center justify-between gap-3">
                <h3 className="text-lg font-semibold text-gray-900 flex items-center gap-2">
                  <History className="w-5 h-5 text-slate-500" />
                  Past trips (completed)
                </h3>
                <div className="flex items-center gap-2">
                  {pastTripsLoading && <Loader2 className="w-4 h-4 animate-spin text-gray-400" />}
                  <button
                    type="button"
                    onClick={() => void fetchPastTrips()}
                    className="inline-flex items-center gap-1 px-2 py-1 text-xs text-gray-500 hover:text-gray-700 border border-gray-200 rounded hover:bg-gray-50 transition-colors"
                  >
                    <RefreshCw className="w-3 h-3" />
                    Refresh
                  </button>
                </div>
              </div>

              {pastTripsLoading && pastTripGroups.length === 0 ? (
                <div className="py-12 text-center text-gray-500">
                  <Loader2 className="w-8 h-8 mx-auto mb-2 animate-spin text-gray-400" />
                  <p className="text-sm">Loading past trips…</p>
                </div>
              ) : pastTripsTotal === 0 ? (
                <div className="py-10 text-center text-gray-500 px-4">
                  <p className="text-sm font-medium text-gray-700">No completed trips for this branch</p>
                  <p className="text-xs mt-2 text-gray-500 max-w-md mx-auto">
                    Completed trips are listed here, newest first, {TABLE_PAGE_SIZE} trips per page.
                  </p>
                </div>
              ) : (
                <>
                  <div className="hidden md:block divide-y divide-gray-200">
                    {pastTripGroups.map(({ trip, orders }) => {
                      const tripShortage = orders.some((o) => o.hasShortage);
                      return (
                        <div key={`past-${trip.id}`} className="p-4 space-y-3">
                          <button
                            type="button"
                            className="w-full flex flex-wrap items-center gap-3 text-left rounded-lg border border-slate-200 bg-slate-50/80 px-4 py-3 hover:bg-slate-50 transition-colors"
                            onClick={() => openTripLoadingModal(trip, orders)}
                          >
                            <div className="min-w-0 flex-1">
                              <div className="flex items-center gap-2 flex-wrap">
                                <span className="font-semibold text-gray-900">Trip {trip.tripNumber}</span>
                                <span className="text-sm text-gray-600">
                                  {trip.vehicleName} · {trip.driverName}
                                </span>
                                {trip.scheduledDate && (
                                  <span className="text-sm text-gray-500">
                                    {new Date(trip.scheduledDate).toLocaleDateString('en-PH', {
                                      month: 'short',
                                      day: 'numeric',
                                      year: 'numeric',
                                    })}
                                  </span>
                                )}
                                <span
                                  className={`inline-block text-[10px] font-semibold uppercase px-2 py-0.5 rounded border ${tripStatusBadgeClass(trip.status)}`}
                                >
                                  {trip.status}
                                </span>
                                {tripShortage && (
                                  <span className="inline-flex items-center gap-1 text-xs font-medium text-red-600">
                                    <AlertTriangle className="w-3.5 h-3.5" />
                                    Had stock issue
                                  </span>
                                )}
                              </div>
                            </div>
                            <span className="inline-flex items-center gap-1 text-sm font-medium text-slate-700 shrink-0">
                              Details
                              <ChevronRight className="w-4 h-4" />
                            </span>
                          </button>
                          <div className="overflow-x-auto rounded-lg border border-gray-100">
                            <table className="w-full">
                              <thead className="bg-white border-b border-gray-100">
                                <tr>
                                  <th className="px-4 py-2 text-left text-xs font-medium text-gray-600 uppercase">Order</th>
                                  <th className="px-4 py-2 text-left text-xs font-medium text-gray-600 uppercase">Customer</th>
                                  <th className="px-4 py-2 text-left text-xs font-medium text-gray-600 uppercase">Status</th>
                                  <th className="px-4 py-2 text-left text-xs font-medium text-gray-600 uppercase">Required</th>
                                  <th className="px-4 py-2 text-left text-xs font-medium text-gray-600 uppercase">Urgency</th>
                                </tr>
                              </thead>
                              <tbody className="divide-y divide-gray-100 bg-white">
                                {orders.map((ord) => (
                                  <tr
                                    key={ord.id}
                                    role="button"
                                    tabIndex={0}
                                    className="hover:bg-slate-50/80 cursor-pointer"
                                    onClick={() => openTripLoadingModal(trip, orders)}
                                    onKeyDown={(e) => {
                                      if (e.key === 'Enter' || e.key === ' ') {
                                        e.preventDefault();
                                        openTripLoadingModal(trip, orders);
                                      }
                                    }}
                                  >
                                    <td className="px-4 py-2">
                                      <div className="flex items-center gap-2">
                                        <span className="font-medium text-gray-900 text-sm">{ord.orderNumber}</span>
                                        {ord.hasShortage && (
                                          <span className="inline-flex" title="Stock was short vs remaining at snapshot">
                                            <AlertTriangle className="w-4 h-4 text-red-500" />
                                          </span>
                                        )}
                                      </div>
                                    </td>
                                    <td className="px-4 py-2 text-sm text-gray-900">{ord.customerName}</td>
                                    <td className="px-4 py-2">
                                      <span className={`inline-block text-xs font-semibold uppercase px-2 py-0.5 rounded border ${orderDeliveryStatusBadge(ord.status)}`}>
                                        {ord.status}
                                      </span>
                                    </td>
                                    <td className="px-4 py-2">
                                      <div className="flex items-center gap-1">
                                        <Calendar className="w-4 h-4 text-gray-400" />
                                        <span className="text-sm">
                                          {ord.requiredDate
                                            ? new Date(ord.requiredDate).toLocaleDateString('en-PH', { month: 'short', day: 'numeric' })
                                            : '—'}
                                        </span>
                                      </div>
                                    </td>
                                    <td className="px-4 py-2">
                                      {ord.urgency ? (
                                        <span
                                          className={`px-2 py-1 rounded text-xs font-medium ${
                                            ord.urgency === 'High' || ord.urgency === 'Critical'
                                              ? 'bg-red-50 text-red-700'
                                              : ord.urgency === 'Medium'
                                                ? 'bg-yellow-50 text-yellow-700'
                                                : 'bg-gray-100 text-gray-700'
                                          }`}
                                        >
                                          {ord.urgency}
                                        </span>
                                      ) : (
                                        <span className="text-gray-400 text-xs">—</span>
                                      )}
                                    </td>
                                  </tr>
                                ))}
                              </tbody>
                            </table>
                          </div>
                        </div>
                      );
                    })}
                  </div>

                  <div className="md:hidden divide-y divide-gray-200">
                    {pastTripGroups.map(({ trip, orders }) => {
                      const tripShortage = orders.some((o) => o.hasShortage);
                      return (
                        <div key={`past-m-${trip.id}`} className="p-4 space-y-3">
                          <button
                            type="button"
                            className="w-full text-left rounded-lg border border-slate-200 bg-slate-50/80 px-3 py-3 hover:bg-slate-50 transition-colors"
                            onClick={() => openTripLoadingModal(trip, orders)}
                          >
                            <div className="flex items-start justify-between gap-2">
                              <div className="min-w-0">
                                <p className="font-semibold text-gray-900">Trip {trip.tripNumber}</p>
                                <p className="text-xs text-gray-600 mt-1">
                                  {trip.vehicleName} · {trip.driverName}
                                  {trip.scheduledDate
                                    ? ` · ${new Date(trip.scheduledDate).toLocaleDateString('en-PH', { month: 'short', day: 'numeric' })}`
                                    : ''}
                                </p>
                                <p className="text-xs text-slate-600 mt-1">
                                  {orders.length} order{orders.length !== 1 ? 's' : ''}
                                  {tripShortage ? ' · stock' : ''}
                                  <span className="text-gray-500"> · completed</span>
                                </p>
                              </div>
                              <ChevronRight className="w-5 h-5 text-slate-600 shrink-0 mt-0.5" />
                            </div>
                          </button>
                          {orders.map((ord) => (
                            <button
                              key={ord.id}
                              type="button"
                              className="w-full text-left rounded-lg border border-gray-100 bg-white px-3 py-2.5 hover:bg-slate-50/80 transition-colors"
                              onClick={() => openTripLoadingModal(trip, orders)}
                            >
                              <div className="flex items-start justify-between gap-2">
                                <div>
                                  <p className="font-medium text-gray-900 text-sm flex items-center gap-2">
                                    {ord.orderNumber}
                                    {ord.hasShortage && <AlertTriangle className="w-4 h-4 text-red-500" />}
                                  </p>
                                  <p className="text-xs text-gray-600">{ord.customerName}</p>
                                </div>
                                <span className={`inline-block text-[10px] font-semibold uppercase px-2 py-0.5 rounded border flex-shrink-0 ${orderDeliveryStatusBadge(ord.status)}`}>
                                  {ord.status}
                                </span>
                              </div>
                            </button>
                          ))}
                        </div>
                      );
                    })}
                  </div>

                  <TablePagination
                    page={pastTripsPage}
                    pageSize={TABLE_PAGE_SIZE}
                    total={pastTripsTotal}
                    onPageChange={setPastTripsPage}
                  />
                </>
              )}
            </div>

          </div>
        )}

        {activeTab === 'movements' && (
          <div className="space-y-6">
            <div className="bg-white rounded-lg border border-gray-200 p-6">
              <div className="mb-4">
                <h2 className="text-2xl font-bold text-gray-900 flex items-center gap-3">
                  <Activity className="w-7 h-7 text-blue-600" />
                  Movements
                </h2>
                <p className="text-sm text-gray-600 mt-1">
                  Real stock movements and order activity from your database. Pick a finished-good variant or raw material using the catalogue buttons below.
                </p>
                {branch ? (
                  <p className="text-xs text-gray-500 mt-2">
                    Branch context: <span className="font-medium text-gray-700">{branch}</span>
                  </p>
                ) : (
                  <p className="text-xs text-amber-800 mt-2 bg-amber-50 border border-amber-100 rounded-lg px-2 py-1.5 inline-block">
                    Select a branch in the header to load on-hand stock and apply movement filters.
                  </p>
                )}
              </div>

              <div className="grid grid-cols-2 gap-3 min-[701px]:flex min-[701px]:flex-row min-[701px]:flex-wrap min-[701px]:items-center max-[700px]:items-stretch">
                <Button
                  type="button"
                  variant="primary"
                  onClick={() => setMovementsShowVariantPicker(true)}
                  className="inline-flex w-full min-[701px]:w-auto items-center justify-center gap-2 max-[700px]:h-auto max-[700px]:min-h-10 max-[700px]:py-2.5 max-[700px]:whitespace-normal max-[700px]:leading-snug max-[700px]:text-center"
                >
                  <Package className="w-4 h-4 shrink-0" />
                  <span className="max-[700px]:text-balance">Select product variant</span>
                </Button>
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => setMovementsShowMaterialPicker(true)}
                  className="inline-flex w-full min-[701px]:w-auto items-center justify-center gap-2 max-[700px]:h-auto max-[700px]:min-h-10 max-[700px]:py-2.5 max-[700px]:whitespace-normal max-[700px]:leading-snug max-[700px]:text-center"
                >
                  <Factory className="w-4 h-4 shrink-0" />
                  <span className="max-[700px]:text-balance">Select raw material</span>
                </Button>
                <Button
                  type="button"
                  variant="outline"
                  className="w-full min-[701px]:w-auto min-[701px]:max-w-[18rem] gap-2 border-gray-300 bg-white max-[700px]:h-auto max-[700px]:min-h-10 max-[700px]:py-2.5 max-[700px]:whitespace-normal max-[700px]:leading-snug max-[700px]:justify-center"
                  aria-haspopup="dialog"
                  aria-expanded={movementsPeriodModalOpen}
                  aria-label="Choose movements period"
                  onClick={openMovementsPeriodModal}
                >
                  <CalendarRange className="w-4 h-4 shrink-0 text-gray-600" aria-hidden />
                  <span className="min-[701px]:truncate min-[701px]:text-left text-sm font-normal max-[700px]:text-center max-[700px]:text-balance">
                    {periodTriggerLabel(movementsPeriodKind, movementsCustomStart, movementsCustomEnd)}
                  </span>
                </Button>
                <button
                  type="button"
                  disabled={!movementsSelected}
                  onClick={() => setMovementsLoadTick((t) => t + 1)}
                  className="inline-flex w-full min-[701px]:w-auto items-center justify-center gap-2 px-4 py-2.5 min-h-10 rounded-lg border border-gray-200 bg-white text-gray-700 hover:bg-gray-50 disabled:opacity-50 max-[700px]:h-auto max-[700px]:whitespace-normal max-[700px]:leading-snug"
                >
                  <RefreshCw className="w-4 h-4" />
                  Refresh
                </button>
              </div>

              {movementsSelected && (
                <div className="mt-4 p-3 rounded-lg border border-gray-100 bg-gray-50 flex gap-3 items-center">
                  <MovementsCatalogThumb
                    imageUrl={movementsSelected.kind === 'variant' ? movementsSelected.productImageUrl : movementsSelected.imageUrl}
                    label={movementsSelected.kind === 'variant' ? movementsSelected.productName : movementsSelected.name}
                    kind={movementsSelected.kind === 'variant' ? 'variant' : 'material'}
                  />
                  <div className="min-w-0 flex-1">
                    <p className="text-xs font-semibold uppercase tracking-wide text-gray-500">
                      {movementsSelected.kind === 'variant' ? 'Finished good' : 'Raw material'}
                    </p>
                    {movementsSelected.kind === 'variant' ? (
                      <a
                        href={finishedGoodProductHref(movementsSelected.productId)}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-sm font-semibold text-blue-700 hover:underline truncate block"
                      >
                        {movementsSelected.productName} — {movementsSelected.variantLabel}
                      </a>
                    ) : (
                      <a
                        href={`/materials/${encodeURIComponent(movementsSelected.materialId)}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-sm font-semibold text-blue-700 hover:underline truncate block"
                      >
                        {movementsSelected.name}
                      </a>
                    )}
                    <p className="text-xs text-gray-600 font-mono mt-0.5">{movementsSelected.sku}</p>
                  </div>
                </div>
              )}
            </div>

            {movementsSelected && (
              <>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="bg-white rounded-lg border border-gray-200 p-5">
                    <div className="flex items-center justify-between mb-2">
                      <div className="text-sm font-medium text-gray-600">On hand (this branch)</div>
                      <Box className="w-5 h-5 text-blue-600" />
                    </div>
                    <div className="text-3xl font-bold text-gray-900 mb-1">
                      {movementsStockQty == null ? '—' : movementsStockQty.toLocaleString()}
                    </div>
                    <div className="text-sm text-gray-500">
                      {movementsSelected.kind === 'material' ? movementsSelected.unit : 'Units at branch'}
                    </div>
                  </div>
                  <div className="bg-white rounded-lg border border-gray-200 p-5">
                    <div className="flex items-center justify-between mb-2">
                      <div className="text-sm font-medium text-gray-600">
                        {movementsSelected.kind === 'variant' ? 'Orders' : 'Usage records'}
                      </div>
                      {movementsSelected.kind === 'variant' ? (
                        <ShoppingCart className="w-5 h-5 text-blue-600" />
                      ) : (
                        <Factory className="w-5 h-5 text-amber-600" />
                      )}
                    </div>
                    <div className="text-3xl font-bold text-gray-900 mb-1">
                      {movementsHistoryLoading
                        ? '…'
                        : movementsSelected.kind === 'variant'
                          ? movementsVariantOrderRows.length
                          : movementsMaterialUsageRows.length}
                    </div>
                    <div className="text-sm text-gray-500">
                      {movementsSelected.kind === 'variant'
                        ? `In ${movementsPeriodQuery.displayLabel} (newest first)`
                        : `In ${movementsPeriodQuery.displayLabel} (newest first)`}
                    </div>
                  </div>
                </div>

                {movementsSelected.kind === 'variant' ? (
                  <div className="space-y-6">
                    <div className="bg-white rounded-lg border border-gray-200 p-6">
                      <h3 className="text-lg font-semibold text-gray-900 flex items-center gap-2">
                        <TrendingUp className="w-5 h-5 text-blue-600" />
                        Units sold by month
                      </h3>
                      <p className="text-sm text-gray-600 mt-1">
                        Units per month from customer orders · {movementsPeriodQuery.displayLabel}
                        {branch ? ` · ${branch}` : ''}.
                      </p>
                      <div className="h-[360px] mt-4">
                        {movementsChartLoading ? (
                          <div className="flex h-full items-center justify-center gap-2 text-gray-500">
                            <Loader2 className="w-7 h-7 animate-spin" />
                            <span className="text-sm">Loading chart…</span>
                          </div>
                        ) : movementsChartData.length === 0 ? (
                          <div className="flex h-full min-h-[240px] items-center justify-center rounded-lg border border-dashed border-gray-200 bg-gray-50/50 px-4 text-center text-sm text-gray-500">
                            No activity in {movementsPeriodQuery.displayLabel} for this selection (with current filters).
                          </div>
                        ) : (
                          <ResponsiveContainer width="100%" height="100%">
                            <LineChart data={movementsChartData} margin={{ top: 8, right: 16, left: 8, bottom: 8 }}>
                              <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
                              <XAxis dataKey="month" tick={{ fontSize: 11 }} minTickGap={24} />
                              <YAxis
                                tick={{ fontSize: 11 }}
                                width={56}
                                tickFormatter={(n) => (Number(n) >= 1000 ? Number(n).toLocaleString() : String(n))}
                                label={{
                                  value: 'Units (orders)',
                                  angle: -90,
                                  position: 'insideLeft',
                                  style: { fontSize: 11 },
                                }}
                              />
                              <Tooltip
                                contentStyle={{ backgroundColor: 'white', border: '1px solid #e5e7eb', borderRadius: '8px' }}
                                formatter={(v) => {
                                  const n = typeof v === 'number' ? v : parseFloat(String(v));
                                  if (Number.isNaN(n)) return ['—', ''];
                                  return [n.toLocaleString(), ''];
                                }}
                              />
                              <Legend wrapperStyle={{ fontSize: '12px' }} />
                              <Line type="linear" dataKey="qty" name="Units" stroke="#2563eb" strokeWidth={2} dot={{ r: 3 }} />
                            </LineChart>
                          </ResponsiveContainer>
                        )}
                      </div>
                    </div>

                    <div className="bg-white rounded-lg border border-gray-200 p-6">
                      <h3 className="text-lg font-semibold text-gray-900 flex items-center gap-2">
                        <DollarSign className="w-5 h-5 text-emerald-600" />
                        Revenue by month
                      </h3>
                      <p className="text-sm text-gray-600 mt-1">
                        PHP per month from each order line · {movementsPeriodQuery.displayLabel}.
                      </p>
                      <div className="h-[360px] mt-4">
                        {movementsChartLoading ? (
                          <div className="flex h-full items-center justify-center gap-2 text-gray-500">
                            <Loader2 className="w-7 h-7 animate-spin" />
                            <span className="text-sm">Loading chart…</span>
                          </div>
                        ) : movementsRevenueChartData.length === 0 ? (
                          <div className="flex h-full min-h-[240px] items-center justify-center rounded-lg border border-dashed border-gray-200 bg-gray-50/50 px-4 text-center text-sm text-gray-500">
                            No revenue in {movementsPeriodQuery.displayLabel} for this selection (with current filters).
                          </div>
                        ) : (
                          <ResponsiveContainer width="100%" height="100%">
                            <LineChart data={movementsRevenueChartData} margin={{ top: 8, right: 16, left: 8, bottom: 8 }}>
                              <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
                              <XAxis dataKey="month" tick={{ fontSize: 11 }} minTickGap={24} />
                              <YAxis
                                tick={{ fontSize: 11 }}
                                width={64}
                                tickFormatter={(n) =>
                                  Number(n) >= 1000 ? `₱${Number(n).toLocaleString()}` : `₱${n}`
                                }
                                label={{
                                  value: 'Revenue (PHP)',
                                  angle: -90,
                                  position: 'insideLeft',
                                  style: { fontSize: 11 },
                                }}
                              />
                              <Tooltip
                                contentStyle={{ backgroundColor: 'white', border: '1px solid #e5e7eb', borderRadius: '8px' }}
                                formatter={(v) => {
                                  const n = typeof v === 'number' ? v : parseFloat(String(v));
                                  if (Number.isNaN(n)) return ['—', ''];
                                  return [`₱${n.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`, ''];
                                }}
                              />
                              <Legend wrapperStyle={{ fontSize: '12px' }} />
                              <Line
                                type="linear"
                                dataKey="revenue"
                                name="Revenue"
                                stroke="#059669"
                                strokeWidth={2}
                                dot={{ r: 3 }}
                              />
                            </LineChart>
                          </ResponsiveContainer>
                        )}
                      </div>
                    </div>
                  </div>
                ) : (
                  <div className="bg-white rounded-lg border border-gray-200 p-6">
                    <h3 className="text-lg font-semibold text-gray-900 flex items-center gap-2">
                      <TrendingUp className="w-5 h-5 text-amber-600" />
                      Usage by month
                    </h3>
                    <p className="text-sm text-gray-600 mt-1">
                      Quantity consumed in production per month · {movementsPeriodQuery.displayLabel}.
                    </p>
                    <div className="h-[360px] mt-4">
                      {movementsChartLoading ? (
                        <div className="flex h-full items-center justify-center gap-2 text-gray-500">
                          <Loader2 className="w-7 h-7 animate-spin" />
                          <span className="text-sm">Loading chart…</span>
                        </div>
                      ) : movementsChartData.length === 0 ? (
                        <div className="flex h-full min-h-[240px] items-center justify-center rounded-lg border border-dashed border-gray-200 bg-gray-50/50 px-4 text-center text-sm text-gray-500">
                          No activity in {movementsPeriodQuery.displayLabel} for this selection (with current filters).
                        </div>
                      ) : (
                        <ResponsiveContainer width="100%" height="100%">
                          <LineChart data={movementsChartData} margin={{ top: 8, right: 16, left: 8, bottom: 8 }}>
                            <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
                            <XAxis dataKey="month" tick={{ fontSize: 11 }} minTickGap={24} />
                            <YAxis
                              tick={{ fontSize: 11 }}
                              width={56}
                              tickFormatter={(n) => (Number(n) >= 1000 ? Number(n).toLocaleString() : String(n))}
                              label={{
                                value: `Qty (${movementsSelected.unit})`,
                                angle: -90,
                                position: 'insideLeft',
                                style: { fontSize: 11 },
                              }}
                            />
                            <Tooltip
                              contentStyle={{ backgroundColor: 'white', border: '1px solid #e5e7eb', borderRadius: '8px' }}
                              formatter={(v) => {
                                const n = typeof v === 'number' ? v : parseFloat(String(v));
                                if (Number.isNaN(n)) return ['—', ''];
                                return [n.toLocaleString(), ''];
                              }}
                            />
                            <Legend wrapperStyle={{ fontSize: '12px' }} />
                            <Line type="linear" dataKey="qty" name="Consumed" stroke="#d97706" strokeWidth={2} dot={{ r: 3 }} />
                          </LineChart>
                        </ResponsiveContainer>
                      )}
                    </div>
                  </div>
                )}

                <div className="bg-white rounded-lg border border-gray-200">
                  <div className="p-4 border-b border-gray-200">
                    <h3 className="text-lg font-semibold text-gray-900 flex items-center gap-2">
                      {movementsSelected.kind === 'variant' ? (
                        <ShoppingCart className="w-5 h-5 text-gray-600" />
                      ) : (
                        <Factory className="w-5 h-5 text-gray-600" />
                      )}
                      {movementsSelected.kind === 'variant' ? 'Orders with this variant' : 'Usage history'}
                    </h3>
                    <p className="text-sm text-gray-600 mt-1">
                      {movementsSelected.kind === 'variant'
                        ? 'Customer orders that include this SKU (same branch and status filters as the charts above).'
                        : 'Production consumption rows for this material.'}
                    </p>
                  </div>
                  {movementsHistoryLoading ? (
                    <div className="py-16 flex justify-center text-gray-500 gap-2">
                      <Loader2 className="w-6 h-6 animate-spin" />
                      Loading…
                    </div>
                  ) : movementsSelected.kind === 'variant' ? (
                    movementsVariantOrderRows.length === 0 ? (
                      <p className="p-6 text-sm text-gray-500">No matching orders for this variant yet.</p>
                    ) : (
                      <>
                        <div className="hidden md:block overflow-x-auto">
                          <table className="w-full">
                            <thead className="bg-gray-50 border-b border-gray-200">
                              <tr>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Order</th>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Trip ID</th>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Customer</th>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Status</th>
                                <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase">Qty (line)</th>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Order date</th>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Required</th>
                              </tr>
                            </thead>
                            <tbody className="divide-y divide-gray-200">
                              {movementsVariantOrderRows.map((row) => (
                                <tr key={row.orderId} className="hover:bg-gray-50">
                                  <td className="px-6 py-3 text-sm">
                                    <Link
                                      to={`/orders/${encodeURIComponent(row.orderId)}`}
                                      className="font-medium text-blue-700 hover:underline"
                                    >
                                      {row.orderNumber}
                                    </Link>
                                  </td>
                                  <td className="px-6 py-3 text-sm">
                                    <OrderTripIdCell tripNumber={row.tripNumber} tripId={row.tripId} />
                                  </td>
                                  <td className="px-6 py-3 text-sm text-gray-700 max-w-[200px] truncate" title={row.customerName ?? ''}>
                                    {row.customerName ?? '—'}
                                  </td>
                                  <td className="px-6 py-3 whitespace-nowrap text-sm text-gray-700">{row.status}</td>
                                  <td className="px-6 py-3 whitespace-nowrap text-sm font-medium tabular-nums text-right">
                                    {row.lineQuantity.toLocaleString()}
                                  </td>
                                  <td className="px-6 py-3 whitespace-nowrap text-sm text-gray-600">
                                    {row.orderDate
                                      ? new Date(row.orderDate).toLocaleDateString('en-PH', { dateStyle: 'medium' })
                                      : '—'}
                                  </td>
                                  <td className="px-6 py-3 whitespace-nowrap text-sm text-gray-600">
                                    {row.requiredDate
                                      ? new Date(row.requiredDate).toLocaleDateString('en-PH', { dateStyle: 'medium' })
                                      : '—'}
                                  </td>
                                </tr>
                              ))}
                            </tbody>
                          </table>
                        </div>
                        <div className="md:hidden divide-y divide-gray-200">
                          {movementsVariantOrderRows.map((row) => (
                            <div key={row.orderId} className="p-4 space-y-1">
                              <div className="flex justify-between gap-2 items-start">
                                <Link
                                  to={`/orders/${encodeURIComponent(row.orderId)}`}
                                  className="text-sm font-semibold text-blue-700 hover:underline"
                                >
                                  {row.orderNumber}
                                </Link>
                                <span className="text-xs text-gray-600 shrink-0">{row.status}</span>
                              </div>
                              <p className="text-xs text-gray-500">
                                Trip ID: <OrderTripIdCell tripNumber={row.tripNumber} tripId={row.tripId} className="inline" />
                              </p>
                              {row.customerName ? (
                                <p className="text-sm text-gray-700">{row.customerName}</p>
                              ) : null}
                              <p className="text-sm tabular-nums text-gray-900">
                                Qty (line): <span className="font-semibold">{row.lineQuantity.toLocaleString()}</span>
                              </p>
                              {row.orderDate || row.requiredDate ? (
                                <p className="text-xs text-gray-500">
                                  {[
                                    row.orderDate
                                      ? `Ordered ${new Date(row.orderDate).toLocaleDateString('en-PH', { dateStyle: 'medium' })}`
                                      : null,
                                    row.requiredDate
                                      ? `Required ${new Date(row.requiredDate).toLocaleDateString('en-PH', {
                                          dateStyle: 'medium',
                                        })}`
                                      : null,
                                  ]
                                    .filter(Boolean)
                                    .join(' · ')}
                                </p>
                              ) : null}
                            </div>
                          ))}
                        </div>
                      </>
                    )
                  ) : movementsMaterialUsageRows.length === 0 ? (
                    <p className="p-6 text-sm text-gray-500">No production usage recorded for this material yet.</p>
                  ) : (
                    <>
                      <div className="hidden md:block overflow-x-auto">
                        <table className="w-full">
                          <thead className="bg-gray-50 border-b border-gray-200">
                            <tr>
                              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Date</th>
                              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Product</th>
                              <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase">Qty consumed</th>
                            </tr>
                          </thead>
                          <tbody className="divide-y divide-gray-200">
                            {movementsMaterialUsageRows.map((row) => (
                              <tr key={row.id} className="hover:bg-gray-50">
                                <td className="px-6 py-3 whitespace-nowrap text-sm text-gray-900">
                                  {row.consumption_date
                                    ? new Date(row.consumption_date).toLocaleDateString('en-PH', { dateStyle: 'medium' })
                                    : '—'}
                                </td>
                                <td className="px-6 py-3 text-sm text-gray-700 max-w-[200px]">
                                  {row.product_id ? (
                                    <a
                                      href={finishedGoodProductHref(row.product_id)}
                                      target="_blank"
                                      rel="noopener noreferrer"
                                      className="text-blue-700 hover:underline font-medium truncate block"
                                      title={row.product_name ?? undefined}
                                    >
                                      {row.product_name ?? row.product_id.slice(0, 8)}
                                    </a>
                                  ) : (
                                    <span className="text-gray-500">—</span>
                                  )}
                                </td>
                                <td className="px-6 py-3 whitespace-nowrap text-sm font-medium tabular-nums text-right">
                                  {row.quantity_consumed.toLocaleString()}
                                </td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                      <div className="md:hidden divide-y divide-gray-200">
                        {movementsMaterialUsageRows.map((row) => (
                          <div key={row.id} className="p-4 space-y-2">
                            <p className="text-sm font-medium text-gray-900">
                              {row.consumption_date
                                ? new Date(row.consumption_date).toLocaleDateString('en-PH', { dateStyle: 'medium' })
                                : '—'}
                            </p>
                            {row.product_id ? (
                              <a
                                href={finishedGoodProductHref(row.product_id)}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="text-sm text-blue-700 hover:underline block truncate"
                              >
                                {row.product_name ?? 'Product'}
                              </a>
                            ) : (
                              <span className="text-sm text-gray-500">—</span>
                            )}
                            <p className="text-sm tabular-nums text-gray-900">
                              Qty consumed: <span className="font-semibold">{row.quantity_consumed.toLocaleString()}</span>
                            </p>
                          </div>
                        ))}
                      </div>
                    </>
                  )}
                </div>
              </>
            )}

          </div>
        )}
      </div>

      <OrderProductSelectionModal
        open={movementsShowVariantPicker}
        onClose={() => setMovementsShowVariantPicker(false)}
        purpose="movements"
        excludeVariantIds={new Set()}
        onConfirm={(p: OrderProductSelectionConfirm) => {
          setMovementsSelected({
            kind: 'variant',
            variantId: p.variantId,
            productId: p.productId,
            productName: p.productName,
            variantLabel: p.variantSizeLabel,
            sku: p.sku,
            productImageUrl: p.productImageUrl ?? null,
          });
          setMovementsShowVariantPicker(false);
        }}
      />

      <RawMaterialPickerModal
        isOpen={movementsShowMaterialPicker}
        onClose={() => setMovementsShowMaterialPicker(false)}
        branch={branch ?? ''}
        alreadyAdded={[]}
        onSelect={(m) => {
          setMovementsSelected({
            kind: 'material',
            materialId: m.materialId,
            name: m.name,
            sku: m.sku,
            unit: m.unit,
            imageUrl: m.imageUrl,
          });
          setMovementsShowMaterialPicker(false);
        }}
      />

      {/* ── Orders Delivery Calendar Modal ─────────────────────────── */}
      {ordersCalOpen && (() => {
        const MONTH_NAMES_CAL = ['January','February','March','April','May','June','July','August','September','October','November','December'];
        const DAY_NAMES = ['Sun','Mon','Tue','Wed','Thu','Fri','Sat'];
        const todayKey = dateKeyLocalFromDate(new Date());

        // build month grid
        const firstDay = new Date(ordersCalYear, ordersCalMonth, 1);
        const lastDay = new Date(ordersCalYear, ordersCalMonth + 1, 0);
        const cells: (Date | null)[] = [];
        for (let i = 0; i < firstDay.getDay(); i++) cells.push(null);
        for (let d = 1; d <= lastDay.getDate(); d++) cells.push(new Date(ordersCalYear, ordersCalMonth, d));

        const selectedEvs = ordersCalSelectedKey ? (ordersCalByDateKey[ordersCalSelectedKey] ?? []) : [];

        return (
          <ModalPortal open onBackdropClick={() => setOrdersCalOpen(false)} zIndex={50} backdropClassName="bg-black/60 backdrop-blur-sm">
            <div
              role="dialog"
              aria-modal="true"
              aria-labelledby="orders-cal-title"
              className="bg-white rounded-xl shadow-xl w-full max-w-4xl max-h-[92vh] overflow-hidden flex flex-col"
            >
              {/* Header */}
              <div className="flex items-start justify-between gap-3 p-4 md:p-5 border-b border-gray-200">
                <div>
                  <h2 id="orders-cal-title" className="text-lg md:text-xl font-bold text-gray-900">
                    Order Delivery Calendar
                  </h2>
                  <p className="text-sm text-gray-600 mt-1">
                    Required dates, scheduled departures &amp; actual deliveries{branch ? ` · ${branch}` : ''}
                  </p>
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={() => void fetchOrdersCalendarEvents()}
                    disabled={ordersCalLoading}
                    className="p-2 rounded-lg border border-gray-200 hover:bg-gray-50 disabled:opacity-50"
                    title="Reload"
                  >
                    <RefreshCw className={`w-4 h-4 ${ordersCalLoading ? 'animate-spin' : ''}`} />
                  </button>
                  <button
                    type="button"
                    onClick={() => setOrdersCalOpen(false)}
                    className="p-2 rounded-lg text-gray-500 hover:bg-gray-100"
                    aria-label="Close"
                  >
                    <X className="w-5 h-5" />
                  </button>
                </div>
              </div>

              {/* Body */}
              <div className="flex-1 overflow-y-auto p-4 md:p-5 space-y-4">
                {/* Nav + legend */}
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div className="flex items-center gap-2">
                    <button type="button" onClick={() => shiftOrdersCalMonth(-1)} className="p-2 rounded-lg border border-gray-200 hover:bg-gray-50" aria-label="Previous month">
                      <ChevronLeft className="w-5 h-5" />
                    </button>
                    <select value={ordersCalMonth} onChange={(e) => setOrdersCalMonth(Number(e.target.value))} className="border border-gray-200 rounded-lg px-3 py-2 text-sm bg-white">
                      {MONTH_NAMES_CAL.map((n, i) => <option key={i} value={i}>{n}</option>)}
                    </select>
                    <input
                      type="number"
                      value={ordersCalYear}
                      onChange={(e) => { const n = Number(e.target.value); if (e.target.value !== '' && Number.isFinite(n)) setOrdersCalYear(Math.trunc(n)); }}
                      className="w-24 border border-gray-200 rounded-lg px-3 py-2 text-sm"
                      aria-label="Year"
                    />
                    <button type="button" onClick={() => shiftOrdersCalMonth(1)} className="p-2 rounded-lg border border-gray-200 hover:bg-gray-50" aria-label="Next month">
                      <ChevronRight className="w-5 h-5" />
                    </button>
                  </div>
                  {/* Legend */}
                  <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-gray-600">
                    <span className="inline-flex items-center gap-1"><span className="w-2.5 h-2.5 rounded-full bg-red-500" />High urgency due</span>
                    <span className="inline-flex items-center gap-1"><span className="w-2.5 h-2.5 rounded-full bg-amber-500" />Medium urgency due</span>
                    <span className="inline-flex items-center gap-1"><span className="w-2.5 h-2.5 rounded-full bg-gray-500" />Low urgency due</span>
                    <span className="inline-flex items-center gap-1"><span className="w-2.5 h-2.5 rounded-full bg-blue-600" />Departure</span>
                    <span className="inline-flex items-center gap-1"><span className="w-2.5 h-2.5 rounded-full bg-green-600" />Delivered</span>
                  </div>
                </div>

                {ordersCalLoading && ordersCalEvents.length === 0 ? (
                  <div className="flex items-center justify-center py-16 text-gray-500 gap-2">
                    <Loader2 className="w-6 h-6 animate-spin" />
                    Loading calendar…
                  </div>
                ) : (
                  <>
                    {/* Day headers */}
                    <div className="grid grid-cols-7 gap-1 text-center text-xs font-semibold text-gray-500 uppercase tracking-wide">
                      {DAY_NAMES.map((d) => <div key={d} className="py-2">{d}</div>)}
                    </div>

                    {/* Calendar grid */}
                    <div className="grid grid-cols-7 gap-1">
                      {cells.map((cell, idx) => {
                        if (!cell) return <div key={`pad-${idx}`} className="min-h-[4.5rem] rounded-lg bg-gray-50/50" />;
                        const cellKey = dateKeyLocalFromDate(cell);
                        const isToday = cellKey === todayKey;
                        const isSelected = cellKey === ordersCalSelectedKey;
                        const evs = ordersCalByDateKey[cellKey] ?? [];

                        // Show first 2, overflow count
                        const shown = evs.slice(0, 2);
                        const overflow = evs.length - shown.length;

                        return (
                          <button
                            key={cellKey}
                            type="button"
                            onClick={() => setOrdersCalSelectedKey(cellKey === ordersCalSelectedKey ? null : cellKey)}
                            className={`min-h-[4.5rem] rounded-lg border p-1.5 text-left transition-all cursor-pointer ${
                              isSelected
                                ? 'ring-2 ring-blue-500 border-blue-400 bg-blue-50/60'
                                : 'border-gray-200 bg-white hover:border-blue-300 hover:bg-blue-50/20'
                            }`}
                          >
                            <div className={`text-sm font-semibold mb-0.5 ${isToday ? 'text-red-600' : 'text-gray-900'}`}>
                              {cell.getDate()}
                            </div>
                            <div className="space-y-0.5">
                              {shown.map((ev) => (
                                <div
                                  key={ev.id + ev.dateType}
                                  className={`truncate rounded px-0.5 py-0.5 text-[10px] leading-tight font-medium ${orderDeliveryChipClass(ev)}`}
                                  title={`${ev.orderNumber} · ${ev.customer}`}
                                >
                                  {ev.orderNumber}
                                </div>
                              ))}
                              {overflow > 0 && (
                                <div className="text-[10px] text-gray-500 font-medium text-center">+{overflow}</div>
                              )}
                            </div>
                          </button>
                        );
                      })}
                    </div>
                  </>
                )}

                {/* Selected date detail panel */}
                {ordersCalSelectedKey && (
                  <div className="rounded-lg border border-gray-200 bg-gray-50/80 p-4">
                    <h3 className="text-sm font-semibold text-gray-900 mb-3">
                      {(() => {
                        const [y, mo, d] = ordersCalSelectedKey.split('-').map(Number);
                        return new Date(y, mo - 1, d).toLocaleDateString('en-PH', {
                          weekday: 'long', year: 'numeric', month: 'long', day: 'numeric',
                        });
                      })()}
                    </h3>
                    {selectedEvs.length === 0 ? (
                      <p className="text-sm text-gray-500">No orders on this date.</p>
                    ) : (
                      <ul className="space-y-2">
                        {selectedEvs.map((ev) => (
                          <li key={ev.id + ev.dateType} className="rounded-lg border border-gray-200 bg-white overflow-hidden">
                            <div className="flex items-center gap-3 p-3 border-b border-gray-100">
                              <div className={`w-10 h-10 rounded-full flex items-center justify-center shrink-0 ${
                                ev.dateType === 'delivered' ? 'bg-green-100' : ev.dateType === 'scheduled' ? 'bg-blue-100' : 'bg-amber-100'
                              }`}>
                                {ev.dateType === 'delivered'
                                  ? <CheckCircle className="w-5 h-5 text-green-600" />
                                  : ev.dateType === 'scheduled'
                                  ? <Truck className="w-5 h-5 text-blue-600" />
                                  : <Calendar className="w-5 h-5 text-amber-600" />}
                              </div>
                              <div className="min-w-0 flex-1">
                                <p className="font-semibold text-gray-900">{ev.orderNumber}</p>
                                <p className="text-sm text-gray-600">{ev.customer}</p>
                              </div>
                              <span className={`inline-block text-[10px] font-semibold uppercase px-2 py-0.5 rounded border ${orderDeliveryStatusBadge(ev.status)}`}>
                                {ev.status}
                              </span>
                            </div>
                            <div className="px-3 py-2 text-xs text-gray-600 flex flex-wrap gap-x-4 gap-y-1">
                              <span>
                                <span className="font-medium">Type: </span>
                                {ev.dateType === 'required' ? 'Required date' : ev.dateType === 'scheduled' ? 'Scheduled departure' : 'Actual delivery'}
                              </span>
                              {ev.urgency && (
                                <span>
                                  <span className="font-medium">Urgency: </span>{ev.urgency}
                                </span>
                              )}
                            </div>
                          </li>
                        ))}
                      </ul>
                    )}
                  </div>
                )}
              </div>

              {/* Footer */}
              <div className="border-t border-gray-200 bg-gray-50 px-4 md:px-5 py-3 flex justify-end">
                <button
                  type="button"
                  onClick={() => setOrdersCalOpen(false)}
                  className="px-4 py-2 border border-gray-300 rounded-lg text-sm font-medium hover:bg-gray-100"
                >
                  Close
                </button>
              </div>
            </div>
          </ModalPortal>
        );
      })()}

      <PortalModalOverlay
        open={schedulePeriodModalOpen}
        onClose={() => setSchedulePeriodModalOpen(false)}
        mobileBottomSheet
      >
          <div
            className="bg-white w-full sm:max-w-lg sm:rounded-xl shadow-xl max-h-[90vh] overflow-y-auto"
            role="dialog"
            aria-modal="true"
            aria-labelledby="warehouse-schedule-period-modal-title"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between p-4 border-b border-gray-200 sticky top-0 bg-white z-10">
              <h2 id="warehouse-schedule-period-modal-title" className="text-lg font-semibold text-gray-900">
                Schedule period
              </h2>
              <button
                type="button"
                className="p-2 rounded-lg text-gray-500 hover:bg-gray-100 hover:text-gray-800"
                aria-label="Close"
                onClick={() => setSchedulePeriodModalOpen(false)}
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="p-4 space-y-4">
              <p className="text-sm text-gray-600">
                Filter production and purchase schedule lines by request or order date. The period stays the same when you switch branches.
              </p>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                {DATE_PERIOD_OPTIONS.map(({ kind, label }) => (
                  <button
                    key={kind}
                    type="button"
                    onClick={() => handleScheduleModalPresetPick(kind)}
                    className={`px-3 py-2 text-sm rounded-lg border transition-colors ${
                      draftSchedulePeriodKind === kind
                        ? 'bg-blue-600 text-white border-blue-600'
                        : 'bg-white text-gray-800 border-gray-300 hover:bg-gray-50'
                    }`}
                  >
                    {label}
                  </button>
                ))}
              </div>
              {draftSchedulePeriodKind === 'custom' && (
                <div className="space-y-2 pt-1 border-t border-gray-100">
                  <div className="flex flex-wrap items-center gap-2">
                    <label className="text-xs font-medium text-gray-600 w-full sm:w-auto">From</label>
                    <input
                      type="date"
                      value={draftScheduleCustomStart}
                      max={maxScheduleCustomDate}
                      onChange={(e) => setDraftScheduleCustomStart(e.target.value)}
                      className="text-sm border border-gray-300 rounded-lg px-2 py-1.5 bg-white focus:ring-2 focus:ring-red-500 focus:border-red-500"
                    />
                    <label className="text-xs font-medium text-gray-600">To</label>
                    <input
                      type="date"
                      value={draftScheduleCustomEnd}
                      min={draftScheduleCustomStart || undefined}
                      max={maxScheduleCustomDate}
                      onChange={(e) => setDraftScheduleCustomEnd(e.target.value)}
                      className="text-sm border border-gray-300 rounded-lg px-2 py-1.5 bg-white focus:ring-2 focus:ring-red-500 focus:border-red-500"
                    />
                  </div>
                  {draftScheduleCustomInvalid && (
                    <p className="text-xs text-red-600">Start must be on or before end.</p>
                  )}
                </div>
              )}
            </div>
            <div className="flex justify-end gap-2 p-4 border-t border-gray-200 bg-gray-50">
              <Button
                type="button"
                variant="outline"
                className="border-gray-300 bg-white"
                onClick={() => setSchedulePeriodModalOpen(false)}
              >
                Cancel
              </Button>
              {draftSchedulePeriodKind === 'custom' && (
                <Button
                  type="button"
                  variant="primary"
                  disabled={draftScheduleCustomInvalid}
                  onClick={applyScheduleModalCustomRange}
                >
                  Apply range
                </Button>
              )}
            </div>
          </div>
      </PortalModalOverlay>

      <PortalModalOverlay
        open={movementsPeriodModalOpen}
        onClose={() => setMovementsPeriodModalOpen(false)}
        mobileBottomSheet
      >
          <div
            className="bg-white w-full sm:max-w-lg sm:rounded-xl shadow-xl max-h-[90vh] overflow-y-auto"
            role="dialog"
            aria-modal="true"
            aria-labelledby="warehouse-movements-period-modal-title"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between p-4 border-b border-gray-200 sticky top-0 bg-white z-10">
              <h2 id="warehouse-movements-period-modal-title" className="text-lg font-semibold text-gray-900">
                Movements period
              </h2>
              <button
                type="button"
                className="p-2 rounded-lg text-gray-500 hover:bg-gray-100 hover:text-gray-800"
                aria-label="Close"
                onClick={() => setMovementsPeriodModalOpen(false)}
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="p-4 space-y-4">
              <p className="text-sm text-gray-600">
                Filter charts, order history, and usage records by date. On-hand stock always reflects the current branch level.
              </p>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                {DATE_PERIOD_OPTIONS.map(({ kind, label }) => (
                  <button
                    key={kind}
                    type="button"
                    onClick={() => handleMovementsModalPresetPick(kind)}
                    className={`px-3 py-2 text-sm rounded-lg border transition-colors ${
                      draftMovementsPeriodKind === kind
                        ? 'bg-blue-600 text-white border-blue-600'
                        : 'bg-white text-gray-800 border-gray-300 hover:bg-gray-50'
                    }`}
                  >
                    {label}
                  </button>
                ))}
              </div>
              {draftMovementsPeriodKind === 'custom' && (
                <div className="space-y-2 pt-1 border-t border-gray-100">
                  <div className="flex flex-wrap items-center gap-2">
                    <label className="text-xs font-medium text-gray-600 w-full sm:w-auto">From</label>
                    <input
                      type="date"
                      value={draftMovementsCustomStart}
                      max={maxMovementsCustomDate}
                      onChange={(e) => setDraftMovementsCustomStart(e.target.value)}
                      className="text-sm border border-gray-300 rounded-lg px-2 py-1.5 bg-white focus:ring-2 focus:ring-red-500 focus:border-red-500"
                    />
                    <label className="text-xs font-medium text-gray-600">To</label>
                    <input
                      type="date"
                      value={draftMovementsCustomEnd}
                      min={draftMovementsCustomStart || undefined}
                      max={maxMovementsCustomDate}
                      onChange={(e) => setDraftMovementsCustomEnd(e.target.value)}
                      className="text-sm border border-gray-300 rounded-lg px-2 py-1.5 bg-white focus:ring-2 focus:ring-red-500 focus:border-red-500"
                    />
                  </div>
                  {draftMovementsCustomInvalid && (
                    <p className="text-xs text-red-600">Start must be on or before end.</p>
                  )}
                </div>
              )}
            </div>
            <div className="flex justify-end gap-2 p-4 border-t border-gray-200 bg-gray-50">
              <Button
                type="button"
                variant="outline"
                className="border-gray-300 bg-white"
                onClick={() => setMovementsPeriodModalOpen(false)}
              >
                Cancel
              </Button>
              {draftMovementsPeriodKind === 'custom' && (
                <Button
                  type="button"
                  variant="primary"
                  disabled={draftMovementsCustomInvalid}
                  onClick={applyMovementsModalCustomRange}
                >
                  Apply range
                </Button>
              )}
            </div>
          </div>
      </PortalModalOverlay>


      {/* ── Fulfill Order (Record Delivery) Modal ────────────────────── */}
      {showProofModal && proofOrder && (
        <FulfillOrderModal
          isOpen={showProofModal}
          onClose={() => { setShowProofModal(false); setProofOrder(null); }}
          orderId={proofOrder.id}
          orderNumber={proofOrder.orderNumber}
          items={proofOrder.items}
          onFulfill={handleFulfillOrder}
        />
      )}

      {warehouseMarkPackedOpen && warehouseMarkPackedOrder && (
        <MarkInTransitModal
          key={warehouseMarkPackedOrder.id}
          isOpen={warehouseMarkPackedOpen}
          onClose={() => {
            if (!inTransitSubmitting) {
              setWarehouseMarkPackedOpen(false);
              setWarehouseMarkPackedOrder(null);
            }
          }}
          orderNumber={warehouseMarkPackedOrder.orderNumber}
          orderStatus={warehouseMarkPackedOrder.status}
          items={warehouseMarkPackedOrder.items}
          purpose="markPacked"
          submitting={inTransitSubmitting}
          onConfirm={async (rows) => {
            const ok = await applyWarehouseShipment(rows, warehouseMarkPackedOrder, 'Packed');
            if (ok) {
              setWarehouseMarkPackedOpen(false);
              setWarehouseMarkPackedOrder(null);
            }
          }}
        />
      )}
    </div>
  );
}
