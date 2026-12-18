import React, { useMemo } from 'react';
import { queryErrorMessage, useLiveQuery } from '@/src/lib/useLiveQuery';
import { useAppContext } from '@/src/store/AppContext';
import { Card, CardContent, CardHeader, CardTitle } from '@/src/components/ui/Card';
import { Badge } from '@/src/components/ui/Badge';
import { Button } from '@/src/components/ui/Button';
import {
  TrendingUp,
  DollarSign,
  Package,
  Users,
  AlertTriangle,
  Clock,
  ArrowRight,
  FileText,
  Truck,
  ShoppingCart,
  Factory,
  ClipboardList,
  Repeat,
  Loader2,
  RefreshCw,
  ChevronRight,
  Wallet,
  Building2,
  PackageCheck,
} from 'lucide-react';
import {
  ComposedChart,
  Bar,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
  BarChart,
} from 'recharts';
import {
  fetchExecutiveDashboard,
  formatExecutivePeso,
  formatExecutiveMarginPct,
  type ExecutiveDashboardBundle,
  type PendingOrderApprovalRow,
  type PendingPRRow,
  type PendingPORow,
  type PendingIBRRow,
} from '@/src/lib/executiveDashboard';
import { ExecutiveKpiStrip } from '@/src/components/executive/ExecutiveKpiStrip';
import {
  DashLink,
  DashQueueLink,
  DashTableRowLink,
  DashHeaderLink,
  DASH_LINK_CLASS,
} from '@/src/components/executive/executiveLinks';
import { finishedGoodProductHref } from '@/src/lib/productRoutes';
import { AgentColorSwatch } from '@/src/components/agentAnalytics/AgentColorSwatch';
import { useProductionRequestPermissions } from '@/src/lib/permissions/productionRequestPermissions';
import { usePurchaseOrderPermissions } from '@/src/lib/permissions/purchaseOrderPermissions';
import { useInterBranchRequestPermissions } from '@/src/lib/permissions/interBranchRequestPermissions';
import { useFinancePermissions } from '@/src/lib/permissions/financePermissions';
import { useEmployeesPermissions } from '@/src/lib/permissions/employeesPermissions';
import { useAgentAnalyticsPermissions } from '@/src/lib/permissions/agentAnalyticsPermissions';
import { useDatePeriod } from '@/src/components/filters/DatePeriodControl';

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

function formatDateShort(iso: string | null): string {
  if (!iso) return '—';
  const d = new Date(iso);
  if (!Number.isFinite(d.getTime())) return '—';
  return d.toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: '2-digit' });
}

function daysUntil(iso: string | null): number | null {
  if (!iso) return null;
  const d = new Date(iso);
  if (!Number.isFinite(d.getTime())) return null;
  const today = new Date();
  const start = new Date(today.getFullYear(), today.getMonth(), today.getDate()).getTime();
  return Math.floor((d.getTime() - start) / 86_400_000);
}

// ---------------------------------------------------------------------------
// Page
// ---------------------------------------------------------------------------

