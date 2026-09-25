import React, { useState, useEffect, useCallback, useMemo } from 'react';
import { useNavigate, useSearchParams, Link } from 'react-router-dom';
import { useAppContext } from '@/src/store/AppContext';
import { useSupplierPermissions } from '@/src/lib/permissions/supplierPermissions';
import { ModuleAccessDenied } from '@/src/components/permissions/ModuleAccessDenied';
import { Card, CardContent, CardHeader, CardTitle } from '@/src/components/ui/Card';
import { StatKpiCard } from '@/src/components/ui/StatKpiCard';
import { Badge } from '@/src/components/ui/Badge';
import { Button } from '@/src/components/ui/Button';
import { supabase } from '@/src/lib/supabase';
import {
  downloadSuppliersWorkbook,
  fetchSuppliersExportBundle,
} from '@/src/lib/suppliersExport';
import { SUPPLIER_DETAIL_SELECT, type SupplierRow } from '@/src/pages/supplierModel';
import {
  Factory,
  User,
  Phone,
  DollarSign,
  Clock,
  AlertTriangle,
  Package,
  PieChart as PieChartIcon,
  Search,
  Download,
  Plus,
  ShoppingCart,
  Award,
  ArrowUpDown,
  Loader2,
  RefreshCw,
  GitBranch,
} from 'lucide-react';
import {
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
} from 'recharts';

type ViewMode = 'overview' | 'spending';
type SpendSortKey = 'name' | 'type' | 'status' | 'ytd' | 'lifetime' | 'avgOrder';

function SpendCardMeta({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="min-w-0">
      <div className="text-[11px] font-medium uppercase tracking-wide text-gray-400">{label}</div>
      <div className="mt-0.5 text-sm text-gray-900">{children}</div>
    </div>
  );
}

