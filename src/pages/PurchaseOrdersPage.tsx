import React, { useState, useEffect, useCallback, useMemo } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAppContext } from '@/src/store/AppContext';
import { Card, CardContent, CardHeader, CardTitle } from '@/src/components/ui/Card';
import { StatKpiCard } from '@/src/components/ui/StatKpiCard';
import { Badge } from '@/src/components/ui/Badge';
import { Button } from '@/src/components/ui/Button';
import { PortalModalOverlay } from '@/src/components/ui/PortalModalOverlay';
import { TablePagination, TABLE_PAGE_SIZE } from '@/src/components/ui/TablePagination';
import { supabase } from '@/src/lib/supabase';
import {
  DATE_PERIOD_OPTIONS,
  inDatePeriodRange,
  periodTriggerLabel,
  resolveDatePeriodQuery,
  todayIsoLocal,
  type DatePeriodKind,
} from '@/src/lib/datePeriodQuery';
import {
  downloadPurchaseOrdersWorkbook,
  fetchPurchaseOrderLinesForExport,
  type PurchaseOrderHeaderExportRow,
} from '@/src/lib/purchaseOrdersExport';
import {
  createDraftPurchaseOrder,
  poLogRoleMap,
} from '@/src/lib/createDraftPurchaseOrder';
import { usePurchaseOrderPermissions } from '@/src/lib/permissions/purchaseOrderPermissions';
import { ModuleAccessDenied } from '@/src/components/permissions/ModuleAccessDenied';
import {
  ShoppingCart,
  Search,
  Plus,
  FileText,
  Download,
  Send,
  CheckCircle,
  Clock,
  AlertTriangle,
  Loader2,
  RefreshCw,
  Package,
  PackageCheck,
  Truck,
  Ban,
  ClipboardList,
  XCircle,
  ThumbsUp,
  ArrowUpDown,
  CalendarRange,
  X,
} from 'lucide-react';
// ── Types ──────────────────────────────────────────────────
type POStatus = 'Draft' | 'Requested' | 'Rejected' | 'Accepted' | 'Sent' | 'Confirmed' | 'Partially Received' | 'Received' | 'Completed' | 'Cancelled';

interface PORow {
  id: string;
  po_number: string;
  branch_id: string | null;
  supplier_id: string | null;
  status: POStatus;
  order_date: string;
  expected_delivery_date: string | null;
  actual_delivery_date: string | null;
  total_amount: number;
  currency: string;
  payment_status: string;
  notes: string | null;
  created_by: string | null;
  created_at: string;
  is_transfer_request: boolean;
  inter_branch_request_id: string | null;
  suppliers: { name: string } | null;
  branches:  { name: string } | null;
  purchase_order_items: {
    id: string;
    raw_materials: { name: string; brand?: string | null } | null;
  }[];
}

const materialDisplayLine = (mat: { name: string; brand?: string | null } | null | undefined): string => {
  if (!mat?.name) return '';
  const brand = mat.brand?.trim();
  return brand ? `${mat.name} · ${brand}` : mat.name;
};

const poMaterialSummary = (po: PORow): string => {
  const names = po.purchase_order_items
    .map((it) => materialDisplayLine(it.raw_materials))
    .filter(Boolean);
  return names.length > 0 ? names.join(', ') : '—';
};

const fmt = (date: string | null) =>
  date ? new Date(date).toLocaleDateString('en-PH', { year: 'numeric', month: 'short', day: 'numeric' }) : '—';

const fmtAmount = (po: PORow) =>
  `${po.currency === 'USD' ? '$' : '₱'}${po.total_amount.toLocaleString()}`;

function PoCardMeta({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="min-w-0">
      <div className="text-[11px] font-medium uppercase tracking-wide text-gray-400">{label}</div>
      <div className="mt-0.5 text-sm text-gray-900">{children}</div>
    </div>
  );
}

