import React, { useState, useEffect, useRef } from 'react';
import { X, Package, CheckCircle, AlertTriangle, Image as ImageIcon, Upload, ZoomIn, Trash2, Loader2 } from 'lucide-react';
import { OrderLineItem } from '@/src/types/orders';
import ImageGalleryModal from '@/src/components/ImageGalleryModal';
import {
  deliveryProofGalleryFolder,
  uploadOrderProofBinary,
} from '@/src/lib/orderProofPayments';
import { PortalModalOverlay } from '@/src/components/ui/PortalModalOverlay';

/** Max units in scope for this line (recorded at in transit, or full line qty if none / zero shipped). */
export function fulfillmentCap(item: OrderLineItem): number {
  const ordered = Math.max(0, Number(item.quantity) || 0);
  const shipped = item.quantityShipped;
  if (shipped == null || Number.isNaN(Number(shipped))) return ordered;
  const s = Number(shipped);
  // DB / callers often send 0 when nothing was captured yet; cap at 0 blocks POD incorrectly.
  if (s <= 0) return ordered;
  return Math.min(ordered, s);
}

/** Remaining units that can be marked delivered in this and future sessions. */
export function fulfillmentRemaining(item: OrderLineItem): number {
  return Math.max(0, fulfillmentCap(item) - (item.quantityDelivered ?? 0));
}

/** True when the line was not fully sent vs the original order qty (e.g. 100 ordered, 90 in transit). */
function lineIsShortShipped(item: OrderLineItem): boolean {
  const s = item.quantityShipped;
  if (s == null || Number(s) <= 0) return false;
  return Number(s) < item.quantity;
}

interface FulfillOrderModalProps {
  isOpen: boolean;
  onClose: () => void;
  /** Order row UUID (Supabase) — used for storage folder in the image gallery. */
  orderId: string;
  orderNumber: string;
  items: OrderLineItem[];
  onFulfill: (
    fulfillmentData: FulfillmentData[],
    proofImageUrls: string[],
    proofDetails?: DeliveryProofDetails,
  ) => void | Promise<void>;
  /** Raise above a parent modal (e.g. trip details at z-100). */
  zIndex?: number;
}

export interface FulfillmentData {
  itemId: string;
  orderedQuantity: number;
  deliveredQuantity: number;
}

export interface DeliveryProofDetails {
  title?: string | null;
  notes?: string | null;
}

