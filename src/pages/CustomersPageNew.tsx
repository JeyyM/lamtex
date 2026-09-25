import React, { useState, useEffect, useMemo } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAppContext } from '@/src/store/AppContext';
import { Card, CardContent, CardHeader, CardTitle } from '@/src/components/ui/Card';
import { Badge } from '@/src/components/ui/Badge';
import { Button } from '@/src/components/ui/Button';
import { TablePagination, TABLE_PAGE_SIZE } from '@/src/components/ui/TablePagination';
import { supabase } from '@/src/lib/supabase';
import { downloadCustomersWorkbook, fetchCustomersExportByIds } from '@/src/lib/customersExport';
import {
  applyDormantStatusLocally,
  isCustomerDormantByLastOrder,
  syncCustomerDormantStatuses,
} from '@/src/lib/customerDormancy';
import { employeeProfilePathFromAgent, formatCurrencyShort } from '@/src/lib/agentAnalytics';
import {
  User,
  Building2,
  Phone,
  Mail,
  MapPin,
  Calendar,
  DollarSign,
  TrendingUp,
  TrendingDown,
  Clock,
  AlertTriangle,
  CheckCircle,
  XCircle,
  Package,
  FileText,
  Search,
  Filter,
  Download,
  Plus,
  Eye,
  Star,
  CreditCard,
  Activity,
  MessageSquare,
  Clipboard,
  X,
  ExternalLink,
  Save,
  Send,
  Loader2,
  ArrowUpDown,
} from 'lucide-react';
import {
  ComposedChart,
  Line,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from 'recharts';

interface CustomerRow {
  id: string;
  customer_code: string | null;
  name: string;
  type: string;
  status: string;
  risk_level: string;
  payment_behavior: string;
  contact_person: string;
  phone: string;
  email: string;
  outstanding_balance: number;
  overdue_amount: number;
  total_purchases_ytd: number;
  order_count: number;
  last_order_date: string | null;
  assigned_agent_id: string | null;
  employees: { employee_id: string; employee_name: string } | null;
}

function AssignedAgentLine({ customer }: { customer: CustomerRow }) {
  if (!customer.assigned_agent_id) {
    return <div className="text-xs text-gray-400 italic mt-0.5">No agent assigned</div>;
  }

  const agentPath = employeeProfilePathFromAgent(
    customer.employees?.employee_id ?? '',
    customer.assigned_agent_id,
  );
  const agentName = customer.employees?.employee_name?.trim() || 'View agent';

  return (
    <div className="relative z-[2] pointer-events-auto text-xs mt-0.5">
      <Link
        to={agentPath}
        className="text-blue-600 hover:text-blue-800 hover:underline font-medium"
      >
        {agentName}
      </Link>
    </div>
  );
}

function CustomerRowLink({
  customerId,
  customerName,
  primary = false,
}: {
  customerId: string;
  customerName: string;
  primary?: boolean;
}) {
  return (
    <Link
      to={`/customers/${customerId}`}
      className="absolute inset-0 z-0 focus:outline-none focus-visible:ring-2 focus-visible:ring-red-500 focus-visible:ring-inset"
      aria-label={primary ? `View ${customerName}` : undefined}
      aria-hidden={primary ? undefined : true}
      tabIndex={primary ? 0 : -1}
    />
  );
}

const customerRowCellContentClass = 'relative z-[1] pointer-events-none';

function CustomerCardMeta({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="min-w-0">
      <div className="text-[11px] font-medium uppercase tracking-wide text-gray-400">{label}</div>
      <div className="mt-0.5 text-sm text-gray-900">{children}</div>
    </div>
  );
}

type CustomerTab = 'all' | 'active' | 'atrisk' | 'dormant';

export function CustomersPage() {
  const { branch, addAuditLog, isExecutiveUser, employeeId } = useAppContext();
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState<CustomerTab>('all');
  const [searchTerm, setSearchTerm] = useState('');
  const [filterType, setFilterType] = useState('');
  const [filterStatus, setFilterStatus] = useState('');
  const [filterRisk, setFilterRisk] = useState('');
  const [filterPayment, setFilterPayment] = useState('');
  const [showFilters, setShowFilters] = useState(false);
  const [sortKey, setSortKey] = useState<string>('name');
  const [sortDir, setSortDir] = useState<'asc' | 'desc'>('asc');
  const [tablePage, setTablePage] = useState(1);
  const [allCustomers, setAllCustomers] = useState<CustomerRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [exportingCustomers, setExportingCustomers] = useState(false);

  // Fetch customers from Supabase whenever branch changes
  useEffect(() => {
    const fetchCustomers = async () => {
      setLoading(true);
      try {
        let query = supabase
          .from('customers')
          .select(`
            id, customer_code, name, type, status, risk_level, payment_behavior,
            contact_person, phone, email,
            outstanding_balance, overdue_amount,
            total_purchases_ytd, order_count, last_order_date,
            assigned_agent_id,
            employees!assigned_agent_id ( employee_id, employee_name ),
            branches!branch_id ( name )
          `)
          .order('name');

        if (branch) {
          // Filter by branch name via the joined branches table
          query = query.eq('branches.name', branch);
        }

        if (!isExecutiveUser && employeeId) {
          query = query.eq('assigned_agent_id', employeeId);
        }

        const { data, error } = await query;
        if (error) throw error;

        // Secondary client-side filter — Supabase foreign-table filters only
        // exclude non-matching rows when the join is not null, so we filter explicitly
        const filtered = (data ?? []).filter(
          (c: any) => !branch || c.branches?.name === branch
        );

        const mapped = filtered.map((c: any) => ({
          id: c.id,
          customer_code: c.customer_code ? String(c.customer_code) : null,
          name: c.name,
          type: c.type ?? '',
          status: c.status ?? 'Active',
          risk_level: c.risk_level ?? 'Low',
          payment_behavior: c.payment_behavior ?? 'Good',
          contact_person: c.contact_person ?? '',
          phone: c.phone ?? '',
          email: c.email ?? '',
          outstanding_balance: Number(c.outstanding_balance ?? 0),
          overdue_amount: Number(c.overdue_amount ?? 0),
          total_purchases_ytd: Number(c.total_purchases_ytd ?? 0),
          order_count: c.order_count ?? 0,
          last_order_date: c.last_order_date ?? null,
          assigned_agent_id: c.assigned_agent_id ?? null,
          employees: c.employees
            ? {
                employee_id: String(c.employees.employee_id ?? ''),
                employee_name: String(c.employees.employee_name ?? ''),
              }
            : null,
        }));

        try {
          await syncCustomerDormantStatuses(mapped);
        } catch (syncErr) {
          console.warn('[Customers] dormant status sync failed', syncErr);
        }

        setAllCustomers(applyDormantStatusLocally(mapped));
      } catch (err) {
        console.error('Failed to fetch customers:', err);
        setAllCustomers([]);
      } finally {
        setLoading(false);
      }
    };

    fetchCustomers();
  }, [branch, isExecutiveUser, employeeId]);

  const filteredCustomers = allCustomers.filter(customer => {
    const matchesSearch =
      customer.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      (customer.customer_code ?? '').toLowerCase().includes(searchTerm.toLowerCase()) ||
      customer.contact_person.toLowerCase().includes(searchTerm.toLowerCase()) ||
      customer.id.toLowerCase().includes(searchTerm.toLowerCase());

    const isDormant = isCustomerDormantByLastOrder(customer.last_order_date);
    const isAtRisk = customer.risk_level === 'High' || customer.overdue_amount > 0;

    const matchesTab =
      activeTab === 'all' ||
      (activeTab === 'active' &&
        !isDormant &&
        customer.status === 'Active' &&
        customer.risk_level === 'Low' &&
        !isAtRisk) ||
      (activeTab === 'atrisk' && !isDormant && isAtRisk) ||
      (activeTab === 'dormant' && isDormant);

    const matchesType    = !filterType    || customer.type             === filterType;
    const matchesStatus  = !filterStatus  || customer.status           === filterStatus;
    const matchesRisk    = !filterRisk    || customer.risk_level        === filterRisk;
    const matchesPayment = !filterPayment || customer.payment_behavior  === filterPayment;

    return matchesSearch && matchesTab && matchesType && matchesStatus && matchesRisk && matchesPayment;
  });

  const activeFilterCount = [filterType, filterStatus, filterRisk, filterPayment].filter(Boolean).length;

  const getTypeStyle = (type: string): string => {
    switch (type) {
      case 'Hardware Store':       return 'bg-blue-100 text-blue-700 border border-blue-200';
      case 'Construction Company': return 'bg-purple-100 text-purple-700 border border-purple-200';
      case 'Contractor':           return 'bg-orange-100 text-orange-700 border border-orange-200';
      case 'Distributor':          return 'bg-green-100 text-green-700 border border-green-200';
      case 'Retailer':             return 'bg-teal-100 text-teal-700 border border-teal-200';
      case 'Wholesaler':           return 'bg-indigo-100 text-indigo-700 border border-indigo-200';
      default:                     return 'bg-gray-100 text-gray-700 border border-gray-200';
    }
  };

  const sortedCustomers = useMemo(
    () =>
      [...filteredCustomers].sort((a, b) => {
        let av: any, bv: any;
        switch (sortKey) {
          case 'name': av = a.name; bv = b.name; break;
          case 'type': av = a.type; bv = b.type; break;
          case 'contact': av = a.contact_person; bv = b.contact_person; break;
          case 'ytd': av = a.total_purchases_ytd; bv = b.total_purchases_ytd; break;
          case 'outstanding': av = a.outstanding_balance; bv = b.outstanding_balance; break;
          case 'risk': av = a.risk_level; bv = b.risk_level; break;
          case 'last_order': av = a.last_order_date ?? ''; bv = b.last_order_date ?? ''; break;
          default: av = a.name; bv = b.name;
        }
        if (av < bv) return sortDir === 'asc' ? -1 : 1;
        if (av > bv) return sortDir === 'asc' ? 1 : -1;
        return 0;
      }),
    [filteredCustomers, sortKey, sortDir],
  );

  const totalListPages = Math.max(1, Math.ceil(sortedCustomers.length / TABLE_PAGE_SIZE) || 1);
  const pagedCustomers = useMemo(() => {
    const p = Math.min(tablePage, totalListPages);
    const start = (p - 1) * TABLE_PAGE_SIZE;
    return sortedCustomers.slice(start, start + TABLE_PAGE_SIZE);
  }, [sortedCustomers, tablePage, totalListPages]);

  useEffect(() => {
    if (tablePage > totalListPages) setTablePage(totalListPages);
  }, [tablePage, totalListPages]);

  useEffect(() => {
    setTablePage(1);
  }, [searchTerm, activeTab, filterType, filterStatus, filterRisk, filterPayment, branch]);

  const handleViewCustomer = (customer: CustomerRow) => {
    addAuditLog('Viewed Customer', 'Customer', `Viewed customer ${customer.name}`);
    navigate(`/customers/${customer.id}`);
  };

  const getRiskBadgeVariant = (level: string) => {
    if (level === 'High') return 'danger';
    if (level === 'Medium') return 'warning';
    return 'success';
  };

  const getPaymentBehaviorBadge = (behavior: string) => {
    if (behavior === 'Good') return 'success';
    if (behavior === 'Watchlist') return 'warning';
    return 'danger';
  };

  const tabCounts = {
    all: allCustomers.length,
    active: allCustomers.filter((c) => {
      const isDormant = isCustomerDormantByLastOrder(c.last_order_date);
      const isAtRisk = c.risk_level === 'High' || c.overdue_amount > 0;
      return !isDormant && c.status === 'Active' && c.risk_level === 'Low' && !isAtRisk;
    }).length,
    atrisk: allCustomers.filter((c) => {
      const isDormant = isCustomerDormantByLastOrder(c.last_order_date);
      const isAtRisk = c.risk_level === 'High' || c.overdue_amount > 0;
      return !isDormant && isAtRisk;
    }).length,
    dormant: allCustomers.filter((c) => isCustomerDormantByLastOrder(c.last_order_date)).length,
  };

  const handleExportCustomers = async () => {
    if (exportingCustomers || loading || sortedCustomers.length === 0) return;
    setExportingCustomers(true);
    try {
      const rows = await fetchCustomersExportByIds(sortedCustomers.map((c) => c.id));
      await downloadCustomersWorkbook(branch ?? 'All branches', rows);
      addAuditLog(
        'Exported customers workbook',
        'Customer',
        `${rows.length} customer${rows.length !== 1 ? 's' : ''} (${branch ?? 'All branches'})`,
      );
    } catch (err) {
      window.alert(err instanceof Error ? err.message : 'Export failed.');
    } finally {
      setExportingCustomers(false);
    }
  };

  const exportToolbarButtonClass =
    'gap-2 shrink-0 max-[450px]:px-2.5 max-[450px]:gap-0';

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Customers</h1>
          <p className="text-sm text-gray-500 mt-1">Manage customer relationships and track sales performance</p>
        </div>
        <Button variant="primary" className="gap-2 w-max flex-shrink-0 ml-4" onClick={() => navigate('/customers/new')}>
          <Plus className="w-4 h-4" />
          Add Customer
        </Button>
      </div>

      {/* Tabs — 2×2 grid at ≤600px; single row from 601px+ */}
      <div className="border-b border-gray-200">
        <nav className="grid grid-cols-2 gap-x-3 gap-y-1 min-[601px]:flex min-[601px]:flex-nowrap min-[601px]:gap-6">
          {[
            { key: 'all', label: 'All Customers', icon: Building2 },
            { key: 'active', label: 'Active & Healthy', icon: CheckCircle },
            { key: 'atrisk', label: 'At Risk', icon: AlertTriangle },
            { key: 'dormant', label: 'Dormant', icon: Clock },
          ].map(({ key, label, icon: Icon }) => (
            <button
              key={key}
              onClick={() => setActiveTab(key as CustomerTab)}
              className={`flex items-center justify-center gap-2 px-1 py-3 border-b-2 text-sm font-medium transition-colors min-[601px]:justify-start ${
                activeTab === key
                  ? 'border-red-600 text-red-600'
                  : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
              }`}
            >
              <Icon className="w-4 h-4 shrink-0" />
              <span className="truncate">{label}</span>
              <span className={`px-2 py-0.5 rounded-full text-xs shrink-0 ${
                activeTab === key ? 'bg-red-100 text-red-700' : 'bg-gray-100 text-gray-600'
              }`}>
                {tabCounts[key as keyof typeof tabCounts]}
              </span>
            </button>
          ))}
        </nav>
      </div>

      {/* Search and Filters */}
      <Card>
        <CardHeader>
          <div className="flex flex-wrap items-center gap-x-3 gap-y-3 max-[400px]:grid max-[400px]:grid-cols-[minmax(0,1fr)_auto] max-[400px]:gap-x-2 max-[400px]:gap-y-3">
            <div className="relative flex-1 min-w-[200px] max-[400px]:min-w-0 max-[400px]:col-start-1 max-[400px]:row-start-1">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
              <input
                type="text"
                placeholder="Search by name, contact person, or ID..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg text-sm focus:border-red-500 focus:ring-1 focus:ring-red-500 outline-none"
              />
            </div>
            <Button
              variant="outline"
              size="sm"
              className={`${exportToolbarButtonClass} hidden max-[400px]:inline-flex max-[400px]:col-start-2 max-[400px]:row-start-1`}
              aria-label={exportingCustomers ? 'Exporting customers' : 'Export customers'}
              disabled={exportingCustomers || loading || sortedCustomers.length === 0}
              onClick={handleExportCustomers}
            >
              {exportingCustomers ? (
                <Loader2 className="w-4 h-4 animate-spin" aria-hidden />
              ) : (
                <Download className="w-4 h-4" />
              )}
              <span className="max-[450px]:sr-only">
                {exportingCustomers ? 'Exporting…' : 'Export'}
              </span>
            </Button>
            <div className="flex flex-wrap items-center gap-2 shrink-0 max-[400px]:col-span-2 max-[400px]:row-start-2 max-[400px]:w-full">
              <div className="relative min-w-[10.5rem]">
                <ArrowUpDown className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400 pointer-events-none" />
                <select
                  aria-label="Sort customers by"
                  value={sortKey}
                  onChange={(e) => setSortKey(e.target.value)}
                  className="w-full min-w-[10.5rem] pl-9 pr-3 py-2 text-sm text-gray-900 border border-gray-300 rounded-lg bg-white focus:outline-none focus:ring-2 focus:ring-red-500"
                >
                  <option value="name">Customer</option>
                  <option value="type">Type</option>
                  <option value="contact">Contact</option>
                  <option value="ytd">YTD Sales</option>
                  <option value="outstanding">Outstanding</option>
                  <option value="risk">Risk</option>
                  <option value="last_order">Last Order</option>
                </select>
              </div>
              <select
                aria-label="Sort direction"
                value={sortDir}
                onChange={(e) => setSortDir(e.target.value as 'asc' | 'desc')}
                className="text-sm text-gray-900 border border-gray-300 rounded-lg px-3 py-2 bg-white focus:outline-none focus:ring-2 focus:ring-red-500 shrink-0"
              >
                <option value="asc">Ascending</option>
                <option value="desc">Descending</option>
              </select>
              <Button
                variant="outline"
                size="sm"
                className={`${exportToolbarButtonClass} max-[400px]:hidden`}
                aria-label={exportingCustomers ? 'Exporting customers' : 'Export customers'}
                disabled={exportingCustomers || loading || sortedCustomers.length === 0}
                onClick={handleExportCustomers}
              >
                {exportingCustomers ? (
                  <Loader2 className="w-4 h-4 animate-spin" aria-hidden />
                ) : (
                  <Download className="w-4 h-4" />
                )}
                <span className="max-[450px]:sr-only">
                  {exportingCustomers ? 'Exporting…' : 'Export'}
                </span>
              </Button>
              <Button
                variant={activeFilterCount > 0 ? 'primary' : 'outline'}
                size="sm"
                className="gap-2 shrink-0 max-[450px]:px-2.5 max-[450px]:gap-1"
                aria-label={
                  activeFilterCount > 0
                    ? `Filters, ${activeFilterCount} active`
                    : 'Filters'
                }
                onClick={() => setShowFilters(v => !v)}
              >
                <Filter className="w-4 h-4" />
                <span className="max-[450px]:hidden">Filters</span>
                {activeFilterCount > 0 && (
                  <span className="bg-white text-red-600 rounded-full text-xs px-1.5 font-bold leading-none py-0.5">
                    {activeFilterCount}
                  </span>
                )}
              </Button>
            </div>
          </div>

          {/* Expanded filter row */}
          {showFilters && (
            <div className="mt-3 pt-3 border-t border-gray-100 grid grid-cols-2 md:grid-cols-4 gap-3">
              {/* Type */}
              <div>
                <label className="block text-xs font-medium text-gray-500 mb-1">Type</label>
                <select
                  value={filterType}
                  onChange={(e) => setFilterType(e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:border-red-500 focus:ring-1 focus:ring-red-500 outline-none"
                >
                  <option value="">All Types</option>
                  <option value="Hardware Store">Hardware Store</option>
                  <option value="Construction Company">Construction Company</option>
                  <option value="Contractor">Contractor</option>
                  <option value="Distributor">Distributor</option>
                </select>
              </div>

              {/* Status */}
              <div>
                <label className="block text-xs font-medium text-gray-500 mb-1">Status</label>
                <select
                  value={filterStatus}
                  onChange={(e) => setFilterStatus(e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:border-red-500 focus:ring-1 focus:ring-red-500 outline-none"
                >
                  <option value="">All Statuses</option>
                  <option value="Active">Active</option>
                  <option value="Inactive">Inactive</option>
                  <option value="Suspended">Suspended</option>
                  <option value="Dormant">Dormant</option>
                </select>
              </div>

              {/* Risk Level */}
              <div>
                <label className="block text-xs font-medium text-gray-500 mb-1">Risk Level</label>
                <select
                  value={filterRisk}
                  onChange={(e) => setFilterRisk(e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:border-red-500 focus:ring-1 focus:ring-red-500 outline-none"
                >
                  <option value="">All Risk Levels</option>
                  <option value="Low">Low</option>
                  <option value="Medium">Medium</option>
                  <option value="High">High</option>
                </select>
              </div>

              {/* Payment Behavior */}
              <div>
                <label className="block text-xs font-medium text-gray-500 mb-1">Payment Behavior</label>
                <select
                  value={filterPayment}
                  onChange={(e) => setFilterPayment(e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:border-red-500 focus:ring-1 focus:ring-red-500 outline-none"
                >
                  <option value="">All Behaviors</option>
                  <option value="Good">Good</option>
                  <option value="Watchlist">Watchlist</option>
                  <option value="Bad">Bad</option>
                </select>
              </div>

              {/* Clear button */}
              {activeFilterCount > 0 && (
                <div className="col-span-2 md:col-span-4 flex justify-end">
                  <button
                    onClick={() => { setFilterType(''); setFilterStatus(''); setFilterRisk(''); setFilterPayment(''); }}
                    className="text-xs text-red-600 hover:text-red-800 flex items-center gap-1"
                  >
                    <X className="w-3 h-3" /> Clear all filters
                  </button>
                </div>
              )}
            </div>
          )}
        </CardHeader>
        <CardContent className="p-4">
          {loading ? (
            <div className="flex items-center justify-center py-16 gap-3 text-gray-500">
              <Loader2 className="w-5 h-5 animate-spin" />
              <span className="text-sm">Loading customers…</span>
            </div>
          ) : filteredCustomers.length === 0 ? (
            <div className="px-4 py-12 text-center text-gray-500">
              <Building2 className="w-12 h-12 mx-auto mb-3 text-gray-400" />
              <p className="font-medium">No customers found</p>
              <p className="text-sm mt-1">Try adjusting your search or filters</p>
            </div>
          ) : (
            <>
              <div className="space-y-3">
                {pagedCustomers.map((customer) => (
                  <div
                    key={customer.id}
                    className="relative rounded-xl border border-gray-200 bg-white p-4 transition-all hover:border-red-300 hover:shadow-sm"
                  >
                    <CustomerRowLink customerId={customer.id} customerName={customer.name} primary />
                    <div className="space-y-3">
                      <div className="flex flex-row items-start justify-between gap-3">
                        <div className="min-w-0 flex-1">
                          <div className={`${customerRowCellContentClass} flex items-start gap-2 min-w-0`}>
                            <Building2 className="w-4 h-4 text-gray-400 shrink-0 mt-0.5" />
                            <div className="min-w-0 flex-1">
                              <div className="flex min-w-0 flex-col min-[601px]:flex-row min-[601px]:flex-wrap min-[601px]:items-center gap-x-2 gap-y-1">
                                <span className="font-semibold text-gray-900 break-words">{customer.name}</span>
                                {customer.type ? (
                                  <span className={`inline-flex w-fit px-2.5 py-0.5 rounded-full text-xs font-semibold leading-tight ${getTypeStyle(customer.type)}`}>
                                    {customer.type}
                                  </span>
                                ) : null}
                              </div>
                              <div className="mt-0.5 flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs text-gray-500">
                                {customer.customer_code ? (
                                  <span className="font-mono tracking-tight">{customer.customer_code}</span>
                                ) : null}
                                {customer.customer_code && (customer.contact_person || customer.phone) ? (
                                  <span aria-hidden className="text-gray-300">·</span>
                                ) : null}
                                {customer.contact_person ? (
                                  <span className="truncate">{customer.contact_person}</span>
                                ) : null}
                                {customer.contact_person && customer.phone ? (
                                  <span aria-hidden className="text-gray-300">·</span>
                                ) : null}
                                {customer.phone ? <span className="truncate">{customer.phone}</span> : null}
                              </div>
                            </div>
                          </div>
                          <div className="pl-6">
                            <AssignedAgentLine customer={customer} />
                          </div>
                        </div>
                        <div className={`${customerRowCellContentClass} shrink-0 flex flex-col items-end gap-1.5`}>
                          <Badge variant={getRiskBadgeVariant(customer.risk_level)}>
                            {customer.risk_level}
                          </Badge>
                          {customer.overdue_amount > 0 && (
                            <Badge variant="danger">Overdue</Badge>
                          )}
                        </div>
                      </div>
                      <div className={`${customerRowCellContentClass} grid gap-3 pt-3 border-t border-gray-100 grid-cols-3`}>
                        <CustomerCardMeta label="YTD Sales">
                          <span className="tabular-nums">{formatCurrencyShort(customer.total_purchases_ytd)}</span>
                          <span className="block text-xs text-gray-500 font-normal">
                            {customer.order_count} order{customer.order_count !== 1 ? 's' : ''}
                          </span>
                        </CustomerCardMeta>
                        <CustomerCardMeta label="Outstanding">
                          <span className={`tabular-nums ${customer.overdue_amount > 0 ? 'text-red-600 font-medium' : ''}`}>
                            {formatCurrencyShort(customer.outstanding_balance)}
                          </span>
                          {customer.overdue_amount > 0 && (
                            <span className="block text-xs text-red-600 font-normal">
                              {formatCurrencyShort(customer.overdue_amount)} overdue
                            </span>
                          )}
                        </CustomerCardMeta>
                        <CustomerCardMeta label="Last Order">
                          <span className="tabular-nums">{customer.last_order_date || 'Never'}</span>
                        </CustomerCardMeta>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
              <TablePagination
                page={tablePage}
                total={sortedCustomers.length}
                onPageChange={setTablePage}
              />
            </>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