const getStatusVariant = (status: POStatus): 'success' | 'warning' | 'danger' | 'neutral' | 'default' => {
  if (status === 'Completed')          return 'success';
  if (status === 'Received')           return 'default';
  if (status === 'Partially Received') return 'warning';
  if (status === 'Cancelled' || status === 'Rejected') return 'danger';
  if (status === 'Requested')         return 'warning';
  if (status === 'Accepted')           return 'default';
  if (status === 'Confirmed')          return 'default';
  if (status === 'Sent')               return 'default';
  return 'neutral';
};

/** Statuses that represent a closed PO — hidden by default, shown when "Show completed" is on. */
const PO_CLOSED_STATUSES: POStatus[] = ['Completed', 'Cancelled', 'Rejected'];

/** Inter-branch/transfer POs are not listed here; use **Inter-branch requests** in the app nav. */
function hideFromMainPurchaseOrderList(po: PORow): boolean {
  return (
    po.inter_branch_request_id != null ||
    po.po_number.startsWith('PO-IBR-') ||
    po.is_transfer_request === true
  );
}

const isOverdue = (po: PORow) =>
  Boolean(
    po.expected_delivery_date &&
    !po.actual_delivery_date &&
    new Date(po.expected_delivery_date) < new Date() &&
    !['Completed', 'Cancelled', 'Requested', 'Rejected', 'Accepted', 'Draft'].includes(po.status),
  );

function PurchaseOrderCard({
  po,
  showMaterials,
}: {
  po: PORow;
  showMaterials: boolean;
}) {
  const overdue = isOverdue(po);
  const materials = showMaterials ? poMaterialSummary(po) : `${po.purchase_order_items.length} item${po.purchase_order_items.length !== 1 ? 's' : ''}`;
  return (
    <div className="relative rounded-xl border border-gray-200 bg-white p-4 transition-all hover:border-red-300 hover:shadow-sm">
      <Link
        to={`/purchase-orders/${po.id}`}
        aria-label={`Open purchase order ${po.po_number}`}
        className="absolute inset-0 z-10 block rounded-xl outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-blue-500"
      />
      <div className="flex flex-row items-start justify-between gap-3">
        <div className="min-w-0 flex-1 relative z-0 pointer-events-none">
          <div className="font-mono text-sm font-semibold tabular-nums text-gray-900 break-words">
            {po.po_number}
          </div>
          <div className="mt-0.5 text-sm text-gray-800 min-w-0">
            {po.supplier_id ? (
              <span className="pointer-events-auto relative z-20">
                <Link
                  to={`/suppliers/${po.supplier_id}`}
                  title="Open supplier"
                  className="text-blue-600 hover:text-blue-800 hover:underline"
                  onClick={(e) => e.stopPropagation()}
                >
                  {po.suppliers?.name ?? '—'}
                </Link>
              </span>
            ) : (
              <span className="truncate">{po.suppliers?.name ?? '—'}</span>
            )}
          </div>
        </div>
        <Badge
          variant={getStatusVariant(po.status)}
          className="inline-flex items-center gap-1 whitespace-nowrap shrink-0 relative z-[1] pointer-events-none"
        >
          {getStatusIcon(po.status)} {po.status}
        </Badge>
      </div>
      <div className="relative z-0 pointer-events-none mt-3 grid grid-cols-2 gap-4 items-end">
        <div className="min-w-0">
          <div className="text-[11px] font-medium uppercase tracking-wide text-gray-400">Amount</div>
          <div className="mt-0.5 font-semibold tabular-nums text-gray-900">{fmtAmount(po)}</div>
        </div>
        <div className="min-w-0">
          <div className="text-[11px] font-medium uppercase tracking-wide text-gray-400">Expected</div>
          <div className={`mt-0.5 font-semibold tabular-nums ${overdue ? 'text-red-600' : 'text-gray-900'}`}>
            {fmt(po.expected_delivery_date)}
            {overdue ? ' ⚠' : ''}
          </div>
        </div>
      </div>
      <div className="relative z-0 pointer-events-none grid gap-3 pt-3 mt-3 border-t border-gray-100 grid-cols-2">
        <PoCardMeta label="Order date">
          <span className="tabular-nums">{fmt(po.order_date)}</span>
        </PoCardMeta>
        <PoCardMeta label={showMaterials ? 'Materials' : 'Items'}>
          <span className={showMaterials ? 'line-clamp-2' : 'tabular-nums font-medium'} title={showMaterials ? materials : undefined}>
            {materials}
          </span>
        </PoCardMeta>
      </div>
    </div>
  );
}