export function FulfillOrderModal({
  isOpen,
  onClose,
  orderId,
  orderNumber,
  items,
  onFulfill,
  zIndex = 50,
}: FulfillOrderModalProps) {
  const [fulfillmentData, setFulfillmentData] = useState<FulfillmentData[]>([]);
  const [inputValues, setInputValues] = useState<Record<string, string>>({});
  const [proofImageUrls, setProofImageUrls] = useState<string[]>([]);
  const [showProofGallery, setShowProofGallery] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [proofUploadError, setProofUploadError] = useState<string | null>(null);
  const [proofDocTitle, setProofDocTitle] = useState('');
  const [proofNotes, setProofNotes] = useState('');
  const localProofInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (isOpen) {
      setProofImageUrls([]);
      setProofUploadError(null);
      setProofDocTitle('');
      setProofNotes('');
      setIsSubmitting(false);
      const data = items.map((item) => {
        const remaining = fulfillmentRemaining(item);
        return {
          itemId: item.id,
          orderedQuantity: remaining,
          deliveredQuantity: remaining,
        };
      });
      setFulfillmentData(data);
      setInputValues(Object.fromEntries(data.map((d) => [d.itemId, String(d.deliveredQuantity)])));
    }
  }, [isOpen, items]);

  const hasLineItems = items.length > 0;

  const handleQuantityChange = (itemId: string, value: string) => {
    setInputValues(prev => ({ ...prev, [itemId]: value }));
    const numValue = parseInt(value);
    if (!isNaN(numValue)) {
      const ordered = fulfillmentData.find(f => f.itemId === itemId)?.orderedQuantity ?? 0;
      setFulfillmentData(prev =>
        prev.map(item =>
          item.itemId === itemId
            ? { ...item, deliveredQuantity: Math.min(Math.max(0, numValue), ordered) }
            : item
        )
      );
    }
  };

  const handleQuantityBlur = (itemId: string) => {
    const ordered = fulfillmentData.find(f => f.itemId === itemId)?.orderedQuantity ?? 0;
    const raw = inputValues[itemId] ?? '';
    const numValue = parseInt(raw);
    const clamped = isNaN(numValue) ? 0 : Math.min(Math.max(0, numValue), ordered);
    setInputValues(prev => ({ ...prev, [itemId]: String(clamped) }));
    setFulfillmentData(prev =>
      prev.map(item =>
        item.itemId === itemId ? { ...item, deliveredQuantity: clamped } : item
      )
    );
  };

  const handleFulfill = async () => {
    setIsSubmitting(true);
    setProofUploadError(null);
    try {
      const proofDetails: DeliveryProofDetails | undefined =
        proofImageUrls.length > 0
          ? {
              title: proofDocTitle.trim() || null,
              notes: proofNotes.trim() || null,
            }
          : undefined;
      await onFulfill(fulfillmentData, proofImageUrls, proofDetails);
      onClose();
    } catch (e) {
      const message = e instanceof Error ? e.message : 'Could not save delivery';
      setProofUploadError(message);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleLocalProofFiles = async (files: FileList | null) => {
    if (!files?.length || !orderId) return;
    setProofUploadError(null);
    setIsSubmitting(true);
    try {
      const uploaded: string[] = [];
      for (const file of Array.from(files)) {
        if (!file.type.startsWith('image/')) continue;
        const { publicUrl } = await uploadOrderProofBinary(orderId, 'delivery', file);
        uploaded.push(publicUrl);
      }
      if (uploaded.length === 0) {
        setProofUploadError('Please select image files (JPEG, PNG, WebP, etc.).');
        return;
      }
      setProofImageUrls((prev) => [...prev, ...uploaded]);
    } catch (e) {
      setProofUploadError(e instanceof Error ? e.message : 'Upload failed');
    } finally {
      setIsSubmitting(false);
      if (localProofInputRef.current) localProofInputRef.current.value = '';
    }
  };

  const openProofGallery = () => setShowProofGallery(true);
  const handleProofGallerySelect = (urls: string[]) => {
    setProofImageUrls(urls);
    setShowProofGallery(false);
  };
  const removeProofUrl = (url: string) => {
    setProofImageUrls((prev) => prev.filter((u) => u !== url));
  };

  const totalDeliveredAfterSave = (line: OrderLineItem) => {
    const fd = fulfillmentData.find((f) => f.itemId === line.id);
    return (line.quantityDelivered ?? 0) + (fd?.deliveredQuantity ?? 0);
  };

  /** Same rule as order save: Delivered only when every line has total received === original line qty. */
  const isOrderCompleteForStatus =
    hasLineItems && items.every((line) => totalDeliveredAfterSave(line) === line.quantity);

  const isPartialFulfillment = hasLineItems && !isOrderCompleteForStatus;

  const totalItems = items.length;
  const fullyDeliveredItems = items.filter((line) => totalDeliveredAfterSave(line) === line.quantity)
    .length;

  const proofStorageFolder = deliveryProofGalleryFolder(orderId || 'unknown');

  return (
    <>
    <PortalModalOverlay open={isOpen} onClose={onClose} zIndex={zIndex}>
      <div className="bg-white rounded-lg shadow-xl max-w-3xl w-full max-h-[90vh] overflow-hidden">
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b border-gray-200 bg-gradient-to-r from-blue-50 to-white">
          <div>
            <h2 className="text-xl font-bold text-gray-900 flex items-center gap-2">
              <Package className="w-6 h-6 text-blue-600" />
              Fulfill Order
            </h2>
            <p className="text-sm text-gray-600 mt-1">Order #{orderNumber}</p>
          </div>
          <button
            onClick={onClose}
            className="text-gray-400 hover:text-gray-600 transition-colors"
          >
            <X className="w-6 h-6" />
          </button>
        </div>

        {/* Content */}
        <div className="p-6 overflow-y-auto max-h-[calc(90vh-200px)] max-[699px]:p-4">
          {!hasLineItems && (
            <div className="mb-6 rounded-lg border border-amber-200 bg-amber-50 p-4 text-sm text-amber-900">
              <p className="font-medium">Nothing left to record on this pass</p>
              <p className="mt-1 text-amber-800/90">
                Shipped amounts are already fully marked as received in the system. You can still attach proof of delivery
                below, then confirm to update order status, or close this dialog.
              </p>
            </div>
          )}

          {/* Summary Stats */}
          {hasLineItems && (
          <div className="grid grid-cols-2 gap-4 mb-6 max-[699px]:gap-2 max-[699px]:mb-4">
            <div className="p-4 bg-blue-50 rounded-lg border border-blue-200 max-[699px]:p-2.5 max-[699px]:rounded-md">
              <div className="text-sm text-blue-600 font-medium mb-1 max-[699px]:text-xs max-[699px]:mb-0.5">Total Items</div>
              <div className="text-2xl font-bold text-blue-900 max-[699px]:text-lg">{totalItems}</div>
            </div>
            <div className="p-4 bg-green-50 rounded-lg border border-green-200 max-[699px]:p-2.5 max-[699px]:rounded-md">
              <div className="text-sm text-green-600 font-medium mb-1 max-[699px]:text-xs max-[699px]:mb-0.5">Fully Delivered</div>
              <div className="text-2xl font-bold text-green-900 max-[699px]:text-lg">
                {fullyDeliveredItems} / {totalItems}
              </div>
            </div>
          </div>
          )}

          {/* Items List */}
          {hasLineItems && (
          <div className="space-y-3 max-[699px]:space-y-2">
            <h3 className="font-semibold text-gray-900 mb-3 max-[699px]:text-sm max-[699px]:mb-2">Order Items</h3>
            {items.map((item) => {
              const fulfillment = fulfillmentData.find(f => f.itemId === item.id);
              const deliveredQty = fulfillment?.deliveredQuantity || 0;
              const orderedQty = fulfillment?.orderedQuantity || 0;
              const fullReceipt = orderedQty > 0 && deliveredQty === orderedQty;
              const totalForLine = (item.quantityDelivered ?? 0) + deliveredQty;
              const isLineOrderComplete = totalForLine === item.quantity;
              const isLinePartial =
                !isLineOrderComplete &&
                (totalForLine > 0 ||
                  (orderedQty > 0 && deliveredQty > 0 && deliveredQty < orderedQty) ||
                  (fullReceipt && lineIsShortShipped(item)));

              return (
                <div
                  key={item.id}
                  className={`p-4 rounded-lg border-2 transition-all max-[699px]:p-2.5 max-[699px]:rounded-md max-[699px]:border ${
                    isLineOrderComplete
                      ? 'bg-green-50 border-green-300'
                      : isLinePartial
                      ? 'bg-yellow-50 border-yellow-300'
                      : 'bg-gray-50 border-gray-200'
                  }`}
                >
                  <div className="flex items-start justify-between gap-4 max-[699px]:gap-2 max-[699px]:items-center">
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-1.5 max-[699px]:gap-1 mb-1 max-[699px]:mb-0">
                        <h4 className="font-semibold text-gray-900 max-[699px]:text-sm leading-snug">{item.productName}</h4>
                        {isLineOrderComplete && (
                          <CheckCircle className="w-4 h-4 text-green-600 shrink-0 max-[699px]:w-3.5 max-[699px]:h-3.5" />
                        )}
                        {isLinePartial && (
                          <AlertTriangle className="w-4 h-4 text-yellow-600 shrink-0 max-[699px]:w-3.5 max-[699px]:h-3.5" />
                        )}
                      </div>
                      <p className="text-sm text-gray-600 max-[699px]:text-xs leading-snug">{item.variantDescription}</p>
                      <p className="text-xs text-gray-500 mt-1 max-[699px]:mt-0.5 max-[699px]:text-[10px]">
                        Unit Price: ₱{item.unitPrice.toLocaleString()}
                        {item.quantityShipped == null && ` · Qty: ${item.quantity}`}
                      </p>
                    </div>

                    <div className="flex items-center gap-3 shrink-0 max-[699px]:gap-1.5">
                      <div className="flex flex-col items-end max-[699px]:flex-row max-[699px]:items-center max-[699px]:gap-1.5">
                        <label
                          htmlFor={`fulfill-qty-${item.id}`}
                          className="mb-1 text-right text-xs font-medium text-gray-600 max-[699px]:sr-only"
                        >
                          Received
                        </label>
                        <div className="flex items-center gap-1 max-[699px]:gap-0.5">
                          <input
                            id={`fulfill-qty-${item.id}`}
                            type="number"
                            min={0}
                            max={orderedQty}
                            value={inputValues[item.id] ?? String(deliveredQty)}
                            onChange={(e) => handleQuantityChange(item.id, e.target.value)}
                            onBlur={() => handleQuantityBlur(item.id)}
                            onWheel={(e) => e.currentTarget.blur()}
                            aria-label={`Received quantity for ${item.productName}`}
                            className="w-20 rounded-lg border-2 border-gray-300 px-3 py-2 text-center text-lg font-bold focus:border-blue-500 focus:outline-none max-[699px]:w-[2.75rem] max-[699px]:border max-[699px]:px-1.5 max-[699px]:py-1 max-[699px]:text-base max-[699px]:rounded-md"
                          />
                          <span className="text-sm font-bold text-gray-400 max-[699px]:text-xs">/</span>
                          <span className="text-lg font-bold leading-none text-gray-900 min-[700px]:hidden">
                            {orderedQty}
                          </span>
                          <div className="hidden min-[700px]:flex min-w-[3.5rem] flex-col items-center">
                            <span className="text-lg font-bold leading-tight text-gray-900">{orderedQty}</span>
                            <span className="text-[10px] font-medium uppercase tracking-wide text-gray-400">max</span>
                          </div>
                        </div>
                        <p
                          className={`mt-1 max-w-[10rem] text-right text-[11px] max-[699px]:mt-0 max-[699px]:max-w-none max-[699px]:text-[10px] max-[699px]:whitespace-nowrap ${
                            isLinePartial
                              ? 'text-yellow-800'
                              : isLineOrderComplete
                              ? 'text-green-800'
                              : 'text-gray-500'
                          }`}
                        >
                          {orderedQty === 0
                            ? '—'
                            : isLineOrderComplete
                            ? 'Complete'
                            : isLinePartial
                            ? 'Partial'
                            : 'Not received'}
                        </p>
                      </div>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
          )}

          {/* Proof of delivery — same pattern as PO receipts: gallery + storage */}
          <div className="mt-6">
            <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
              <h3 className="text-sm font-semibold text-gray-700 flex items-center gap-2">
                <ImageIcon className="h-4 w-4" />
                Proof of delivery
                {proofImageUrls.length > 0 && (
                  <span className="text-xs font-normal text-gray-400">
                    ({proofImageUrls.length} image{proofImageUrls.length !== 1 ? 's' : ''})
                  </span>
                )}
                <span className="text-xs font-normal text-gray-500">(optional)</span>
              </h3>
              <button
                type="button"
                onClick={openProofGallery}
                disabled={isSubmitting}
                className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors disabled:opacity-50"
              >
                <Upload className="w-3.5 h-3.5" />
                {proofImageUrls.length > 0 ? 'Gallery' : 'Gallery / upload'}
              </button>
              <button
                type="button"
                onClick={() => localProofInputRef.current?.click()}
                disabled={isSubmitting}
                className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors disabled:opacity-50"
              >
                <ImageIcon className="w-3.5 h-3.5" />
                From device
              </button>
              <input
                ref={localProofInputRef}
                type="file"
                accept="image/jpeg,image/jpg,image/png,image/webp,image/avif,image/gif"
                multiple
                className="hidden"
                onChange={(e) => void handleLocalProofFiles(e.target.files)}
              />
            </div>
            {proofImageUrls.length === 0 ? (
              <div
                className="flex flex-col items-center justify-center py-10 text-center rounded-xl border-2 border-dashed border-gray-300 cursor-pointer hover:border-indigo-400 hover:bg-indigo-50 transition-colors"
                onClick={openProofGallery}
                role="button"
                tabIndex={0}
                onKeyDown={(e) => e.key === 'Enter' && openProofGallery()}
              >
                <div className="w-12 h-12 rounded-full bg-gray-100 flex items-center justify-center mb-3">
                  <ImageIcon className="w-6 h-6 text-gray-300" />
                </div>
                <p className="text-sm text-gray-500">Add proof from gallery or your device</p>
                <p className="text-xs text-gray-400 mt-1">Saved to Documents &amp; Proofs when you confirm delivery</p>
              </div>
            ) : (
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                {proofImageUrls.map((url) => (
                  <div
                    key={url}
                    className="group relative rounded-xl overflow-hidden border border-gray-200 bg-gray-50 aspect-square"
                  >
                    <img
                      src={url}
                      alt=""
                      className="w-full h-full object-cover transition-transform group-hover:scale-105"
                      onError={(e) => { (e.target as HTMLImageElement).style.display = 'none'; }}
                    />
                    <a
                      href={url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="absolute inset-0 bg-black/0 group-hover:bg-black/30 transition-colors flex items-center justify-center"
                      aria-label="View full size"
                    >
                      <ZoomIn className="w-6 h-6 text-white opacity-0 group-hover:opacity-100 transition-opacity" />
                    </a>
                    <button
                      type="button"
                      onClick={() => removeProofUrl(url)}
                      className="absolute top-1.5 right-1.5 w-6 h-6 bg-red-600 hover:bg-red-700 text-white rounded-full flex items-center justify-center shadow z-[1]"
                      aria-label="Remove"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                ))}
                <div
                  onClick={openProofGallery}
                  className="group relative rounded-xl overflow-hidden border-2 border-dashed border-gray-300 bg-gray-50 aspect-square cursor-pointer hover:border-indigo-400 hover:bg-indigo-50 flex flex-col items-center justify-center gap-1 transition-colors"
                  role="button"
                  tabIndex={0}
                  onKeyDown={(e) => e.key === 'Enter' && openProofGallery()}
                >
                  <Upload className="w-5 h-5 text-gray-400 group-hover:text-indigo-500" />
                  <span className="text-xs text-gray-400 group-hover:text-indigo-500">Add more</span>
                </div>
              </div>
            )}
            {proofUploadError && (
              <p className="mt-2 text-sm text-red-600">{proofUploadError}</p>
            )}
            <div className="mt-4 space-y-3">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Title / purpose (optional)</label>
                <input
                  type="text"
                  value={proofDocTitle}
                  onChange={(e) => setProofDocTitle(e.target.value)}
                  placeholder="Proof of delivery"
                  disabled={isSubmitting}
                  className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-blue-500 focus:ring-1 focus:ring-blue-500 outline-none disabled:opacity-50"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Notes (optional)</label>
                <textarea
                  value={proofNotes}
                  onChange={(e) => setProofNotes(e.target.value)}
                  rows={3}
                  disabled={isSubmitting}
                  placeholder="Delivery details, recipient name, condition, etc."
                  className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-blue-500 focus:ring-1 focus:ring-blue-500 outline-none resize-y disabled:opacity-50"
                />
              </div>
            </div>
          </div>

          {/* Fulfillment Status Alert */}
          {isPartialFulfillment && (
            <div className="mt-6 p-4 bg-yellow-50 border border-yellow-200 rounded-lg flex items-start gap-3">
              <AlertTriangle className="w-5 h-5 text-yellow-600 flex-shrink-0 mt-0.5" />
              <div>
                <h4 className="font-semibold text-yellow-900 mb-1">Partial Fulfillment</h4>
                <p className="text-sm text-yellow-800">
                  This order will be marked as <strong>Partially Fulfilled</strong> because some items
                  are not being delivered in full quantity.
                </p>
              </div>
            </div>
          )}

          {isOrderCompleteForStatus && (
            <div className="mt-6 p-4 bg-green-50 border border-green-200 rounded-lg flex items-start gap-3">
              <CheckCircle className="w-5 h-5 text-green-600 flex-shrink-0 mt-0.5" />
              <div>
                <h4 className="font-semibold text-green-900 mb-1">Full Fulfillment</h4>
                <p className="text-sm text-green-700">
                  All ordered quantities are received. The order will be marked as <strong>Delivered</strong>.
                </p>
              </div>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="flex items-center justify-end gap-3 p-6 border-t border-gray-200 bg-gray-50">
          <button
            onClick={onClose}
            disabled={isSubmitting}
            className="px-4 py-2 text-gray-700 hover:bg-gray-200 rounded-lg transition-colors disabled:opacity-50"
          >
            Cancel
          </button>
          <button
            onClick={() => void handleFulfill()}
            disabled={isSubmitting}
            className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors flex items-center gap-2 font-medium disabled:opacity-50"
          >
            {isSubmitting ? <Loader2 className="w-5 h-5 animate-spin" /> : <CheckCircle className="w-5 h-5" />}
            {!hasLineItems
              ? isSubmitting ? 'Saving…' : 'Confirm'
              : isPartialFulfillment
                ? isSubmitting ? 'Saving…' : 'Mark as Partially Fulfilled'
                : isSubmitting ? 'Saving…' : 'Mark as Delivered'}
          </button>
        </div>
      </div>
    </PortalModalOverlay>

    <ImageGalleryModal
      isOpen={showProofGallery}
      onClose={() => setShowProofGallery(false)}
      folder={proofStorageFolder}
      maxImages={20}
      currentImages={proofImageUrls}
      onSelectImages={handleProofGallerySelect}
      stackOnTopOfModal
    />
    </>
  );
}
