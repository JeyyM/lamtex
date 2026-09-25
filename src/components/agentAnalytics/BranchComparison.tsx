import React, { useMemo, useState } from 'react';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  Legend,
  ResponsiveContainer,
  Cell,
} from 'recharts';
import { MapPin, Trophy, ArrowUp, ArrowDown, Minus, ArrowUpDown, Search } from 'lucide-react';
import {
  BranchAnalyticsRow,
  branchChartColorAt,
  formatCurrencyShort,
  formatNumber,
  formatPercent,
} from '@/src/lib/agentAnalytics';

interface Props {
  branches: BranchAnalyticsRow[];
  selectedBranchId: string | null;
  onSelectBranch: (id: string | null) => void;
}

function heatColor(pct: number) {
  if (pct >= 110) return 'bg-emerald-500 text-white';
  if (pct >= 100) return 'bg-green-500 text-white';
  if (pct >= 80) return 'bg-yellow-400 text-gray-900';
  if (pct >= 50) return 'bg-orange-500 text-white';
  return 'bg-red-500 text-white';
}

function deltaIcon(value: number) {
  if (!Number.isFinite(value) || Math.abs(value) < 0.05) return <Minus className="w-3 h-3 text-gray-400" />;
  if (value > 0) return <ArrowUp className="w-3 h-3 text-green-600" />;
  return <ArrowDown className="w-3 h-3 text-red-600" />;
}

type BranchSortField = 'branch' | 'revenue' | 'delta' | 'orders' | 'aov' | 'collection' | 'margin' | 'rank' | 'agents';

