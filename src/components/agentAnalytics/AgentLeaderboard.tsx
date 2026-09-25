import React, { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowUp,
  ArrowDown,
  Minus,
  ArrowUpDown,
  Download,
  Loader2,
  Search,
} from 'lucide-react';
import {
  AgentLeaderboardRow,
  employeeProfilePathFromAgent,
  formatCurrencyShort,
  formatNumber,
  formatPercent,
  agentChartColor,
} from '@/src/lib/agentAnalytics';
import { AgentColorSwatch } from '@/src/components/agentAnalytics/AgentColorSwatch';
import { Button } from '@/src/components/ui/Button';

type SortField =
  | 'agent'
  | 'revenue'
  | 'attainment'
  | 'orders'
  | 'aov'
  | 'collection'
  | 'newCustomers'
  | 'delta';

interface Props {
  rows: AgentLeaderboardRow[];
  title?: string;
  onExport?: () => void;
  exporting?: boolean;
  exportDisabled?: boolean;
}

function trendIcon(value: number) {
  if (!Number.isFinite(value) || Math.abs(value) < 0.05) return <Minus className="w-4 h-4 text-gray-400" />;
  if (value > 0) return <ArrowUp className="w-4 h-4 text-green-600" />;
  return <ArrowDown className="w-4 h-4 text-red-600" />;
}

function attainmentColor(pct: number) {
  if (pct >= 110) return 'bg-emerald-500';
  if (pct >= 100) return 'bg-green-500';
  if (pct >= 80) return 'bg-yellow-400';
  if (pct >= 50) return 'bg-orange-500';
  return 'bg-red-500';
}

function attainmentBadgeClass(pct: number) {
  if (pct >= 110) return 'bg-emerald-100 text-emerald-700';
  if (pct >= 100) return 'bg-green-100 text-green-700';
  if (pct >= 80) return 'bg-yellow-100 text-yellow-700';
  if (pct >= 50) return 'bg-orange-100 text-orange-700';
  return 'bg-red-100 text-red-700';
}

function CardMeta({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="min-w-0">
      <div className="text-[11px] font-medium uppercase tracking-wide text-gray-400">{label}</div>
      <div className="mt-0.5 text-sm text-gray-900">{children}</div>
    </div>
  );
}

