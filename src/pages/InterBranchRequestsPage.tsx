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
  downloadInterBranchRequestsWorkbook,
  fetchInterBranchRequestLinesForExport,
  type InterBranchRequestHeaderExportRow,
} from '@/src/lib/interBranchRequestsExport';
import { useInterBranchRequestPermissions } from '@/src/lib/permissions/interBranchRequestPermissions';
import { useProductionRequestPermissions } from '@/src/lib/permissions/productionRequestPermissions';
import { ModuleAccessDenied } from '@/src/components/permissions/ModuleAccessDenied';
import {
  Search,
  Plus,
  Factory,
  RefreshCw,
  AlertTriangle,
  Loader2,
  CheckCircle,
  ClipboardList,
  ArrowUpDown,
  ThumbsUp,
  XCircle,
  Ban,
  FileText,
  GitBranch,
  Calendar,
  Package,
  Truck,
  CalendarRange,
  Download,
  X,
} from 'lucide-react';
import type { IBRStatus } from '@/src/lib/interBranchRequest';

const getStatusVariant = (status: IBRStatus): 'success' | 'warning' | 'danger' | 'neutral' | 'default' | 'info' => {
  if (status === 'Fulfilled' || status === 'Completed' || status === 'Delivered') return 'success';
  if (status === 'Cancelled' || status === 'Rejected') return 'danger';
  if (status === 'Pending') return 'warning';
  if (status === 'Approved' || status === 'Scheduled') return 'info';
  if (status === 'Draft') return 'neutral';
  if (['Loading', 'Packed', 'Ready', 'In Transit', 'Partially Fulfilled'].includes(status)) return 'warning';
  return 'neutral';
};

const getIBRStatusIcon = (status: IBRStatus) => {
  if (status === 'Fulfilled' || status === 'Completed' || status === 'Delivered') return <CheckCircle className="w-3.5 h-3.5" />;
  if (status === 'Cancelled') return <Ban className="w-3.5 h-3.5" />;
  if (status === 'Draft') return <FileText className="w-3.5 h-3.5" />;
  if (status === 'Pending') return <ClipboardList className="w-3.5 h-3.5" />;
  if (status === 'Rejected') return <XCircle className="w-3.5 h-3.5" />;
  if (status === 'Approved') return <ThumbsUp className="w-3.5 h-3.5" />;
  if (status === 'Scheduled') return <Calendar className="w-3.5 h-3.5" />;
  if (status === 'Loading' || status === 'Packed' || status === 'Ready') return <Package className="w-3.5 h-3.5" />;
  if (status === 'In Transit') return <Truck className="w-3.5 h-3.5" />;
  if (status === 'Partially Fulfilled') return <GitBranch className="w-3.5 h-3.5" />;
  return <GitBranch className="w-3.5 h-3.5" />;
};

interface IBRListRow {
  id: string;
  ibr_number: string;
  status: IBRStatus;
  requesting_branch_id: string;
  fulfilling_branch_id: string;
  created_at: string;
  created_by: string | null;
  scheduled_departure_date: string | null;
  req_br: { name: string } | null;
  ful_br: { name: string } | null;
  inter_branch_request_items: { id: string }[];
}

const fmt = (d: string | null) =>
  d ? new Date(d).toLocaleDateString('en-PH', { year: 'numeric', month: 'short', day: 'numeric' }) : '—';

function IbrCardMeta({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="min-w-0">
      <div className="text-[11px] font-medium uppercase tracking-wide text-gray-400">{label}</div>
      <div className="mt-0.5 text-sm text-gray-900">{children}</div>
    </div>
  );
}

