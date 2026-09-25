import React from 'react';
import { Card, CardContent } from '@/src/components/ui/Card';
import { cn } from '@/src/lib/utils';

export type StatKpiTone =
  | 'blue'
  | 'emerald'
  | 'violet'
  | 'amber'
  | 'teal'
  | 'rose'
  | 'indigo'
  | 'orange'
  | 'cyan'
  | 'fuchsia';

const TONE_STYLES: Record<
  StatKpiTone,
  { card: string; icon: string; label: string }
> = {
  blue: {
    card: 'border-blue-100/80 bg-gradient-to-br from-blue-50 via-white to-white',
    icon: 'bg-blue-100 text-blue-600',
    label: 'text-blue-800/70',
  },
  emerald: {
    card: 'border-emerald-100/80 bg-gradient-to-br from-emerald-50 via-white to-white',
    icon: 'bg-emerald-100 text-emerald-600',
    label: 'text-emerald-800/70',
  },
  violet: {
    card: 'border-violet-100/80 bg-gradient-to-br from-violet-50 via-white to-white',
    icon: 'bg-violet-100 text-violet-600',
    label: 'text-violet-800/70',
  },
  amber: {
    card: 'border-amber-100/80 bg-gradient-to-br from-amber-50 via-white to-white',
    icon: 'bg-amber-100 text-amber-600',
    label: 'text-amber-800/70',
  },
  teal: {
    card: 'border-teal-100/80 bg-gradient-to-br from-teal-50 via-white to-white',
    icon: 'bg-teal-100 text-teal-600',
    label: 'text-teal-800/70',
  },
  rose: {
    card: 'border-rose-100/80 bg-gradient-to-br from-rose-50 via-white to-white',
    icon: 'bg-rose-100 text-rose-600',
    label: 'text-rose-800/70',
  },
  indigo: {
    card: 'border-indigo-100/80 bg-gradient-to-br from-indigo-50 via-white to-white',
    icon: 'bg-indigo-100 text-indigo-600',
    label: 'text-indigo-800/70',
  },
  orange: {
    card: 'border-orange-100/80 bg-gradient-to-br from-orange-50 via-white to-white',
    icon: 'bg-orange-100 text-orange-600',
    label: 'text-orange-800/70',
  },
  cyan: {
    card: 'border-cyan-100/80 bg-gradient-to-br from-cyan-50 via-white to-white',
    icon: 'bg-cyan-100 text-cyan-600',
    label: 'text-cyan-800/70',
  },
  fuchsia: {
    card: 'border-fuchsia-100/80 bg-gradient-to-br from-fuchsia-50 via-white to-white',
    icon: 'bg-fuchsia-100 text-fuchsia-600',
    label: 'text-fuchsia-800/70',
  },
};

/** Cycle tones for grids when not assigned explicitly. */
export const STAT_KPI_TONES: StatKpiTone[] = [
  'blue',
  'emerald',
  'violet',
  'amber',
  'teal',
  'rose',
  'indigo',
  'orange',
];

export function statKpiToneAt(index: number): StatKpiTone {
  return STAT_KPI_TONES[index % STAT_KPI_TONES.length];
}

/** Product catalog KPI grid: 1 → 2 cols, then 4 cols at lg (no 3-column step). */
export const STAT_KPI_GRID_CLASS =
  'grid grid-cols-1 min-[450px]:grid-cols-2 lg:grid-cols-4 gap-2 min-[450px]:gap-3 sm:gap-4';

export interface StatKpiCardProps {
  label: string;
  value: React.ReactNode;
  sub?: React.ReactNode;
  icon: React.ReactNode;
  tone?: StatKpiTone;
  loading?: boolean;
  onClick?: () => void;
  className?: string;
}

export function StatKpiCard(props: StatKpiCardProps): React.ReactElement {
  const clickable = Boolean(props.onClick);
  const tone = props.tone ?? 'blue';
  const styles = TONE_STYLES[tone];

  const valueText = props.loading ? '…' : props.value;

  return (
    <Card
      className={cn(
        'min-w-0 overflow-hidden rounded-xl shadow-sm transition-shadow',
        styles.card,
        clickable && 'cursor-pointer hover:shadow-md min-[450px]:hover:scale-[1.01]',
        props.className,
      )}
      onClick={props.onClick}
      role={clickable ? 'button' : undefined}
      tabIndex={clickable ? 0 : undefined}
      onKeyDown={
        clickable
          ? (e) => {
              if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                props.onClick?.();
              }
            }
          : undefined
      }
    >
      <CardContent className="p-2.5 min-[450px]:p-3 sm:p-4">
        <div className="flex min-[450px]:hidden items-center gap-2 min-w-0">
          <div
            className={cn(
              'p-2 rounded-lg shrink-0 [&>svg]:w-4 [&>svg]:h-4',
              styles.icon,
            )}
          >
            {props.icon}
          </div>
          <div className="min-w-0 flex-1">
            <p className={cn('text-xs font-semibold truncate', styles.label)}>{props.label}</p>
            {props.sub != null && props.sub !== '' && (
              <div className="text-[10px] leading-snug text-gray-500 truncate">{props.sub}</div>
            )}
          </div>
          <div className="text-base font-bold tabular-nums text-gray-900 shrink-0">{valueText}</div>
        </div>

        <div className="hidden min-[450px]:flex items-start justify-between gap-3">
          <div className="min-w-0 flex-1">
            <p
              className={cn(
                'text-xs uppercase tracking-wider font-semibold leading-tight',
                styles.label,
              )}
            >
              {props.label}
            </p>
            <div className="text-xl sm:text-2xl font-bold tracking-tight text-gray-900 mt-1 break-words">
              {valueText}
            </div>
            {props.sub != null && props.sub !== '' && (
              <div className="text-xs text-gray-500 mt-1.5 line-clamp-2">{props.sub}</div>
            )}
          </div>
          <div
            className={cn(
              'p-2.5 rounded-xl shrink-0 [&>svg]:w-5 [&>svg]:h-5',
              styles.icon,
            )}
          >
            {props.icon}
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
