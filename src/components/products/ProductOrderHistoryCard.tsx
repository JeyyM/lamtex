import { useCallback, useEffect, useMemo, useState, type ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { ArrowUpDown, Loader2, ShoppingCart } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/src/components/ui/Card';
import { Badge } from '@/src/components/ui/Badge';
import { TablePagination, TABLE_PAGE_SIZE } from '@/src/components/ui/TablePagination';
import { fetchProductOrderHistory, type ProductOrderHistoryRow } from '@/src/lib/productOrderHistory';
import { OrderTripIdCell } from '@/src/components/orders/OrderTripIdCell';

const fmt = (date: string | null | undefined) =>
  date
    ? new Date(date).toLocaleDateString('en-PH', { year: 'numeric', month: 'short', day: 'numeric' })
    : '—';

const getOrderStatusVariant = (
  status: string,
): 'success' | 'warning' | 'danger' | 'neutral' | 'default' | 'info' => {
  if (status === 'Delivered' || status === 'Completed') return 'success';
  if (status === 'Cancelled' || status === 'Rejected') return 'danger';
  if (status === 'Draft') return 'neutral';
  if (status === 'In Transit' || status === 'Scheduled') return 'info';
  if (status === 'Pending' || status === 'Processing') return 'warning';
  return 'default';
};

type HistorySortKey =
  | 'customer'
  | 'order_date'
  | 'required_date'
  | 'trip'
  | 'status'
  | 'variant'
  | 'quantity'
  | 'branch'
  | 'order_number';

function HistoryCardMeta({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className="min-w-0">
      <div className="text-[11px] font-medium uppercase tracking-wide text-gray-400">{label}</div>
      <div className="mt-0.5 text-sm text-gray-900">{children}</div>
    </div>
  );
}

export interface ProductOrderHistoryCardProps {
  productId: string;
  active: boolean;
  canOpenDetail: boolean;
}

export function ProductOrderHistoryCard({
  productId,
  active,
  canOpenDetail,
}: ProductOrderHistoryCardProps) {
  const [rows, setRows] = useState<ProductOrderHistoryRow[]>([]);
  const [loading, setLoading] = useState(false);
  const [sortKey, setSortKey] = useState<HistorySortKey>('order_date');
  const [sortDir, setSortDir] = useState<'asc' | 'desc'>('desc');
  const [tablePage, setTablePage] = useState(1);
  const [statusFilter, setStatusFilter] = useState('');

  const load = useCallback(async () => {
    if (!productId) return;
    setLoading(true);
    try {
      const data = await fetchProductOrderHistory(productId);
      setRows(data);
    } catch (e) {
      if (import.meta.env.DEV) console.warn('[product order history]', e);
      setRows([]);
    } finally {
      setLoading(false);
    }
  }, [productId]);

  useEffect(() => {
    if (active) void load();
  }, [active, load]);

  useEffect(() => {
    setStatusFilter('');
    setTablePage(1);
  }, [productId]);

  const distinctStatuses = useMemo(() => {
    const s = new Set(rows.map((r) => r.status).filter(Boolean));
    return Array.from(s).sort((a, b) => a.localeCompare(b));
  }, [rows]);

  const rowsMatchingFilters = useMemo(() => {
    if (statusFilter === '') return rows;
    return rows.filter((r) => r.status === statusFilter);
  }, [rows, statusFilter]);

  const sortedRows = useMemo(() => {
    const cmp = (a: string | number, b: string | number) => {
      if (typeof a === 'number' && typeof b === 'number') {
        if (a < b) return sortDir === 'asc' ? -1 : 1;
        if (a > b) return sortDir === 'asc' ? 1 : -1;
        return 0;
      }
      const as = String(a);
      const bs = String(b);
      if (as < bs) return sortDir === 'asc' ? -1 : 1;
      if (as > bs) return sortDir === 'asc' ? 1 : -1;
      return 0;
    };
    return [...rowsMatchingFilters].sort((a, b) => {
      let av: string | number;
      let bv: string | number;
      switch (sortKey) {
        case 'order_number':
          av = a.orderNumber;
          bv = b.orderNumber;
          break;
        case 'branch':
          av = a.branchName ?? '';
          bv = b.branchName ?? '';
          break;
        case 'trip':
          av = a.tripNumber ?? a.tripId ?? '';
          bv = b.tripNumber ?? b.tripId ?? '';
          break;
        case 'status':
          av = a.status;
          bv = b.status;
          break;
        case 'order_date':
          av = a.orderDate ?? '';
          bv = b.orderDate ?? '';
          break;
        case 'required_date':
          av = a.requiredDate ?? '';
          bv = b.requiredDate ?? '';
          break;
        case 'customer':
          av = a.customerName ?? '';
          bv = b.customerName ?? '';
          break;
        case 'variant':
          av = a.variantLabel;
          bv = b.variantLabel;
          break;
        case 'quantity':
          av = a.quantity;
          bv = b.quantity;
          break;
        default:
          av = a.orderDate ?? '';
          bv = b.orderDate ?? '';
      }
      return cmp(av, bv);
    });
  }, [rowsMatchingFilters, sortKey, sortDir]);

  const totalPages = Math.max(1, Math.ceil(sortedRows.length / TABLE_PAGE_SIZE) || 1);
  const pagedRows = useMemo(() => {
    const p = Math.min(tablePage, totalPages);
    const start = (p - 1) * TABLE_PAGE_SIZE;
    return sortedRows.slice(start, start + TABLE_PAGE_SIZE);
  }, [sortedRows, tablePage, totalPages]);

  useEffect(() => {
    if (tablePage > totalPages) setTablePage(totalPages);
  }, [tablePage, totalPages]);

  useEffect(() => {
    setTablePage(1);
  }, [productId, rows.length, statusFilter, sortKey, sortDir]);

  return (
    <Card>
      <CardHeader className="px-4 py-3 sm:px-4 sm:py-3 max-[475px]:px-3 max-[475px]:py-2.5">
        <CardTitle className="flex items-center gap-2 flex-wrap">
          <ShoppingCart className="w-5 h-5" />
          <span>Order History</span>
          <span className="text-base font-medium text-gray-500 tabular-nums">
            ({rowsMatchingFilters.length})
          </span>
        </CardTitle>
        {!loading && rows.length > 0 && (
          <div className="flex flex-col gap-3 mt-3 w-full min-w-0 max-[475px]:gap-2">
            <div className="flex flex-nowrap items-center gap-3 max-[600px]:flex-col max-[600px]:items-stretch max-[475px]:gap-2">
              <select
                aria-label="Filter by status"
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                className="text-sm text-gray-900 border border-gray-300 rounded-lg px-3 py-2 bg-white focus:border-red-500 focus:ring-1 focus:ring-red-500 outline-none shrink-0 min-w-[10.5rem] max-[600px]:min-w-0 max-[600px]:w-full"
              >
                <option value="">All Statuses</option>
                {distinctStatuses.map((s) => (
                  <option key={s} value={s}>
                    {s}
                  </option>
                ))}
              </select>
              <div className="flex flex-nowrap items-center gap-3 min-w-0 max-[600px]:w-full max-[475px]:gap-2">
                <div className="relative shrink-0 min-w-[13.5rem] max-[600px]:min-w-0 max-[600px]:flex-1">
                  <ArrowUpDown className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400 pointer-events-none" />
                  <select
                    aria-label="Sort order history by"
                    value={sortKey}
                    onChange={(e) => setSortKey(e.target.value as HistorySortKey)}
                    className="w-full pl-9 pr-3 py-2 text-sm text-gray-900 border border-gray-300 rounded-lg bg-white focus:border-red-500 focus:ring-1 focus:ring-red-500 outline-none"
                  >
                    <option value="order_date">Order Date</option>
                    <option value="required_date">Required Date</option>
                    <option value="customer">Customer</option>
                    <option value="trip">Trip ID</option>
                    <option value="status">Status</option>
                    <option value="variant">Variant</option>
                    <option value="quantity">Quantity</option>
                    <option value="branch">Branch</option>
                    <option value="order_number">Order Number</option>
                  </select>
                </div>
                <select
                  aria-label="Sort direction"
                  value={sortDir}
                  onChange={(e) => setSortDir(e.target.value as 'asc' | 'desc')}
                  className="text-sm text-gray-900 border border-gray-300 rounded-lg px-3 py-2 bg-white focus:border-red-500 focus:ring-1 focus:ring-red-500 outline-none shrink-0 max-[475px]:px-2"
                >
                  <option value="desc">Descending</option>
                  <option value="asc">Ascending</option>
                </select>
              </div>
            </div>
          </div>
        )}
      </CardHeader>
      <CardContent className="p-4 sm:p-4">
        {loading ? (
          <div className="flex items-center justify-center py-12">
            <Loader2 className="w-6 h-6 animate-spin text-red-400" />
          </div>
        ) : rows.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-16 text-center px-4">
            <ShoppingCart className="w-12 h-12 text-gray-300 mb-4" />
            <p className="text-gray-500 text-sm font-medium">No orders yet for this product</p>
            <p className="text-gray-400 text-xs mt-1">Order lines appear here once customers place orders</p>
          </div>
        ) : rowsMatchingFilters.length === 0 ? (
          <div className="px-4 py-12 text-center text-sm text-gray-500">
            No orders match the selected status. Choose{' '}
            <span className="font-medium text-gray-700">All Statuses</span> to show all.
          </div>
        ) : (
          <div className="space-y-3">
            {pagedRows.map((row) => {
              const statusBadge = (
                <Badge variant={getOrderStatusVariant(row.status)}>{row.status}</Badge>
              );
              const cardInner = (
                <div className="relative z-10 pointer-events-none space-y-3">
                  <div className="flex flex-row items-start justify-between gap-3 max-[550px]:flex-col">
                    <div className="min-w-0">
                      <div className="font-semibold text-gray-900 truncate">{row.customerName ?? '—'}</div>
                      <div className="mt-1.5 hidden max-[550px]:flex flex-wrap items-center gap-1.5">
                        {statusBadge}
                      </div>
                      <div className="mt-0.5 flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs text-gray-500 max-[550px]:mt-1">
                        <span className="tabular-nums text-gray-600">{row.orderNumber}</span>
                        {row.branchName && (
                          <>
                            <span aria-hidden className="text-gray-300">·</span>
                            <span className="truncate">{row.branchName}</span>
                          </>
                        )}
                        {row.variantLabel && (
                          <>
                            <span aria-hidden className="text-gray-300">·</span>
                            <span className="truncate">{row.variantLabel}</span>
                          </>
                        )}
                      </div>
                      <div className="mt-1 hidden max-[600px]:flex items-center gap-1.5 text-xs text-gray-500">
                        <span className="text-[11px] font-medium uppercase tracking-wide text-gray-400">Trip ID</span>
                        <OrderTripIdCell tripNumber={row.tripNumber} tripId={row.tripId} />
                      </div>
                    </div>
                    <div className="flex flex-wrap items-center justify-end gap-1.5 max-[550px]:hidden">
                      {statusBadge}
                    </div>
                  </div>
                  <div className="grid gap-3 pt-3 border-t border-gray-100 grid-cols-4 max-[600px]:grid-cols-3 max-[400px]:grid-cols-2">
                    <div className="hidden max-[400px]:block min-w-0">
                      <HistoryCardMeta label="Dates">
                        <div className="space-y-2">
                          <div>
                            <div className="text-xs text-gray-500">Order</div>
                            <span className="tabular-nums">{fmt(row.orderDate)}</span>
                          </div>
                          <div>
                            <div className="text-xs text-gray-500">Required</div>
                            <span className="tabular-nums">{fmt(row.requiredDate)}</span>
                          </div>
                        </div>
                      </HistoryCardMeta>
                    </div>
                    <div className="max-[400px]:hidden">
                      <HistoryCardMeta label="Order Date">
                        <span className="tabular-nums">{fmt(row.orderDate)}</span>
                      </HistoryCardMeta>
                    </div>
                    <div className="max-[400px]:hidden">
                      <HistoryCardMeta label="Required Date">
                        <span className="tabular-nums">{fmt(row.requiredDate)}</span>
                      </HistoryCardMeta>
                    </div>
                    <div className="max-[600px]:hidden">
                      <HistoryCardMeta label="Trip ID">
                        <OrderTripIdCell tripNumber={row.tripNumber} tripId={row.tripId} />
                      </HistoryCardMeta>
                    </div>
                    <HistoryCardMeta label="Qty">
                      <span className="font-semibold tabular-nums">{row.quantity.toLocaleString()}</span>
                    </HistoryCardMeta>
                  </div>
                </div>
              );

              return (
                <div
                  key={row.lineId}
                  className={`relative rounded-xl border border-gray-200 bg-white p-4 transition-all ${
                    canOpenDetail
                      ? 'hover:border-red-300 hover:shadow-sm focus-within:border-red-400 focus-within:ring-2 focus-within:ring-red-500/20'
                      : ''
                  }`}
                >
                  {canOpenDetail && (
                    <Link
                      to={`/orders/${row.orderId}`}
                      className="absolute inset-0 z-0 rounded-xl outline-none"
                      aria-label={`Open order ${row.orderNumber}`}
                    />
                  )}
                  {cardInner}
                </div>
              );
            })}
          </div>
        )}
      </CardContent>
      {!loading && rowsMatchingFilters.length > 0 && (
        <TablePagination
          page={tablePage}
          total={sortedRows.length}
          onPageChange={setTablePage}
          className="flex-row items-center justify-between"
        />
      )}
    </Card>
  );
}
