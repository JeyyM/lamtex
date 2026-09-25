import React from 'react';
import { DollarSign, Target, Award, TrendingUp, TrendingDown, Minus, PiggyBank } from 'lucide-react';
import {
  AnalyticsSummary,
  formatCurrencyShort,
  formatPercent,
} from '@/src/lib/agentAnalytics';

interface Props {
  summary: AnalyticsSummary;
}

function Delta({ value, compact }: { value: number; compact?: boolean }) {
  if (!Number.isFinite(value) || Math.abs(value) < 0.05) {
    return (
      <span className={`inline-flex items-center gap-1 text-white/80 ${compact ? 'text-[10px]' : 'text-xs'}`}>
        <Minus className="w-3 h-3" /> 0% vs prev
      </span>
    );
  }
  if (value > 0) {
    return (
      <span className={`inline-flex items-center gap-1 text-green-100 ${compact ? 'text-[10px]' : 'text-xs'}`}>
        <TrendingUp className="w-3 h-3" /> {value.toFixed(1)}% vs prev
      </span>
    );
  }
  return (
    <span className={`inline-flex items-center gap-1 text-red-100 ${compact ? 'text-[10px]' : 'text-xs'}`}>
      <TrendingDown className="w-3 h-3" /> {Math.abs(value).toFixed(1)}% vs prev
    </span>
  );
}

function AgentKpiCard(props: {
  label: string;
  value: string;
  icon: React.ReactNode;
  tone: string;
  delta?: number;
}) {
  return (
    <div className={`min-w-0 rounded-xl shadow-sm bg-gradient-to-br text-white p-2.5 min-[451px]:p-4 ${props.tone}`}>
      <div className="flex min-[451px]:hidden items-center gap-2 min-w-0">
        <span className="shrink-0 opacity-90">{props.icon}</span>
        <div className="min-w-0 flex-1">
          <div className="text-xs font-medium opacity-90 truncate">{props.label}</div>
          {props.delta != null ? <Delta value={props.delta} compact /> : null}
        </div>
        <div className="shrink-0 text-right text-base font-bold tabular-nums leading-tight">{props.value}</div>
      </div>

      <div className="hidden min-[451px]:block">
        <div className="flex items-center gap-2 mb-2 text-sm font-medium opacity-90">
          {props.icon} {props.label}
        </div>
        <div className="text-2xl font-bold">{props.value}</div>
        {props.delta != null ? (
          <div className="mt-2">
            <Delta value={props.delta} />
          </div>
        ) : null}
      </div>
    </div>
  );
}

export function AgentKpiStrip({ summary }: Props) {
  return (
    <div className="grid grid-cols-1 min-[451px]:grid-cols-2 min-[1200px]:grid-cols-4 gap-2 min-[451px]:gap-4">
      <AgentKpiCard
        label="Total Revenue"
        value={formatCurrencyShort(summary.totalRevenue)}
        icon={<DollarSign className="w-4 h-4 min-[451px]:w-5 min-[451px]:h-5" />}
        tone="from-blue-500 to-blue-600"
        delta={summary.revenueDeltaPct}
      />
      <AgentKpiCard
        label="Avg Quota Attainment"
        value={formatPercent(summary.attainmentAvgPct)}
        icon={<Target className="w-4 h-4 min-[451px]:w-5 min-[451px]:h-5" />}
        tone="from-emerald-500 to-emerald-600"
      />
      <AgentKpiCard
        label="Commission"
        value={formatCurrencyShort(summary.commissionPaid)}
        icon={<Award className="w-4 h-4 min-[451px]:w-5 min-[451px]:h-5" />}
        tone="from-orange-500 to-orange-600"
      />
      <AgentKpiCard
        label="Profit"
        value={formatCurrencyShort(summary.totalProfit)}
        icon={<PiggyBank className="w-4 h-4 min-[451px]:w-5 min-[451px]:h-5" />}
        tone="from-pink-500 to-pink-600"
        delta={summary.profitDeltaPct}
      />
    </div>
  );
}