export function ExecutiveDashboard(): React.ReactElement {
  const { branch, session } = useAppContext();
  const prPerms = useProductionRequestPermissions();
  const poPerms = usePurchaseOrderPermissions();
  const ibrPerms = useInterBranchRequestPermissions();
  const financePerms = useFinancePermissions();

  const { period, control: periodControl, modal: periodModal } = useDatePeriod('month');
  const dashboard = useLiveQuery({
    queryKey: ['executive-dashboard', session?.user?.id ?? '', branch, period.start, period.end],
    queryFn: () => fetchExecutiveDashboard({ branchName: branch, period }),
  });
  const bundle = dashboard.data ?? null;
  const loading = dashboard.loading;
  const refreshing = dashboard.refreshing;
  const error = dashboard.isError
    ? queryErrorMessage(dashboard.error, 'Failed to load executive dashboard')
    : null;
  const reload = () => {
    void dashboard.refetch();
  };

  const branchLabel = useMemo(() => {
    if (bundle?.branchName) return bundle.branchName;
    if (branch && branch.trim() !== '') return branch;
    return 'All branches';
  }, [bundle?.branchName, branch]);

  const totalApprovalCount = bundle
    ? bundle.approvals.pendingOrderCount +
      bundle.approvals.pendingProductionRequestCount +
      bundle.approvals.pendingPurchaseOrderCount +
      bundle.approvals.pendingInterBranchRequestCount
    : 0;

  const periodLabel = bundle?.periodLabel ?? period.label;

  return (
    <div className="space-y-4 sm:space-y-6 min-w-0">
      {/* HEADER */}
      <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
        <div className="min-w-0">
          <h1 className="text-xl sm:text-2xl font-bold text-gray-900">Executive Overview</h1>
          <p className="text-sm text-gray-500 mt-1 text-pretty">
            {branchLabel} · {periodLabel}
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          {periodControl}
          <Button
            variant="outline"
            onClick={reload}
            disabled={refreshing}
            className="gap-2"
          >
            {refreshing ? <Loader2 className="w-4 h-4 animate-spin" /> : <RefreshCw className="w-4 h-4" />}
            Refresh
          </Button>
          <DashHeaderLink to="/orders">
            <FileText className="w-4 h-4" /> All Orders
          </DashHeaderLink>
        </div>
      </div>

      {periodModal}

      {loading && (
        <div className="flex items-center justify-center py-24">
          <div className="flex flex-col items-center gap-3 text-gray-500">
            <Loader2 className="w-7 h-7 animate-spin text-red-600" />
            <p className="text-sm">Loading executive overview…</p>
          </div>
        </div>
      )}

      {!loading && (error || !bundle) && (
        <Card>
          <CardContent className="p-6 space-y-4">
            <div className="flex items-center gap-2 text-red-700">
              <AlertTriangle className="w-5 h-5" />
              <h2 className="text-lg font-semibold">Could not load dashboard</h2>
            </div>
            <p className="text-sm text-gray-600">{error ?? 'No data available.'}</p>
            <Button variant="primary" onClick={reload}>
              Retry
            </Button>
          </CardContent>
        </Card>
      )}

      {!loading && bundle && (
      <>
      {/* KPI STRIP */}
      <ExecutiveKpiStrip
        kpis={bundle.kpis.filter((k) => k.id !== 'kpi-commissions' || financePerms.commissions)}
      />

      {/* APPROVAL QUEUE — PENDING ORDERS */}
      <PendingOrdersCard
        rows={bundle.approvals.pendingOrders}
        totalCount={bundle.approvals.pendingOrderCount}
      />

      {/* PROCUREMENT / IBR QUEUES */}
      {(prPerms.pageAccess || poPerms.pageAccess || ibrPerms.pageAccess) && (
      <div className="grid grid-cols-1 min-[1300px]:grid-cols-3 gap-4">
        {prPerms.pageAccess && (
        <PendingPRsCard
          rows={bundle.approvals.pendingProductionRequests}
          count={bundle.approvals.pendingProductionRequestCount}
        />
        )}
        {poPerms.pageAccess && (
        <PendingPOsCard
          rows={bundle.approvals.pendingPurchaseOrders}
          count={bundle.approvals.pendingPurchaseOrderCount}
          totalValue={bundle.approvals.pendingPurchaseOrderValue}
        />
        )}
        {ibrPerms.pageAccess && (
        <PendingIBRsCard
          rows={bundle.approvals.pendingInterBranchRequests}
          count={bundle.approvals.pendingInterBranchRequestCount}
        />
        )}
      </div>
      )}

      {/* FINANCE SNAPSHOT */}
      {financePerms.pageAccess && (
      <FinanceSnapshotCard metrics={bundle.finance} revenueTrend={bundle.revenueTrend} periodLabel={periodLabel} />
      )}

      {/* BRANCH BREAKDOWN — only meaningful when looking org-wide or 1+ branches exist */}
      {bundle.branchBreakdown.length > 1 && (
        <BranchBreakdownCard rows={bundle.branchBreakdown} periodLabel={periodLabel} />
      )}

      {/* INVENTORY EXCEPTIONS */}
      <div className="grid grid-cols-1 min-[1176px]:grid-cols-2 gap-4">
        <LowStockProductsCard
          rows={bundle.inventory.lowStockProducts}
          count={bundle.inventory.lowStockProductCount}
        />
        <LowStockMaterialsCard
          rows={bundle.inventory.lowStockMaterials}
          count={bundle.inventory.lowStockMaterialCount}
        />
      </div>

      {/* LOGISTICS HEALTH */}
      <LogisticsHealthCard logistics={bundle.logistics} periodLabel={periodLabel} />

      {/* STRATEGIC INSIGHTS */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        <TopProductsCard rows={bundle.topProducts} periodLabel={periodLabel} />
        <TopCustomersCard rows={bundle.topCustomers} periodLabel={periodLabel} />
        <TopAgentsCard rows={bundle.topAgents} periodLabel={periodLabel} />
      </div>

      <p className="text-xs text-gray-400 text-left sm:text-right text-pretty">
        Generated {new Date(bundle.generatedAt).toLocaleString()} ·{' '}
        {totalApprovalCount > 0 ? `${totalApprovalCount} item${totalApprovalCount === 1 ? '' : 's'} awaiting your approval` : 'All caught up'}
      </p>
      </>
      )}
    </div>
  );
}

// ---------------------------------------------------------------------------
// Sub-components
// ---------------------------------------------------------------------------

// ----- Pending orders -----

function PendingOrdersCard(props: {
  rows: PendingOrderApprovalRow[];
  totalCount: number;
}) {
  return (
    <Card>
      <CardHeader>
        <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
          <CardTitle className="flex min-w-0 flex-wrap items-center gap-2">
            <ClipboardList className="w-5 h-5 text-amber-600 shrink-0" />
            <span>Pending Sales Approvals</span>
            {props.totalCount > 0 && (
              <Badge variant="warning">{props.totalCount} pending</Badge>
            )}
          </CardTitle>
          <DashHeaderLink to="/orders" className="inline-flex shrink-0 items-center gap-1 rounded-md border border-gray-300 bg-white px-3 py-1.5 text-sm font-medium text-gray-700 hover:bg-gray-50 transition-colors no-underline self-start">
            All orders <ArrowRight className="w-4 h-4" />
          </DashHeaderLink>
        </div>
      </CardHeader>
      <CardContent>
        {props.rows.length === 0 ? (
          <p className="text-sm text-gray-500 py-6 text-center">
            No orders waiting for executive approval.
          </p>
        ) : (
          <>
            <div className="xl:hidden space-y-2">
              {props.rows.map((r) => (
                <PendingOrderMobileRow key={r.id} row={r} />
              ))}
            </div>
            <div className="hidden xl:block overflow-x-auto -mx-1 px-1">
              <table className="w-full min-w-[720px] text-sm">
                <thead>
                  <tr className="text-xs text-gray-500 uppercase tracking-wider border-b border-gray-200">
                    <th className="py-2.5 px-2 text-left font-semibold">Order</th>
                    <th className="py-2.5 px-2 text-left font-semibold">Customer</th>
                    <th className="py-2.5 px-2 text-left font-semibold">Agent · Branch</th>
                    <th className="py-2.5 px-2 text-right font-semibold">Original</th>
                    <th className="py-2.5 px-2 text-right font-semibold">Net · margin</th>
                    <th className="py-2.5 px-2 text-right font-semibold">Est. profit</th>
                    <th className="py-2.5 px-2 text-right font-semibold">Required</th>
                    <th className="py-2.5 px-1" aria-hidden />
                  </tr>
                </thead>
                <tbody>
                  {props.rows.map((r) => (
                    <PendingOrderTableRow key={r.id} row={r} />
                  ))}
                </tbody>
              </table>
            </div>
          </>
        )}
      </CardContent>
    </Card>
  );
}

function pendingOrderTone(row: PendingOrderApprovalRow) {
  const days = daysUntil(row.requiredDate);
  const urgencyClass =
    days != null && days <= 0
      ? 'text-red-600 font-semibold'
      : days != null && days <= 3
        ? 'text-amber-600 font-medium'
        : 'text-gray-600';
  const marginClass =
    row.lineCount === 0
      ? 'text-gray-400'
      : row.profitMarginPct < 0 || row.grossProfit < 0
        ? 'text-red-700 font-semibold'
        : row.profitMarginPct < 10
          ? 'text-red-600 font-semibold'
          : row.profitMarginPct < 20
            ? 'text-amber-600 font-medium'
            : 'text-emerald-700 font-medium';
  const hasDiscount =
    row.originalTotalAmount > row.netTotalAmount + 1 &&
    (row.discountPercent > 0.05 || row.discountAmount > 0);
  const profitClass =
    row.lineCount === 0
      ? 'text-gray-400'
      : row.grossProfit < 0
        ? 'text-red-700 font-semibold'
        : row.grossProfit > 0
          ? 'text-emerald-700 font-medium'
          : 'text-gray-600';
  return { days, urgencyClass, marginClass, hasDiscount, profitClass };
}

function PendingOrderMobileRow(props: { row: PendingOrderApprovalRow }) {
  const r = props.row;
  const { days, urgencyClass, marginClass, hasDiscount, profitClass } = pendingOrderTone(r);
  return (
    <DashQueueLink
      to={`/orders/${r.id}`}
      title={`${r.orderNumber} — right-click or Ctrl+click to open in new tab`}
      className="rounded-lg border border-gray-200 p-3 hover:border-amber-300 hover:bg-amber-50/30"
    >
      <div className="flex items-start justify-between gap-2 min-w-0">
        <div className="min-w-0">
          <div className="font-mono text-xs text-gray-900 break-all">{r.orderNumber}</div>
          <div className="text-sm font-medium text-gray-900 mt-0.5 break-words">{r.customerName}</div>
          <div className="text-xs text-gray-500 mt-0.5 break-words">
            {r.agentName ?? '—'} · {r.branchName ?? '—'}
          </div>
        </div>
        <ChevronRight className="w-4 h-4 text-gray-400 shrink-0 mt-0.5" />
      </div>
      <div className="mt-3 grid grid-cols-2 gap-x-3 gap-y-2 text-xs">
        <div>
          <div className="text-[11px] uppercase tracking-wide text-gray-400">Original</div>
          <div className="font-medium text-gray-800 tabular-nums">{formatExecutivePeso(r.originalTotalAmount)}</div>
          {hasDiscount && (
            <div className="text-[10px] text-amber-600 font-medium">−{r.discountPercent.toFixed(1)}%</div>
          )}
        </div>
        <div>
          <div className="text-[11px] uppercase tracking-wide text-gray-400">Net · margin</div>
          <div className="tabular-nums">
            <span className="font-semibold text-gray-900">{formatExecutivePeso(r.netTotalAmount)}</span>
            <span className={`ml-1 ${marginClass}`}>
              {r.lineCount > 0 ? formatExecutiveMarginPct(r.profitMarginPct, r.grossProfit) : '—'}
            </span>
          </div>
        </div>
        <div>
          <div className="text-[11px] uppercase tracking-wide text-gray-400">Est. profit</div>
          <div className={`tabular-nums font-medium ${profitClass}`}>
            {r.lineCount > 0 ? formatExecutivePeso(r.grossProfit) : '—'}
          </div>
        </div>
        <div>
          <div className="text-[11px] uppercase tracking-wide text-gray-400">Required</div>
          <div className={`tabular-nums ${urgencyClass}`}>
            {formatDateShort(r.requiredDate)}
            {days != null && (
              <span className="ml-1 text-gray-400 font-normal">
                ({days <= 0 ? `${Math.abs(days)}d overdue` : `${days}d`})
              </span>
            )}
          </div>
        </div>
      </div>
    </DashQueueLink>
  );
}

function PendingOrderTableRow(props: { row: PendingOrderApprovalRow }) {
  const r = props.row;
  const { days, urgencyClass, marginClass, hasDiscount, profitClass } = pendingOrderTone(r);
  return (
    <DashTableRowLink
      to={`/orders/${r.id}`}
      title={`${r.orderNumber} — right-click or Ctrl+click to open in new tab`}
    >
      <td className="py-2.5 px-2 align-middle font-mono text-xs text-gray-900 whitespace-nowrap">
        {r.orderNumber}
      </td>
      <td className="py-2.5 px-2 align-middle text-gray-800 max-w-[12rem]">
        <span className="block truncate" title={r.customerName}>
          {r.customerName}
        </span>
      </td>
      <td className="py-2.5 px-2 align-middle text-gray-600 max-w-[10rem]">
        <div className="leading-tight min-w-0">
          <div className="text-xs truncate" title={r.agentName ?? undefined}>
            {r.agentName ?? '—'}
          </div>
          <div className="text-xs text-gray-400 truncate" title={r.branchName ?? undefined}>
            {r.branchName ?? '—'}
          </div>
        </div>
      </td>
      <td className="py-2.5 px-2 align-middle text-right tabular-nums whitespace-nowrap">
        <div className="font-medium text-gray-800">
          {formatExecutivePeso(r.originalTotalAmount)}
        </div>
        {hasDiscount && (
          <div
            className="text-[10px] text-amber-600 font-medium mt-0.5"
            title={`Discount ${r.discountPercent.toFixed(1)}% (${formatExecutivePeso(r.discountAmount)})`}
          >
            −{r.discountPercent.toFixed(1)}%
          </div>
        )}
      </td>
      <td className="py-2.5 px-2 align-middle text-right tabular-nums whitespace-nowrap">
        <span className="font-semibold text-gray-900">
          {formatExecutivePeso(r.netTotalAmount)}
        </span>
        <span className="text-gray-300 mx-1">·</span>
        <span className={marginClass}>
          {r.lineCount > 0
            ? formatExecutiveMarginPct(r.profitMarginPct, r.grossProfit)
            : '—'}
        </span>
      </td>
      <td className={`py-2.5 px-2 align-middle text-right tabular-nums whitespace-nowrap ${profitClass}`}>
        {r.lineCount > 0 ? formatExecutivePeso(r.grossProfit) : '—'}
      </td>
      <td className={`py-2.5 px-2 align-middle text-right whitespace-nowrap ${urgencyClass}`}>
        {formatDateShort(r.requiredDate)}
        {days != null && (
          <span className="ml-1 text-xs text-gray-400">
            ({days <= 0 ? `${Math.abs(days)}d overdue` : `${days}d`})
          </span>
        )}
      </td>
      <td className="py-2.5 px-1 align-middle text-right">
        <ChevronRight className="w-4 h-4 text-gray-400 inline-block" />
      </td>
    </DashTableRowLink>
  );
}

// ----- Procurement / IBR queues -----

function ApprovalQueueCard(props: {
  icon: React.ReactNode;
  title: string;
  count: number;
  emptyText: string;
  viewAllHref: string;
  footer?: string;
  children: React.ReactNode;
}) {
  return (
    <Card>
      <CardHeader>
        <div className="flex min-h-10 items-center justify-between gap-2 min-w-0">
          <CardTitle className="flex min-w-0 items-center gap-2 text-base">
            {props.icon}
            <span className="min-w-0 min-[1300px]:truncate">{props.title}</span>
            {props.count > 0 && <Badge variant="warning" className="shrink-0">{props.count}</Badge>}
          </CardTitle>
          <DashHeaderLink
            to={props.viewAllHref}
            className="inline-flex shrink-0 items-center gap-1 rounded-md border border-gray-300 bg-white px-2.5 py-1.5 text-sm max-[1299px]:px-3"
          >
            <span className="hidden max-[1299px]:inline">View all</span>
            <ArrowRight className="w-4 h-4" />
          </DashHeaderLink>
        </div>
      </CardHeader>
      <CardContent>
        {props.count === 0 ? <p className="text-sm text-gray-500 py-4 text-center">{props.emptyText}</p> : props.children}
        {props.footer && props.count > 0 && (
          <p className="text-xs text-gray-500 mt-3 border-t border-gray-100 pt-2">{props.footer}</p>
        )}
      </CardContent>
    </Card>
  );
}

function QueueEntry(props: {
  primary: string;
  meta: React.ReactNode;
  children?: React.ReactNode;
}) {
  return (
    <>
      {/* Wide cards below 1300px: ID + meta on one row, details below */}
      <div className="min-[1300px]:hidden">
        <div className="flex items-start justify-between gap-3 min-w-0">
          <span className="min-w-0 break-all font-mono text-xs text-gray-900" title={props.primary}>
            {props.primary}
          </span>
          <span className="shrink-0 text-right text-xs tabular-nums whitespace-nowrap text-gray-500 pt-0.5">
            {props.meta}
          </span>
        </div>
        {props.children ? <div className="mt-1.5 min-w-0 space-y-0.5">{props.children}</div> : null}
      </div>

      {/* Three-column dashboard: compact stacked lines */}
      <div className="hidden min-[1300px]:block">
        <div className="grid grid-cols-[minmax(0,1fr)_auto] items-baseline gap-x-3">
          <span className="min-w-0 truncate font-mono text-xs text-gray-900" title={props.primary}>
            {props.primary}
          </span>
          <span className="shrink-0 text-right text-xs tabular-nums whitespace-nowrap text-gray-500">
            {props.meta}
          </span>
        </div>
        {props.children ? <div className="mt-1 min-w-0 space-y-0.5">{props.children}</div> : null}
      </div>
    </>
  );
}

function PendingPRsCard(props: {
  rows: PendingPRRow[];
  count: number;
}) {
  return (
    <ApprovalQueueCard
      icon={<Factory className="w-4 h-4 text-violet-600 shrink-0" />}
      title="Production requests"
      count={props.count}
      emptyText="No PRs awaiting approval"
      viewAllHref="/production-requests"
      footer={props.count > props.rows.length ? `${props.count - props.rows.length} more awaiting review` : undefined}
    >
      <div className="space-y-2 max-[1299px]:sm:grid max-[1299px]:sm:grid-cols-2 max-[1299px]:sm:gap-3 max-[1299px]:sm:space-y-0">
        {props.rows.map((r) => (
          <DashQueueLink
            key={r.id}
            to={`/production-requests/${r.id}`}
            title={`${r.prNumber} — right-click or Ctrl+click to open in new tab`}
            className="rounded-md border border-gray-200 p-2.5 hover:border-violet-300 hover:bg-violet-50/30"
          >
            <QueueEntry
              primary={r.prNumber}
              meta={`${r.itemCount} item${r.itemCount === 1 ? '' : 's'}`}
            >
              <div className="text-xs text-gray-600 break-words min-[1300px]:truncate">
                {r.branchName ?? '—'} · expect {formatDateShort(r.expectedCompletionDate)}
              </div>
              {r.createdBy && (
                <div className="text-[11px] text-gray-400 break-words min-[1300px]:truncate">by {r.createdBy}</div>
              )}
            </QueueEntry>
          </DashQueueLink>
        ))}
      </div>
    </ApprovalQueueCard>
  );
}

function PendingPOsCard(props: {
  rows: PendingPORow[];
  count: number;
  totalValue: number;
}) {
  return (
    <ApprovalQueueCard
      icon={<PackageCheck className="w-4 h-4 text-amber-600" />}
      title="Purchase orders"
      count={props.count}
      emptyText="No POs awaiting approval"
      viewAllHref="/purchase-orders"
      footer={
        props.count > 0
          ? `Total spend if approved: ${formatExecutivePeso(props.totalValue)}`
          : undefined
      }
    >
      <div className="space-y-2 max-[1299px]:sm:grid max-[1299px]:sm:grid-cols-2 max-[1299px]:sm:gap-3 max-[1299px]:sm:space-y-0">
        {props.rows.map((r) => (
          <DashQueueLink
            key={r.id}
            to={`/purchase-orders/${r.id}`}
            title={`${r.poNumber} — right-click or Ctrl+click to open in new tab`}
            className="rounded-md border border-gray-200 p-2.5 hover:border-amber-300 hover:bg-amber-50/30"
          >
            <QueueEntry
              primary={r.poNumber}
              meta={<span className="font-medium text-gray-900">{formatExecutivePeso(r.totalAmount)}</span>}
            >
              <div className="text-xs text-gray-600 break-words min-[1300px]:truncate">
                {r.supplierName ?? '—'} · {r.branchName ?? '—'}
              </div>
              <div className="text-[11px] text-gray-400 break-words min-[1300px]:truncate">
                {r.itemCount} item{r.itemCount === 1 ? '' : 's'} · expect {formatDateShort(r.expectedDeliveryDate)}
              </div>
            </QueueEntry>
          </DashQueueLink>
        ))}
      </div>
    </ApprovalQueueCard>
  );
}

function PendingIBRsCard(props: {
  rows: PendingIBRRow[];
  count: number;
}) {
  return (
    <ApprovalQueueCard
      icon={<Repeat className="w-4 h-4 text-blue-600" />}
      title="Inter-branch requests"
      count={props.count}
      emptyText="No IBRs awaiting approval"
      viewAllHref="/inter-branch-requests"
      footer={props.count > props.rows.length ? `${props.count - props.rows.length} more awaiting review` : undefined}
    >
      <div className="space-y-2 max-[1299px]:sm:grid max-[1299px]:sm:grid-cols-2 max-[1299px]:sm:gap-3 max-[1299px]:sm:space-y-0">
        {props.rows.map((r) => (
          <DashQueueLink
            key={r.id}
            to={`/inter-branch-requests/${r.id}`}
            title={`${r.ibrNumber} — right-click or Ctrl+click to open in new tab`}
            className="rounded-md border border-gray-200 p-2.5 hover:border-blue-300 hover:bg-blue-50/30"
          >
            <QueueEntry primary={r.ibrNumber} meta={formatDateShort(r.createdAt)}>
              <div className="flex min-w-0 flex-wrap items-center gap-x-1 gap-y-0.5 text-xs text-gray-600 min-[1300px]:flex-nowrap">
                <span className="break-words min-[1300px]:truncate">{r.requestingBranchName ?? '—'}</span>
                <ArrowRight className="h-3 w-3 shrink-0 text-gray-400" />
                <span className="break-words min-[1300px]:truncate">{r.fulfillingBranchName ?? '—'}</span>
              </div>
              <div className="text-[11px] text-gray-400 break-words min-[1300px]:truncate">
                {r.scheduledDepartureDate
                  ? `Depart ${formatDateShort(r.scheduledDepartureDate)}`
                  : 'No departure date'}
                {r.createdBy ? ` · by ${r.createdBy}` : ''}
              </div>
            </QueueEntry>
          </DashQueueLink>
        ))}
      </div>
    </ApprovalQueueCard>
  );
}

// ----- Finance snapshot -----

function FinanceSnapshotCard(props: {
  metrics: ExecutiveDashboardBundle['finance'];
  revenueTrend: ExecutiveDashboardBundle['revenueTrend'];
  periodLabel: string;
}) {
  const financePerms = useFinancePermissions();
  const m = props.metrics;
  return (
    <Card>
      <CardHeader>
        <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
          <CardTitle className="flex min-w-0 flex-wrap items-center gap-2">
            <DollarSign className="w-5 h-5 text-blue-600 shrink-0" />
            <span>Financial snapshot &amp; revenue trend</span>
          </CardTitle>
          <DashHeaderLink to="/finance" className="inline-flex shrink-0 items-center gap-1 rounded-md border border-gray-300 bg-white px-3 py-1.5 text-sm font-medium text-gray-700 hover:bg-gray-50 transition-colors no-underline self-start">
            Open finance <ArrowRight className="w-4 h-4" />
          </DashHeaderLink>
        </div>
      </CardHeader>
      <CardContent>
        <div className="grid grid-cols-1 min-[400px]:grid-cols-2 xl:grid-cols-4 gap-3 mb-4">
          <FinanceTile
            label="Outstanding"
            value={formatExecutivePeso(m.totalOutstanding)}
            subtitle={`${m.overdueCount} overdue invoice${m.overdueCount === 1 ? '' : 's'}`}
            tone={m.totalOutstanding > 0 ? 'neutral' : 'good'}
          />
          <FinanceTile
            label="Overdue balance"
            value={formatExecutivePeso(m.totalOverdue)}
            subtitle={m.totalOverdue > 0 ? 'Needs follow-up' : 'On track'}
            tone={m.totalOverdue > 0 ? 'danger' : 'good'}
          />
          <FinanceTile
            label="Collected"
            value={formatExecutivePeso(m.collectedThisMonth)}
            subtitle={props.periodLabel}
            tone="good"
          />
          <FinanceTile
            label="Pending proofs"
            value={String(m.pendingProofs)}
            subtitle={
              financePerms.commissions
                ? `${formatExecutivePeso(m.pendingCommissions)} commission to release`
                : `${m.pendingProofs} awaiting review`
            }
            tone={m.pendingProofs > 0 ? 'warning' : 'good'}
          />
        </div>
        <div className="h-52 sm:h-64 min-h-0 min-w-0 overflow-hidden">
          <ResponsiveContainer width="100%" height="100%" minHeight={0}>
            <ComposedChart data={props.revenueTrend} margin={{ top: 8, right: 8, left: 0, bottom: 0 }}>
              <defs>
                <linearGradient id="execRevenue" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#2563EB" stopOpacity={0.3} />
                  <stop offset="100%" stopColor="#2563EB" stopOpacity={0.05} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="#E5E7EB" />
              <XAxis dataKey="label" stroke="#9CA3AF" tick={{ fontSize: 11 }} interval="preserveStartEnd" />
              <YAxis
                stroke="#9CA3AF"
                tick={{ fontSize: 11 }}
                tickFormatter={(v: number) =>
                  v >= 1_000_000 ? `₱${(v / 1_000_000).toFixed(1)}M` : v >= 1000 ? `₱${(v / 1000).toFixed(0)}K` : `₱${v}`
                }
                width={52}
              />
              <Tooltip
                formatter={(value: number, name: string) =>
                  name === 'Revenue' ? formatExecutivePeso(value) : value.toLocaleString()
                }
                contentStyle={{
                  backgroundColor: 'rgba(255,255,255,0.95)',
                  borderRadius: 8,
                  border: '1px solid #E5E7EB',
                }}
              />
              <Legend />
              <Area type="monotone" dataKey="revenue" name="Revenue" stroke="#2563EB" strokeWidth={2.5} fill="url(#execRevenue)" />
              <Bar dataKey="orderCount" name="Orders" fill="#A78BFA" radius={[4, 4, 0, 0]} maxBarSize={28} />
            </ComposedChart>
          </ResponsiveContainer>
        </div>
      </CardContent>
    </Card>
  );
}

function FinanceTile(props: {
  label: string;
  value: string;
  subtitle?: string;
  tone: 'good' | 'warning' | 'danger' | 'neutral';
}) {
  const toneClass: Record<typeof props.tone, string> = {
    good: 'border-emerald-200 bg-emerald-50/40 text-emerald-800',
    warning: 'border-amber-200 bg-amber-50/40 text-amber-800',
    danger: 'border-red-200 bg-red-50/40 text-red-800',
    neutral: 'border-gray-200 bg-white text-gray-800',
  };
  return (
    <div className={`rounded-md border p-3 min-w-0 ${toneClass[props.tone]}`}>
      <p className="text-[11px] uppercase tracking-wider opacity-80">{props.label}</p>
      <p className="text-base sm:text-lg font-bold mt-1 break-words">{props.value}</p>
      {props.subtitle && <p className="text-[11px] mt-1 opacity-75">{props.subtitle}</p>}
    </div>
  );
}

// ----- Branch breakdown -----

function BranchBreakdownCard(props: {
  rows: ExecutiveDashboardBundle['branchBreakdown'];
  periodLabel: string;
}) {
  const data = props.rows.map((r) => ({
    name: r.branchCode ?? r.branchName,
    fullName: r.branchName,
    revenue: r.revenueMTD,
    overdue: r.overdueBalance,
    orders: r.orderCountMTD,
  }));
  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Building2 className="w-5 h-5 text-indigo-600" />
          Branch performance
          <span className="text-sm font-normal text-gray-500">· {props.periodLabel}</span>
        </CardTitle>
      </CardHeader>
      <CardContent>
        <div className="h-56 sm:h-72 min-h-0 min-w-0 overflow-hidden">
          <ResponsiveContainer width="100%" height="100%" minHeight={0}>
            <BarChart data={data} margin={{ top: 5, right: 8, left: 0, bottom: 5 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#E5E7EB" />
              <XAxis dataKey="name" stroke="#9CA3AF" tick={{ fontSize: 11 }} />
              <YAxis
                stroke="#9CA3AF"
                tick={{ fontSize: 11 }}
                tickFormatter={(v: number) =>
                  v >= 1_000_000 ? `₱${(v / 1_000_000).toFixed(1)}M` : v >= 1000 ? `₱${(v / 1000).toFixed(0)}K` : `₱${v}`
                }
                width={52}
              />
              <Tooltip
                formatter={(value: number, name: string) =>
                  name === 'Orders' ? value.toLocaleString() : formatExecutivePeso(value)
                }
                labelFormatter={(_l: string, payload?: ReadonlyArray<{ payload?: { fullName?: string } }>) =>
                  payload?.[0]?.payload?.fullName ?? _l
                }
                contentStyle={{ backgroundColor: 'rgba(255,255,255,0.95)', borderRadius: 8, border: '1px solid #E5E7EB' }}
              />
              <Legend />
              <Bar dataKey="revenue" name="Revenue" fill="#2563EB" radius={[4, 4, 0, 0]} maxBarSize={56} />
              <Bar dataKey="overdue" name="Overdue" fill="#EF4444" radius={[4, 4, 0, 0]} maxBarSize={56} />
            </BarChart>
          </ResponsiveContainer>
        </div>
        <div className="md:hidden mt-4 space-y-2">
          {props.rows.map((r) => (
            <div key={r.branchId} className="rounded-lg border border-gray-200 p-3">
              <div className="text-sm font-medium text-gray-900">
                {r.branchName}
                {r.branchCode && <span className="text-xs text-gray-400 ml-2">{r.branchCode}</span>}
              </div>
              <dl className="mt-2 grid grid-cols-2 gap-2 text-xs">
                <div>
                  <dt className="text-gray-400 uppercase tracking-wide">Revenue</dt>
                  <dd className="font-medium text-gray-900 tabular-nums">{formatExecutivePeso(r.revenueMTD)}</dd>
                </div>
                <div>
                  <dt className="text-gray-400 uppercase tracking-wide">Orders</dt>
                  <dd className="text-gray-700 tabular-nums">{r.orderCountMTD.toLocaleString()}</dd>
                </div>
                <div>
                  <dt className="text-gray-400 uppercase tracking-wide">Outstanding</dt>
                  <dd className="text-gray-700 tabular-nums">{formatExecutivePeso(r.outstandingBalance)}</dd>
                </div>
                <div>
                  <dt className="text-gray-400 uppercase tracking-wide">Overdue</dt>
                  <dd className={`tabular-nums ${r.overdueBalance > 0 ? 'text-red-600 font-medium' : 'text-gray-500'}`}>
                    {formatExecutivePeso(r.overdueBalance)}
                  </dd>
                </div>
              </dl>
            </div>
          ))}
        </div>
        <div className="hidden md:block overflow-x-auto mt-4">
          <table className="w-full text-sm">
            <thead>
              <tr className="text-left text-xs text-gray-500 uppercase tracking-wider border-b border-gray-200">
                <th className="py-2 pr-3">Branch</th>
                <th className="py-2 pr-3 text-right">Revenue</th>
                <th className="py-2 pr-3 text-right">Orders</th>
                <th className="py-2 pr-3 text-right">Outstanding</th>
                <th className="py-2 pr-3 text-right">Overdue</th>
              </tr>
            </thead>
            <tbody>
              {props.rows.map((r) => (
                <tr key={r.branchId} className="border-b border-gray-100">
                  <td className="py-2 pr-3 text-gray-800">
                    {r.branchName}
                    {r.branchCode && <span className="text-xs text-gray-400 ml-2">{r.branchCode}</span>}
                  </td>
                  <td className="py-2 pr-3 text-right font-medium text-gray-900">{formatExecutivePeso(r.revenueMTD)}</td>
                  <td className="py-2 pr-3 text-right text-gray-700">{r.orderCountMTD.toLocaleString()}</td>
                  <td className="py-2 pr-3 text-right text-gray-700">{formatExecutivePeso(r.outstandingBalance)}</td>
                  <td className={`py-2 pr-3 text-right ${r.overdueBalance > 0 ? 'text-red-600 font-medium' : 'text-gray-500'}`}>
                    {formatExecutivePeso(r.overdueBalance)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </CardContent>
    </Card>
  );
}

// ----- Inventory exceptions -----

function LowStockProductsCard(props: {
  rows: ExecutiveDashboardBundle['inventory']['lowStockProducts'];
  count: number;
}) {
  return (
    <Card>
      <CardHeader>
        <div className="flex min-w-0 items-start justify-between gap-2">
          <CardTitle className="flex min-w-0 flex-wrap items-center gap-2 text-base">
            <Package className="w-4 h-4 text-orange-600 shrink-0" />
            Low-stock products
            {props.count > 0 && <Badge variant="warning">{props.count}</Badge>}
          </CardTitle>
          <DashHeaderLink to="/warehouse" className="inline-flex shrink-0 items-center gap-1 rounded-md border border-gray-300 bg-white px-3 py-1.5 text-sm font-medium text-gray-700 hover:bg-gray-50 transition-colors no-underline">
            Warehouse <ArrowRight className="w-4 h-4" />
          </DashHeaderLink>
        </div>
      </CardHeader>
      <CardContent>
        {props.rows.length === 0 ? (
          <p className="text-sm text-gray-500 py-4 text-center">All products are above reorder point.</p>
        ) : (
          <div className="space-y-2 max-[1175px]:sm:grid max-[1175px]:sm:grid-cols-2 max-[1175px]:sm:gap-3 max-[1175px]:sm:space-y-0">
            {props.rows.map((r) => (
              <DashQueueLink
                key={r.variantId}
                to={r.productId ? finishedGoodProductHref(r.productId, r.categorySlug) : '/products'}
                title={`${r.productName} — right-click or Ctrl+click to open in new tab`}
                className="rounded-md border border-gray-200 p-2.5 hover:border-orange-300 hover:bg-orange-50/30"
              >
                <div className="flex items-start justify-between gap-2 min-w-0">
                  <div className="min-w-0 font-medium text-sm text-gray-900 break-words min-[1176px]:truncate">{r.productName}</div>
                  <Badge variant={r.totalStock === 0 ? 'danger' : 'warning'} className="text-[10px] shrink-0">
                    {r.totalStock === 0 ? 'Stockout' : 'Low'}
                  </Badge>
                </div>
                <div className="text-xs text-gray-600 mt-0.5 break-words min-[1176px]:truncate">
                  {r.size} · SKU {r.sku}
                </div>
                <div className="text-xs text-gray-500 mt-1 break-words">
                  Stock <span className="font-medium text-gray-900">{r.totalStock}</span> / reorder at {r.reorderPoint}
                </div>
              </DashQueueLink>
            ))}
            {props.count > props.rows.length && (
              <p className="text-xs text-gray-500 pt-2 border-t border-gray-100 max-[1175px]:sm:col-span-2">
                {props.count - props.rows.length} more product variant{props.count - props.rows.length === 1 ? '' : 's'} below reorder point
              </p>
            )}
          </div>
        )}
      </CardContent>
    </Card>
  );
}

function LowStockMaterialsCard(props: {
  rows: ExecutiveDashboardBundle['inventory']['lowStockMaterials'];
  count: number;
}) {
  return (
    <Card>
      <CardHeader>
        <div className="flex min-w-0 items-start justify-between gap-2">
          <CardTitle className="flex min-w-0 flex-wrap items-center gap-2 text-base">
            <AlertTriangle className="w-4 h-4 text-orange-600 shrink-0" />
            Low-stock raw materials
            {props.count > 0 && <Badge variant="warning">{props.count}</Badge>}
          </CardTitle>
          <DashHeaderLink to="/materials" className="inline-flex shrink-0 items-center gap-1 rounded-md border border-gray-300 bg-white px-3 py-1.5 text-sm font-medium text-gray-700 hover:bg-gray-50 transition-colors no-underline">
            Materials <ArrowRight className="w-4 h-4" />
          </DashHeaderLink>
        </div>
      </CardHeader>
      <CardContent>
        {props.rows.length === 0 ? (
          <p className="text-sm text-gray-500 py-4 text-center">All raw materials are above reorder point.</p>
        ) : (
          <div className="space-y-2 max-[1175px]:sm:grid max-[1175px]:sm:grid-cols-2 max-[1175px]:sm:gap-3 max-[1175px]:sm:space-y-0">
            {props.rows.map((r) => (
              <DashQueueLink
                key={r.materialId}
                to={`/materials/${r.materialId}`}
                title={`${r.name} — right-click or Ctrl+click to open in new tab`}
                className="rounded-md border border-gray-200 p-2.5 hover:border-orange-300 hover:bg-orange-50/30"
              >
                <div className="flex items-start justify-between gap-2 min-w-0">
                  <div className="min-w-0 font-medium text-sm text-gray-900 break-words min-[1176px]:truncate">{r.name}</div>
                  <Badge variant={r.totalStock === 0 ? 'danger' : 'warning'} className="text-[10px] shrink-0">
                    {r.totalStock === 0 ? 'Stockout' : 'Low'}
                  </Badge>
                </div>
                <div className="text-xs text-gray-600 mt-0.5 break-words min-[1176px]:truncate">
                  SKU {r.sku}
                  {r.primarySupplier && ` · ${r.primarySupplier}`}
                </div>
                <div className="text-xs text-gray-500 mt-1 break-words">
                  Stock <span className="font-medium text-gray-900">{r.totalStock.toLocaleString()}{r.unit && ` ${r.unit}`}</span>
                  {' '}/ reorder at {r.reorderPoint.toLocaleString()}{r.unit && ` ${r.unit}`}
                  {r.daysOfCover != null && (
                    <span className="ml-1 text-gray-400">· {r.daysOfCover}d cover</span>
                  )}
                </div>
              </DashQueueLink>
            ))}
            {props.count > props.rows.length && (
              <p className="text-xs text-gray-500 pt-2 border-t border-gray-100 max-[1175px]:sm:col-span-2">
                {props.count - props.rows.length} more material{props.count - props.rows.length === 1 ? '' : 's'} below reorder point
              </p>
            )}
          </div>
        )}
      </CardContent>
    </Card>
  );
}

// ----- Logistics health -----

function LogisticsHealthCard(props: {
  logistics: ExecutiveDashboardBundle['logistics'];
  periodLabel: string;
}) {
  const l = props.logistics;
  return (
    <Card>
      <CardHeader>
        <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
          <CardTitle className="flex min-w-0 flex-wrap items-center gap-2">
            <Truck className="w-5 h-5 text-emerald-600 shrink-0" />
            Logistics health
            <span className="text-sm font-normal text-gray-500">· {props.periodLabel}</span>
          </CardTitle>
          <DashHeaderLink to="/logistics" className="inline-flex shrink-0 items-center gap-1 rounded-md border border-gray-300 bg-white px-3 py-1.5 text-sm font-medium text-gray-700 hover:bg-gray-50 transition-colors no-underline self-start">
            Logistics <ArrowRight className="w-4 h-4" />
          </DashHeaderLink>
        </div>
      </CardHeader>
      <CardContent>
        <div className="grid grid-cols-1 min-[400px]:grid-cols-2 xl:grid-cols-5 gap-3">
          <FinanceTile
            label="Total trips"
            value={l.totalTripsMTD.toLocaleString()}
            subtitle="Scheduled in this period"
            tone="neutral"
          />
          <FinanceTile
            label="Completed"
            value={l.completedTripsMTD.toLocaleString()}
            subtitle="On time deliveries"
            tone="good"
          />
          <FinanceTile
            label="Delayed"
            value={l.delayedTripsMTD.toLocaleString()}
            subtitle={l.delayedTripsMTD > 0 ? 'Needs review' : 'No delays'}
            tone={l.delayedTripsMTD > 0 ? 'warning' : 'good'}
          />
          <FinanceTile
            label="Failed"
            value={l.failedTripsMTD.toLocaleString()}
            subtitle={l.failedTripsMTD > 0 ? 'Recover ASAP' : 'No failures'}
            tone={l.failedTripsMTD > 0 ? 'danger' : 'good'}
          />
          <FinanceTile
            label="In transit"
            value={l.inTransitNow.toLocaleString()}
            subtitle="Currently moving"
            tone="neutral"
          />
        </div>
      </CardContent>
    </Card>
  );
}

// ----- Strategic insight cards -----

function TopProductsCard(props: {
  rows: ExecutiveDashboardBundle['topProducts'];
  periodLabel: string;
}) {
  return (
    <Card>
      <CardHeader>
        <div className="flex min-w-0 items-start justify-between gap-2">
          <CardTitle className="text-base flex min-w-0 flex-wrap items-center gap-2">
            <Package className="w-4 h-4 text-blue-600 shrink-0" /> Top products
            <span className="text-xs font-normal text-gray-500">· {props.periodLabel}</span>
          </CardTitle>
          <DashHeaderLink to="/products" className="inline-flex items-center gap-1 rounded-md border border-gray-300 bg-white px-2.5 py-1.5 text-sm">
            <ArrowRight className="w-4 h-4" />
          </DashHeaderLink>
        </div>
      </CardHeader>
      <CardContent>
        {props.rows.length === 0 ? (
          <p className="text-sm text-gray-500 py-4 text-center">No revenue in this period.</p>
        ) : (
          <div className="space-y-3">
            {props.rows.map((p) => (
              <div
                key={p.productId}
                className="flex items-center justify-between gap-3 hover:bg-gray-50 rounded-md p-2 -mx-2 transition-colors"
              >
                <div className="min-w-0 flex-1">
                  <DashLink
                    to={finishedGoodProductHref(p.productId, p.categorySlug, p.productBranch)}
                    className={`${DASH_LINK_CLASS} text-sm block truncate`}
                    title={p.productName}
                  >
                    {p.productName}
                  </DashLink>
                  <p className="text-xs text-gray-500 truncate">
                    {p.categoryName ?? 'Uncategorised'} · {p.unitsSoldMTD.toLocaleString()} units · {p.variantCount} variant
                    {p.variantCount === 1 ? '' : 's'}
                  </p>
                </div>
                <span className="text-sm font-semibold text-gray-900 shrink-0">{formatExecutivePeso(p.revenueMTD)}</span>
              </div>
            ))}
          </div>
        )}
      </CardContent>
    </Card>
  );
}

function TopCustomersCard(props: {
  rows: ExecutiveDashboardBundle['topCustomers'];
  periodLabel: string;
}) {
  return (
    <Card>
      <CardHeader>
        <div className="flex min-w-0 items-start justify-between gap-2">
          <CardTitle className="text-base flex min-w-0 flex-wrap items-center gap-2">
            <Users className="w-4 h-4 text-blue-600 shrink-0" /> Top customers
            <span className="text-xs font-normal text-gray-500">· {props.periodLabel}</span>
          </CardTitle>
          <DashHeaderLink to="/customers" className="inline-flex items-center gap-1 rounded-md border border-gray-300 bg-white px-2.5 py-1.5 text-sm">
            <ArrowRight className="w-4 h-4" />
          </DashHeaderLink>
        </div>
      </CardHeader>
      <CardContent>
        {props.rows.length === 0 ? (
          <p className="text-sm text-gray-500 py-4 text-center">No purchases in this period.</p>
        ) : (
          <div className="space-y-3">
            {props.rows.map((c) => (
              <div
                key={c.customerId}
                className="flex items-center justify-between gap-3 hover:bg-gray-50 rounded-md p-2 -mx-2 transition-colors"
              >
                <div className="min-w-0 flex-1">
                  <DashLink
                    to={`/customers/${c.customerId}`}
                    className={`${DASH_LINK_CLASS} text-sm block truncate`}
                    title={c.customerName}
                  >
                    {c.customerName}
                  </DashLink>
                  <p className="text-xs text-gray-500 truncate">
                    {c.customerCode ?? '—'} · {c.orderCount.toLocaleString()} orders
                    {c.outstandingBalance > 0 && ` · ${formatExecutivePeso(c.outstandingBalance)} owed`}
                  </p>
                </div>
                <div className="text-right shrink-0">
                  <span className="text-sm font-semibold text-gray-900 block">{formatExecutivePeso(c.totalPurchasesYTD)}</span>
                  {c.paymentBehavior && (
                    <span className="text-[11px] text-gray-500">{c.paymentBehavior}</span>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </CardContent>
    </Card>
  );
}

function TopAgentsCard(props: {
  rows: ExecutiveDashboardBundle['topAgents'];
  periodLabel: string;
}) {
  const employeesPerms = useEmployeesPermissions();
  const agentAnalyticsPerms = useAgentAnalyticsPermissions();
  return (
    <Card>
      <CardHeader>
        <div className="flex min-w-0 items-start justify-between gap-2">
          <CardTitle className="text-base flex min-w-0 flex-wrap items-center gap-2">
            <Clock className="w-4 h-4 text-blue-600 shrink-0" /> Top agents
            <span className="text-xs font-normal text-gray-500">· {props.periodLabel}</span>
          </CardTitle>
          {agentAnalyticsPerms.pageAccess && (
          <DashHeaderLink to="/agents">
            Analytics <ArrowRight className="w-4 h-4" />
          </DashHeaderLink>
          )}
        </div>
      </CardHeader>
      <CardContent>
        {props.rows.length === 0 ? (
          <p className="text-sm text-gray-500 py-4 text-center">No agent revenue in this period.</p>
        ) : (
          <div className="space-y-3">
            {props.rows.map((a) => (
              <div key={a.agentId} className="flex items-center justify-between gap-3 hover:bg-gray-50 rounded-md p-2 -mx-2 transition-colors">
                <div className="min-w-0 flex-1 flex items-center gap-2">
                  <AgentColorSwatch agentId={a.agentId} title={a.agentName} />
                  <div className="min-w-0 flex-1">
                    {employeesPerms.pageAccess ? (
                    <DashLink
                      to={`/employees/${a.agentId}`}
                      className={`${DASH_LINK_CLASS} text-sm block truncate`}
                      title={a.agentName}
                    >
                      {a.agentName}
                    </DashLink>
                    ) : (
                    <span className="text-sm text-gray-900 block truncate" title={a.agentName}>
                      {a.agentName}
                    </span>
                    )}
                    <p className="text-xs text-gray-500 truncate">
                      {a.branchName ?? '—'} · {a.orderCountMTD.toLocaleString()} orders
                    </p>
                  </div>
                </div>
                <span className="text-sm font-semibold text-gray-900 shrink-0">{formatExecutivePeso(a.revenueMTD)}</span>
              </div>
            ))}
          </div>
        )}
      </CardContent>
    </Card>
  );
}
