import React, { useCallback, useMemo, useState } from 'react';
import { CalendarRange, X } from 'lucide-react';
import { Button } from '@/src/components/ui/Button';
import { PortalModalOverlay } from '@/src/components/ui/PortalModalOverlay';
import {
  DATE_PERIOD_OPTIONS,
  dashboardPeriodFromSelection,
  periodTriggerLabel,
  todayIsoLocal,
  type DashboardPeriod,
  type DatePeriodKind,
} from '@/src/lib/datePeriodQuery';

/**
 * The date-range button and dialog used on Orders, Reports, and Agent Analytics.
 * Place `control` in the page header and render `modal` once beside the page.
 */
export function useDatePeriod(defaultKind: DatePeriodKind = 'month'): {
  period: DashboardPeriod;
  control: React.ReactElement;
  modal: React.ReactElement;
} {
  const [periodKind, setPeriodKind] = useState<DatePeriodKind>(defaultKind);
  const [customStart, setCustomStart] = useState('');
  const [customEnd, setCustomEnd] = useState('');
  const [periodModalOpen, setPeriodModalOpen] = useState(false);
  const [draftPeriodKind, setDraftPeriodKind] = useState<DatePeriodKind>(defaultKind);
  const [draftCustomStart, setDraftCustomStart] = useState('');
  const [draftCustomEnd, setDraftCustomEnd] = useState('');

  const period = useMemo(
    () => dashboardPeriodFromSelection(periodKind, customStart, customEnd),
    [periodKind, customStart, customEnd],
  );

  const maxCustomDate = useMemo(() => todayIsoLocal(), []);
  const draftCustomInvalid = Boolean(
    draftCustomStart && draftCustomEnd && draftCustomStart > draftCustomEnd,
  );

  const openPeriodModal = () => {
    setDraftPeriodKind(periodKind);
    setDraftCustomStart(customStart);
    setDraftCustomEnd(customEnd);
    setPeriodModalOpen(true);
  };

  const handleModalPresetPick = useCallback((kind: DatePeriodKind) => {
    setDraftPeriodKind(kind);
    if (kind === 'custom') {
      const t = new Date();
      const iso = todayIsoLocal();
      const start = `${t.getFullYear()}-${String(t.getMonth() + 1).padStart(2, '0')}-01`;
      setDraftCustomStart((prev) => prev || customStart || start);
      setDraftCustomEnd((prev) => prev || customEnd || iso);
    } else {
      setPeriodKind(kind);
      setCustomStart('');
      setCustomEnd('');
      setPeriodModalOpen(false);
    }
  }, [customStart, customEnd]);

  const applyModalCustomRange = () => {
    setPeriodKind('custom');
    setCustomStart(draftCustomStart);
    setCustomEnd(draftCustomEnd);
    setPeriodModalOpen(false);
  };

  const control = (
    <Button
      type="button"
      variant="outline"
      className="gap-2 border-gray-300 bg-white max-w-[18rem]"
      aria-haspopup="dialog"
      aria-expanded={periodModalOpen}
      aria-label="Choose date range"
      onClick={openPeriodModal}
    >
      <CalendarRange className="w-4 h-4 shrink-0 text-gray-600" aria-hidden />
      <span className="truncate text-left text-sm font-normal">
        {periodTriggerLabel(periodKind, customStart, customEnd)}
      </span>
    </Button>
  );

  const modal = (
    <PortalModalOverlay
      open={periodModalOpen}
      onClose={() => setPeriodModalOpen(false)}
      zIndex={110}
      mobileBottomSheet
    >
      <div
        className="bg-white w-full sm:max-w-lg sm:rounded-xl shadow-xl max-h-[90vh] overflow-y-auto"
        role="dialog"
        aria-modal="true"
        aria-labelledby="date-period-modal-title"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between p-4 border-b border-gray-200 sticky top-0 bg-white z-10">
          <h2 id="date-period-modal-title" className="text-lg font-semibold text-gray-900">
            Date range
          </h2>
          <button
            type="button"
            className="p-2 rounded-lg text-gray-500 hover:bg-gray-100 hover:text-gray-800"
            aria-label="Close"
            onClick={() => setPeriodModalOpen(false)}
          >
            <X className="w-5 h-5" />
          </button>
        </div>
        <div className="p-4 space-y-4">
          <p className="text-sm text-gray-600">
            Choose a preset or set a custom date range. Totals and charts on this page use this period.
          </p>
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
            {DATE_PERIOD_OPTIONS.map(({ kind, label }) => (
              <button
                key={kind}
                type="button"
                onClick={() => handleModalPresetPick(kind)}
                className={`px-3 py-2 text-sm rounded-lg border transition-colors ${
                  draftPeriodKind === kind
                    ? 'bg-blue-600 text-white border-blue-600'
                    : 'bg-white text-gray-800 border-gray-300 hover:bg-gray-50'
                }`}
              >
                {label}
              </button>
            ))}
          </div>
          {draftPeriodKind === 'custom' && (
            <div className="space-y-2 pt-1 border-t border-gray-100">
              <div className="flex flex-wrap items-center gap-2">
                <label className="text-xs font-medium text-gray-600 w-full sm:w-auto">From</label>
                <input
                  type="date"
                  value={draftCustomStart}
                  max={maxCustomDate}
                  onChange={(e) => setDraftCustomStart(e.target.value)}
                  className="text-sm border border-gray-300 rounded-lg px-2 py-1.5 bg-white focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                />
                <label className="text-xs font-medium text-gray-600">To</label>
                <input
                  type="date"
                  value={draftCustomEnd}
                  min={draftCustomStart || undefined}
                  max={maxCustomDate}
                  onChange={(e) => setDraftCustomEnd(e.target.value)}
                  className="text-sm border border-gray-300 rounded-lg px-2 py-1.5 bg-white focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                />
              </div>
              {draftCustomInvalid && (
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
            onClick={() => setPeriodModalOpen(false)}
          >
            Cancel
          </Button>
          {draftPeriodKind === 'custom' && (
            <Button
              type="button"
              variant="primary"
              disabled={draftCustomInvalid}
              onClick={applyModalCustomRange}
            >
              Apply range
            </Button>
          )}
        </div>
      </div>
    </PortalModalOverlay>
  );

  return { period, control, modal };
}