function InterBranchRequestCard({ r }: { r: IBRListRow }) {
  return (
    <div className="relative rounded-xl border border-gray-200 bg-white p-4 transition-all hover:border-red-300 hover:shadow-sm">
      <Link
        to={`/inter-branch-requests/${r.id}`}
        aria-label={`Open inter-branch request ${r.ibr_number}`}
        className="absolute inset-0 z-10 block rounded-xl outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-blue-500"
      />
      <div className="flex flex-row items-start justify-between gap-3">
        <div className="min-w-0 flex-1 relative z-0 pointer-events-none">
          <div className="font-mono text-sm font-semibold tabular-nums text-gray-900 break-words">
            {r.ibr_number}
          </div>
          <div className="mt-0.5 text-sm text-gray-800 truncate">
            {r.req_br?.name ?? '—'} → {r.ful_br?.name ?? '—'}
          </div>
        </div>
        <Badge
          variant={getStatusVariant(r.status)}
          className="inline-flex items-center gap-1 whitespace-nowrap shrink-0 relative z-[1] pointer-events-none"
        >
          {getIBRStatusIcon(r.status)} {r.status}
        </Badge>
      </div>
      <div className="relative z-0 pointer-events-none mt-3 grid grid-cols-2 gap-4 items-end">
        <div className="min-w-0">
          <div className="text-[11px] font-medium uppercase tracking-wide text-gray-400">Requesting</div>
          <div className="mt-0.5 font-semibold text-gray-900 truncate">{r.req_br?.name ?? '—'}</div>
        </div>
        <div className="min-w-0">
          <div className="text-[11px] font-medium uppercase tracking-wide text-gray-400">Fulfilling</div>
          <div className="mt-0.5 font-semibold text-gray-900 truncate">{r.ful_br?.name ?? '—'}</div>
        </div>
      </div>
      <div className="relative z-0 pointer-events-none grid gap-3 pt-3 mt-3 border-t border-gray-100 grid-cols-2">
        <IbrCardMeta label="Created">
          <span className="tabular-nums">{fmt(r.created_at)}</span>
        </IbrCardMeta>
        <IbrCardMeta label="Lines">
          <span className="tabular-nums font-medium">{r.inter_branch_request_items.length}</span>
        </IbrCardMeta>
      </div>
    </div>
  );
}