export function SuppliersPage() {
  const { branch, addAuditLog } = useAppContext();
  const perms = useSupplierPermissions();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const legacyOpenSupplierId = searchParams.get('supplier');

  const [viewMode, setViewMode] = useState<ViewMode>('overview');
  const [suppliers, setSuppliers] = useState<SupplierRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [filterType, setFilterType] = useState('All');
  const [filterRisk, setFilterRisk] = useState('All');
  const [filterStatus, setFilterStatus] = useState('All');
  const [spendSortKey, setSpendSortKey] = useState<SpendSortKey>('ytd');
  const [spendSortDir, setSpendSortDir] = useState<'asc' | 'desc'>('desc');
  const [resolvedBranchId, setResolvedBranchId] = useState<string | null>(null);

  /** Live aggregates from `purchase_orders` (authoritative for Spending Analysis) */
  const [poSpendBySupplier, setPoSpendBySupplier] = useState<
    Record<string, { ytd: number; ytdN: number; lifetime: number; n: number }>
  >({});

  const [exportingSuppliers, setExportingSuppliers] = useState(false);

  // ── Fetch ──────────────────────────────────────────────
  const fetchSuppliers = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      // Resolve branch name → id and fetch suppliers in parallel
      const [branchResult, suppliersResult] = await Promise.all([
        branch
          ? supabase.from('branches').select('id').eq('name', branch).single()
          : Promise.resolve({ data: null }),
        supabase
          .from('suppliers')
          .select(SUPPLIER_DETAIL_SELECT)
          .order('preferred_supplier', { ascending: false })
          .order('name', { ascending: true }),
      ]);

      if (suppliersResult.error) throw suppliersResult.error;

      const resolvedId = branchResult.data?.id ?? null;
      const rows = (suppliersResult.data ?? []) as unknown as SupplierRow[];

      console.log('[Suppliers] branch:', branch);
      console.log('[Suppliers] resolvedBranchId:', resolvedId);
      console.log('[Suppliers] total rows fetched:', rows.length);
      console.log('[Suppliers] first row supplier_branches:', rows[0]?.supplier_branches);
      console.log('[Suppliers] branch match test:', rows.map(s => ({
        name: s.name,
        branchIds: s.supplier_branches.map(sb => sb.branch_id),
        matches: s.supplier_branches.some(sb => sb.branch_id === resolvedId),
      })));

      setResolvedBranchId(resolvedId);
      setSuppliers(rows);
    } catch (e: any) {
      setError(e.message ?? 'Failed to load suppliers');
    } finally {
      setLoading(false);
    }
  }, [branch]);

  useEffect(() => { fetchSuppliers(); }, [fetchSuppliers]);

  /** Old deep links: /suppliers?supplier=<uuid> */
  useEffect(() => {
    if (!legacyOpenSupplierId) return;
    navigate(`/suppliers/${legacyOpenSupplierId}`, { replace: true });
  }, [legacyOpenSupplierId, navigate]);

  const EXCLUDED_PO_FOR_SPEND = ['Draft', 'Requested', 'Rejected', 'Cancelled'] as const;

  const fetchPOSpendBySupplier = useCallback(async (branchId: string | null) => {
    try {
      let q = supabase
        .from('purchase_orders')
        .select('supplier_id, total_amount, order_date, status, branch_id')
        .not('supplier_id', 'is', null);
      if (branchId) {
        q = q.eq('branch_id', branchId);
      }
      const { data, error } = await q;
      if (error) throw error;
      const year      = new Date().getFullYear();
      const yearStart = `${year}-01-01`;
      const ex        = new Set<string>(EXCLUDED_PO_FOR_SPEND);
      const map: Record<string, { ytd: number; ytdN: number; lifetime: number; n: number }> = {};
      for (const row of (data ?? []) as Array<{
        supplier_id: string;
        total_amount: number;
        order_date: string;
        status: string;
      }>) {
        if (ex.has(row.status)) continue;
        const sid = row.supplier_id;
        if (!map[sid]) map[sid] = { ytd: 0, ytdN: 0, lifetime: 0, n: 0 };
        const amt = Number(row.total_amount) || 0;
        map[sid].lifetime += amt;
        map[sid].n += 1;
        const od = row.order_date?.slice(0, 10) ?? '';
        if (od >= yearStart) {
          map[sid].ytd += amt;
          map[sid].ytdN += 1;
        }
      }
      setPoSpendBySupplier(map);
    } catch (e) {
      if (import.meta.env.DEV) console.warn('[Suppliers] PO spend aggregate', e);
      setPoSpendBySupplier({});
    }
  }, []);

  // Load PO-based spend for Spending Analysis (and keep in sync with branch filter)
  useEffect(() => {
    if (loading) return;
    void fetchPOSpendBySupplier(resolvedBranchId);
  }, [loading, resolvedBranchId, fetchPOSpendBySupplier]);

  // ── Derived / filtered data ────────────────────────────
  const branchFilteredSuppliers = suppliers.filter(s => {
    if (!branch) return true;
    if (s.supplier_branches.length === 0) return true;
    if (resolvedBranchId) {
      return s.supplier_branches.some(sb => sb.branch_id === resolvedBranchId);
    }
    // Fallback: nested join name match (if PostgREST resolves it)
    return s.supplier_branches.some(sb => sb.branches?.name === branch);
  });

  const filteredSuppliers = branchFilteredSuppliers.filter(s => {
    const q = searchQuery.toLowerCase();
    const matchesSearch =
      s.name.toLowerCase().includes(q) ||
      (s.contact_person ?? '').toLowerCase().includes(q) ||
      (s.category ?? '').toLowerCase().includes(q);
    const matchesType   = filterType   === 'All' || s.type      === filterType;
    const matchesRisk   = filterRisk   === 'All' || s.risk_level === filterRisk;
    const matchesStatus = filterStatus === 'All' || s.status     === filterStatus;
    return matchesSearch && matchesType && matchesRisk && matchesStatus;
  });

  const handleExportSuppliers = async () => {
    if (exportingSuppliers || filteredSuppliers.length === 0) return;
    setExportingSuppliers(true);
    try {
      const bundle = await fetchSuppliersExportBundle(filteredSuppliers.map((s) => s.id));
      await downloadSuppliersWorkbook({
        branchLabel: branch ?? 'All branches',
        suppliers: bundle.suppliers,
        materials: bundle.materials,
      });
      addAuditLog(
        'Exported suppliers workbook',
        'Supplier',
        `${bundle.suppliers.length} supplier${bundle.suppliers.length !== 1 ? 's' : ''}`,
      );
    } catch (err) {
      window.alert(err instanceof Error ? err.message : 'Export failed.');
    } finally {
      setExportingSuppliers(false);
    }
  };

  /** YTD = calendar year; uses purchase_orders when available, else `suppliers.total_purchases_ytd`. */
  const totalYTD = useMemo(() => {
    return filteredSuppliers.reduce((sum, s) => {
      const a = poSpendBySupplier[s.id];
      if (a && a.n > 0) return sum + a.ytd;
      return sum + s.total_purchases_ytd;
    }, 0);
  }, [filteredSuppliers, poSpendBySupplier]);

  /** Same as `totalYTD` / PO order counts, but for the branch-filtered supplier list (dashboard cards). */
  const branchYtdDashboard = useMemo(() => {
    return branchFilteredSuppliers.reduce(
      (acc, s) => {
        const a = poSpendBySupplier[s.id];
        if (a && a.n > 0) {
          acc.spend += a.ytd;
          acc.ordersYtd += a.ytdN;
        } else {
          acc.spend += s.total_purchases_ytd;
          acc.ordersYtd += s.order_count;
        }
        return acc;
      },
      { spend: 0, ordersYtd: 0 },
    );
  }, [branchFilteredSuppliers, poSpendBySupplier]);

  const getSpend = (s: SupplierRow) => {
    const a = poSpendBySupplier[s.id];
    if (a && a.n > 0) {
      return {
        ytd: a.ytd,
        lifetime: a.lifetime,
        orderCount: a.n,
        ytdOrderCount: a.ytdN,
        avgOrder: a.n > 0 ? a.lifetime / a.n : 0,
        fromPO: true as const,
      };
    }
    return {
      ytd: s.total_purchases_ytd,
      lifetime: s.total_purchases_lifetime,
      orderCount: s.order_count,
      ytdOrderCount: s.order_count,
      avgOrder: s.avg_order_value,
      fromPO: false as const,
    };
  };

  const spendingSortedSuppliers = useMemo(() => {
    const rows = [...filteredSuppliers];
    const dir = spendSortDir === 'asc' ? 1 : -1;
    rows.sort((a, b) => {
      const sa = getSpend(a);
      const sb = getSpend(b);
      let cmp = 0;
      switch (spendSortKey) {
        case 'name':
          cmp = a.name.localeCompare(b.name);
          break;
        case 'type':
          cmp = a.type.localeCompare(b.type);
          break;
        case 'status':
          cmp = a.status.localeCompare(b.status);
          break;
        case 'lifetime':
          cmp = sa.lifetime - sb.lifetime;
          break;
        case 'avgOrder':
          cmp = sa.avgOrder - sb.avgOrder;
          break;
        case 'ytd':
        default:
          cmp = sa.ytd - sb.ytd;
          break;
      }
      return cmp * dir;
    });
    return rows;
  }, [filteredSuppliers, spendSortKey, spendSortDir, poSpendBySupplier]);

  // ── Helpers ────────────────────────────────────────────
  /*
   * [REVISIT — performance metrics]
   * Previously: `supplierPerformance` (chart data from performance_score, on_time_delivery_rate,
   * quality_rating, defect_rate, avg_lead_time), `avgPerf` (quick stat "Avg Performance"),
   * `getPerformanceColor`, and the `renderStars` helper (see git history) powered the
   * "Performance Metrics" tab, overview card rows, and the detail "Performance" section.
   * Restore when you want to surface scores / star ratings in the UI again; DB fields remain on `suppliers`.
   */

  const getRiskColor = (risk: string): 'success' | 'warning' | 'danger' => {
    if (risk === 'Low')    return 'success';
    if (risk === 'Medium') return 'warning';
    return 'danger';
  };

  const getStatusColor = (status: string): 'success' | 'warning' | 'danger' | 'neutral' => {
    if (status === 'Active')       return 'success';
    if (status === 'Under Review') return 'warning';
    if (status === 'Inactive')     return 'neutral';
    return 'danger'; // Suspended
  };

  const getTypeStyle = (type: string) => {
    switch (type) {
      case 'Raw Materials': return { bg: 'bg-blue-100',   icon: 'text-blue-600'   };
      case 'Chemicals':     return { bg: 'bg-purple-100', icon: 'text-purple-600' };
      case 'Packaging':     return { bg: 'bg-orange-100', icon: 'text-orange-600' };
      case 'Equipment':     return { bg: 'bg-red-100',    icon: 'text-red-600'    };
      case 'Services':      return { bg: 'bg-green-100',  icon: 'text-green-600'  };
      default:              return { bg: 'bg-gray-100',   icon: 'text-gray-600'   };
    }
  };

  /** Formats money in Philippine peso (₱); uses millions only when |amount| ≥ 1M. */
  const formatCurrency = (amount: number) => {
    if (amount == null || Number.isNaN(amount)) return '—';
    const n = Number(amount);
    if (n === 0) return '₱0';
    if (Math.abs(n) < 1_000_000) {
      return `₱${n.toLocaleString('en-PH', { maximumFractionDigits: 0, minimumFractionDigits: 0 })}`;
    }
    return `₱${(n / 1_000_000).toFixed(2)}M`;
  };

  const COLORS = ['#EF4444', '#F59E0B', '#10B981', '#3B82F6', '#8B5CF6'];

  const renderSupplierToolbar = (showSort: boolean) => (
    <Card>
      <CardContent className="p-4 sm:p-6">
        <div className="flex flex-col gap-3">
          <div className="flex flex-nowrap items-center gap-3">
            <div className="relative min-w-0 flex-1">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
              <input
                type="text"
                placeholder="Search by name, contact, or category…"
                value={searchQuery}
                onChange={e => setSearchQuery(e.target.value)}
                className="w-full pl-10 pr-4 py-2 text-sm border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-red-500"
              />
            </div>
            <select
              value={filterType}
              onChange={e => setFilterType(e.target.value)}
              className="shrink-0 min-w-[6.5rem] max-w-[38%] max-[450px]:max-w-[32%] px-3 py-2 text-sm border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-red-500 bg-white"
            >
              <option value="All">All Types</option>
              <option value="Raw Materials">Raw Materials</option>
              <option value="Chemicals">Chemicals</option>
              <option value="Packaging">Packaging</option>
              <option value="Equipment">Equipment</option>
              <option value="Services">Services</option>
            </select>
            <Button
              type="button"
              variant="outline"
              className="hidden max-[450px]:inline-flex shrink-0 px-2.5"
              aria-label={exportingSuppliers ? 'Exporting suppliers' : 'Export suppliers'}
              disabled={exportingSuppliers || filteredSuppliers.length === 0}
              onClick={() => void handleExportSuppliers()}
            >
              {exportingSuppliers ? (
                <Loader2 className="w-4 h-4 animate-spin" aria-hidden />
              ) : (
                <Download className="w-4 h-4" />
              )}
              <span className="sr-only">{exportingSuppliers ? 'Exporting…' : 'Export'}</span>
            </Button>
          </div>
          <div className="flex flex-nowrap items-center gap-3">
            <select
              value={filterRisk}
              onChange={e => setFilterRisk(e.target.value)}
              className="min-w-0 flex-1 px-3 py-2 text-sm border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-red-500 bg-white"
            >
              <option value="All">All Risk Levels</option>
              <option value="Low">Low Risk</option>
              <option value="Medium">Medium Risk</option>
              <option value="High">High Risk</option>
            </select>
            <select
              value={filterStatus}
              onChange={e => setFilterStatus(e.target.value)}
              className="min-w-0 flex-1 px-3 py-2 text-sm border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-red-500 bg-white"
            >
              <option value="All">All Statuses</option>
              <option value="Active">Active</option>
              <option value="Inactive">Inactive</option>
              <option value="Suspended">Suspended</option>
              <option value="Under Review">Under Review</option>
            </select>
            <Button
              type="button"
              variant="outline"
              className="gap-2 shrink-0 whitespace-nowrap max-[450px]:hidden"
              disabled={exportingSuppliers || filteredSuppliers.length === 0}
              onClick={() => void handleExportSuppliers()}
            >
              {exportingSuppliers ? (
                <Loader2 className="w-4 h-4 animate-spin" aria-hidden />
              ) : (
                <Download className="w-4 h-4" />
              )}
              {exportingSuppliers ? 'Exporting…' : 'Export'}
            </Button>
          </div>
          {showSort && (
            <div className="flex flex-nowrap items-center gap-3">
              <div className="relative min-w-0 flex-1">
                <ArrowUpDown className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400 pointer-events-none" />
                <select
                  aria-label="Sort spending by"
                  value={spendSortKey}
                  onChange={e => setSpendSortKey(e.target.value as SpendSortKey)}
                  className="w-full pl-9 pr-3 py-2 text-sm text-gray-900 border border-gray-300 rounded-lg bg-white focus:outline-none focus:ring-2 focus:ring-red-500"
                >
                  <option value="ytd">YTD</option>
                  <option value="lifetime">Lifetime</option>
                  <option value="avgOrder">Avg order</option>
                  <option value="name">Supplier</option>
                  <option value="type">Type</option>
                  <option value="status">Status</option>
                </select>
              </div>
              <select
                aria-label="Sort direction"
                value={spendSortDir}
                onChange={e => setSpendSortDir(e.target.value as 'asc' | 'desc')}
                className="min-w-0 flex-1 px-3 py-2 text-sm text-gray-900 border border-gray-300 rounded-lg bg-white focus:outline-none focus:ring-2 focus:ring-red-500"
              >
                <option value="desc">Descending</option>
                <option value="asc">Ascending</option>
              </select>
            </div>
          )}
        </div>
      </CardContent>
    </Card>
  );

  if (!perms.pageAccess) {
    return <ModuleAccessDenied moduleName="Suppliers" />;
  }

  // ── Loading / Error ────────────────────────────────────
  if (loading) {
    return (
      <div className="flex items-center justify-center h-96">
        <div className="text-center">
          <Loader2 className="w-10 h-10 animate-spin text-red-500 mx-auto" />
          <p className="mt-4 text-gray-500">Loading suppliers…</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex items-center justify-center h-96">
        <div className="text-center">
          <AlertTriangle className="w-12 h-12 text-orange-500 mx-auto mb-3" />
          <p className="text-gray-800 font-semibold mb-1">Failed to load suppliers</p>
          <p className="text-sm text-gray-500 mb-4">{error}</p>
          <Button variant="outline" onClick={fetchSuppliers} className="gap-2">
            <RefreshCw className="w-4 h-4" /> Retry
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-4 sm:space-y-6 min-w-0 max-w-full">

      {/* ── Header ──────────────────────────────────────── */}
      <div className="flex flex-nowrap items-start justify-between gap-3">
        <div className="min-w-0 flex-1">
          <h1 className="text-xl sm:text-2xl font-bold text-gray-900">Supplier Management</h1>
          <p className="text-xs sm:text-sm text-gray-500 mt-1">
            Procurement partners for{' '}
            <span className="font-medium text-gray-700">{branch || 'all branches'}</span>
          </p>
        </div>
        <Button
          variant="primary"
          className="gap-2 shrink-0 whitespace-nowrap"
          onClick={() => navigate('/suppliers/new')}
        >
          <Plus className="w-4 h-4 shrink-0" />
          Add New Supplier
        </Button>
      </div>

      {/* ── Quick Stats ──────────────────────────────────── */}
      <div className="grid grid-cols-2 sm:grid-cols-2 2xl:grid-cols-4 gap-3 sm:gap-4">
        <StatKpiCard label="Total Suppliers" value={String(branchFilteredSuppliers.length)} tone="blue" icon={<Factory />} />
        <StatKpiCard
          label="Preferred"
          value={String(branchFilteredSuppliers.filter((s) => s.preferred_supplier).length)}
          tone="emerald"
          icon={<Award />}
        />
        <StatKpiCard label="YTD Spending" value={formatCurrency(branchYtdDashboard.spend)} tone="orange" icon={<DollarSign />} />
        <StatKpiCard label="Total Orders YTD" value={String(branchYtdDashboard.ordersYtd)} tone="violet" icon={<ShoppingCart />} />
        {/*
         * [REVISIT — Avg Performance quick stat] Was the 5th card (avg of supplier.performance_score). Restore with performance metrics tab.
         */}
      </div>

      {/* ── Tabs ─────────────────────────────────────────── */}
      <div className="border-b border-gray-200 w-full max-w-full overflow-x-auto">
        <nav className="flex gap-4 sm:gap-8 w-max min-w-full">
          {[
            { id: 'overview',  label: 'Supplier Overview',  icon: <Factory className="w-4 h-4 shrink-0" /> },
            { id: 'spending',  label: 'Spending Analysis',  icon: <DollarSign className="w-4 h-4 shrink-0" /> },
          ].map(tab => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setViewMode(tab.id as ViewMode)}
              className={`flex shrink-0 items-center gap-2 py-4 px-2 border-b-2 font-medium text-sm whitespace-nowrap transition-colors ${
                viewMode === tab.id
                  ? 'border-red-600 text-red-600'
                  : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
              }`}
            >
              {tab.icon}
              {tab.label}
            </button>
          ))}
        </nav>
      </div>

      {/* ══════════════════════════════════════════════════ */}
      {/* SUPPLIER OVERVIEW                                 */}
      {/* ══════════════════════════════════════════════════ */}
      {viewMode === 'overview' && (
        <div className="space-y-6">
          {renderSupplierToolbar(false)}
          {/* Supplier Cards */}
          {filteredSuppliers.length === 0 ? (
            <Card>
              <CardContent className="p-12 text-center">
                <Factory className="w-12 h-12 text-gray-300 mx-auto mb-3" />
                <p className="text-gray-500">No suppliers match your filters.</p>
              </CardContent>
            </Card>
          ) : (
          <div className="grid grid-cols-1 gap-4">
              {filteredSuppliers.map(supplier => {
                const ts = getTypeStyle(supplier.type);
                const branchNames = supplier.supplier_branches
                  .map(sb => sb.branches?.name ?? '?')
                  .join(', ');
                const materialCount = supplier.supplier_materials.length;
                const spend = getSpend(supplier);

                return (
              <Link
                key={supplier.id}
                to={`/suppliers/${supplier.id}`}
                className="block rounded-xl text-inherit no-underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-500 focus-visible:ring-offset-2"
              >
              <Card className="hover:shadow-lg transition-shadow h-full">
                <CardContent className="p-4 sm:p-6">
                      {/* Top row */}
                      <div className="flex items-start gap-4">
                        <div className={`p-3 rounded-lg flex-shrink-0 ${ts.bg}`}>
                          <Factory className={`w-6 h-6 ${ts.icon}`} />
                      </div>
                        <div className="flex-1 min-w-0">
                          <div className="flex flex-wrap items-center gap-2 mb-1">
                              <h3 className="text-base sm:text-lg font-bold text-gray-900">{supplier.name}</h3>
                            {supplier.preferred_supplier && (
                                  <Badge variant="success">
                                <Award className="w-3 h-3 mr-1" />Preferred
                                  </Badge>
                                )}
                                <Badge variant={getStatusColor(supplier.status)}>{supplier.status}</Badge>
                            <Badge variant={getRiskColor(supplier.risk_level)}>{supplier.risk_level} Risk</Badge>
                              </div>
                          <p className="text-sm text-gray-500">
                            {supplier.type} · {supplier.category ?? '—'}
                          </p>
                          {branchNames && (
                            <p className="text-xs text-gray-400 mt-0.5 flex items-center gap-1">
                              <GitBranch className="w-3 h-3" /> {branchNames}
                            </p>
                          )}
                            </div>
                    </div>

                      {/* Info grid */}
                      <div className="mt-4 grid grid-cols-2 sm:grid-cols-4 gap-3 text-sm">
                      <div className="flex items-center gap-2">
                          <User className="w-4 h-4 text-gray-400 flex-shrink-0" />
                        <div>
                            <div className="text-gray-500 text-xs">Contact</div>
                            <div className="text-gray-900 truncate">{supplier.contact_person ?? '—'}</div>
                        </div>
                      </div>
                      <div className="flex items-center gap-2">
                          <Phone className="w-4 h-4 text-gray-400 flex-shrink-0" />
                        <div>
                            <div className="text-gray-500 text-xs">Phone</div>
                            <div className="text-gray-900 truncate">{supplier.phone ?? '—'}</div>
                        </div>
                      </div>
                      <div className="flex items-center gap-2">
                          <Clock className="w-4 h-4 text-gray-400 flex-shrink-0" />
                        <div>
                            <div className="text-gray-500 text-xs">Avg Delivery</div>
                            <div className="text-gray-900">{supplier.payment_terms ? `${supplier.payment_terms.replace(/[^0-9]/g, '')} days` : '—'}</div>
                        </div>
                      </div>
                      <div className="flex items-center gap-2">
                          <Package className="w-4 h-4 text-gray-400 flex-shrink-0" />
                        <div>
                            <div className="text-gray-500 text-xs">Materials Linked</div>
                            <div className="text-gray-900">{materialCount}</div>
                        </div>
                      </div>
                    </div>

                      {/* Financial summary (performance score / quality / on-time / defect UI removed — [REVISIT] with Performance Metrics tab) */}
                      <div className="mt-4 pt-4 border-t border-gray-100">
                        <div className="grid grid-cols-2 sm:grid-cols-2 lg:grid-cols-4 gap-3 mb-3">
                      <div>
                        <div className="text-xs text-gray-500 mb-1">YTD Spending</div>
                        <div className="text-sm font-bold text-blue-600">
                              {formatCurrency(spend.ytd)}
                        </div>
                      </div>
                      <div>
                            <div className="text-xs text-gray-500 mb-1">Orders YTD</div>
                            <div className="text-sm font-bold text-gray-900">{spend.ytdOrderCount}</div>
                      </div>
                      <div>
                        <div className="text-xs text-gray-500 mb-1">Avg Order Value</div>
                        <div className="text-sm font-bold text-green-600">
                              {spend.avgOrder > 0 ? formatCurrency(spend.avgOrder) : '—'}
                        </div>
                      </div>
                      <div>
                        <div className="text-xs text-gray-500 mb-1">Last Purchase</div>
                            <div className="text-sm font-medium text-gray-900">
                              {supplier.last_purchase_date ?? 'Never'}
                      </div>
                    </div>
                        </div>

                        {supplier.notes && (
                          <p className="mt-3 text-xs text-gray-500 italic border-l-2 border-gray-200 pl-2">{supplier.notes}</p>
                        )}
              </div>
            </CardContent>
          </Card>
              </Link>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/*
       * [REVISIT] Full "Performance Metrics" tab was here: BarCharts (comparison, lead time, defect rate),
       * `supplierPerformance` data, and the detailed performance table. See git history to restore. DB columns unchanged.
       */}

      {/* ══════════════════════════════════════════════════ */}
      {/* SPENDING ANALYSIS                                 */}
      {/* ══════════════════════════════════════════════════ */}
      {viewMode === 'spending' && (() => {
        const ytdLabelYear = new Date().getFullYear();
        const pieTypeData   = ['Raw Materials', 'Chemicals', 'Packaging', 'Equipment', 'Services'].map(t => ({
          name: t,
          value: filteredSuppliers.filter(s => s.type === t).reduce((sum, s) => sum + getSpend(s).ytd, 0),
        })).filter(d => d.value > 0);
        const sortedByYtd   = [...filteredSuppliers].sort((a, b) => getSpend(b).ytd - getSpend(a).ytd);
        const tableRows     = spendingSortedSuppliers;
        const sumYtd        = tableRows.reduce((s, r) => s + getSpend(r).ytd, 0);
        const sumLifetime   = tableRows.reduce((s, r) => s + getSpend(r).lifetime, 0);
        const sumOrders     = tableRows.reduce((s, r) => s + getSpend(r).orderCount, 0);
        return (
        <div className="space-y-6 min-w-0">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 min-w-0">
            <Card className="min-w-0">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <PieChartIcon className="w-5 h-5 text-red-600" />
                  Spending by supplier type (YTD {ytdLabelYear})
                </CardTitle>
              </CardHeader>
              <CardContent>
                {pieTypeData.length === 0 ? (
                  <div className="h-[300px] flex flex-col items-center justify-center text-gray-400 text-sm">
                    <PieChartIcon className="w-10 h-10 mb-2 opacity-40" />
                    No YTD spend in the current filters — add or receive purchase orders to see a breakdown.
                  </div>
                ) : (
                <ResponsiveContainer width="100%" height={300}>
                  <PieChart>
                    <Pie
                        data={pieTypeData}
                        cx="50%" cy="50%"
                      labelLine={false}
                      label={({ name, percent }) => `${name}: ${(percent * 100).toFixed(0)}%`}
                        outerRadius={90} dataKey="value"
                    >
                        {pieTypeData.map((_, i) => (
                          <Cell key={pieTypeData[i].name} fill={COLORS[i % COLORS.length]} />
                      ))}
                    </Pie>
                      <Tooltip formatter={(v: number) => formatCurrency(v)} />
                  </PieChart>
                </ResponsiveContainer>
                )}
              </CardContent>
            </Card>

            <Card className="min-w-0">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <DollarSign className="w-5 h-5 text-red-600" />
                  Top suppliers by YTD spending ({ytdLabelYear})
                </CardTitle>
              </CardHeader>
              <CardContent>
                {sortedByYtd.length === 0 || totalYTD === 0 ? (
                  <div className="h-[200px] flex items-center justify-center text-gray-400 text-sm">No YTD spend to rank yet.</div>
                ) : (
                <div className="space-y-4">
                    {sortedByYtd
                      .filter(s => getSpend(s).ytd > 0)
                      .slice(0, 6)
                      .map((s, i) => {
                        const y = getSpend(s).ytd;
                        const pct = totalYTD > 0 ? (y / totalYTD) * 100 : 0;
                      return (
                          <div key={s.id}>
                            <div className="flex items-center justify-between text-sm mb-1">
                              <div className="flex items-center gap-2 min-w-0">
                                <div className="w-6 h-6 bg-red-100 rounded-full flex items-center justify-center text-red-600 font-bold text-xs flex-shrink-0">{i + 1}</div>
                                <Link
                                  to={`/suppliers/${s.id}`}
                                  className="font-medium text-gray-900 truncate min-w-0 hover:text-red-700 hover:underline underline-offset-2"
                                >
                                  {s.name}
                                </Link>
                                {getSpend(s).fromPO && (
                                  <span className="text-[10px] px-1.5 py-0.5 rounded bg-indigo-50 text-indigo-700 flex-shrink-0">PO</span>
                                )}
                              </div>
                              <span className="font-bold text-gray-900 flex-shrink-0 ml-2">{formatCurrency(y)}</span>
                          </div>
                          <div className="h-2 bg-gray-200 rounded-full overflow-hidden">
                              <div className="h-full bg-red-600" style={{ width: `${Math.min(100, pct)}%` }} />
                          </div>
                        </div>
                      );
                    })}
                </div>
                )}
              </CardContent>
            </Card>
          </div>

          {renderSupplierToolbar(true)}

          <Card className="min-w-0">
            <CardHeader>
              <CardTitle>Supplier spending summary</CardTitle>
              <p className="text-xs text-gray-500 font-normal mt-1">
                Avg order = lifetime spend ÷ PO count when sourced from purchase orders.
              </p>
            </CardHeader>
            <CardContent className="min-w-0 space-y-3">
              {tableRows.length === 0 ? (
                <div className="px-4 py-12 text-center text-gray-500">
                  <Factory className="w-12 h-12 mx-auto mb-3 text-gray-300" />
                  <p className="font-medium">No suppliers match your filters.</p>
                  <p className="text-sm mt-1">Try adjusting your search or filters</p>
                </div>
              ) : (
                <>
                  <div className="space-y-3">
                    {tableRows.map(s => {
                      const sp = getSpend(s);
                      return (
                        <Link
                          key={s.id}
                          to={`/suppliers/${s.id}`}
                          className="block rounded-xl border border-gray-200 bg-white p-4 text-inherit no-underline transition-all hover:border-red-300 hover:shadow-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-500"
                        >
                          <div className="flex flex-row items-start justify-between gap-3">
                            <div className="min-w-0 flex-1 flex items-start gap-2">
                              <Factory className="w-4 h-4 text-gray-400 shrink-0 mt-0.5" />
                              <div className="min-w-0 flex-1">
                                <div className="flex min-w-0 flex-col min-[601px]:flex-row min-[601px]:flex-wrap min-[601px]:items-center gap-x-2 gap-y-1">
                                  <span className="font-semibold text-gray-900 break-words">{s.name}</span>
                                  {s.preferred_supplier && (
                                    <Badge variant="success" className="text-xs w-fit">Preferred</Badge>
                                  )}
                                </div>
                                <div className="mt-0.5 text-xs text-gray-500">{s.type}</div>
                              </div>
                            </div>
                            <Badge variant={getStatusColor(s.status)} className="shrink-0">
                              {s.status}
                            </Badge>
                          </div>
                          <div className="grid gap-3 pt-3 mt-3 border-t border-gray-100 grid-cols-3">
                            <SpendCardMeta label="YTD">
                              <span className="tabular-nums font-bold text-blue-600">{formatCurrency(sp.ytd)}</span>
                            </SpendCardMeta>
                            <SpendCardMeta label="Lifetime">
                              <span className="tabular-nums font-medium">{formatCurrency(sp.lifetime)}</span>
                            </SpendCardMeta>
                            <SpendCardMeta label="Avg order">
                              <span className="tabular-nums font-medium text-green-600">
                                {sp.avgOrder > 0 ? formatCurrency(sp.avgOrder) : '—'}
                              </span>
                            </SpendCardMeta>
                          </div>
                        </Link>
                      );
                    })}
                  </div>
                  <div className="rounded-xl border border-gray-200 bg-gray-50 px-4 py-3">
                    <div className="text-sm font-semibold text-gray-800 mb-2">
                      Total ({tableRows.length} supplier{tableRows.length !== 1 ? 's' : ''} in view)
                    </div>
                    <div className="grid gap-3 grid-cols-3">
                      <SpendCardMeta label="YTD">
                        <span className="tabular-nums font-bold text-blue-700">{formatCurrency(sumYtd)}</span>
                      </SpendCardMeta>
                      <SpendCardMeta label="Lifetime">
                        <span className="tabular-nums font-semibold">{formatCurrency(sumLifetime)}</span>
                      </SpendCardMeta>
                      <SpendCardMeta label="Avg order">
                        <span className="tabular-nums text-gray-600">
                          {sumOrders > 0 ? `≈ ${formatCurrency(sumLifetime / sumOrders)}` : '—'}
                        </span>
                      </SpendCardMeta>
                    </div>
                  </div>
                </>
              )}
            </CardContent>
          </Card>
        </div>
        );
      })()}

    </div>
  );
}