const getStatusIcon = (status: POStatus) => {
  if (status === 'Completed')          return <CheckCircle className="w-3.5 h-3.5" />;
  if (status === 'Sent')               return <Send className="w-3.5 h-3.5" />;
  if (status === 'Confirmed')          return <Truck className="w-3.5 h-3.5" />;
  if (status === 'Received')           return <PackageCheck className="w-3.5 h-3.5" />;
  if (status === 'Partially Received') return <Package className="w-3.5 h-3.5" />;
  if (status === 'Cancelled')          return <Ban className="w-3.5 h-3.5" />;
  if (status === 'Requested')          return <ClipboardList className="w-3.5 h-3.5" />;
  if (status === 'Rejected')           return <XCircle className="w-3.5 h-3.5" />;
  if (status === 'Accepted')            return <ThumbsUp className="w-3.5 h-3.5" />;
  return <FileText className="w-3.5 h-3.5" />;
};

export function PurchaseOrdersPage() {
  const { branch, employeeName, role, session, addAuditLog } = useAppContext();
  const perms = usePurchaseOrderPermissions();
  const navigate = useNavigate();
  /** Branch-scoped users (assigned branch or executive branch filter) see material names instead of item counts. */
  const showMaterialsColumn = Boolean(branch);

  const [orders, setOrders]                     = useState<PORow[]>([]);
  const [loading, setLoading]                   = useState(true);
  const [creating, setCreating]                 = useState(false);
  const [error, setError]                       = useState<string | null>(null);
  const [resolvedBranchId, setResolvedBranchId] = useState<string | null>(null);
  const [searchQuery, setSearchQuery]           = useState('');
  /** '' = all PO statuses (matches column filter pattern on Orders) */
  const [statusFilter, setStatusFilter]         = useState('');
  const [showCompleted, setShowCompleted]      = useState(false);
  const [poSortKey, setPoSortKey]              = useState<string>('order_date');
  const [poSortDir, setPoSortDir]              = useState<'asc' | 'desc'>('desc');
  const [poTablePage, setPoTablePage]         = useState(1);

  const [exportPeriodKind, setExportPeriodKind] = useState<DatePeriodKind>('month');
  const [exportCustomStart, setExportCustomStart] = useState('');
  const [exportCustomEnd, setExportCustomEnd] = useState('');
  const [exportPeriodModalOpen, setExportPeriodModalOpen] = useState(false);
  const [draftExportPeriodKind, setDraftExportPeriodKind] = useState<DatePeriodKind>('month');
  const [draftExportCustomStart, setDraftExportCustomStart] = useState('');
  const [draftExportCustomEnd, setDraftExportCustomEnd] = useState('');
  const [exportingOrders, setExportingOrders] = useState(false);

  // ── Fetch ──────────────────────────────────────────────
  const fetchOrders = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const [branchResult, ordersResult] = await Promise.all([
        branch
          ? supabase.from('branches').select('id').eq('name', branch).single()
          : Promise.resolve({ data: null }),
        supabase
          .from('purchase_orders')
          .select('*, suppliers(name), branches:branches!branch_id(name), purchase_order_items(id, raw_materials(name, brand))')
          .order('created_at', { ascending: false }),
      ]);
      if (ordersResult.error) throw ordersResult.error;
      const resolvedId = (branchResult as any).data?.id ?? null;
      setResolvedBranchId(resolvedId);
      setOrders((ordersResult.data ?? []) as unknown as PORow[]);
    } catch (e: any) {
      setError(e.message ?? 'Failed to load purchase orders');
    } finally {
      setLoading(false);
    }
  }, [branch]);

  useEffect(() => { fetchOrders(); }, [fetchOrders]);

  const exportQueryDates = useMemo(
    () => resolveDatePeriodQuery(exportPeriodKind, exportCustomStart, exportCustomEnd),
    [exportPeriodKind, exportCustomStart, exportCustomEnd],
  );

  const maxExportCustomDate = useMemo(() => todayIsoLocal(), []);

  const draftExportCustomInvalid = Boolean(
    draftExportCustomStart && draftExportCustomEnd && draftExportCustomStart > draftExportCustomEnd,
  );

  const openExportPeriodModal = () => {
    setDraftExportPeriodKind(exportPeriodKind);
    setDraftExportCustomStart(exportCustomStart);
    setDraftExportCustomEnd(exportCustomEnd);
    setExportPeriodModalOpen(true);
  };

  const handleExportPeriodChange = (kind: DatePeriodKind) => {
    setExportPeriodKind(kind);
    if (kind === 'custom') {
      const t = new Date();
      const iso = todayIsoLocal();
      const start = `${t.getFullYear()}-${String(t.getMonth() + 1).padStart(2, '0')}-01`;
      setExportCustomStart(start);
      setExportCustomEnd(iso);
    }
  };

  const handleExportModalPresetPick = (kind: DatePeriodKind) => {
    if (kind !== 'custom') {
      handleExportPeriodChange(kind);
      setExportPeriodModalOpen(false);
      return;
    }
    setDraftExportPeriodKind('custom');
    const t = new Date();
    const iso = todayIsoLocal();
    const start = `${t.getFullYear()}-${String(t.getMonth() + 1).padStart(2, '0')}-01`;
    setDraftExportCustomStart((prev) => prev || exportCustomStart || start);
    setDraftExportCustomEnd((prev) => prev || exportCustomEnd || iso);
  };

  const applyExportModalCustomRange = () => {
    setExportPeriodKind('custom');
    setExportCustomStart(draftExportCustomStart);
    setExportCustomEnd(draftExportCustomEnd);
    setExportPeriodModalOpen(false);
  };

  useEffect(() => {
    if (!exportPeriodModalOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setExportPeriodModalOpen(false);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [exportPeriodModalOpen]);

  useEffect(() => {
    setStatusFilter('');
  }, [branch]);

  // ── Filter ─────────────────────────────────────────────
  const branchFiltered = orders.filter(po =>
    !resolvedBranchId || po.branch_id === resolvedBranchId
  );

  const visiblePurchaseOrders = useMemo(
    () => branchFiltered.filter((po) => !hideFromMainPurchaseOrderList(po)),
    [branchFiltered],
  );

  const dateFilteredPurchaseOrders = useMemo(() => {
    if (exportQueryDates.invalid) return visiblePurchaseOrders;
    return visiblePurchaseOrders.filter((po) =>
      inDatePeriodRange(po.order_date, exportQueryDates.from, exportQueryDates.to),
    );
  }, [visiblePurchaseOrders, exportQueryDates]);

  const distinctPoStatuses = useMemo(() => {
    const pool = showCompleted
      ? dateFilteredPurchaseOrders
      : dateFilteredPurchaseOrders.filter((po) => !PO_CLOSED_STATUSES.includes(po.status));
    const s = new Set<POStatus>(pool.map((po) => po.status).filter((v): v is POStatus => Boolean(v)));
    return Array.from(s).sort((a, b) => a.localeCompare(b));
  }, [dateFilteredPurchaseOrders, showCompleted]);

  // Reset status filter if it's now hidden by the showCompleted toggle
  useEffect(() => {
    if (!showCompleted && PO_CLOSED_STATUSES.includes(statusFilter as POStatus)) {
      setStatusFilter('');
    }
  }, [showCompleted, statusFilter]);

  const filtered = dateFilteredPurchaseOrders.filter((po) => {
    if (!showCompleted && PO_CLOSED_STATUSES.includes(po.status)) return false;
    const q = searchQuery.toLowerCase();
    const matchesSearch =
      po.po_number.toLowerCase().includes(q) ||
      (po.suppliers?.name ?? '').toLowerCase().includes(q) ||
      (po.branches?.name ?? '').toLowerCase().includes(q) ||
      poMaterialSummary(po).toLowerCase().includes(q);
    const matchesStatus = statusFilter === '' || po.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  const sortedPOs = useMemo(() => {
    return [...filtered].sort((a, b) => {
      let av: string | number;
      let bv: string | number;
      switch (poSortKey) {
        case 'po_number': av = a.po_number; bv = b.po_number; break;
        case 'order_date': av = a.order_date; bv = b.order_date; break;
        case 'supplier': av = a.suppliers?.name ?? ''; bv = b.suppliers?.name ?? ''; break;
        case 'items':
          av = showMaterialsColumn ? poMaterialSummary(a) : a.purchase_order_items.length;
          bv = showMaterialsColumn ? poMaterialSummary(b) : b.purchase_order_items.length;
          break;
        case 'amount': av = a.total_amount; bv = b.total_amount; break;
        case 'expected': av = a.expected_delivery_date ?? ''; bv = b.expected_delivery_date ?? ''; break;
        case 'status': av = a.status; bv = b.status; break;
        default: av = a.order_date; bv = b.order_date;
      }
      if (typeof av === 'number' && typeof bv === 'number') {
        if (av < bv) return poSortDir === 'asc' ? -1 : 1;
        if (av > bv) return poSortDir === 'asc' ? 1 : -1;
        return 0;
      }
      const as = String(av);
      const bs = String(bv);
      if (as < bs) return poSortDir === 'asc' ? -1 : 1;
      if (as > bs) return poSortDir === 'asc' ? 1 : -1;
      return 0;
    });
  }, [filtered, poSortKey, poSortDir, showMaterialsColumn]);

  const poTotalListPages = Math.max(1, Math.ceil(sortedPOs.length / TABLE_PAGE_SIZE) || 1);
  const pagedPOs = useMemo(() => {
    const p = Math.min(poTablePage, poTotalListPages);
    const start = (p - 1) * TABLE_PAGE_SIZE;
    return sortedPOs.slice(start, start + TABLE_PAGE_SIZE);
  }, [sortedPOs, poTablePage, poTotalListPages]);

  useEffect(() => {
    if (poTablePage > poTotalListPages) setPoTablePage(poTotalListPages);
  }, [poTablePage, poTotalListPages]);

  useEffect(() => {
    setPoTablePage(1);
  }, [searchQuery, statusFilter, showCompleted, resolvedBranchId, exportPeriodKind, exportCustomStart, exportCustomEnd, poSortKey, poSortDir]);

  // ── KPIs ───────────────────────────────────────────────
  const totalPOs     = dateFilteredPurchaseOrders.length;
  const draftPOs     = dateFilteredPurchaseOrders.filter((po) => po.status === 'Draft').length;
  const awaitingPOs  = dateFilteredPurchaseOrders.filter((po) => po.status === 'Requested').length;
  // "In progress" = active POs that are NOT yet closed — Partially Received is active, not completed
  const pendingPOs   = dateFilteredPurchaseOrders.filter(po =>
    ['Accepted', 'Sent', 'Confirmed', 'Partially Received', 'Received'].includes(po.status)
  ).length;
  const completedPOs = dateFilteredPurchaseOrders.filter(po =>
    PO_CLOSED_STATUSES.includes(po.status)
  ).length;

  // ── New PO: empty shell as Draft (same pattern as customer orders / production requests) ──
  const handleNewPO = async () => {
    setCreating(true);
    try {
      let branchId: string | null = null;
      if (branch) {
        const { data: bd } = await supabase.from('branches').select('id').eq('name', branch).single();
        branchId = bd?.id ?? null;
      }
      const actor = employeeName || session?.user?.email || 'User';
      const logRole = poLogRoleMap[role] ?? 'System';
      const { id } = await createDraftPurchaseOrder({ branchId, actor, logRole, createdByAuthUserId: session?.user?.id ?? null });
      navigate(`/purchase-orders/${id}`);
    } catch (e: unknown) {
      alert(e instanceof Error ? e.message : 'Failed to create purchase order');
    } finally {
      setCreating(false);
    }
  };

  // ── Loading / Error ────────────────────────────────────
  if (loading) {
    return (
      <div className="flex items-center justify-center h-96">
        <div className="text-center">
          <Loader2 className="w-10 h-10 animate-spin text-red-500 mx-auto" />
          <p className="mt-4 text-gray-500">Loading purchase orders…</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex items-center justify-center h-96">
        <div className="text-center">
          <AlertTriangle className="w-12 h-12 text-orange-500 mx-auto mb-3" />
          <p className="text-gray-800 font-semibold mb-1">Failed to load purchase orders</p>
          <p className="text-sm text-gray-500 mb-4">{error}</p>
          <Button variant="outline" onClick={fetchOrders} className="gap-2">
            <RefreshCw className="w-4 h-4" /> Retry
          </Button>
        </div>
      </div>
    );
  }

  if (!perms.pageAccess) {
    return <ModuleAccessDenied moduleName="Purchase Orders" />;
  }

  return (
    <div className="space-y-4 sm:space-y-6 p-3 sm:p-4 md:p-6">

      {/* ── Header ── */}
      <div className="flex flex-nowrap items-center justify-between gap-3">
        <div className="min-w-0">
          <h1 className="text-xl sm:text-2xl font-bold text-gray-900 truncate">Purchase Orders</h1>
        </div>
        {perms.creation && (
          <Button
            variant="primary"
            onClick={() => void handleNewPO()}
            disabled={creating}
            className="gap-2 shrink-0 whitespace-nowrap"
          >
            {creating
              ? <><Loader2 className="w-4 h-4 animate-spin" /> Creating…</>
              : <><Plus className="w-4 h-4" /> New Purchase Order</>
            }
          </Button>
        )}
      </div>

      {/* ── KPI Cards ── */}
      <div className="grid grid-cols-2 max-[450px]:grid-cols-1 min-[1351px]:grid-cols-4 gap-4">
        <StatKpiCard
          label="Total POs"
          value={String(totalPOs)}
          tone="blue"
          icon={<ShoppingCart />}
          sub={draftPOs > 0 ? `Draft: ${draftPOs}` : undefined}
        />
        <StatKpiCard label="Pending approval" value={String(awaitingPOs)} tone="amber" icon={<ClipboardList />} />
        <StatKpiCard label="In progress" value={String(pendingPOs)} tone="orange" icon={<Clock />} />
        <StatKpiCard label="Completed / closed" value={String(completedPOs)} tone="emerald" icon={<CheckCircle />} sub="Completed · Cancelled · Rejected" />
      </div>

      <Card>
        <CardHeader className="space-y-4">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <CardTitle>
              Purchase Orders — {filtered.length} result{filtered.length !== 1 ? 's' : ''}
            </CardTitle>
            <div className="flex flex-nowrap items-center gap-2 shrink-0">
              <Button
                type="button"
                variant="outline"
                className="gap-2 border-gray-300 bg-white max-w-[18rem]"
                aria-haspopup="dialog"
                aria-expanded={exportPeriodModalOpen}
                aria-label="Choose export period"
                onClick={openExportPeriodModal}
              >
                <CalendarRange className="w-4 h-4 shrink-0 text-gray-600" aria-hidden />
                <span className="truncate text-left text-sm font-normal">
                  {periodTriggerLabel(exportPeriodKind, exportCustomStart, exportCustomEnd)}
                </span>
              </Button>
              <Button
                type="button"
                variant="outline"
                className="gap-2 border-gray-300 bg-white"
                disabled={exportingOrders || loading || exportQueryDates.invalid}
                onClick={async () => {
                  if (exportingOrders || loading || exportQueryDates.invalid) return;
                  if (filtered.length === 0) {
                    window.alert('No purchase orders match the current filters and date range.');
                    return;
                  }
                  setExportingOrders(true);
                  try {
                    const headerRows: PurchaseOrderHeaderExportRow[] = filtered.map((po) => ({
                      po_number: po.po_number,
                      order_date: po.order_date.slice(0, 10),
                      supplier: po.suppliers?.name ?? '',
                      branch: po.branches?.name ?? '',
                      line_count: po.purchase_order_items.length,
                      total_amount: po.total_amount,
                      currency: po.currency,
                      expected_delivery_date: po.expected_delivery_date
                        ? po.expected_delivery_date.slice(0, 10)
                        : '',
                      actual_delivery_date: po.actual_delivery_date
                        ? po.actual_delivery_date.slice(0, 10)
                        : '',
                      status: po.status,
                      payment_status: po.payment_status ?? '',
                      created_by: po.created_by ?? '',
                    }));
                    const lines = await fetchPurchaseOrderLinesForExport(filtered.map((po) => po.id));
                    await downloadPurchaseOrdersWorkbook(branch ?? 'All branches', headerRows, lines);
                    addAuditLog(
                      'Exported purchase orders workbook',
                      'Purchase',
                      `${filtered.length} orders · ${exportQueryDates.displayLabel}`,
                    );
                  } catch (e) {
                    window.alert(e instanceof Error ? e.message : 'Export failed.');
                  } finally {
                    setExportingOrders(false);
                  }
                }}
              >
                {exportingOrders ? (
                  <Loader2 className="w-4 h-4 animate-spin" aria-hidden />
                ) : (
                  <Download className="w-4 h-4" aria-hidden />
                )}
                {exportingOrders ? 'Exporting…' : 'Export'}
              </Button>
            </div>
          </div>
          <div className="flex flex-col gap-3">
            <div className="flex flex-nowrap items-center gap-2">
              <div className="relative min-w-0 flex-1">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 w-4 h-4" />
                <input
                  type="text"
                  placeholder={showMaterialsColumn ? 'Search by PO number, supplier, or material…' : 'Search by PO number or supplier…'}
                  value={searchQuery}
                  onChange={e => setSearchQuery(e.target.value)}
                  className="w-full pl-10 pr-3 py-2 text-sm border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none"
                />
              </div>
              <button
                type="button"
                onClick={() => setShowCompleted((v) => !v)}
                className={`inline-flex items-center justify-center gap-2 h-9 px-3 rounded-lg border text-sm font-medium transition-colors shrink-0 whitespace-nowrap ${
                  showCompleted
                    ? 'bg-white border-emerald-500 text-emerald-700 shadow-[0_0_8px_2px_rgba(16,185,129,0.35)] hover:border-emerald-600'
                    : 'bg-white border-gray-300 text-gray-600 hover:bg-gray-50'
                }`}
              >
                <CheckCircle className="w-4 h-4" />
                Show completed
              </button>
            </div>
            <div className="flex flex-nowrap items-center gap-2">
              <div className="relative min-w-0 flex-1">
                <ArrowUpDown className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400 pointer-events-none" />
                <select
                  aria-label="Sort purchase orders by"
                  value={poSortKey}
                  onChange={(e) => setPoSortKey(e.target.value)}
                  className="w-full h-9 pl-9 pr-3 text-sm text-gray-900 border border-gray-300 rounded-lg bg-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                >
                  <option value="order_date">Order date</option>
                  <option value="po_number">PO number</option>
                  <option value="supplier">Supplier</option>
                  <option value="items">{showMaterialsColumn ? 'Materials' : 'Items'}</option>
                  <option value="amount">Amount</option>
                  <option value="expected">Expected delivery</option>
                  <option value="status">Status</option>
                </select>
              </div>
              <select
                aria-label="Sort direction"
                value={poSortDir}
                onChange={(e) => setPoSortDir(e.target.value as 'asc' | 'desc')}
                className="h-9 min-w-0 flex-1 text-sm text-gray-900 border border-gray-300 rounded-lg px-3 bg-white focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                <option value="desc">Descending</option>
                <option value="asc">Ascending</option>
              </select>
            </div>
            <select
              aria-label="Filter by status"
              value={statusFilter}
              onChange={e => setStatusFilter(e.target.value)}
              className="h-9 w-full text-sm text-gray-900 border border-gray-300 rounded-lg px-3 bg-white focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              <option value="">All statuses</option>
              {distinctPoStatuses.map((s) => (
                <option key={s} value={s}>{s}</option>
              ))}
            </select>
          </div>
        </CardHeader>
        <CardContent>
          {filtered.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-16">
              <ShoppingCart className="w-12 h-12 text-gray-300 mb-4" />
              <p className="text-gray-500 text-sm">No purchase orders found</p>
            </div>
          ) : (
            <>
              <div className="grid grid-cols-2 max-[900px]:grid-cols-1 min-[1600px]:grid-cols-3 gap-3">
                {pagedPOs.map((po) => (
                  <PurchaseOrderCard key={po.id} po={po} showMaterials={showMaterialsColumn} />
                ))}
              </div>
              <TablePagination
                page={poTablePage}
                total={sortedPOs.length}
                onPageChange={setPoTablePage}
                className="mt-4 px-0 pb-0 bg-transparent"
              />
            </>
          )}
        </CardContent>
      </Card>

      <PortalModalOverlay
        open={exportPeriodModalOpen}
        onClose={() => setExportPeriodModalOpen(false)}
        mobileBottomSheet
      >
          <div
            className="bg-white w-full sm:max-w-lg sm:rounded-xl shadow-xl max-h-[90vh] overflow-y-auto"
            role="dialog"
            aria-modal="true"
            aria-labelledby="po-export-period-modal-title"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between p-4 border-b border-gray-200 sticky top-0 bg-white z-10">
              <h2 id="po-export-period-modal-title" className="text-lg font-semibold text-gray-900">
                Export period
              </h2>
              <button
                type="button"
                className="p-2 rounded-lg text-gray-500 hover:bg-gray-100 hover:text-gray-800"
                aria-label="Close"
                onClick={() => setExportPeriodModalOpen(false)}
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="p-4 space-y-4">
              <p className="text-sm text-gray-600">
                Choose a preset or custom range. The list, summary cards, and export all use this period. It stays the same when you switch branches.
              </p>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                {DATE_PERIOD_OPTIONS.map(({ kind, label }) => (
                  <button
                    key={kind}
                    type="button"
                    onClick={() => handleExportModalPresetPick(kind)}
                    className={`px-3 py-2 text-sm rounded-lg border transition-colors ${
                      draftExportPeriodKind === kind
                        ? 'bg-blue-600 text-white border-blue-600'
                        : 'bg-white text-gray-800 border-gray-300 hover:bg-gray-50'
                    }`}
                  >
                    {label}
                  </button>
                ))}
              </div>
              {draftExportPeriodKind === 'custom' && (
                <div className="space-y-2 pt-1 border-t border-gray-100">
                  <div className="flex flex-wrap items-center gap-2">
                    <label className="text-xs font-medium text-gray-600 w-full sm:w-auto">From</label>
                    <input
                      type="date"
                      value={draftExportCustomStart}
                      max={maxExportCustomDate}
                      onChange={(e) => setDraftExportCustomStart(e.target.value)}
                      className="text-sm border border-gray-300 rounded-lg px-2 py-1.5 bg-white focus:ring-2 focus:ring-red-500 focus:border-red-500"
                    />
                    <label className="text-xs font-medium text-gray-600">To</label>
                    <input
                      type="date"
                      value={draftExportCustomEnd}
                      min={draftExportCustomStart || undefined}
                      max={maxExportCustomDate}
                      onChange={(e) => setDraftExportCustomEnd(e.target.value)}
                      className="text-sm border border-gray-300 rounded-lg px-2 py-1.5 bg-white focus:ring-2 focus:ring-red-500 focus:border-red-500"
                    />
                  </div>
                  {draftExportCustomInvalid && (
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
                onClick={() => setExportPeriodModalOpen(false)}
              >
                Cancel
              </Button>
              {draftExportPeriodKind === 'custom' && (
                <Button
                  type="button"
                  variant="primary"
                  disabled={draftExportCustomInvalid}
                  onClick={applyExportModalCustomRange}
                >
                  Apply range
                </Button>
              )}
            </div>
          </div>
      </PortalModalOverlay>
    </div>
  );
}
