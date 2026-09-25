import React, { useCallback, useEffect, useRef, useState } from 'react';
import { X, MapPin, Truck, User, Calendar, Clock, Package, AlertTriangle, Edit, CheckCircle, Phone, Mail, Building, FileText, Navigation, ExternalLink, Loader2, Camera, CheckCircle2, Ban } from 'lucide-react';
import { notifyOrderPacked, notifyOrderInTransit, notifyOrderDeliveryRecorded, notifyOrderCancelledFromTrip } from '@/src/lib/notifications/notificationsData';
import { deductVariantBranchStock } from '@/src/lib/productVariantStock';
import { Badge } from '@/src/components/ui/Badge';
import { Button } from '@/src/components/ui/Button';
import { Trip } from '@/src/types/logistics';
import { supabase } from '@/src/lib/supabase';
import { deriveOrderDueDateForPersistence } from '@/src/lib/financeData';
import { MarkInTransitModal } from '@/src/components/orders/MarkInTransitModal';
import { FulfillOrderModal, type FulfillmentData, type DeliveryProofDetails } from '@/src/components/orders/FulfillOrderModal';
import { CancelOrderModal, type CancellationData } from '@/src/components/orders/CancelOrderModal';
import { useAppContext } from '@/src/store/AppContext';
import { useLogisticsPermissions } from '@/src/lib/permissions/logisticsPermissions';
import { PermissionGate } from '@/src/components/permissions/PermissionGate';
import { PortalModalOverlay } from '@/src/components/ui/PortalModalOverlay';
import type { OrderLineItem as OrdersLineItem } from '@/src/types/orders';
import { remainingToShipForLine } from '@/src/lib/orderShipmentQuantities';
import { reportTripDelay } from '@/src/lib/orderTripDelay';
import { resolveBranchIdByName } from '@/src/lib/branchCompanySettings';
import { releaseOrderFromActiveTrips, tryCompleteTripIfAllOrdersDelivered, tryCompleteTripsForDeliveredOrder, cancelTrip } from '@/src/lib/logisticsScheduling';
import { canOfferTripCancelRestock, restockShippedOrderItems } from '@/src/lib/orderShippedRestock';
import { attachOrderDeliveryProofsAndNotify } from '@/src/lib/notifications/notificationsData';
import { formatTripScheduleDate } from '@/src/lib/dispatchQueueUi';

function displayFieldOrDash(value: string | null | undefined): string {
  const trimmed = value?.trim();
  return trimmed ? trimmed : '—';
}

async function fetchDriverContactPhone(driverId: string): Promise<string | null> {
  const id = driverId.trim();
  if (!id) return null;

  const [{ data: employee }, { data: contact }] = await Promise.all([
    supabase.from('employees').select('phone').eq('id', id).maybeSingle(),
    supabase
      .from('employee_contact_info')
      .select('primary_phone, secondary_phone')
      .eq('employee_id', id)
      .maybeSingle(),
  ]);

  return (
    (contact?.primary_phone as string | null | undefined)?.trim() ||
    (employee?.phone as string | null | undefined)?.trim() ||
    (contact?.secondary_phone as string | null | undefined)?.trim() ||
    null
  );
}

interface OrderLineItem {
  id: string;
  productName: string;
  variantDescription: string;
  quantity: number;
  unitPrice: number;
  lineTotal: number;
  // extra fields for MarkInTransitModal
  sku: string;
  variantId: string | null;
  discountPercent: number;
  discountAmount: number;
  quantityShipped?: number;
  quantityDelivered: number;
  stockHint: 'Available' | 'Partial' | 'Not Available';
}

interface TripOrder {
  order: {
    id: string;
    orderNumber: string;
    customer: string;
    orderDate: string;
    requiredDate: string;
    paymentTerms: string;
    status: string;
    paymentStatus: string;
    deliveryType: string;
    agent: string;
    totalAmount: number;
    items: OrderLineItem[];
    orderNotes?: string;
  };
  customer: {
    name: string;
    type: string;
    contactPerson: string;
    phone: string;
    email: string;
    address: string;
    city: string;
    province: string;
    postalCode: string;
  } | null;
}

interface TripDetailsModalProps {
  isOpen: boolean;
  onClose: () => void;
  trip: Trip;
  onEdit: () => void;
  onOrderStatusChange?: (tripId: string, orderId: string, newStatus: string) => void;
  onTripStatusChange?: (tripId: string, newStatus: string, extra?: { delayReason?: string }) => void;
}