export function AgentLeaderboard({
  rows,
  title = 'Leaderboard',
  onExport,
  exporting = false,
  exportDisabled = false,
}: Props) {
  const [search, setSearch] = useState('');
  const [sortField, setSortField] = useState<SortField>('attainment');
  const [sortDir, setSortDir] = useState<'asc' | 'desc'>('desc');

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return rows.filter(
      (r) =>
        !q ||
        r.agentName.toLowerCase().includes(q) ||
        (r.branchName ?? '').toLowerCase().includes(q),
    );
  }, [rows, search]);

  const sorted = useMemo(() => {
    const arr = [...filtered];
    const factor = sortDir === 'desc' ? -1 : 1;
    arr.sort((a, b) => {
      if (sortField === 'agent') {
        return a.agentName.localeCompare(b.agentName) * (sortDir === 'asc' ? 1 : -1);
      }
      const get = (r: AgentLeaderboardRow): number => {
        switch (sortField) {
          case 'revenue':
            return r.revenue;
          case 'attainment':
            return r.attainmentPct;
          case 'orders':
            return r.orderCount;
          case 'aov':
            return r.averageOrderValue;
          case 'collection':
            return r.collectionRate;
          case 'newCustomers':
            return r.newCustomers;
          case 'delta':
            return r.revenueDeltaPct;
          default:
            return 0;
        }
      };
      return (get(a) - get(b)) * factor;
    });
    return arr;
  }, [filtered, sortField, sortDir]);

  return (
    <div className="bg-white border border-gray-200 rounded-xl">
      <div className="p-4 border-b border-gray-100 space-y-4">
        <div>
          <h3 className="text-lg font-semibold text-gray-900">{title}</h3>
          <p className="text-xs text-gray-500 font-normal mt-1">
            {rows.length === 0
              ? 'No agents in this period.'
              : `${sorted.length} of ${rows.length} agent${rows.length !== 1 ? 's' : ''}`}
          </p>
        </div>
        {rows.length > 0 ? (
          <div className="flex flex-col gap-3">
            <div className="flex flex-nowrap items-center gap-2">
              <div className="relative min-w-0 flex-1">
                <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
                <input
                  type="text"
                  placeholder="Search agents…"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  className="w-full pl-9 pr-3 py-2 text-sm border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none"
                />
              </div>
              {onExport ? (
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  className="gap-2 h-9 shrink-0 whitespace-nowrap"
                  disabled={exporting || exportDisabled}
                  onClick={onExport}
                >
                  {exporting ? (
                    <Loader2 className="w-4 h-4 animate-spin" aria-hidden />
                  ) : (
                    <Download className="w-4 h-4" aria-hidden />
                  )}
                  {exporting ? 'Exporting…' : 'Export'}
                </Button>
              ) : null}
            </div>
            <div className="flex flex-nowrap items-center gap-2">
              <div className="relative min-w-0 flex-1">
                <ArrowUpDown className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400 pointer-events-none" />
                <select
                  aria-label="Sort agents by"
                  value={sortField}
                  onChange={(e) => setSortField(e.target.value as SortField)}
                  className="w-full h-9 pl-9 pr-3 text-sm text-gray-900 border border-gray-300 rounded-lg bg-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                >
                  <option value="attainment">Quota progress</option>
                  <option value="revenue">Revenue</option>
                  <option value="delta">Δ vs prev</option>
                  <option value="agent">Agent</option>
                  <option value="orders">Orders</option>
                  <option value="aov">AOV</option>
                  <option value="collection">Collection</option>
                  <option value="newCustomers">New customers</option>
                </select>
              </div>
              <select
                aria-label="Sort direction"
                value={sortDir}
                onChange={(e) => setSortDir(e.target.value as 'asc' | 'desc')}
                className="h-9 min-w-0 flex-1 text-sm text-gray-900 border border-gray-300 rounded-lg px-3 bg-white focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                <option value="desc">Descending</option>
                <option value="asc">Ascending</option>
              </select>
            </div>
          </div>
        ) : null}
      </div>

      {rows.length === 0 ? (
        <p className="p-6 text-sm text-gray-500">No agents match the current filters.</p>
      ) : sorted.length === 0 ? (
        <p className="p-6 text-sm text-gray-500">No agents match your search.</p>
      ) : (
        <div className="p-4 grid grid-cols-2 max-[650px]:grid-cols-1 min-[1400px]:grid-cols-3 gap-3">
          {sorted.map((r) => {
            const profileHref = employeeProfilePathFromAgent(r.employeePublicId, r.agentId);
            return (
              <div
                key={r.agentId}
                className="relative rounded-xl border border-gray-200 bg-white p-4 transition-all hover:border-red-300 hover:shadow-sm"
              >
                <Link
                  to={profileHref}
                  aria-label={`Open ${r.agentName}`}
                  className="absolute inset-0 z-10 block rounded-xl outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-blue-500"
                />
                <div className="flex flex-row items-start justify-between gap-3">
                  <div className="min-w-0 flex-1 relative z-0 pointer-events-none">
                    <div className="flex items-start gap-2 min-w-0">
                      <AgentColorSwatch agentId={r.agentId} title={r.agentName} />
                      <div className="min-w-0">
                        <div className="font-semibold text-gray-900 break-words">{r.agentName}</div>
                        <div className="mt-0.5 text-xs text-gray-500 truncate">{r.branchName ?? '—'}</div>
                      </div>
                    </div>
                  </div>
                  <span
                    className={`shrink-0 relative z-[1] pointer-events-none text-xs font-semibold px-2 py-0.5 rounded ${attainmentBadgeClass(r.attainmentPct)}`}
                  >
                    {formatPercent(r.attainmentPct)}
                  </span>
                </div>
                <div className="relative z-0 pointer-events-none mt-3 grid grid-cols-2 gap-4 items-end">
                  <div className="min-w-0">
                    <div className="font-semibold tabular-nums" style={{ color: agentChartColor(r.agentId) }}>
                      {formatCurrencyShort(r.revenue)}
                    </div>
                    <div className="mt-0.5 inline-flex items-center gap-1 text-sm font-semibold tabular-nums">
                      {trendIcon(r.revenueDeltaPct)}
                      <span className={r.revenueDeltaPct >= 0 ? 'text-green-700' : 'text-red-700'}>
                        {Math.abs(r.revenueDeltaPct).toFixed(1)}% vs prev
                      </span>
                    </div>
                  </div>
                  <div className="min-w-0">
                    <div className="flex items-center justify-between mb-1 text-xs text-gray-500">
                      <span>Quota progress</span>
                      <span className="tabular-nums">/ {formatCurrencyShort(r.effectiveTarget)}</span>
                    </div>
                    <div className="w-full bg-gray-100 rounded-full h-1.5 overflow-hidden">
                      <div
                        className={`h-1.5 rounded-full ${attainmentColor(r.attainmentPct)}`}
                        style={{ width: `${Math.min(100, Math.max(2, r.attainmentPct))}%` }}
                      />
                    </div>
                  </div>
                </div>
                <div className="relative z-0 pointer-events-none grid gap-3 pt-3 mt-3 border-t border-gray-100 grid-cols-3">
                  <CardMeta label="Orders">
                    <span className="tabular-nums font-medium">{formatNumber(r.orderCount)}</span>
                  </CardMeta>
                  <CardMeta label="AOV">
                    <span className="tabular-nums">{formatCurrencyShort(r.averageOrderValue)}</span>
                  </CardMeta>
                  <CardMeta label="Collection">
                    <span
                      className={`tabular-nums font-medium ${
                        r.collectionRate >= 95
                          ? 'text-green-700'
                          : r.collectionRate >= 75
                            ? 'text-amber-700'
                            : 'text-red-700'
                      }`}
                    >
                      {formatPercent(r.collectionRate, 0)}
                    </span>
                    <span className="block text-xs text-gray-500 font-normal">
                      {r.newCustomers} new
                    </span>
                  </CardMeta>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