export function InterBranchRequestsPage() {
  const { branch, addAuditLog } = useAppContext();
  const perms = useInterBranchRequestPermissions();
  const prPerms = useProductionRequestPermissions();
  const navigate = useNavigate();
  const [rows, setRows] = useState<IBRListRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [resolvedId, setResolvedId] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [ibrSortKey, setIbrSortKey] = useState<string>('created_at');
  const [ibrSortDir, setIbrSortDir] = useState<'asc' | 'desc'>('desc');
  const [tablePage, setTablePage] = useState(1);

  const [exportPeriodKind, setExportPeriodKind] = useState<DatePeriodKind>('month');
  const [exportCustomStart, setExportCustomStart] = useState('');
  const [exportCustomEnd, setExportCustomEnd] = useState('');
  const [exportPeriodModalOpen, setExportPeriodModalOpen] = useState(false);
  const [draftExportPeriodKind, setDraftExportPeriodKind] = useState<DatePeriodKind>('month');
  const [draftExportCustomStart, setDraftExportCustomStart] = useState('');
  const [draftExportCustomEnd, setDraftExportCustomEnd] = useState('');
  const [exportingRequests, setExportingRequests] = useState(false);

  const fetchRows = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const [branchResult, res] = await Promise.all([
        branch
          ? supabase.from('branches').select('id').eq('name', branch).single()
          : Promise.resolve({ data: null }),
        supabase
          .from('inter_branch_requests')
          .select(
            'id, ibr_number, status, requesting_branch_id, fulfilling_branch_id, created_at, created_by, scheduled_departure_date, req_br:branches!requesting_branch_id(name), ful_br:branches!fulfilling_branch_id(name), inter_branch_request_items(id)',
          )
          .order('created_at', { ascending: false }),
      ]);
      if (res.error) throw res.error;
      setRows((res.data ?? []) as unknown as IBRListRow[]);
      setResolvedId((branchResult as { data: { id: string } | null }).data?.id ?? null);
    } catch (e: unknown) {
      setError(e instanceof Error ? e.message : 'Failed to load inter-branch requests');
    } finally {
      setLoading(false);
    }
  }, [branch]);

  useEffect(() => {
    void fetchRows();
  }, [fetchRows]);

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

  const branchFiltered = rows.filter(
    (r) => !resolvedId || r.requesting_branch_id === resolvedId || r.fulfilling_branch_id === resolvedId,
  );

  const dateFilteredInterBranchRequests = useMemo(() => {
    if (exportQueryDates.invalid) return branchFiltered;
    return branchFiltered.filter((r) =>
      inDatePeriodRange(r.created_at, exportQueryDates.from, exportQueryDates.to),
    );
  }, [branchFiltered, exportQueryDates]);

  const distinctStatuses = useMemo((): string[] => {
    const s = new Set<string>(dateFilteredInterBranchRequests.map((r) => String(r.status)).filter(Boolean));
    return Array.from(s).sort((a, b) => a.localeCompare(b));
  }, [dateFilteredInterBranchRequests]);

  const filtered = dateFilteredInterBranchRequests.filter((r) => {
    const q = searchQuery.toLowerCase();
    const matchesSearch =
      r.ibr_number.toLowerCase().includes(q) ||
      (r.created_by ?? '').toLowerCase().includes(q) ||
      (r.req_br?.name ?? '').toLowerCase().includes(q) ||
      (r.ful_br?.name ?? '').toLowerCase().includes(q);
    const matchesStatus = statusFilter === '' || r.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  const sortedRows = useMemo(() => {
    return [...filtered].sort((a, b) => {
      let av: string | number;
      let bv: string | number;
      switch (ibrSortKey) {
        case 'ibr_number':
          av = a.ibr_number;
          bv = b.ibr_number;
          break;
        case 'created_at':
          av = a.created_at;
          bv = b.created_at;
          break;
        case 'req':
          av = a.req_br?.name ?? '';
          bv = b.req_br?.name ?? '';
          break;
        case 'ful':
          av = a.ful_br?.name ?? '';
          bv = b.ful_br?.name ?? '';
          break;
        case 'items':
          av = a.inter_branch_request_items.length;
          bv = b.inter_branch_request_items.length;
          break;
        case 'status':
          av = a.status;
          bv = b.status;
          break;
        default:
          av = a.created_at;
          bv = b.created_at;
      }
      if (typeof av === 'number' && typeof bv === 'number') {
        if (av < bv) return ibrSortDir === 'asc' ? -1 : 1;
        if (av > bv) return ibrSortDir === 'asc' ? 1 : -1;
        return 0;
      }
      const as = String(av);
      const bs = String(bv);
      if (as < bs) return ibrSortDir === 'asc' ? -1 : 1;
      if (as > bs) return ibrSortDir === 'asc' ? 1 : -1;
      return 0;
    });
  }, [filtered, ibrSortKey, ibrSortDir]);

  const totalPages = Math.max(1, Math.ceil(sortedRows.length / TABLE_PAGE_SIZE) || 1);
  const pagedRows = useMemo(() => {
    const p = Math.min(tablePage, totalPages);
    const start = (p - 1) * TABLE_PAGE_SIZE;
    return sortedRows.slice(start, start + TABLE_PAGE_SIZE);
  }, [sortedRows, tablePage, totalPages]);

  useEffect(() => {
    if (tablePage > totalPages) setTablePage(totalPages);
  }, [tablePage, totalPages]);

  useEffect(() => {
    setTablePage(1);
  }, [searchQuery, statusFilter, resolvedId, exportPeriodKind, exportCustomStart, exportCustomEnd]);

  const totalIbr = dateFilteredInterBranchRequests.length;
  const drafts = dateFilteredInterBranchRequests.filter((r) => r.status === 'Draft').length;
  const pendingApproval = dateFilteredInterBranchRequests.filter((r) => r.status === 'Pending').length;
  const approved = dateFilteredInterBranchRequests.filter((r) => r.status === 'Approved').length;
  const fulfilled = dateFilteredInterBranchRequests.filter(
    (r) => r.status === 'Fulfilled' || r.status === 'Completed' || r.status === 'Delivered',
  ).length;

  if (loading) {
    return (
      <div className="flex items-center justify-center h-96">
        <div className="text-center">
          <Loader2 className="w-10 h-10 animate-spin text-red-500 mx-auto" />
          <p className="mt-4 text-gray-500">Loading inter-branch requests…</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex items-center justify-center h-96">
        <div className="text-center max-w-md px-4">
          <AlertTriangle className="w-12 h-12 text-orange-500 mx-auto mb-3" />
          <p className="text-gray-800 font-semibold mb-1">Failed to load inter-branch requests</p>
          <p className="text-sm text-gray-500 mb-2">{error}</p>
          <p className="text-xs text-gray-500 mb-4">
            Re-apply <code className="bg-gray-100 px-1 rounded">database/schema.sql</code> in Supabase if the
            inter-branch tables are missing, then run{' '}
            <code className="bg-gray-100 px-1 rounded">NOTIFY pgrst, 'reload schema';</code>.
          </p>
          <Button variant="outline" onClick={() => void fetchRows()} className="gap-2">
            <RefreshCw className="w-4 h-4" /> Retry
          </Button>
        </div>
      </div>
    );
  }

  if (!perms.pageAccess) {
    return <ModuleAccessDenied moduleName="Inter-branch Requests" />;
  }

  return (
    <div className="space-y-4 sm:space-y-6 p-3 sm:p-4 md:p-6">
      <div className="flex flex-row max-[550px]:flex-col items-center max-[550px]:items-stretch justify-between gap-3">
        <div className="min-w-0">
          <h1 className="text-xl sm:text-2xl font-bold text-gray-900 truncate">Inter-branch requests</h1>
        </div>
        <div className="flex items-center gap-2 shrink-0 max-[550px]:w-full">
          {prPerms.pageAccess && (
          <Button type="button" variant="outline" onClick={() => navigate('/production-requests')} className="gap-2 whitespace-nowrap">
            <Factory className="w-4 h-4" /> Production requests
          </Button>
          )}
          {perms.creation && (
          <Button variant="primary" onClick={() => navigate('/inter-branch-requests/new')} className="gap-2 whitespace-nowrap">
            <Plus className="w-4 h-4" /> New inter-branch request
          </Button>
          )}
        </div>
      </div>

      <div className="grid grid-cols-2 max-[450px]:grid-cols-1 min-[1351px]:grid-cols-4 gap-4">
        <StatKpiCard
          label="Total"
          value={String(totalIbr)}
          tone="indigo"
          icon={<Factory />}
          sub={drafts > 0 ? `Draft: ${drafts}` : undefined}
        />
        <StatKpiCard label="Pending approval" value={String(pendingApproval)} tone="amber" icon={<ClipboardList />} />
        <StatKpiCard label="Approved" value={String(approved)} tone="blue" icon={<ThumbsUp />} />
        <StatKpiCard label="Fulfilled" value={String(fulfilled)} tone="emerald" icon={<CheckCircle />} />
      </div>

      <Card>
        <CardHeader className="space-y-4">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <CardTitle>
              Inter-branch requests — {filtered.length} result{filtered.length !== 1 ? 's' : ''}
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
                disabled={exportingRequests || loading || exportQueryDates.invalid}
                onClick={async () => {
                  if (exportingRequests || loading || exportQueryDates.invalid) return;
                  if (filtered.length === 0) {
                    window.alert('No inter-branch requests match the current filters and date range.');
                    return;
                  }
                  setExportingRequests(true);
                  try {
                    const headerRows: InterBranchRequestHeaderExportRow[] = filtered.map((r) => ({
                      ibr_number: r.ibr_number,
                      created_at: r.created_at.slice(0, 10),
                      requesting_branch_id: r.requesting_branch_id,
                      fulfilling_branch_id: r.fulfilling_branch_id,
                      requesting_branch: r.req_br?.name ?? '',
                      fulfilling_branch: r.ful_br?.name ?? '',
                      line_count: r.inter_branch_request_items.length,
                      status: r.status,
                      created_by: r.created_by ?? '',
                      scheduled_departure: r.scheduled_departure_date
                        ? r.scheduled_departure_date.slice(0, 10)
                        : '',
                    }));
                    const lines = await fetchInterBranchRequestLinesForExport(filtered.map((r) => r.id));
                    await downloadInterBranchRequestsWorkbook(
                      branch ?? 'All branches',
                      resolvedId,
                      headerRows,
                      lines,
                    );
                    addAuditLog(
                      'Exported inter-branch requests workbook',
                      'Inter-branch',
                      `${filtered.length} requests · ${exportQueryDates.displayLabel}`,
                    );
                  } catch (e) {
                    window.alert(e instanceof Error ? e.message : 'Export failed.');
                  } finally {
                    setExportingRequests(false);
                  }
                }}
              >
                {exportingRequests ? (
                  <Loader2 className="w-4 h-4 animate-spin" aria-hidden />
                ) : (
                  <Download className="w-4 h-4" aria-hidden />
                )}
                {exportingRequests ? 'Exporting…' : 'Export'}
              </Button>
            </div>
          </div>
          <div className="flex flex-col gap-3">
            <div className="relative min-w-0">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 w-4 h-4" />
              <input
                type="text"
                placeholder="Search by IBR #, branch, or requested by…"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-10 pr-3 py-2 text-sm border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none"
              />
            </div>
            <div className="flex flex-nowrap items-center gap-2">
              <div className="relative min-w-0 flex-1">
                <ArrowUpDown className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400 pointer-events-none" />
                <select
                  aria-label="Sort inter-branch requests by"
                  value={ibrSortKey}
                  onChange={(e) => setIbrSortKey(e.target.value)}
                  className="w-full h-9 pl-9 pr-3 text-sm text-gray-900 border border-gray-300 rounded-lg bg-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                >
                  <option value="created_at">Created date</option>
                  <option value="ibr_number">IBR number</option>
                  <option value="req">Requesting branch</option>
                  <option value="ful">Fulfilling branch</option>
                  <option value="items">Lines</option>
                  <option value="status">Status</option>
                </select>
              </div>
              <select
                aria-label="Sort direction"
                value={ibrSortDir}
                onChange={(e) => setIbrSortDir(e.target.value as 'asc' | 'desc')}
                className="h-9 min-w-0 flex-1 text-sm text-gray-900 border border-gray-300 rounded-lg px-3 bg-white focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                <option value="desc">Descending</option>
                <option value="asc">Ascending</option>
              </select>
            </div>
            <select
              aria-label="Filter by status"
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="h-9 w-full text-sm text-gray-900 border border-gray-300 rounded-lg px-3 bg-white focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              <option value="">All statuses</option>
              {distinctStatuses.map((s) => (
                <option key={s} value={s}>
                  {s}
                </option>
              ))}
            </select>
          </div>
        </CardHeader>
        <CardContent>
          {filtered.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-16">
              <GitBranch className="w-12 h-12 text-gray-300 mb-4" />
              <p className="text-gray-500 text-sm">No inter-branch requests found</p>
            </div>
          ) : (
            <>
              <div className="grid grid-cols-2 max-[900px]:grid-cols-1 min-[1600px]:grid-cols-3 gap-3">
                {pagedRows.map((r) => (
                  <InterBranchRequestCard key={r.id} r={r} />
                ))}
              </div>
              <TablePagination
                page={tablePage}
                total={sortedRows.length}
                onPageChange={setTablePage}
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
            aria-labelledby="ibr-export-period-modal-title"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between p-4 border-b border-gray-200 sticky top-0 bg-white z-10">
              <h2 id="ibr-export-period-modal-title" className="text-lg font-semibold text-gray-900">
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