export function BranchComparison({ branches, selectedBranchId, onSelectBranch }: Props) {
  const [search, setSearch] = useState('');
  const [sortField, setSortField] = useState<BranchSortField>('rank');
  const [sortDir, setSortDir] = useState<'asc' | 'desc'>('asc');

  const filteredBranches = useMemo(() => {
    const q = search.trim().toLowerCase();
    return branches.filter(
      (b) =>
        !q ||
        b.branchName.toLowerCase().includes(q) ||
        (b.branchCode ?? '').toLowerCase().includes(q),
    );
  }, [branches, search]);

  const sortedBranches = useMemo(() => {
    const arr = [...filteredBranches];
    const factor = sortDir === 'desc' ? -1 : 1;
    arr.sort((a, b) => {
      if (sortField === 'branch') {
        return a.branchName.localeCompare(b.branchName) * (sortDir === 'asc' ? 1 : -1);
      }
      const get = (row: BranchAnalyticsRow): number => {
        switch (sortField) {
          case 'revenue':
            return row.revenue;
          case 'delta':
            return row.revenueDeltaPct;
          case 'orders':
            return row.orderCount;
          case 'aov':
            return row.averageOrderValue;
          case 'collection':
            return row.collectionRate;
          case 'margin':
            return row.avgMarginPct;
          case 'agents':
            return row.agentCount;
          case 'rank':
          default:
            return row.rank;
        }
      };
      return (get(a) - get(b)) * factor;
    });
    return arr;
  }, [filteredBranches, sortField, sortDir]);

  const chartData = useMemo(
    () =>
      branches.map((b, i) => ({
        branch: b.branchName,
        Revenue: Math.round(b.revenue),
        Target: Math.round(b.totalTarget),
        id: b.branchId,
        colorIndex: i,
      })),
    [branches],
  );

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-start justify-between gap-3 flex-wrap">
        <div>
          <h2 className="text-xl font-bold text-gray-900 flex items-center gap-2">
            <MapPin className="w-5 h-5 text-blue-600" />
            Branch Performance Comparison
          </h2>
          {selectedBranchId && (
            <p className="text-sm text-gray-600 mt-1">
              <button
                type="button"
                onClick={() => onSelectBranch(null)}
                className="text-blue-600 hover:text-blue-800 underline"
              >
                Clear branch filter
              </button>
            </p>
          )}
        </div>
      </div>

      {/* Bar chart: revenue vs target */}
      <div className="bg-white border border-gray-200 rounded-xl p-4">
        <h3 className="text-sm font-semibold text-gray-700 mb-3">Revenue vs Target by Branch</h3>
        <ResponsiveContainer width="100%" height={280}>
          <BarChart data={chartData} margin={{ top: 10, right: 10, left: 0, bottom: 5 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="#E5E7EB" />
            <XAxis dataKey="branch" stroke="#6B7280" fontSize={12} />
            <YAxis stroke="#6B7280" fontSize={12} tickFormatter={(v) => formatCurrencyShort(v)} />
            <Tooltip
              formatter={(value: number) => formatCurrencyShort(value)}
              contentStyle={{ borderRadius: '8px', border: '1px solid #E5E7EB' }}
            />
            <Legend />
            <Bar dataKey="Target" fill="#CBD5E1" radius={[4, 4, 0, 0]} />
            <Bar dataKey="Revenue" radius={[4, 4, 0, 0]}>
              {chartData.map((d) => (
                <Cell
                  key={d.id}
                  fill={branchChartColorAt(d.colorIndex)}
                  cursor="pointer"
                  onClick={() => onSelectBranch(d.id)}
                />
              ))}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </div>

      <div className="bg-white border border-gray-200 rounded-xl overflow-hidden">
        <div className="p-4 border-b border-gray-100 space-y-4">
          <div>
            <h3 className="text-lg font-semibold text-gray-900">Branch heatmap</h3>
            <p className="text-xs text-gray-500 font-normal mt-1">
              {branches.length === 0
                ? 'No branch data for the current filter.'
                : `${sortedBranches.length} of ${branches.length} branch${branches.length !== 1 ? 'es' : ''} · tap a card to filter`}
            </p>
          </div>
          {branches.length > 0 ? (
            <div className="flex flex-col gap-3">
              <div className="relative min-w-0 w-full">
                <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
                <input
                  type="text"
                  placeholder="Search branches…"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  className="w-full pl-9 pr-3 py-2 text-sm border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none"
                />
              </div>
              <div className="flex flex-nowrap items-center gap-2">
                <div className="relative min-w-0 flex-1">
                  <ArrowUpDown className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400 pointer-events-none" />
                  <select
                    aria-label="Sort branches by"
                    value={sortField}
                    onChange={(e) => setSortField(e.target.value as BranchSortField)}
                    className="w-full h-9 pl-9 pr-3 text-sm text-gray-900 border border-gray-300 rounded-lg bg-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                  >
                    <option value="rank">Rank</option>
                    <option value="branch">Branch</option>
                    <option value="revenue">Revenue</option>
                    <option value="delta">Δ vs prev</option>
                    <option value="agents">Agents</option>
                    <option value="orders">Orders</option>
                    <option value="aov">AOV</option>
                    <option value="collection">Collection</option>
                    <option value="margin">Profit margin</option>
                  </select>
                </div>
                <select
                  aria-label="Sort direction"
                  value={sortDir}
                  onChange={(e) => setSortDir(e.target.value as 'asc' | 'desc')}
                  className="h-9 min-w-0 flex-1 text-sm text-gray-900 border border-gray-300 rounded-lg px-3 bg-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                >
                  <option value="asc">Ascending</option>
                  <option value="desc">Descending</option>
                </select>
              </div>
            </div>
          ) : null}
        </div>
        {branches.length === 0 ? (
          <p className="p-6 text-sm text-gray-500">No branch data for the current filter.</p>
        ) : sortedBranches.length === 0 ? (
          <p className="p-6 text-sm text-gray-500">No branches match your search.</p>
        ) : (
          <div className="p-3 sm:p-4 grid grid-cols-1 sm:grid-cols-2 gap-2">
            {sortedBranches.map((b) => {
              const isSelected = selectedBranchId === b.branchId;
              return (
                <button
                  key={b.branchId}
                  type="button"
                  onClick={() => onSelectBranch(isSelected ? null : b.branchId)}
                  className={`w-full text-left rounded-lg border p-3 transition-all ${
                    isSelected
                      ? 'border-blue-400 bg-blue-50/60 shadow-sm'
                      : 'border-gray-200 bg-white hover:border-red-300 hover:shadow-sm'
                  }`}
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <div className="text-sm font-semibold text-gray-900 truncate">{b.branchName}</div>
                      <div className="text-[11px] text-gray-500">{b.branchCode}</div>
                    </div>
                    <span className="inline-flex items-center gap-0.5 px-1.5 py-0.5 bg-yellow-100 text-yellow-700 rounded-full font-bold text-[10px] shrink-0">
                      <Trophy className="w-3 h-3" />#{b.rank}
                    </span>
                  </div>
                  <div className="mt-2 flex flex-wrap items-center justify-between gap-x-2 gap-y-1">
                    <div className="flex flex-wrap items-baseline gap-x-2 gap-y-0">
                      <span className="text-base font-semibold tabular-nums text-gray-900">
                        {formatCurrencyShort(b.revenue)}
                      </span>
                      <span className="inline-flex items-center gap-0.5 text-xs font-semibold tabular-nums">
                        {deltaIcon(b.revenueDeltaPct)}
                        <span className={b.revenueDeltaPct >= 0 ? 'text-green-700' : 'text-red-700'}>
                          {Math.abs(b.revenueDeltaPct).toFixed(1)}%
                        </span>
                      </span>
                    </div>
                    <div className="flex items-center gap-1 shrink-0">
                      <span
                        className={`px-1.5 py-0.5 rounded text-[10px] font-semibold leading-none ${heatColor(b.collectionRate)}`}
                        title="Collection rate"
                      >
                        {formatPercent(b.collectionRate, 0)}
                      </span>
                      <span
                        className={`px-1.5 py-0.5 rounded text-[10px] font-semibold leading-none ${heatColor(b.avgMarginPct)}`}
                        title="Profit margin"
                      >
                        {formatPercent(b.avgMarginPct, 0)} mg
                      </span>
                    </div>
                  </div>
                  <div className="mt-2 pt-2 border-t border-gray-100 grid grid-cols-3 gap-1 text-[11px]">
                    <div className="min-w-0">
                      <span className="text-gray-400">Agents </span>
                      <span className="font-medium tabular-nums text-gray-900">{b.agentCount}</span>
                    </div>
                    <div className="min-w-0 text-center">
                      <span className="text-gray-400">Orders </span>
                      <span className="font-medium tabular-nums text-gray-900">{formatNumber(b.orderCount)}</span>
                    </div>
                    <div className="min-w-0 text-right">
                      <span className="text-gray-400">AOV </span>
                      <span className="font-medium tabular-nums text-gray-900">
                        {formatCurrencyShort(b.averageOrderValue)}
                      </span>
                    </div>
                  </div>
                </button>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