export function TripDetailsModal({ isOpen, onClose, trip, onEdit, onOrderStatusChange, onTripStatusChange }: TripDetailsModalProps) {
  const { addAuditLog, session, employeeName, employeeId, role, branch } = useAppContext();
  const logisticsPerms = useLogisticsPermissions();
  const [ordersData, setOrdersData] = useState<TripOrder[]>([]);
  const [ordersLoading, setOrdersLoading] = useState(false);
  // Per-order dispatch status (Scheduled → Loading → Packed, then in transit with qty modal)
  const [orderStatuses, setOrderStatuses] = useState<Record<string, string>>({});
  const [statusSaving, setStatusSaving] = useState<Record<string, boolean>>({});

  const [showReportDelayModal, setShowReportDelayModal] = useState(false);
  const [delayExplanation, setDelayExplanation] = useState('');
  const [delaySaving, setDelaySaving] = useState(false);

  const [showCancelTripModal, setShowCancelTripModal] = useState(false);
  const [cancelTripReason, setCancelTripReason] = useState('');
  const [cancelTripRestockByOrderId, setCancelTripRestockByOrderId] = useState<Record<string, boolean>>({});
  const [cancelTripSaving, setCancelTripSaving] = useState(false);

  // Derived trip badge: lowest order status wins
  const ORDER_STATUS_RANK: Record<string, number> = {
    Scheduled: 1, Loading: 2, Packed: 3, Ready: 4, 'In Transit': 5,
    Delivered: 6, Complete: 7, Delayed: 8, Cancelled: 9,
    'Partially Fulfilled': 5,
  };
  const displayTripStatus = React.useMemo(() => {
    if (trip.status === 'Cancelled') return 'Cancelled';
    if (trip.status === 'Delayed') return 'Delayed';
    if (trip.status === 'Complete') return 'Complete';
    const vals = Object.values(orderStatuses) as string[];
    if (!vals.length) return trip.status as string;
    let lowestRank = Infinity; let lowestSt: string = trip.status;
    for (const st of vals) {
      const r = (ORDER_STATUS_RANK as Record<string, number>)[st] ?? 99;
      if (r < lowestRank) { lowestRank = r; lowestSt = st; }
    }
    return lowestSt;
  }, [orderStatuses, trip.status]);
  const tripIsCancelled = trip.status === 'Cancelled';

  // In Transit modal state
  const [showInTransitModal, setShowInTransitModal] = useState(false);
  const [inTransitOrder, setInTransitOrder] = useState<TripOrder | null>(null);
  const [inTransitSubmitting, setInTransitSubmitting] = useState(false);
  /** Order status after confirming quantities: Packed (from Loading) or In Transit (from Packed/Ready). */
  const shipQtyNextOrderStatusRef = useRef<'Packed' | 'In Transit'>('In Transit');

  // Proof of Delivery modal state
  const [showProofModal, setShowProofModal] = useState(false);
  const [proofTarget, setProofTarget] = useState<{ id: string; customer: string } | null>(null);

  // Cancel order modal state
  const [cancelTarget, setCancelTarget] = useState<{ id: string; orderNumber: string; customer: string; totalAmount: number } | null>(null);

  const [driverContactPhone, setDriverContactPhone] = useState<string | null>(null);
  const [driverProfileLoading, setDriverProfileLoading] = useState(false);

  useEffect(() => {
    if (!isOpen) {
      setDriverContactPhone(null);
      setDriverProfileLoading(false);
      return;
    }

    const driverId = trip.driverId?.trim();
    if (!driverId) {
      setDriverContactPhone(null);
      setDriverProfileLoading(false);
      return;
    }

    let cancelled = false;
    setDriverProfileLoading(true);

    void fetchDriverContactPhone(driverId)
      .then((contactPhone) => {
        if (cancelled) return;
        setDriverContactPhone(contactPhone);
      })
      .catch(() => {
        if (cancelled) return;
        setDriverContactPhone(null);
      })
      .finally(() => {
        if (!cancelled) setDriverProfileLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [isOpen, trip.driverId]);

  /** Advance one step at a time until Packed; confirm loaded qty + In Transit is a separate action. */
  const ORDER_DISPATCH_STAGES = ['Scheduled', 'Loading', 'Packed'] as const;
  /** Ready = legacy stop before in transit (same outbound gate as Packed). */
  const dispatchPipelineIndex = (s: string): number => {
    const u = String(s ?? '').trim();
    if (u === 'Approved' || u === 'Scheduled') return 0;
    if (u === 'Loading') return 1;
    if (u === 'Packed' || u === 'Ready') return 2;
    const i = ORDER_DISPATCH_STAGES.indexOf(u as (typeof ORDER_DISPATCH_STAGES)[number]);
    return i >= 0 ? i : -1;
  };
  const nextStage = (current: string): (typeof ORDER_DISPATCH_STAGES)[number] | null => {
    const idx = dispatchPipelineIndex(current);
    if (idx < 0 || idx >= ORDER_DISPATCH_STAGES.length - 1) return null;
    return ORDER_DISPATCH_STAGES[idx + 1];
  };

  const handleAdvanceStatus = async (orderId: string) => {
    const raw = orderStatuses[orderId] ?? 'Scheduled';
    const current = String(raw).trim() || 'Scheduled';
    const next = nextStage(current);
    if (!next) return;
    setStatusSaving((s) => ({ ...s, [orderId]: true }));
    await supabase.from('orders').update({ status: next, updated_at: new Date().toISOString() }).eq('id', orderId);
    setOrderStatuses((s) => ({ ...s, [orderId]: next }));
    // also update the rendered ordersData so the badge refreshes
    setOrdersData((prev) => prev.map((o) =>
      o.order.id === orderId ? { ...o, order: { ...o.order, status: next } } : o
    ));
    setStatusSaving((s) => ({ ...s, [orderId]: false }));
    onOrderStatusChange?.(trip.id, orderId, next);
  };

  const applyTripShipmentCore = useCallback(
    async (
      tripOrder: TripOrder,
      rows: { itemId: string; shippedQuantity: number }[],
      nextOrderStatus: 'Packed' | 'In Transit',
    ) => {
      const orderId = tripOrder.order.id;
      const branchId = branch?.id ?? null;
      const movementNoteBase =
        nextOrderStatus === 'Packed'
          ? `Packed / loaded for order ${tripOrder.order.orderNumber} (Trip ${trip.tripNumber})`
          : `Dispatched for order ${tripOrder.order.orderNumber} (Trip ${trip.tripNumber})`;

      for (const row of rows) {
        if (row.shippedQuantity <= 0) continue;
        const item = tripOrder.order.items.find((i) => i.id === row.itemId);
        if (!item?.variantId) continue;

        const { data: stockRow } = await supabase
          .from('product_variant_stock')
          .select('id, quantity')
          .eq('variant_id', item.variantId)
          .eq('branch_id', branchId)
          .maybeSingle();

        if (!stockRow) continue;

        await deductVariantBranchStock({
          variantId: item.variantId,
          branchId,
          quantity: row.shippedQuantity,
        });

        await supabase.from('product_stock_movements').insert({
          variant_id: item.variantId,
          branch_id: branchId,
          movement_type: 'outgoing',
          quantity: row.shippedQuantity,
          reference_type: 'order',
          reference_id: orderId,
          notes: movementNoteBase,
          created_by: session?.user?.id ?? null,
        });

        const { data: lineRow } = await supabase
          .from('order_line_items')
          .select('quantity_shipped')
          .eq('id', row.itemId)
          .maybeSingle();
        const prevShipped = Number(lineRow?.quantity_shipped ?? item.quantityShipped ?? 0);
        const newShipped = prevShipped + row.shippedQuantity;
        await supabase.from('order_line_items').update({ quantity_shipped: newShipped }).eq('id', row.itemId);
      }

      await supabase
        .from('orders')
        .update({ status: nextOrderStatus, updated_at: new Date().toISOString() })
        .eq('id', orderId);

      const auditMsg =
        nextOrderStatus === 'Packed'
          ? `Marked order ${tripOrder.order.orderNumber} as Packed (loaded) from Trip ${trip.tripNumber}`
          : `Marked order ${tripOrder.order.orderNumber} as In Transit from Trip ${trip.tripNumber}`;
      addAuditLog?.(auditMsg, 'order');

      setOrderStatuses((s) => ({ ...s, [orderId]: nextOrderStatus }));
      setOrdersData((prev) =>
        prev.map((o) =>
          o.order.id === orderId
            ? {
                ...o,
                order: {
                  ...o.order,
                  status: nextOrderStatus,
                  items: o.order.items.map((li) => {
                    const row = rows.find((r) => r.itemId === li.id);
                    if (!row || row.shippedQuantity <= 0) return li;
                    return { ...li, quantityShipped: (li.quantityShipped ?? 0) + row.shippedQuantity };
                  }),
                },
              }
            : o,
        ),
      );
      onOrderStatusChange?.(trip.id, orderId, nextOrderStatus);
      if (nextOrderStatus === 'Packed') {
        void notifyOrderPacked(orderId, { markedBy: employeeName?.trim() || null }).catch((notifyErr) => {
          console.warn('[TripDetailsModal] order packed notification failed', notifyErr);
        });
      } else if (nextOrderStatus === 'In Transit') {
        void notifyOrderInTransit(orderId, {
          markedBy: employeeName?.trim() || null,
          tripNumber: trip.tripNumber,
          vehicleName: trip.vehicleName ?? null,
          driverName: trip.driverName ?? null,
        }).catch((notifyErr) => {
          console.warn('[TripDetailsModal] order in transit notification failed', notifyErr);
        });
      }
    },
    [branch, session, trip, addAuditLog, onOrderStatusChange, employeeName],
  );

  const applyTripShipment = useCallback(
    async (
      tripOrder: TripOrder,
      rows: { itemId: string; shippedQuantity: number }[],
      nextOrderStatus: 'Packed' | 'In Transit',
    ) => {
      setInTransitSubmitting(true);
      try {
        await applyTripShipmentCore(tripOrder, rows, nextOrderStatus);
      } catch (err) {
        console.error('applyTripShipment error', err);
      } finally {
        setInTransitSubmitting(false);
      }
    },
    [applyTripShipmentCore],
  );

  const orderReadyForInTransit = useCallback(
    (orderId: string, fallbackStatus?: string) => {
      const st = String(orderStatuses[orderId] ?? fallbackStatus ?? '').trim();
      return st === 'Ready' || st === 'Packed';
    },
    [orderStatuses],
  );

  const handleMarkAllInTransit = useCallback(async () => {
    if (inTransitSubmitting || ordersLoading) return;
    setInTransitSubmitting(true);
    try {
      for (const tripOrder of ordersData) {
        const { order, customer } = tripOrder;
        if (!order || !orderReadyForInTransit(order.id, order.status)) continue;
        const rows = order.items.map((i) => ({
          itemId: i.id,
          shippedQuantity: remainingToShipForLine(i, orderStatuses[order.id] ?? order.status),
        }));
        await applyTripShipmentCore(tripOrder, rows, 'In Transit');
      }
    } catch (err) {
      console.error('handleMarkAllInTransit error', err);
    } finally {
      setInTransitSubmitting(false);
    }
  }, [applyTripShipmentCore, inTransitSubmitting, orderReadyForInTransit, ordersData, ordersLoading, orderStatuses]);

  const handleConfirmPackShipment = useCallback(
    async (rows: { itemId: string; shippedQuantity: number }[]) => {
      if (!inTransitOrder) return;
      await applyTripShipment(inTransitOrder, rows, 'Packed');
      setShowInTransitModal(false);
      setInTransitOrder(null);
      shipQtyNextOrderStatusRef.current = 'In Transit';
    },
    [inTransitOrder, applyTripShipment],
  );

  const handleFulfillOrder = useCallback(async (
    fulfillmentData: FulfillmentData[],
    proofImageUrls: string[],
    proofDetails?: DeliveryProofDetails,
  ) => {
    if (!proofTarget) return;
    const orderId = proofTarget.id;
    const target = ordersData.find((o) => o.order.id === orderId);
    const items = target?.order.items ?? [];
    const now = new Date().toISOString();
    const actorLabel = employeeName || session?.user?.email || role;

    const newDeliveredFor = (itemId: string) => {
      const line = items.find((l) => l.id === itemId);
      const fd = fulfillmentData.find((f) => f.itemId === itemId);
      return (line?.quantityDelivered ?? 0) + (fd?.deliveredQuantity ?? 0);
    };

    const isComplete = items.every((l) => newDeliveredFor(l.id) >= l.quantity);
    const newStatus = isComplete ? 'Delivered' : 'Partially Fulfilled';

    for (const fd of fulfillmentData) {
      const line = items.find((l) => l.id === fd.itemId);
      if (!line) continue;
      const acc = (line.quantityDelivered ?? 0) + fd.deliveredQuantity;
      await supabase.from('order_line_items').update({ quantity_delivered: acc, updated_at: now }).eq('id', fd.itemId);
    }

    const updatePayload: Record<string, unknown> = { status: newStatus, updated_at: now };
    if (isComplete) updatePayload.actual_delivery = now.slice(0, 10);

    const { data: tripOrdMeta } = await supabase
      .from('orders')
      .select('order_date, payment_terms, actual_delivery, customer_id')
      .eq('id', orderId)
      .maybeSingle();

    let tripCustTerms: string | null = null;
    if (tripOrdMeta?.customer_id) {
      const { data: cr } = await supabase
        .from('customers')
        .select('payment_terms')
        .eq('id', tripOrdMeta.customer_id)
        .maybeSingle();
      tripCustTerms = typeof cr?.payment_terms === 'string' ? cr.payment_terms.trim() || null : null;
    }

    const mergedActualTrip = isComplete
      ? now.slice(0, 10)
      : tripOrdMeta?.actual_delivery != null && String(tripOrdMeta.actual_delivery).trim() !== ''
        ? String(tripOrdMeta.actual_delivery).slice(0, 10)
        : null;

    const tripPersistedDue = deriveOrderDueDateForPersistence({
      order_date: tripOrdMeta?.order_date ?? null,
      actual_delivery: mergedActualTrip,
      payment_terms: tripOrdMeta?.payment_terms ?? null,
      customer_payment_terms: tripCustTerms,
    });
    if (tripPersistedDue) updatePayload.due_date = tripPersistedDue;

    await supabase.from('orders').update(updatePayload).eq('id', orderId);

    if (proofImageUrls.length > 0) {
      const uploaderRole = role === 'Logistics' || role === 'Driver' ? 'Logistics' : 'Agent';
      const proofResult = await attachOrderDeliveryProofsAndNotify(orderId, proofImageUrls, {
        uploadedBy: actorLabel,
        uploadedByRole: uploaderRole,
        title: proofDetails?.title ?? null,
        notes: proofDetails?.notes ?? null,
        uploaderEmployeeId: employeeId,
      });
      if (!proofResult.ok) {
        throw new Error(`Delivery saved but proof files could not be stored: ${proofResult.error ?? 'Unknown error'}`);
      }
      addAuditLog?.(
        'Proof of Delivery',
        'Order',
        `Attached ${proofImageUrls.length} image(s) with delivery for order ${target?.order.orderNumber ?? orderId}`,
      );
    }

    addAuditLog?.(`Recorded delivery for order ${target?.order.orderNumber ?? orderId} (Trip ${trip.tripNumber}) → ${newStatus}`, 'order');

    setOrdersData((prev) => prev.map((o) => {
      if (o.order.id !== orderId) return o;
      const updatedItems = o.order.items.map((l) => {
        const fd = fulfillmentData.find((f) => f.itemId === l.id);
        return fd ? { ...l, quantityDelivered: (l.quantityDelivered ?? 0) + fd.deliveredQuantity } : l;
      });
      return { ...o, order: { ...o.order, status: newStatus, items: updatedItems } };
    }));
    setOrderStatuses((prev) => ({ ...prev, [orderId]: newStatus }));
    onOrderStatusChange?.(trip.id, orderId, newStatus);

    void notifyOrderDeliveryRecorded(orderId, {
      recordedBy: actorLabel?.trim() || null,
      tripNumber: trip.tripNumber,
    }).catch((notifyErr) => {
      console.warn('[TripDetailsModal] delivery recorded notification failed', notifyErr);
    });

    // Auto-complete trip when every order on the trip is delivered (or cancelled).
    void tryCompleteTripsForDeliveredOrder(orderId).then((completedIds) => {
      if (completedIds.includes(trip.id)) onTripStatusChange?.(trip.id, 'Complete');
    });

    setShowProofModal(false);
    setProofTarget(null);
  }, [proofTarget, ordersData, trip, addAuditLog, onOrderStatusChange, onTripStatusChange, employeeName, session, role]);

  const handleCancelOrderInTrip = useCallback(async (data: CancellationData) => {
    if (!cancelTarget) return;
    const { id: orderId, orderNumber } = cancelTarget;
    const now = new Date().toISOString();
    const actorName = employeeName || session?.user?.email || role;

    const { error: orderErr } = await supabase.from('orders').update({
      status: 'Cancelled',
      cancelled_at: now,
      cancellation_reason: data.reason,
      updated_at: now,
    }).eq('id', orderId);
    if (orderErr) {
      throw new Error(`Failed to cancel order: ${orderErr.message}`);
    }

    if (data.restockItems) {
      const target = ordersData.find((o) => o.order.id === orderId);
      const currentStatus = orderStatuses[orderId] ?? target?.order.status ?? '';
      await restockShippedOrderItems({
        orderId,
        orderNumber,
        orderStatus: currentStatus,
        reason: data.reason,
        performedBy: actorName,
        context: 'order',
      });
    }

    addAuditLog?.(`Cancelled order ${orderNumber} (Trip ${trip.tripNumber}): ${data.reason}`, 'order');
    const mergedStatuses = { ...orderStatuses, [orderId]: 'Cancelled' };
    setOrderStatuses(mergedStatuses);
    setOrdersData((prev) => prev.map((o) =>
      o.order.id === orderId ? { ...o, order: { ...o.order, status: 'Cancelled' } } : o
    ));
    onOrderStatusChange?.(trip.id, orderId, 'Cancelled');

    const release = await releaseOrderFromActiveTrips(orderId);
    if (!release.ok) {
      console.warn('[trip] release order from trip failed:', release.error);
    }

    if (release.tripsDeleted === 0) {
      const ok = await tryCompleteTripIfAllOrdersDelivered(trip.id);
      if (ok) onTripStatusChange?.(trip.id, 'Complete');
    }

    await notifyOrderCancelledFromTrip(orderId, {
      cancelledBy: actorName,
      cancellationReason: data.reason,
      additionalNotes: data.additionalNotes ?? null,
      tripNumber: trip.tripNumber,
      notifyCustomer: data.notifyCustomer,
    });

    setCancelTarget(null);
  }, [cancelTarget, ordersData, orderStatuses, trip, employeeName, session, role, addAuditLog, onOrderStatusChange, onTripStatusChange]);

  useEffect(() => {
    if (!showReportDelayModal) return;
    setDelayExplanation((trip.delayReason ?? '').trim());
  }, [showReportDelayModal, trip.delayReason]);

  useEffect(() => {
    if (!showCancelTripModal) return;
    const next: Record<string, boolean> = {};
    for (const row of ordersData) {
      const st = orderStatuses[row.order.id] ?? row.order.status;
      if (canOfferTripCancelRestock(st)) {
        next[row.order.id] = true;
      }
    }
    setCancelTripRestockByOrderId(next);
  }, [showCancelTripModal, ordersData, orderStatuses]);

  const handleCancelTrip = useCallback(async () => {
    setCancelTripSaving(true);
    try {
      const actorName = employeeName || session?.user?.email || role || null;
      const reason = cancelTripReason.trim() || 'Trip cancelled';

      for (const row of ordersData) {
        const orderId = row.order.id;
        if (!cancelTripRestockByOrderId[orderId]) continue;
        const currentStatus = orderStatuses[orderId] ?? row.order.status;
        await restockShippedOrderItems({
          orderId,
          orderNumber: row.order.orderNumber,
          orderStatus: currentStatus,
          reason,
          performedBy: actorName,
          context: 'trip',
        });
      }

      const result = await cancelTrip({
        tripId: trip.id,
        cancelledBy: actorName,
        cancellationReason: cancelTripReason.trim() || null,
      });
      if (!result.ok) {
        window.alert(result.error ?? 'Could not cancel trip.');
        return;
      }
      addAuditLog?.(
        'Cancelled trip',
        'trip',
        `${trip.tripNumber}${cancelTripReason.trim() ? `: ${cancelTripReason.trim()}` : ''}`,
      );
      onTripStatusChange?.(trip.id, 'Cancelled');
      setShowCancelTripModal(false);
      setCancelTripReason('');
      setCancelTripRestockByOrderId({});
      const reverted = result.revertedOrderIds ?? [];
      if (reverted.length > 0) {
        setOrderStatuses((prev) => {
          const next = { ...prev };
          for (const id of reverted) next[id] = 'Approved';
          return next;
        });
        setOrdersData((prev) =>
          prev.map((row) =>
            reverted.includes(row.order.id)
              ? { ...row, order: { ...row.order, status: 'Approved' } }
              : row,
          ),
        );
      }
    } finally {
      setCancelTripSaving(false);
    }
  }, [
    trip.id,
    trip.tripNumber,
    employeeName,
    session,
    role,
    cancelTripReason,
    cancelTripRestockByOrderId,
    ordersData,
    orderStatuses,
    addAuditLog,
    onTripStatusChange,
  ]);

  const handleSubmitReportDelay = useCallback(async () => {
    const text = delayExplanation.trim();
    if (!text) {
      window.alert('Please describe what happened.');
      return;
    }
    setDelaySaving(true);
    try {
      const branchId = branch?.trim() ? await resolveBranchIdByName(branch.trim()) : null;
      const orderNumbers = ordersData.map((o) => o.order.orderNumber).filter(Boolean);
      const customerNames = [
        ...new Set(ordersData.map((o) => o.customer?.name ?? o.order.customer).filter(Boolean) as string[]),
      ];
      const result = await reportTripDelay({
        tripId: trip.id,
        tripNumber: trip.tripNumber,
        branchId,
        delayReason: text,
        orderIds: trip.orders.filter(Boolean),
        orderNumbers,
        customerNames,
        owner: employeeName || session?.user?.email || role,
      });
      if (!result.ok) {
        window.alert(result.error ?? 'Could not report delay.');
        return;
      }
      const summary = text.length > 200 ? `${text.slice(0, 200)}…` : text;
      addAuditLog?.('Reported trip delay', 'trip', `${trip.tripNumber}: ${summary}`);
      onTripStatusChange?.(trip.id, 'Delayed', { delayReason: text });
      setShowReportDelayModal(false);
    } finally {
      setDelaySaving(false);
    }
  }, [delayExplanation, trip.id, trip.tripNumber, trip.orders, branch, ordersData, employeeName, session, role, addAuditLog, onTripStatusChange]);

  // Fetch real orders whenever the modal opens or the trip changes
  useEffect(() => {
    if (!isOpen) return;

    const load = async () => {
      if (!trip.orders.length) { setOrdersData([]); return; }
      setOrdersLoading(true);
      try {
        // Fetch all orders for this trip in one query
        const { data: rows } = await supabase
          .from('orders')
          .select(
            'id, order_number, customer_id, customer_name, agent_name, order_date, required_date, payment_terms, status, payment_status, delivery_type, total_amount, order_notes',
          )
          .in('id', trip.orders);

        if (!rows?.length) { setOrdersData([]); setOrdersLoading(false); return; }

        // Fetch all line items for these orders in one query
        const { data: lineRows } = await supabase
          .from('order_line_items')
          .select('id, order_id, product_name, variant_description, quantity, unit_price, line_total, discount_percent, discount_amount, quantity_shipped, quantity_delivered, stock_hint, product_variants(id, sku)')
          .in('order_id', trip.orders)
          .order('created_at');

        // Fetch customer details for all unique customer IDs
        const custIds = [...new Set(rows.map((r: any) => r.customer_id).filter(Boolean))];
        const { data: custRows } = custIds.length
          ? await supabase
              .from('customers')
              .select('id, name, type, contact_person, phone, email, address, city, province, postal_code')
              .in('id', custIds)
          : { data: [] };

        const custMap = new Map((custRows ?? []).map((c: any) => [c.id, c]));
        const lineMap = new Map<string, OrderLineItem[]>();
        for (const li of lineRows ?? []) {
          const oid = (li as any).order_id as string;
          if (!lineMap.has(oid)) lineMap.set(oid, []);
          lineMap.get(oid)!.push({
            id: (li as any).id,
            productName: (li as any).product_name ?? '—',
            variantDescription: (li as any).variant_description ?? '',
            quantity: Number((li as any).quantity ?? 0),
            unitPrice: Number((li as any).unit_price ?? 0),
            lineTotal: Number((li as any).line_total ?? 0),
            sku: (li as any).product_variants?.sku ?? '',
            variantId: (li as any).product_variants?.id ?? null,
            discountPercent: Number((li as any).discount_percent ?? 0),
            discountAmount: Number((li as any).discount_amount ?? 0),
            quantityShipped:
              (li as any).quantity_shipped != null && (li as any).quantity_shipped !== ''
                ? Number((li as any).quantity_shipped)
                : undefined,
            quantityDelivered: Number((li as any).quantity_delivered ?? 0),
            stockHint: ((li as any).stock_hint as 'Available' | 'Partial' | 'Not Available') ?? 'Available',
          });
        }

        const result: TripOrder[] = rows.map((r: any) => {
          const cust = custMap.get(r.customer_id) ?? null;
          return {
            order: {
              id: r.id,
              orderNumber: r.order_number ?? r.id,
              customer: r.customer_name ?? '—',
              orderDate: r.order_date ? new Date(r.order_date).toLocaleDateString('en-PH') : '—',
              requiredDate: r.required_date ? new Date(r.required_date).toLocaleDateString('en-PH') : '—',
              paymentTerms: r.payment_terms ?? '—',
              status: r.status ?? '—',
              paymentStatus: r.payment_status ?? '—',
              deliveryType: r.delivery_type ?? '—',
              agent: r.agent_name ?? '—',
              totalAmount: Number(r.total_amount ?? 0),
              items: lineMap.get(r.id) ?? [],
              orderNotes: r.order_notes ?? undefined,
            },
            customer: cust ? {
              name: cust.name ?? '—',
              type: cust.type ?? '—',
              contactPerson: cust.contact_person ?? '—',
              phone: cust.phone ?? '—',
              email: cust.email ?? '—',
              address: cust.address ?? '—',
              city: cust.city ?? '—',
              province: cust.province ?? '—',
              postalCode: cust.postal_code ?? '',
            } : null,
          };
        });

        // Keep same order as trip.orders array
        const orderIndex = new Map(trip.orders.map((id, i) => [id, i]));
        result.sort((a, b) => (orderIndex.get(a.order.id) ?? 0) - (orderIndex.get(b.order.id) ?? 0));

        setOrdersData(result);
        // seed per-order dispatch statuses
        setOrderStatuses(
          Object.fromEntries(result.map(({ order }) => [order.id, order.status]))
        );
      } finally {
        setOrdersLoading(false);
      }
    };

    load();
  }, [isOpen, trip.id, trip.orders.join('|')]);

  const allOrdersReadyForInTransit = React.useMemo(() => {
    if (!isOpen || ordersLoading || ordersData.length === 0) return false;
    return ordersData.every(({ order }) => orderReadyForInTransit(order.id, order.status));
  }, [isOpen, ordersData, orderReadyForInTransit, ordersLoading]);

  const customersInTrip = ordersData;

  const getStatusColor = (status: string) => {
    if (status === 'Delivered' || status === 'Complete') return 'success';
    if (status === 'Cancelled') return 'danger';
    if (status === 'In Transit' || status === 'Loading' || status === 'Scheduled') return 'warning';
    if (status === 'Delayed' || status === 'Failed') return 'danger';
    return 'default';
  };

  return (
    <>
      <PortalModalOverlay open={isOpen} onClose={onClose} zIndex={100}>
      <div className="bg-white w-full max-w-6xl max-h-[min(90dvh,900px)] h-auto rounded-xl shadow-xl flex flex-col overflow-hidden">
        {/* Header - Sticky */}
        <div className="sticky top-0 bg-white border-b border-gray-200 rounded-t-xl px-4 sm:px-6 py-4 flex flex-col min-[450px]:flex-row items-start min-[450px]:items-start justify-between gap-2.5 min-[450px]:gap-3 z-10">
          <div className="min-w-0 w-full min-[450px]:flex-1 min-[450px]:pr-2">
            <div className="flex items-start justify-between gap-2 min-[450px]:justify-start">
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-2 sm:gap-3">
                  <h2 className="text-base sm:text-xl font-bold text-gray-900 flex items-start gap-2 break-words min-w-0">
                    <Truck className="w-6 h-6 shrink-0 text-blue-600 max-[449px]:w-5 max-[449px]:h-5 max-[449px]:mt-0.5" />
                    <span className="min-w-0">
                      <span className="max-[449px]:hidden">Trip Details: {trip.tripNumber}</span>
                      <span className="min-[450px]:hidden block">
                        <span className="text-xs font-semibold text-gray-600">Trip Details</span>
                        <span className="block text-sm font-bold text-gray-900 break-all leading-snug mt-0.5">
                          {trip.tripNumber}
                        </span>
                      </span>
                    </span>
                  </h2>
                  <Badge
                    variant={getStatusColor(displayTripStatus)}
                    className="shrink-0 max-[900px]:hidden min-[901px]:inline-flex"
                  >
                    {displayTripStatus === 'Complete' ? 'Completed' : displayTripStatus}
                  </Badge>
                </div>
                <p className="text-sm text-gray-500 mt-1 break-words flex flex-wrap items-center gap-x-2 gap-y-1 max-[449px]:mt-1.5">
                  <span className="min-w-0">
                    {trip.vehicleName} • {trip.driverName}
                  </span>
                  <Badge
                    variant={getStatusColor(displayTripStatus)}
                    className="shrink-0 min-[901px]:hidden"
                  >
                    {displayTripStatus === 'Complete' ? 'Completed' : displayTripStatus}
                  </Badge>
                </p>
              </div>
              <button
                type="button"
                onClick={onClose}
                aria-label="Close trip details"
                className="p-2 hover:bg-gray-100 rounded-lg transition-colors shrink-0 -mr-1 -mt-0.5 min-[450px]:hidden"
              >
                <X className="w-5 h-5 text-gray-500" />
              </button>
            </div>
          </div>
          <div className="flex flex-row flex-wrap items-center max-[800px]:items-start min-[450px]:justify-end max-[449px]:w-full max-[449px]:gap-2 justify-end gap-1.5 sm:gap-2 shrink-0">
            {allOrdersReadyForInTransit && !tripIsCancelled && (
              <Button
                type="button"
                onClick={() => void handleMarkAllInTransit()}
                variant="primary"
                size="sm"
                disabled={inTransitSubmitting}
                className="inline-flex whitespace-nowrap max-[449px]:w-full max-[449px]:justify-center"
              >
                {inTransitSubmitting ? (
                  <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                ) : (
                  <Navigation className="w-4 h-4 mr-2" />
                )}
                Mark All In Transit
              </Button>
            )}
            {!tripIsCancelled && (
              <PermissionGate when={logisticsPerms.pageAccess}>
                <Button onClick={onEdit} variant="outline" size="sm" className="hidden sm:inline-flex whitespace-nowrap">
                  <Edit className="w-4 h-4 mr-2 shrink-0" />
                  Edit Trip Info
                </Button>
              </PermissionGate>
            )}
            <button
              type="button"
              onClick={onClose}
              aria-label="Close trip details"
              className="p-2 hover:bg-gray-100 rounded-lg transition-colors shrink-0 max-[449px]:hidden"
            >
              <X className="w-5 h-5 text-gray-500" />
            </button>
          </div>
        </div>

        {/* Content - Scrollable */}
        <div className="flex-1 overflow-y-auto overflow-x-hidden p-4 sm:p-6 space-y-4 md:space-y-7 w-full max-w-full">
          {(trip.status !== 'Complete' && trip.status !== 'Cancelled') && (
            <div className="flex flex-row flex-wrap items-center gap-1.5 sm:gap-2 pb-3 border-b border-gray-100">
              <Button
                type="button"
                onClick={() => setShowCancelTripModal(true)}
                variant="outline"
                size="sm"
                className="inline-flex whitespace-nowrap border-red-300 text-red-900 hover:bg-red-50 max-[700px]:px-2.5 max-[700px]:text-xs"
              >
                <Ban className="w-4 h-4 mr-1.5 shrink-0" />
                Cancel Trip
              </Button>
              <Button
                type="button"
                onClick={() => setShowReportDelayModal(true)}
                variant="outline"
                size="sm"
                className="inline-flex whitespace-nowrap border-red-300 text-red-900 hover:bg-red-50 max-[700px]:px-2.5 max-[700px]:text-xs"
              >
                <AlertTriangle className="w-4 h-4 mr-1.5 shrink-0" />
                Report Delay
              </Button>
            </div>
          )}

          {/* Trip Overview */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-2 md:gap-4">
            <div className="bg-blue-50 border border-blue-200 rounded-lg p-2.5 md:p-5 flex items-center gap-3 md:block md:space-y-2">
              <div className="flex shrink-0 items-center gap-2 md:mb-2">
                <Calendar className="w-4 h-4 text-blue-600" />
                <span className="text-xs md:text-sm font-medium text-blue-800">Schedule</span>
              </div>
              <div className="min-w-0 flex-1 md:flex-none text-right md:text-left">
                <p className="text-sm md:text-base font-semibold text-blue-900 leading-snug">
                  {formatTripScheduleDate(trip)}
                </p>
                {trip.eta && (
                  <p className="text-xs md:text-sm text-blue-700 leading-snug mt-0.5">ETA: {trip.eta}</p>
                )}
              </div>
            </div>

            <div className="bg-green-50 border border-green-200 rounded-lg p-2.5 md:p-5 flex items-center gap-3 md:block md:space-y-2">
              <div className="flex shrink-0 items-center gap-2 md:mb-2">
                <Package className="w-4 h-4 text-green-600" />
                <span className="text-xs md:text-sm font-medium text-green-800">Capacity</span>
              </div>
              <div className="min-w-0 flex-1 md:flex-none text-right md:text-left">
                <p className="text-sm md:text-base font-semibold text-green-900 leading-snug">
                  {trip.capacityUsed}% Used
                </p>
                <p className="text-[11px] md:text-sm text-green-700 leading-snug mt-0.5">
                  W: {trip.weightUsed.toLocaleString()}/{trip.maxWeight.toLocaleString()} kg
                </p>
                <p className="text-[11px] md:text-sm text-green-700 leading-snug">
                  V: {trip.volumeUsed}/{trip.maxVolume} m³
                </p>
              </div>
            </div>

            <div className="bg-purple-50 border border-purple-200 rounded-lg p-2.5 md:p-5 flex items-center gap-3 md:block md:space-y-2">
              <div className="flex shrink-0 items-center gap-2 md:mb-2">
                <MapPin className="w-4 h-4 text-purple-600" />
                <span className="text-xs md:text-sm font-medium text-purple-800">Route</span>
              </div>
              <div className="min-w-0 flex-1 md:flex-none text-right md:text-left">
                <p className="text-sm md:text-base font-semibold text-purple-900 leading-snug">
                  {trip.destinations.length} Stop{trip.destinations.length > 1 ? 's' : ''}
                </p>
                <p className="text-[11px] md:text-sm text-purple-700 break-words leading-snug mt-0.5 line-clamp-2 md:line-clamp-none">
                  {trip.destinations.join(' → ')}
                </p>
              </div>
            </div>
          </div>

          {/* Delay Warning */}
          {trip.status === 'Delayed' && trip.delayReason && (
            <div className="bg-red-50 border border-red-200 rounded-lg p-4 flex items-start gap-3">
              <AlertTriangle className="w-5 h-5 text-red-600 mt-0.5" />
              <div>
                <h3 className="font-semibold text-red-900 mb-1">Trip Delayed</h3>
                <p className="text-sm text-red-700 leading-relaxed break-words">{trip.delayReason}</p>
              </div>
            </div>
          )}

          {/* Orders & Customers */}
          <div>
            <h3 className="text-lg font-bold text-gray-900 mb-4 flex items-center gap-2">
              <Package className="w-5 h-5 text-gray-600" />
              Orders & Customers
              {!ordersLoading && (
                <span className="text-base font-normal text-gray-500">
                  ({customersInTrip.length} order{customersInTrip.length !== 1 ? 's' : ''})
                </span>
              )}
            </h3>

            {ordersLoading ? (
              <div className="flex items-center justify-center py-12 text-gray-400 gap-2">
                <Loader2 className="w-5 h-5 animate-spin" />
                <span className="text-sm">Loading orders…</span>
              </div>
            ) : customersInTrip.length === 0 ? (
              <p className="text-sm text-gray-500 py-4">No orders assigned to this trip.</p>
            ) : (
            <div className="space-y-4">
              {customersInTrip.map(({ order, customer }, index) => {
                if (!order) return null;

                return (
                  <div key={order.id} className="border border-gray-200 rounded-lg overflow-hidden w-full max-w-full">
                    {/* Customer Header */}
                    <div className="bg-gray-50 px-4 py-3 border-b border-gray-200">
                      <div className="flex flex-col min-[640px]:flex-row min-[640px]:items-start min-[640px]:justify-between gap-3">
                        <div className="min-w-0 flex-1">
                          <div className="flex flex-wrap items-center gap-2 sm:gap-3 mb-2">
                            <Badge variant="default" className="text-xs">
                              Stop {index + 1}
                            </Badge>
                            <h4 className="font-bold text-gray-900 break-words">{customer?.name ?? order.customer}</h4>
                            {customer?.type && (
                              <Badge variant="outline" className="text-xs">
                                {customer.type}
                              </Badge>
                            )}
                            <Badge
                              variant={
                                order.status === 'Approved' || order.status === 'Ready'
                                  ? 'success'
                                  : order.status === 'Loading' || order.status === 'Packed'
                                    ? 'warning'
                                    : 'default'
                              }
                              className="text-xs min-[640px]:hidden"
                            >
                              {orderStatuses[order.id] ?? order.status}
                            </Badge>
                          </div>

                          {customer && (
                          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
                            <div className="flex items-start gap-2 text-gray-600 min-w-0">
                              <MapPin className="w-4 h-4 text-gray-400" />
                              <span className="break-words leading-relaxed">{customer.address}, {customer.city}, {customer.province} {customer.postalCode}</span>
                            </div>
                            <div className="flex items-start gap-2 text-gray-600 min-w-0">
                              <User className="w-4 h-4 text-gray-400" />
                              <span className="break-words leading-relaxed">{customer.contactPerson}</span>
                            </div>
                            <div className="flex items-start gap-2 text-gray-600 min-w-0">
                              <Phone className="w-4 h-4 text-gray-400" />
                              <span className="break-words leading-relaxed">{customer.phone}</span>
                            </div>
                            <div className="flex items-start gap-2 text-gray-600 min-w-0">
                              <Mail className="w-4 h-4 text-gray-400" />
                              <span className="break-words leading-relaxed">{customer.email}</span>
                            </div>
                          </div>
                          )}
                        </div>

                        <div className="flex flex-col items-end gap-2 min-[640px]:ml-4 shrink-0 max-[639px]:w-full max-[639px]:items-stretch max-[639px]:pt-1">
                          <Badge
                            variant={
                              order.status === 'Approved' || order.status === 'Ready'
                                ? 'success'
                                : order.status === 'Loading' || order.status === 'Packed'
                                  ? 'warning'
                                  : 'default'
                            }
                            className="max-[639px]:hidden"
                          >
                            {orderStatuses[order.id] ?? order.status}
                          </Badge>
                          {!tripIsCancelled && (
                          <div className="flex flex-col items-end gap-2 w-full min-[640px]:w-auto max-[639px]:gap-1.5">
                          {/* Advance Scheduled → Loading → Packed */}
                          {(() => {
                            const current = String(orderStatuses[order.id] ?? order.status ?? '').trim();
                            const next = nextStage(current);
                            if (!next) return null;
                            const saving = statusSaving[order.id];
                            const openPackedQtyModal = next === 'Packed';
                            return (
                              <button
                                type="button"
                                disabled={saving}
                                onClick={() => {
                                  if (openPackedQtyModal) {
                                    shipQtyNextOrderStatusRef.current = 'Packed';
                                    setInTransitOrder({ order, customer });
                                    setShowInTransitModal(true);
                                  } else {
                                    void handleAdvanceStatus(order.id);
                                  }
                                }}
                                className="inline-flex items-center justify-center gap-1.5 px-3 py-1.5 bg-gray-900 hover:bg-gray-700 disabled:opacity-50 text-white text-xs font-semibold rounded-lg transition-colors whitespace-nowrap max-[639px]:w-full"
                              >
                                {saving
                                  ? <Loader2 className="w-3.5 h-3.5 animate-spin" />
                                  : <Package className="w-3.5 h-3.5" />
                                }
                                Mark {next}
                              </button>
                            );
                          })()}
                          {/* Loaded qty confirm + In Transit from Packed / legacy Ready */}
                          {['Packed', 'Ready'].includes(String(orderStatuses[order.id] ?? order.status ?? '').trim()) && (
                            <button
                              type="button"
                              disabled={inTransitSubmitting}
                              onClick={() => {
                                const rows = order.items.map((i) => ({
                                  itemId: i.id,
                                  shippedQuantity: remainingToShipForLine(
                                    i,
                                    orderStatuses[order.id] ?? order.status,
                                  ),
                                }));
                                void applyTripShipment({ order, customer }, rows, 'In Transit');
                              }}
                              className="inline-flex items-center justify-center gap-1.5 px-3 py-1.5 bg-blue-600 hover:bg-blue-700 disabled:opacity-50 text-white text-xs font-semibold rounded-lg transition-colors whitespace-nowrap max-[639px]:w-full"
                            >
                              {inTransitSubmitting ? (
                                <Loader2 className="w-3.5 h-3.5 animate-spin" />
                              ) : (
                                <Truck className="w-3.5 h-3.5" />
                              )}
                              Mark In Transit
                            </button>
                          )}
                          <div className="flex min-[640px]:contents max-[639px]:flex-row max-[639px]:gap-1.5 max-[639px]:w-full">
                          {/* Record delivery — available when order is In Transit */}
                          {(orderStatuses[order.id] ?? order.status) === 'In Transit' && (
                            <button
                              type="button"
                              onClick={() => {
                                setProofTarget({ id: order.id, customer: order.customer });
                                setShowProofModal(true);
                              }}
                              className="inline-flex items-center justify-center gap-1.5 px-3 py-1.5 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold rounded-lg transition-colors max-[639px]:min-w-0 max-[639px]:flex-1 max-[639px]:px-2 max-[639px]:text-[11px]"
                            >
                              <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
                              <span className="truncate">Record delivery</span>
                            </button>
                          )}
                          {/* Cancel Order — available for non-terminal statuses */}
                          {!['Delivered', 'Cancelled', 'Partially Fulfilled'].includes(orderStatuses[order.id] ?? order.status) && (
                            <button
                              type="button"
                              onClick={() => setCancelTarget({
                                id: order.id,
                                orderNumber: order.orderNumber,
                                customer: order.customer,
                                totalAmount: order.totalAmount,
                              })}
                              className="inline-flex items-center justify-center gap-1.5 px-3 py-1.5 border border-red-300 bg-white hover:bg-red-50 text-red-600 text-xs font-semibold rounded-lg transition-colors max-[639px]:min-w-0 max-[639px]:flex-1 max-[639px]:px-2 max-[639px]:text-[11px]"
                            >
                              <Ban className="w-3.5 h-3.5 shrink-0" />
                              <span className="truncate">Cancel Order</span>
                            </button>
                          )}
                          </div>
                          </div>
                          )}
                        </div>
                      </div>
                    </div>

                    {/* Order Details */}
                    <div className="p-5 space-y-5">
                      <div className="grid grid-cols-1 min-[401px]:grid-cols-2 md:grid-cols-4 gap-3 sm:gap-4 [&>div]:min-w-0">
                        <div>
                          <p className="text-sm text-gray-500 mb-1">Order Number</p>
                          <div className="flex items-center gap-2 flex-wrap">
                            <p className="text-base font-medium text-gray-900 break-words leading-relaxed">{order.orderNumber}</p>
                            <a
                              href={`/orders/${order.id}`}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="inline-flex items-center gap-1 text-xs font-medium text-blue-600 hover:text-blue-800 hover:underline"
                              title="Open order in new tab"
                            >
                              <ExternalLink className="w-3.5 h-3.5" />
                              View Order
                            </a>
                          </div>
                        </div>
                        <div>
                          <p className="text-sm text-gray-500 mb-1">Order Date</p>
                          <p className="text-base font-medium text-gray-900 leading-relaxed">{order.orderDate}</p>
                        </div>
                        <div>
                          <p className="text-sm text-gray-500 mb-1">Required Date</p>
                          <p className="text-base font-medium text-gray-900 leading-relaxed">{order.requiredDate}</p>
                        </div>
                        <div>
                          <p className="text-sm text-gray-500 mb-1">Payment Terms</p>
                          <p className="text-base font-medium text-gray-900 leading-relaxed">{order.paymentTerms}</p>
                        </div>
                      </div>

                      <div className="grid grid-cols-1 min-[401px]:grid-cols-2 md:grid-cols-4 gap-3 sm:gap-4 [&>div]:min-w-0">
                        <div>
                          <p className="text-sm text-gray-500 mb-1">Total Amount</p>
                          <p className="font-bold text-green-600">
                            ₱{order.totalAmount?.toLocaleString() || 'N/A'}
                          </p>
                        </div>
                        <div>
                          <p className="text-sm text-gray-500 mb-1">Payment Status</p>
                          <Badge variant={order.paymentStatus === 'Paid' ? 'success' : 'warning'} className="text-xs">
                            {order.paymentStatus}
                          </Badge>
                        </div>
                        <div>
                          <p className="text-sm text-gray-500 mb-1">Delivery Type</p>
                          <p className="text-base font-medium text-gray-900 leading-relaxed">{order.deliveryType}</p>
                        </div>
                        <div>
                          <p className="text-sm text-gray-500 mb-1">Agent</p>
                          <p className="text-base font-medium text-gray-900 leading-relaxed">{order.agent}</p>
                        </div>
                      </div>

                      {/* Order Items */}
                      <div>
                        <p className="text-xs text-gray-500 uppercase mb-2">Order Items ({order.items.length})</p>
                        <div className="hidden min-[766px]:block bg-gray-50 rounded-lg overflow-hidden">
                          <table className="w-full text-sm">
                            <thead className="bg-gray-100 border-b border-gray-200">
                              <tr>
                                <th className="px-3 py-2 text-left text-xs font-medium text-gray-600 uppercase">Product</th>
                                <th className="px-3 py-2 text-right text-xs font-medium text-gray-600 uppercase">Qty</th>
                                <th className="px-3 py-2 text-right text-xs font-medium text-gray-600 uppercase">Unit Price</th>
                                <th className="px-3 py-2 text-right text-xs font-medium text-gray-600 uppercase">Line Total</th>
                              </tr>
                            </thead>
                            <tbody className="divide-y divide-gray-200">
                              {order.items.map((item) => (
                                <tr key={item.id} className="hover:bg-white">
                                  <td className="px-3 py-2">
                                    <div>
                                      <p className="font-medium text-gray-900 break-words">{item.productName}</p>
                                      <p className="text-xs text-gray-500 break-words">{item.variantDescription}</p>
                                    </div>
                                  </td>
                                  <td className="px-3 py-2 text-right text-gray-900">{item.quantity}</td>
                                  <td className="px-3 py-2 text-right text-gray-900">₱{item.unitPrice.toLocaleString()}</td>
                                  <td className="px-3 py-2 text-right font-semibold text-gray-900">
                                    ₱{item.lineTotal.toLocaleString()}
                                  </td>
                                </tr>
                              ))}
                            </tbody>
                          </table>
                        </div>

                        <div className="min-[766px]:hidden rounded-lg border border-gray-200 bg-gray-50 divide-y divide-gray-200">
                          {order.items.map((item) => (
                            <div
                              key={item.id}
                              className="flex items-start justify-between gap-2 px-2.5 py-2 sm:px-3"
                            >
                              <div className="min-w-0 flex-1">
                                <p className="text-sm font-medium text-gray-900 leading-snug break-words">
                                  {item.productName}
                                </p>
                                {item.variantDescription ? (
                                  <p className="text-xs text-gray-500 leading-snug break-words mt-0.5">
                                    {item.variantDescription}
                                  </p>
                                ) : null}
                              </div>
                              <div className="shrink-0 text-right text-xs leading-snug tabular-nums">
                                <p className="text-gray-600 whitespace-nowrap">
                                  <span className="font-medium text-gray-900">{item.quantity}</span>
                                  {' × ₱'}
                                  {item.unitPrice.toLocaleString()}
                                </p>
                                <p className="font-semibold text-gray-900 mt-0.5">
                                  ₱{item.lineTotal.toLocaleString()}
                                </p>
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>

                      {/* Special Instructions */}
                      {order.orderNotes && (
                        <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-3">
                          <p className="text-xs text-yellow-700 uppercase font-medium mb-1">Special Instructions</p>
                          <p className="text-sm text-yellow-900 break-words">{order.orderNotes}</p>
                        </div>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
            )}
          </div>

          {/* Driver & Vehicle Information */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="border border-gray-200 rounded-lg p-4">
              <h3 className="font-bold text-gray-900 mb-3 flex items-center gap-2">
                <User className="w-5 h-5 text-gray-600" />
                Driver Information
              </h3>
              <div className="space-y-2 text-sm">
                <div className="flex flex-col sm:flex-row sm:justify-between gap-1">
                  <span className="text-gray-500">Name:</span>
                  <span className="font-semibold text-gray-900 break-words text-left sm:text-right">{trip.driverName}</span>
                </div>
                <div className="flex flex-col sm:flex-row sm:justify-between gap-1">
                  <span className="text-gray-500">Contact:</span>
                  <span className="text-gray-900 break-words text-left sm:text-right">
                    {driverProfileLoading
                      ? '…'
                      : displayFieldOrDash(driverContactPhone)}
                  </span>
                </div>
              </div>
            </div>

            <div className="border border-gray-200 rounded-lg p-4">
              <h3 className="font-bold text-gray-900 mb-3 flex items-center gap-2">
                <Truck className="w-5 h-5 text-gray-600" />
                Vehicle Information
              </h3>
              <div className="space-y-2 text-sm">
                <div className="flex flex-col sm:flex-row sm:justify-between gap-1">
                  <span className="text-gray-500">Vehicle:</span>
                  <span className="font-semibold text-gray-900 break-words text-left sm:text-right">{trip.vehicleName}</span>
                </div>
                <div className="flex flex-col sm:flex-row sm:justify-between gap-1">
                  <span className="text-gray-500">Plate:</span>
                  <span className="text-gray-900 break-words text-left sm:text-right">
                    {trip.plateNumber?.trim() ? trip.plateNumber.trim() : '—'}
                  </span>
                </div>
                <div className="flex flex-col sm:flex-row sm:justify-between gap-1">
                  <span className="text-gray-500">Capacity:</span>
                  <span className="text-gray-900 break-words text-left sm:text-right">{trip.maxWeight.toLocaleString()} kg / {trip.maxVolume} m³</span>
                </div>
              </div>
            </div>
          </div>

          {/* Trip delay */}
          <div className="border border-red-200 bg-red-50/50 rounded-lg p-4">
            <h3 className="font-bold text-red-950 mb-3 flex items-center gap-2">
              <Clock className="w-5 h-5 text-red-700" />
              Trip delay
            </h3>
            {trip.delayReason?.trim() ? (
              <p className="text-sm text-red-950 leading-relaxed whitespace-pre-wrap">{trip.delayReason}</p>
            ) : (
              <p className="text-sm text-red-900/60 italic">No delay explanation recorded.</p>
            )}
          </div>

          {/* Logistics notes */}
          <div className="border border-gray-200 rounded-lg p-4">
            <h3 className="font-bold text-gray-900 mb-3 flex items-center gap-2">
              <FileText className="w-5 h-5 text-gray-600" />
              Logistics notes
            </h3>
            {trip.logisticsNotes?.trim() ? (
              <p className="text-sm text-gray-700 leading-relaxed whitespace-pre-wrap">{trip.logisticsNotes}</p>
            ) : (
              <p className="text-sm text-gray-400 italic">No logistics notes for this trip.</p>
            )}
          </div>
        </div>

        {/* Footer - Sticky */}
        <div className="sticky bottom-0 bg-gray-50 border-t border-gray-200 rounded-b-xl px-4 sm:px-6 py-4 z-10">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div className="text-sm text-gray-600 break-words">
              Last updated: {new Date().toLocaleString()}
            </div>
            <div className="flex flex-col-reverse sm:flex-row items-stretch sm:items-center gap-3 w-full sm:w-auto">
              <Button variant="outline" onClick={onClose} className="w-full sm:w-auto justify-center">
                Close
              </Button>
              {!tripIsCancelled && (
                <PermissionGate when={logisticsPerms.pageAccess}>
                  <Button variant="primary" onClick={onEdit} className="w-full sm:w-auto justify-center">
                    <Edit className="w-4 h-4 mr-2" />
                    Edit Trip Details
                  </Button>
                </PermissionGate>
              )}
            </div>
          </div>
        </div>
      </div>
      </PortalModalOverlay>

      {/* ── Mark In Transit Modal ─────────────────────────────────── */}
      {showInTransitModal && inTransitOrder && (
        <MarkInTransitModal
          isOpen={showInTransitModal}
          onClose={() => {
            if (!inTransitSubmitting) {
              setShowInTransitModal(false);
              setInTransitOrder(null);
              shipQtyNextOrderStatusRef.current = 'In Transit';
            }
          }}
          orderNumber={inTransitOrder.order.orderNumber}
          orderStatus={orderStatuses[inTransitOrder.order.id] ?? inTransitOrder.order.status}
          items={inTransitOrder.order.items.map((i) => ({
            id: i.id,
            sku: i.sku,
            variantId: i.variantId ?? undefined,
            productName: i.productName,
            variantDescription: i.variantDescription,
            quantity: i.quantity,
            unitPrice: i.unitPrice,
            discountPercent: i.discountPercent,
            discountAmount: i.discountAmount,
            lineTotal: i.lineTotal,
            stockHint: i.stockHint,
            quantityShipped: i.quantityShipped,
            quantityDelivered: i.quantityDelivered,
          }) as OrdersLineItem)}
          purpose="markPacked"
          submitting={inTransitSubmitting}
          onConfirm={handleConfirmPackShipment}
          zIndex={120}
        />
      )}

      {/* ── Fulfill Order (Record Delivery) Modal ────────────────── */}
      {showProofModal && proofTarget && (() => {
        const target = ordersData.find((o) => o.order.id === proofTarget.id);
        if (!target) return null;
        return (
          <FulfillOrderModal
            isOpen={showProofModal}
            onClose={() => { setShowProofModal(false); setProofTarget(null); }}
            zIndex={120}
            orderId={proofTarget.id}
            orderNumber={target.order.orderNumber}
            items={target.order.items.map((i) => ({
              id: i.id,
              sku: i.sku,
              variantId: i.variantId ?? undefined,
              productName: i.productName,
              variantDescription: i.variantDescription,
              quantity: i.quantity,
              unitPrice: i.unitPrice,
              discountPercent: i.discountPercent,
              discountAmount: i.discountAmount,
              lineTotal: i.lineTotal,
              stockHint: i.stockHint,
              quantityShipped: i.quantityShipped,
              quantityDelivered: i.quantityDelivered,
            }) as OrdersLineItem)}
            onFulfill={handleFulfillOrder}
          />
        );
      })()}

      {/* ── Cancel Order Modal ───────────────────────────────────── */}
      {cancelTarget && (
        <CancelOrderModal
          orderNumber={cancelTarget.orderNumber}
          customerName={cancelTarget.customer}
          orderAmount={cancelTarget.totalAmount}
          onClose={() => setCancelTarget(null)}
          onConfirm={handleCancelOrderInTrip}
          zIndex={120}
        />
      )}

      {/* Report delay — nested modal */}
      {showReportDelayModal && (
        <PortalModalOverlay
          open={showReportDelayModal}
          onClose={() => { if (!delaySaving) setShowReportDelayModal(false); }}
          zIndex={110}
        >
          <div
            className="bg-white rounded-xl shadow-xl max-w-lg w-full max-h-[90vh] flex flex-col border border-gray-200"
            role="dialog"
            aria-modal="true"
            aria-labelledby="report-delay-title"
          >
            <div className="flex items-start justify-between gap-3 px-5 py-4 border-b border-gray-200">
              <h3 id="report-delay-title" className="text-lg font-bold text-gray-900 flex items-center gap-2">
                <AlertTriangle className="w-5 h-5 text-red-600 shrink-0" />
                Report trip delay
              </h3>
              <button
                type="button"
                onClick={() => !delaySaving && setShowReportDelayModal(false)}
                className="p-2 rounded-lg hover:bg-gray-100"
                aria-label="Close"
              >
                <X className="w-5 h-5 text-gray-500" />
              </button>
            </div>
            <div className="p-5 flex-1 overflow-y-auto space-y-3">
              <p className="text-sm text-gray-600 leading-relaxed">
                Describe what happened (traffic, vehicle issue, customer unavailable, etc.). This sets the trip to{' '}
                <span className="font-semibold">Delayed</span> and stores the note for your team.
              </p>
              <label htmlFor="delay-explanation" className="block text-sm font-semibold text-gray-800">
                What happened?
              </label>
              <textarea
                id="delay-explanation"
                rows={5}
                value={delayExplanation}
                onChange={(e) => setDelayExplanation(e.target.value)}
                disabled={delaySaving}
                placeholder="e.g. Stuck in traffic on SLEX; dispatcher notified. New ETA 4:30 PM."
                className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-red-500 focus:border-red-400 focus:outline-none resize-y min-h-[120px] disabled:opacity-60"
              />
            </div>
            <div className="flex flex-col-reverse sm:flex-row justify-end gap-2 px-5 py-4 border-t border-gray-200 bg-gray-50 rounded-b-xl">
              <Button type="button" variant="outline" onClick={() => !delaySaving && setShowReportDelayModal(false)} disabled={delaySaving}>
                Cancel
              </Button>
              <Button
                type="button"
                variant="primary"
                onClick={() => void handleSubmitReportDelay()}
                disabled={delaySaving}
                className="bg-red-600 hover:bg-red-700 border-red-600"
              >
                {delaySaving ? (
                  <>
                    <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                    Saving…
                  </>
                ) : (
                  'Save delay report'
                )}
              </Button>
            </div>
          </div>
        </PortalModalOverlay>
      )}

      {showCancelTripModal && (
        <PortalModalOverlay
          open={showCancelTripModal}
          onClose={() => { if (!cancelTripSaving) setShowCancelTripModal(false); }}
          zIndex={110}
        >
          <div
            className="bg-white rounded-xl shadow-xl max-w-2xl w-full max-h-[90vh] flex flex-col border border-gray-200"
            role="dialog"
            aria-modal="true"
            aria-labelledby="cancel-trip-title"
          >
            <div className="flex items-start justify-between gap-3 px-5 py-4 border-b border-gray-200">
              <h3 id="cancel-trip-title" className="text-lg font-bold text-gray-900 flex items-center gap-2">
                <Ban className="w-5 h-5 text-red-600 shrink-0" />
                Cancel trip
              </h3>
              <button
                type="button"
                onClick={() => !cancelTripSaving && setShowCancelTripModal(false)}
                className="p-2 rounded-lg hover:bg-gray-100"
                aria-label="Close"
              >
                <X className="w-5 h-5 text-gray-500" />
              </button>
            </div>
            <div className="p-5 flex-1 overflow-y-auto space-y-4">
              <p className="text-sm text-gray-600 leading-relaxed">
                Trip <strong>{trip.tripNumber}</strong> will be marked <strong>Cancelled</strong>. Active orders on
                this trip return to <strong>Approved</strong> and re-enter the dispatch queue. Every customer on this
                trip receives an email update, along with agents, warehouse, logistics, and the assigned driver.
              </p>

              {ordersData.length > 0 && (
                <div className="space-y-2">
                  <p className="text-sm font-semibold text-gray-800">Orders on this trip</p>
                  <ul className="border border-gray-200 rounded-lg divide-y divide-gray-200">
                    {ordersData.map((row) => {
                      const orderId = row.order.id;
                      const status = orderStatuses[orderId] ?? row.order.status;
                      const customerName = row.customer?.name ?? row.order.customer;
                      const canRestock = canOfferTripCancelRestock(status);
                      const checkboxId = `cancel-trip-restock-${orderId}`;

                      return (
                        <li key={orderId} className="px-3 py-3 bg-gray-50/50 first:rounded-t-lg last:rounded-b-lg">
                          <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-2">
                            <div className="min-w-0">
                              <p className="text-sm font-medium text-gray-900 truncate">{customerName}</p>
                              <p className="text-xs text-gray-500">
                                {row.order.orderNumber}
                                <span className="mx-1.5">·</span>
                                {status}
                              </p>
                            </div>
                            {canRestock ? (
                              <label
                                htmlFor={checkboxId}
                                className="flex items-start gap-2 text-sm text-gray-700 shrink-0 cursor-pointer"
                              >
                                <input
                                  id={checkboxId}
                                  type="checkbox"
                                  checked={cancelTripRestockByOrderId[orderId] ?? false}
                                  disabled={cancelTripSaving}
                                  onChange={(e) =>
                                    setCancelTripRestockByOrderId((prev) => ({
                                      ...prev,
                                      [orderId]: e.target.checked,
                                    }))
                                  }
                                  className="w-4 h-4 mt-0.5 text-red-600 border-gray-300 rounded focus:ring-red-500"
                                />
                                <span>
                                  Return items to inventory
                                  <span className="block text-xs text-gray-500 font-normal">
                                    (if items have been shipped)
                                  </span>
                                </span>
                              </label>
                            ) : (
                              <p className="text-xs text-gray-500 sm:text-right shrink-0">
                                Already {status.toLowerCase()} — stock cannot be returned
                              </p>
                            )}
                          </div>
                        </li>
                      );
                    })}
                  </ul>
                </div>
              )}

              <div>
                <label htmlFor="cancel-trip-reason" className="block text-sm font-semibold text-gray-800 mb-2">
                  Reason (optional)
                </label>
                <textarea
                  id="cancel-trip-reason"
                  rows={4}
                  value={cancelTripReason}
                  onChange={(e) => setCancelTripReason(e.target.value)}
                  disabled={cancelTripSaving}
                  placeholder="e.g. Truck breakdown; customer rescheduled all deliveries."
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-red-500 focus:border-red-400 focus:outline-none resize-y min-h-[96px] disabled:opacity-60"
                />
              </div>
            </div>
            <div className="flex flex-col-reverse sm:flex-row justify-end gap-2 px-5 py-4 border-t border-gray-200 bg-gray-50 rounded-b-xl">
              <Button
                type="button"
                variant="outline"
                onClick={() => !cancelTripSaving && setShowCancelTripModal(false)}
                disabled={cancelTripSaving}
              >
                Keep trip
              </Button>
              <Button
                type="button"
                variant="primary"
                onClick={() => void handleCancelTrip()}
                disabled={cancelTripSaving}
                className="bg-red-600 hover:bg-red-700 border-red-600"
              >
                {cancelTripSaving ? (
                  <>
                    <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                    Cancelling…
                  </>
                ) : (
                  'Cancel trip'
                )}
              </Button>
            </div>
          </div>
        </PortalModalOverlay>
      )}
    </>
  );
}
