import { useState } from 'react';
import { AlertTriangle, Info, Loader2, Trash2 } from 'lucide-react';
import { Card, CardContent } from '@/src/components/ui/Card';
import { ModalPortal } from '@/src/components/ui/ModalPortal';

export interface DeleteRecordSectionProps {
  /** Human label for the entity, e.g. "Production Request". */
  entityName: string;
  /** Identifier shown in the modal, e.g. "PR-1023". */
  recordName: string;
  /**
   * Performs the delete. Should resolve `{ ok: true }` on success or
   * `{ ok: false, error }` on failure. Never throws.
   */
  onDelete: () => Promise<{ ok: boolean; error?: string }>;
  /** Called after a successful delete (e.g. navigate back to the list). */
  onDeleted?: () => void;
  /** Optional override for the danger-zone description text. */
  description?: string;
}

/**
 * Shared "danger zone" delete card + confirmation modal.
 *
 * Soft delete: the record is hidden from lists/stats but kept for history. Only
 * render this when the current user is allowed to delete (creator or executive)
 * — visibility here is a convenience; the RPC behind `onDelete` is the real
 * enforcement.
 */
export function DeleteRecordSection({
  entityName,
  recordName,
  onDelete,
  onDeleted,
  description,
}: DeleteRecordSectionProps) {
  const [open, setOpen] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [confirmText, setConfirmText] = useState('');

  const lower = entityName.toLowerCase();

  const handleConfirm = async () => {
    if (submitting) return;
    setSubmitting(true);
    try {
      const res = await onDelete();
      if (!res.ok) {
        window.alert(`Failed to delete ${lower}: ${res.error ?? 'Unknown error'}`);
        return;
      }
      setOpen(false);
      onDeleted?.();
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <>
      <Card className="border-red-200">
        <CardContent className="p-5">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-start gap-3">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-red-100">
                <Trash2 className="h-5 w-5 text-red-600" />
              </div>
              <div>
                <h3 className="text-base font-bold text-gray-900">Delete {entityName}</h3>
                <p className="mt-0.5 text-sm text-gray-500">
                  {description ??
                    `Remove this ${lower} from all lists and statistics. Available for any status. The record is kept for history and audit, so it can be restored if needed.`}
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => {
                setConfirmText('');
                setOpen(true);
              }}
              className="inline-flex min-h-[2.5rem] shrink-0 items-center justify-center gap-2 rounded-lg bg-red-600 px-5 py-2 text-sm font-semibold text-white transition-colors hover:bg-red-700"
            >
              <Trash2 className="h-4 w-4 shrink-0" />
              Delete {entityName}
            </button>
          </div>
        </CardContent>
      </Card>

      {open && (
        <ModalPortal
          open={open}
          onBackdropClick={() => {
            if (!submitting) setOpen(false);
          }}
          zIndex={100}
          backdropClassName="bg-black/60"
        >
          <div className="w-full max-w-md overflow-hidden rounded-xl bg-white shadow-2xl">
            <div className="flex items-center gap-3 border-b border-gray-100 px-6 py-5">
              <div className="flex h-10 w-10 flex-shrink-0 items-center justify-center rounded-full bg-red-100">
                <AlertTriangle className="h-5 w-5 text-red-600" />
              </div>
              <div>
                <h2 className="text-lg font-bold text-gray-900">Delete {entityName}</h2>
                <p className="text-sm text-gray-500">{recordName}</p>
              </div>
            </div>
            <div className="px-6 py-5">
              <p className="text-sm text-gray-700">
                This {lower} will be <span className="font-semibold text-red-700">removed</span> from
                all lists and statistics and can no longer be opened here.
              </p>
              <div className="mt-3 flex items-start gap-2 rounded-lg border border-blue-100 bg-blue-50 px-3 py-2.5">
                <Info className="mt-0.5 h-4 w-4 shrink-0 text-blue-600" />
                <p className="text-xs text-blue-800">
                  The record and its history are kept behind the scenes, so this can be restored later
                  if needed.
                </p>
              </div>
              <label className="mt-4 block text-sm font-medium text-gray-700">
                Type <span className="font-mono font-semibold text-red-700">DELETE</span> to confirm
                <input
                  type="text"
                  value={confirmText}
                  onChange={(e) => setConfirmText(e.target.value)}
                  disabled={submitting}
                  autoFocus
                  className="mt-1 w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-red-500 disabled:opacity-50"
                  placeholder="DELETE"
                />
              </label>
            </div>
            <div className="flex justify-end gap-3 border-t border-gray-100 px-6 py-4">
              <button
                onClick={() => setOpen(false)}
                disabled={submitting}
                className="rounded-lg border border-gray-300 px-4 py-2 font-medium text-gray-700 transition-colors hover:bg-gray-50 disabled:opacity-50"
              >
                Cancel
              </button>
              <button
                onClick={() => void handleConfirm()}
                disabled={submitting || confirmText.trim().toUpperCase() !== 'DELETE'}
                className="flex items-center gap-2 rounded-lg bg-red-600 px-5 py-2 font-semibold text-white transition-colors hover:bg-red-700 disabled:cursor-not-allowed disabled:opacity-50"
              >
                {submitting ? <Loader2 className="h-4 w-4 animate-spin" /> : <Trash2 className="h-4 w-4" />}
                Delete {entityName}
              </button>
            </div>
          </div>
        </ModalPortal>
      )}
    </>
  );
}
