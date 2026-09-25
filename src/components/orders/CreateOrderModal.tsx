import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAppContext } from '@/src/store/AppContext';
import { useOrderPermissions } from '@/src/lib/permissions/orderPermissions';
import { orderCatalogBranch } from '@/src/lib/inventoryAccess';
import { Button } from '@/src/components/ui/Button';
import { Badge } from '@/src/components/ui/Badge';
import { Card, CardContent, CardHeader, CardTitle } from '@/src/components/ui/Card';
import { supabase } from '@/src/lib/supabase';
import { deriveOrderDueDateForPersistence } from '@/src/lib/financeData';
import type { OrderUrgency, DeliveryType } from '@/src/types/orders';
import {
  X,
  Plus,
  Trash2,
  ShoppingCart,
  Calendar,
  Package,
  AlertCircle,
  Search,
  Minus,
  ChevronDown,
  Check,
  ArrowUp,
  User,
  MapPin,
  Phone,
} from 'lucide-react';
import { PortalModalOverlay } from '@/src/components/ui/PortalModalOverlay';

// ── DB Types ──────────────────────────────────────────────────────────────────

interface DBBulkDiscount { min_qty: number; max_qty: number | null; discount_percent: number; }
interface DBVariant { id: string; size: string; description: string | null; unit_price: number; stock: number; bulk_discounts: DBBulkDiscount[]; }
interface DBProduct { id: string; name: string; category_id: string; image_url: string | null; variants: DBVariant[]; }
interface DBCategory { id: string; name: string; image_url: string | null; }

const ORDER_URGENCY_OPTIONS: OrderUrgency[] = ['Low', 'Medium', 'High', 'Critical'];

interface CreateOrderModalProps {
  customerId?: string;
  customerName?: string;
  onClose: () => void;
  onSuccess: () => void;
}

interface OrderItem {
  productId: string;
  variantId: string;
  productName: string;
  variantSize: string;
  variantDescription: string;
  quantity: number;
  price: number;
  originalPrice: number;
  negotiatedPrice: number; // Price set by agent (can be custom)
  discounts: Array<{ name: string; percentage: number }>; // Applied discounts
  subtotal: number;
  stockAvailable: number;
}

export function CreateOrderModal({ customerId: initialCustomerId, customerName: initialCustomerName, onClose, onSuccess }: CreateOrderModalProps) {
  const navigate = useNavigate();
  const { branch, employeeId, employeeName, addAuditLog } = useAppContext();
  const orderPerms = useOrderPermissions();
  const canPickAgent = orderPerms.agentBranchSelection;
  const catalogBranch = orderCatalogBranch(branch, branch);

  // Customers fetched from Supabase
  const [allCustomers, setAllCustomers] = useState<{ id: string; name: string; email: string | null; phone: string | null; address: string | null; contact_person: string | null }[]>([]);
  // Agents fetched from Supabase
  const [allAgents, setAllAgents] = useState<{ id: string; employee_name: string; employee_id: string }[]>([]);
  const [selectedAgentId, setSelectedAgentId] = useState<string>('');
  const [selectedAgentName, setSelectedAgentName] = useState<string>('');

  useEffect(() => {
    const fetchData = async () => {
      const { data: branchData } = await supabase
        .from('branches')
        .select('id')
        .eq('name', branch)
        .single();
      if (!branchData) return;
      const customersPromise = supabase
        .from('customers')
        .select('id, name, email, phone, address, contact_person')
        .eq('branch_id', branchData.id)
        .order('name');
      const agentsPromise = canPickAgent
        ? supabase
            .from('employees')
            .select('id, employee_name, employee_id')
            .eq('branch_id', branchData.id)
            .eq('role', 'Sales Agent')
            .eq('status', 'active')
            .order('employee_name')
        : Promise.resolve({ data: [] as { id: string; employee_name: string; employee_id: string }[] });
      const [{ data: customers }, { data: agents }] = await Promise.all([customersPromise, agentsPromise]);
      setAllCustomers(customers ?? []);
      setAllAgents(agents ?? []);
    };
    fetchData();
  }, [branch, canPickAgent]);

  useEffect(() => {
    if (canPickAgent) return;
    if (!employeeId) return;
    setSelectedAgentId(employeeId);
    setSelectedAgentName(employeeName);
  }, [canPickAgent, employeeId, employeeName]);
  
  // Customer selection state
  const [selectedCustomerId, setSelectedCustomerId] = useState<string>(initialCustomerId || '');
  const [selectedCustomerName, setSelectedCustomerName] = useState<string>(initialCustomerName || '');
  const [customerSearchQuery, setCustomerSearchQuery] = useState('');
  const [showCustomerDropdown, setShowCustomerDropdown] = useState(false);
  
  // Order state
  const [orderItems, setOrderItems] = useState<OrderItem[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedProduct, setSelectedProduct] = useState<DBProduct | null>(null);
  const [selectedVariant, setSelectedVariant] = useState<DBVariant | null>(null);
  /** Digits only; empty allowed while typing. Validated in addItemFromVariant. */
  const [variantQtyInput, setVariantQtyInput] = useState('1');
  /** Free text while typing; empty allowed. */
  const [variantPriceInput, setVariantPriceInput] = useState('0');
  const [variantDiscounts, setVariantDiscounts] = useState<Array<{ name: string; percentage: string }>>([]);
  const [editingItemIndex, setEditingItemIndex] = useState<number | null>(null);
  const [deliveryDate, setDeliveryDate] = useState('');
  const [deliveryAddress, setDeliveryAddress] = useState('');

  // Product browsing state
  const [categories, setCategories] = useState<DBCategory[]>([]);
  const [categoriesLoading, setCategoriesLoading] = useState(true);
  const [categoryProducts, setCategoryProducts] = useState<DBProduct[]>([]);
  const [productsLoading, setProductsLoading] = useState(false);
  const [selectedCategory, setSelectedCategory] = useState<DBCategory | null>(null);
  // Cache: productId -> DBProduct so editOrderItem can look up across categories
  const [productCache, setProductCache] = useState<Record<string, DBProduct>>({});
  const [contactPerson, setContactPerson] = useState('');
  const [contactPhone, setContactPhone] = useState('');
  const [notes, setNotes] = useState('');
  const [orderUrgency, setOrderUrgency] = useState<OrderUrgency>('Medium');
  const [isSubmitting, setIsSubmitting] = useState(false);
  
  // Filter customers based on search
  const filteredCustomers = customerSearchQuery.trim() === ''
    ? allCustomers.slice(0, 10)
    : allCustomers.filter(customer =>
        customer.name.toLowerCase().includes(customerSearchQuery.toLowerCase()) ||
        customer.email?.toLowerCase().includes(customerSearchQuery.toLowerCase()) ||
        customer.contact_person?.toLowerCase().includes(customerSearchQuery.toLowerCase())
      ).slice(0, 10);
  
  // Select customer handler
  const handleSelectCustomer = (customer: typeof allCustomers[0]) => {
    setSelectedCustomerId(customer.id);
    setSelectedCustomerName(customer.name);
    setDeliveryAddress(customer.address || '');
    setContactPerson(customer.contact_person || customer.name);
    setContactPhone(customer.phone || '');
    setShowCustomerDropdown(false);
    setCustomerSearchQuery('');
  };

  // Fetch categories for this branch on mount
  useEffect(() => {
    const fetchCategories = async () => {
      setCategoriesLoading(true);
      let cq = supabase
        .from('product_categories')
        .select('id, name, image_url')
        .eq('is_active', true);
      const b = catalogBranch ?? '';
      if (b) {
        cq = cq.or(`branch.eq.${b},branch.is.null`);
      }
      const { data } = await cq.order('sort_order');
      setCategories(data ?? []);
      setCategoriesLoading(false);
    };
    fetchCategories();
  }, [catalogBranch]);

  // Fetch products + variants when a category is selected
  const handleSelectCategory = async (cat: DBCategory) => {
    setSelectedCategory(cat);
    setProductsLoading(true);
    setCategoryProducts([]);

    // Get branch id for stock lookup
    const { data: branchRow } = await supabase
      .from('branches').select('id').eq('name', branch).single();

    const b = catalogBranch ?? '';
    let pQuery = supabase
      .from('products')
      .select('id, name, image_url, product_variants(id, size, description, unit_price, total_stock, is_hidden, product_bulk_discounts(min_qty, max_qty, discount_percent, is_active))')
      .eq('category_id', cat.id)
      .eq('status', 'Active');
    if (b) {
      pQuery = pQuery.or(`branch.eq.${b},branch.is.null`);
    }
    const { data: productsData } = await pQuery.order('name');

    if (!productsData) { setProductsLoading(false); return; }

    // Fetch branch-specific stock for all variants at once
    const allVariantIds = productsData.flatMap((p: any) => p.product_variants?.map((v: any) => v.id) ?? []);
    const stockMap: Record<string, number> = {};
    if (allVariantIds.length > 0 && branchRow) {
      const { data: stockData } = await supabase
        .from('product_variant_stock')
        .select('variant_id, quantity')
        .eq('branch_id', branchRow.id)
        .in('variant_id', allVariantIds);
      (stockData ?? []).forEach((s: any) => { stockMap[s.variant_id] = s.quantity; });
    }

    const mapped: DBProduct[] = productsData
      .map((p: any) => ({
        id: p.id,
        name: p.name,
        category_id: cat.id,
        image_url: p.image_url ?? null,
        variants: (p.product_variants ?? [])
          .filter((v: any) => v.is_hidden !== true)
          .map((v: any) => ({
        id: v.id,
        size: v.size,
        description: v.description ?? null,
        unit_price: Number(v.unit_price ?? 0),
        stock: stockMap[v.id] ?? v.total_stock ?? 0,
        bulk_discounts: (v.product_bulk_discounts ?? [])
          .filter((d: any) => d.is_active)
          .map((d: any) => ({ min_qty: d.min_qty, max_qty: d.max_qty, discount_percent: Number(d.discount_percent) })),
      })),
    }))
      .filter((p) => p.variants.length > 0);

    setCategoryProducts(mapped);
    // Add to cache
    setProductCache(prev => {
      const next = { ...prev };
      mapped.forEach(p => { next[p.id] = p; });
      return next;
    });
    setProductsLoading(false);
  };

  // Search across all categories (use categoryProducts if a category is open, otherwise empty)
  const filteredProducts = searchQuery.trim() === ''
    ? categoryProducts
    : categoryProducts.filter(p =>
        p.name.toLowerCase().includes(searchQuery.toLowerCase())
      );

  /** For subtotal / discount preview; empty input → 0. */
  const qtyForPreview = () => {
    const t = variantQtyInput.trim();
    if (t === '') return 0;
    const n = parseInt(t, 10);
    return Number.isFinite(n) && n >= 0 ? n : 0;
  };

  /** Price preview; empty while typing → 0 for totals only. */
  const priceForPreview = () => {
    const t = variantPriceInput.trim();
    if (t === '') return 0;
    const n = parseFloat(t);
    return Number.isFinite(n) && n >= 0 ? n : 0;
  };

  const parseStepQty = () => {
    const t = variantQtyInput.trim();
    if (t === '') return 1;
    const n = parseInt(t, 10);
    if (!Number.isFinite(n) || n < 1) return 1;
    return n;
  };

  const discountPctPreview = (raw: string) => {
    const t = raw.trim();
    if (t === '') return 0;
    const n = parseFloat(t);
    return Number.isFinite(n) ? Math.max(0, Math.min(100, n)) : 0;
  };

  const addItemFromVariant = (product: DBProduct, variant: DBVariant) => {
    const raw = variantQtyInput.trim();
    if (raw === '') {
      alert('Enter a quantity.');
      return;
    }
    const quantity = parseInt(raw, 10);
    if (!Number.isFinite(quantity) || quantity < 1) {
      alert('Enter a valid whole number (at least 1).');
      return;
    }

    const priceRaw = variantPriceInput.trim();
    if (priceRaw === '') {
      alert('Enter a price per unit.');
      return;
    }
    const unitPrice = parseFloat(priceRaw);
    if (!Number.isFinite(unitPrice) || unitPrice < 0) {
      alert('Enter a valid price per unit.');
      return;
    }

    const parsedDiscounts: Array<{ name: string; percentage: number }> = [];
    for (let i = 0; i < variantDiscounts.length; i++) {
      const d = variantDiscounts[i]!;
      const praw = d.percentage.trim();
      if (praw === '') {
        parsedDiscounts.push({ name: d.name, percentage: 0 });
        continue;
      }
      const pct = parseFloat(praw);
      if (!Number.isFinite(pct) || pct < 0 || pct > 100) {
        alert(
          `Discount "${d.name.trim() || `#${i + 1}`}": enter a valid percentage between 0 and 100, or clear the field.`,
        );
        return;
      }
      parsedDiscounts.push({ name: d.name, percentage: pct });
    }
    const discountsForItem = parsedDiscounts.filter((d) => d.name.trim() !== '' || d.percentage > 0);

    const finalPrice = discountsForItem.reduce((currentPrice, discount) => {
      return currentPrice * (1 - discount.percentage / 100);
    }, unitPrice);

    const itemData: OrderItem = {
      productId: product.id,
      variantId: variant.id,
      productName: product.name,
      variantSize: variant.size,
      variantDescription: variant.description,
      quantity,
      price: variant.unit_price,
      originalPrice: variant.unit_price,
      negotiatedPrice: unitPrice, // Agent-set price
      discounts: [...discountsForItem],
      subtotal: finalPrice * quantity,
      stockAvailable: variant.stock,
    };
    
    if (editingItemIndex !== null) {
      // Update existing item
      const newItems = [...orderItems];
      newItems[editingItemIndex] = itemData;
      setOrderItems(newItems);
      setEditingItemIndex(null);
    } else {
      // Check if item already exists — if so, reopen it for editing
      const existingIndex = orderItems.findIndex(
        item => item.productId === product.id && item.variantId === variant.id
      );

      if (existingIndex >= 0) {
        // Reopen the existing item in the edit modal instead of stacking
        const existing = orderItems[existingIndex];
        setVariantQtyInput(String(existing.quantity));
        setVariantPriceInput(String(existing.negotiatedPrice));
        setVariantDiscounts(
          existing.discounts.map((d) => ({
            name: d.name,
            percentage: d.percentage === 0 ? '' : String(d.percentage),
          })),
        );
        setEditingItemIndex(existingIndex);
        // Keep selectedProduct & selectedVariant open (already set by the caller)
        return;
      } else {
        // Add new item
        setOrderItems([...orderItems, itemData]);
      }
    }

    // Close product detail modal and reset
    setSelectedProduct(null);
    setSelectedVariant(null);
    setVariantQtyInput('1');
    setVariantPriceInput('0');
    setVariantDiscounts([]);
  };

  const addDiscount = () => {
    setVariantDiscounts([...variantDiscounts, { name: '', percentage: '' }]);
  };

  const updateDiscount = (index: number, field: 'name' | 'percentage', value: string) => {
    const newDiscounts = [...variantDiscounts];
    const row = newDiscounts[index];
    if (!row) return;
    if (field === 'name') {
      newDiscounts[index] = { ...row, name: value };
    } else if (value === '') {
      newDiscounts[index] = { ...row, percentage: '' };
    } else if (/^\d*\.?\d*$/.test(value)) {
      newDiscounts[index] = { ...row, percentage: value };
    }
    setVariantDiscounts(newDiscounts);
  };

  const removeDiscount = (index: number) => {
    setVariantDiscounts(variantDiscounts.filter((_, i) => i !== index));
  };

  const calculateTotalDiscount = () => {
    // Calculate effective discount percentage from cascading discounts
    const subtotal = priceForPreview() * qtyForPreview();
    if (subtotal === 0) return 0;
    
    const finalPrice = variantDiscounts.reduce((currentPrice, discount) => {
      return currentPrice * (1 - discountPctPreview(discount.percentage) / 100);
    }, subtotal);
    
    const totalDiscountAmount = subtotal - finalPrice;
    return (totalDiscountAmount / subtotal) * 100;
  };

  const calculateFinalPrice = () => {
    const subtotal = priceForPreview() * qtyForPreview();
    // Apply discounts multiplicatively (cascading)
    return variantDiscounts.reduce((currentPrice, discount) => {
      return currentPrice * (1 - discountPctPreview(discount.percentage) / 100);
    }, subtotal);
  };

  const updateQuantity = (index: number, newQuantity: number) => {
    if (newQuantity <= 0) {
      removeItem(index);
      return;
    }

    const newItems = [...orderItems];
    newItems[index].quantity = newQuantity;
    newItems[index].subtotal = newQuantity * newItems[index].negotiatedPrice;
    setOrderItems(newItems);
  };

  const removeItem = (index: number) => {
    setOrderItems(orderItems.filter((_, i) => i !== index));
  };

  const editOrderItem = (index: number) => {
    const item = orderItems[index];
    const product = productCache[item.productId];
    if (!product) return;
    const variant = product.variants.find(v => v.id === item.variantId);
    if (!variant) return;
    setSelectedProduct(product);
    setSelectedVariant(variant);
    setVariantQtyInput(String(item.quantity));
    setVariantPriceInput(String(item.negotiatedPrice));
    setVariantDiscounts(
      item.discounts.map((d) => ({
        name: d.name,
        percentage: d.percentage === 0 ? '' : String(d.percentage),
      })),
    );
    setEditingItemIndex(index);
  };

  const calculateTotal = () => {
    return orderItems.reduce((sum, item) => sum + item.subtotal, 0);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!selectedCustomerId || !selectedCustomerName) {
      alert('Please select a customer for this order');
      return;
    }
    if (orderItems.length === 0) {
      alert('Please add at least one item to the order');
      return;
    }
    if (!deliveryDate) {
      alert('Please select a delivery date');
      return;
    }

    setIsSubmitting(true);
    try {
      // Resolve branch_id
      const { data: branchData } = await supabase
        .from('branches')
        .select('id')
        .eq('name', branch)
        .single();

      // Generate order number
      const orderNumber = `ORD-${Date.now().toString(36).toUpperCase()}`;
      const subtotal = calculateTotal();

      const orderDateStr = new Date().toISOString().split('T')[0];

      const { data: createCustRow } = await supabase
        .from('customers')
        .select('payment_terms')
        .eq('id', selectedCustomerId)
        .maybeSingle();
      const createCustomerTerms =
        typeof createCustRow?.payment_terms === 'string'
          ? createCustRow.payment_terms.trim() || null
          : null;
      const initialDueDate = deriveOrderDueDateForPersistence({
        order_date: orderDateStr,
        actual_delivery: null,
        payment_terms: null,
        customer_payment_terms: createCustomerTerms,
      });

      // Insert order
      const { data: newOrder, error: orderError } = await supabase
        .from('orders')
        .insert({
          order_number:     orderNumber,
          customer_id:      selectedCustomerId,
          customer_name:    selectedCustomerName,
          agent_id:         selectedAgentId || null,
          agent_name:       selectedAgentName || null,
          branch_id:        branchData?.id ?? null,
          order_date:       orderDateStr,
          required_date:    deliveryDate,
          estimated_delivery: deliveryDate,
          delivery_address: deliveryAddress || null,
          delivery_type: 'Truck' as DeliveryType,
          status:           'Draft',
          payment_status:   'Unbilled',
          subtotal,
          total_amount:     subtotal,
          urgency:          orderUrgency,
          due_date:         initialDueDate,
        })
        .select('id')
        .single();

      if (orderError) throw orderError;

      // Insert line items
      const lineItems = orderItems.map((item) => {
        const gross = item.negotiatedPrice * item.quantity;
        const discountAmount = Math.max(0, gross - item.subtotal);
        const discountPercent =
          gross > 0 ? ((gross - item.subtotal) / gross) * 100 : 0;
        const breakdown =
          item.discounts && item.discounts.length > 0
            ? item.discounts.map((d) => ({ name: d.name, percentage: d.percentage }))
            : null;
        return {
          order_id: newOrder.id,
          variant_id: item.variantId || null,
          product_name: item.productName,
          variant_description: item.variantSize,
          quantity: item.quantity,
          unit_price: item.price,
          original_price: item.originalPrice,
          negotiated_price: item.negotiatedPrice,
          discount_percent: discountPercent,
          discount_amount: discountAmount,
          discounts_breakdown: breakdown,
          line_total: item.subtotal,
          available_stock: item.stockAvailable,
          stock_hint:
            item.stockAvailable >= item.quantity
              ? 'Available'
              : item.stockAvailable > 0
                ? 'Partial'
                : 'Not Available',
        };
      });

      const { error: itemsError } = await supabase
        .from('order_line_items')
        .insert(lineItems);

      if (itemsError) throw itemsError;

      addAuditLog(
        'Order Created (draft)',
        'Order',
        `Created order ${orderNumber} for ${selectedCustomerName} with ${orderItems.length} items as draft — open detail to submit for approval`
      );

      onSuccess();
      onClose();
      navigate(`/orders/${newOrder.id}`);
    } catch (err: any) {
      alert(`Failed to create order: ${err.message ?? 'Unknown error'}`);
    } finally {
      setIsSubmitting(false);
    }
  };

  // Get minimum date (today)
  const today = new Date().toISOString().split('T')[0];

  return (
    <PortalModalOverlay open onClose={onClose} zIndex={50}>
      <div 
        className="bg-white w-full h-full max-h-screen overflow-hidden flex flex-col relative lg:rounded-lg lg:h-auto lg:max-w-5xl lg:max-h-[90vh]"
      >
        {/* Header */}
        <div className="px-4 md:px-6 py-4 border-b border-gray-200 flex items-center justify-between">
          <div>
            <h2 className="text-lg sm:text-xl font-bold text-gray-900 flex items-center gap-2">
              <ShoppingCart className="w-6 h-6 text-red-600" />
              Create Order
            </h2>
            <p className="text-sm text-gray-500 mt-1">
              {selectedCustomerName ? `Customer: ${selectedCustomerName}` : 'Select a customer to begin'}
            </p>
          </div>
          <button
            onClick={onClose}
            className="text-gray-400 hover:text-gray-600 transition-colors"
          >
            <X className="w-6 h-6" />
          </button>
        </div>

        {/* Content */}
        <div className="flex-1 min-h-0 overflow-y-auto overscroll-contain p-4 md:p-6">
          <form onSubmit={handleSubmit} className="space-y-6">
            {/* Branch & agent — locked for non-executives */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2 text-base">
                    <MapPin className="w-5 h-5" />
                    Branch
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  {canPickAgent ? (
                    <p className="text-sm text-gray-600">
                      Using topbar branch: <span className="font-semibold text-gray-900">{branch || '—'}</span>
                    </p>
                  ) : (
                    <div className="w-full px-3 py-2.5 border border-gray-200 rounded-lg bg-gray-50 text-sm font-medium text-gray-900">
                      {branch || '—'}
                    </div>
                  )}
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2 text-base">
                    <User className="w-5 h-5" />
                    {canPickAgent ? 'Assign Agent' : 'Assigned Agent'}
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  {canPickAgent ? (
                    <select
                      value={selectedAgentId}
                      onChange={(e) => {
                        const agent = allAgents.find(a => a.id === e.target.value);
                        setSelectedAgentId(e.target.value);
                        setSelectedAgentName(agent?.employee_name ?? '');
                      }}
                      className="w-full px-3 py-2.5 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-red-500 text-sm bg-white"
                    >
                      <option value="">— No agent assigned —</option>
                      {allAgents.map(a => (
                        <option key={a.id} value={a.id}>{a.employee_name} ({a.employee_id})</option>
                      ))}
                    </select>
                  ) : (
                    <div className="w-full px-3 py-2.5 border border-gray-200 rounded-lg bg-gray-50 text-sm font-medium text-gray-900">
                      {selectedAgentName || employeeName || '—'}
                    </div>
                  )}
                </CardContent>
              </Card>
            </div>

            {/* Customer Selection - Only show if no customer pre-selected */}
            {!initialCustomerId && (
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <User className="w-5 h-5" />
                    Select Customer
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="relative">
                    <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
                    <input
                      type="text"
                      name="customer-search-field-lamtex"
                      placeholder="Search customers by name or email..."
                      value={customerSearchQuery}
                      onChange={(e) => {
                        setCustomerSearchQuery(e.target.value);
                        setShowCustomerDropdown(true);
                      }}
                      onFocus={() => setShowCustomerDropdown(true)}
                      autoComplete="new-password"
                      autoCorrect="off"
                      autoCapitalize="off"
                      spellCheck="false"
                      data-form-type="other"
                      className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-red-500 text-base"
                    />
                    
                    {/* Customer Dropdown */}
                    {showCustomerDropdown && (
                      <div className="absolute z-10 w-full mt-2 bg-white border border-gray-200 rounded-lg shadow-lg max-h-64 overflow-y-auto">
                        {filteredCustomers.length > 0 ? (
                          filteredCustomers.map((customer) => (
                            <button
                              key={customer.id}
                              type="button"
                              onClick={() => handleSelectCustomer(customer)}
                              className="w-full text-left px-4 py-3 hover:bg-gray-50 border-b border-gray-100 last:border-b-0 transition-colors"
                            >
                              <div className="flex items-start justify-between">
                                <div className="flex-1">
                                  <div className="font-medium text-gray-900">{customer.name}</div>
                                  {customer.email && (
                                    <div className="text-sm text-gray-500 mt-1">{customer.email}</div>
                                  )}
                                  {customer.phone && (
                                    <div className="text-sm text-gray-500 flex items-center gap-1 mt-1">
                                      <Phone className="w-3 h-3" />
                                      {customer.phone}
                                    </div>
                                  )}
                                </div>
                                {customer.id === selectedCustomerId && (
                                  <Check className="w-5 h-5 text-green-600" />
                                )}
                              </div>
                            </button>
                          ))
                        ) : (
                          <div className="px-4 py-8 text-center text-gray-500">
                            <User className="w-8 h-8 mx-auto mb-2 text-gray-300" />
                            <p className="text-sm">No customers found</p>
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                  
                  {/* Selected Customer Display */}
                  {selectedCustomerId && selectedCustomerName && (
                    <div className="p-4 bg-green-50 border border-green-200 rounded-lg">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 bg-green-100 rounded-full flex items-center justify-center">
                          <User className="w-5 h-5 text-green-600" />
                        </div>
                        <div className="flex-1">
                          <div className="font-semibold text-gray-900">{selectedCustomerName}</div>
                          <div className="text-sm text-gray-600">Customer selected</div>
                        </div>
                        <button
                          type="button"
                          onClick={() => {
                            setSelectedCustomerId('');
                            setSelectedCustomerName('');
                            setDeliveryAddress('');
                            setContactPerson('');
                            setContactPhone('');
                          }}
                          className="text-sm text-red-600 hover:text-red-700 font-medium"
                        >
                          Change
                        </button>
                      </div>
                    </div>
                  )}
                </CardContent>
              </Card>
            )}
            {/* Add Items Section */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Package className="w-5 h-5" />
                  Order Items
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                {/* Search Bar */}
                <div className="relative">
                  <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
                  <input
                    type="text"
                    placeholder="Search products by name or category..."
                    value={searchQuery}
                    onChange={(e) => {
                      setSearchQuery(e.target.value);
                      if (e.target.value.trim()) setSelectedCategory(null); // reset category when searching
                    }}
                    className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-red-500"
                  />
                </div>

                {/* Category / Product Browser */}
                {searchQuery.trim() === '' && !selectedCategory ? (
                  /* Category View */
                  <div>
                    <p className="text-xs text-gray-500 mb-2">Select a category</p>
                    {categoriesLoading ? (
                      <div className="flex items-center justify-center h-32 text-gray-400 text-sm">Loading categories…</div>
                    ) : categories.length === 0 ? (
                      <div className="flex items-center justify-center h-32 text-gray-400 text-sm">No categories found for this branch</div>
                    ) : (
                      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3 max-h-72 overflow-y-auto p-1">
                        {categories.map((cat) => (
                          <button
                            key={cat.id}
                            type="button"
                            onClick={() => handleSelectCategory(cat)}
                            className="flex flex-col items-center p-4 border border-gray-200 rounded-lg hover:border-red-500 hover:bg-red-50 transition-all group"
                          >
                            {cat.image_url ? (
                              <img src={cat.image_url} alt={cat.name} className="w-12 h-12 object-cover rounded-lg mb-2" />
                            ) : (
                              <div className="w-12 h-12 bg-gray-100 rounded-lg flex items-center justify-center mb-2 group-hover:bg-red-100 transition-colors">
                                <Package className="w-6 h-6 text-gray-600 group-hover:text-red-600" />
                              </div>
                            )}
                            <div className="text-xs font-semibold text-gray-900 text-center">{cat.name}</div>
                          </button>
                        ))}
                      </div>
                    )}
                  </div>
                ) : selectedCategory && searchQuery.trim() === '' ? (
                  /* Products in selected category */
                  <div>
                    <div className="flex items-center gap-2 mb-2">
                      <button
                        type="button"
                        onClick={() => { setSelectedCategory(null); setCategoryProducts([]); }}
                        className="flex items-center gap-1 text-xs text-red-600 hover:text-red-700 font-medium"
                      >
                        <ChevronDown className="w-3 h-3 rotate-90" />
                        All Categories
                      </button>
                      <span className="text-xs text-gray-400">/</span>
                      <span className="text-xs font-semibold text-gray-700">{selectedCategory.name}</span>
                    </div>
                    {productsLoading ? (
                      <div className="flex items-center justify-center h-32 text-gray-400 text-sm">Loading products…</div>
                    ) : categoryProducts.length === 0 ? (
                      <div className="flex items-center justify-center h-32 text-gray-400 text-sm">No products in this category</div>
                    ) : (
                      <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 max-h-72 overflow-y-auto p-1">
                        {categoryProducts.map((product) => (
                          <button
                            key={product.id}
                            type="button"
                            onClick={() => {
                              if (product.variants.length === 0) return;
                              setSelectedProduct(product);
                              setSelectedVariant(product.variants[0]);
                              setVariantQtyInput('1');
                              setVariantPriceInput(String(product.variants[0].unit_price));
                            }}
                            className="flex flex-col items-center p-3 border border-gray-200 rounded-lg hover:border-red-500 hover:bg-red-50 transition-all group relative"
                          >
                            {product.image_url ? (
                              <img src={product.image_url} alt={product.name} className="w-12 h-12 object-cover rounded-lg mb-2" />
                            ) : (
                              <div className="w-12 h-12 bg-gray-100 rounded-lg flex items-center justify-center mb-2 group-hover:bg-red-100 transition-colors">
                                <Package className="w-6 h-6 text-gray-600 group-hover:text-red-600" />
                              </div>
                            )}
                            <div className="text-xs font-medium text-gray-900 text-center line-clamp-2">{product.name}</div>
                            <div className="text-xs text-gray-400 mt-1">{product.variants.length} variant{product.variants.length !== 1 ? 's' : ''}</div>
                          </button>
                        ))}
                      </div>
                    )}
                  </div>
                ) : (
                  /* Search results */
                  <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-3 max-h-72 overflow-y-auto p-1">
                    {filteredProducts.length === 0 ? (
                      <div className="col-span-full flex items-center justify-center h-24 text-gray-400 text-sm">No matching products</div>
                    ) : filteredProducts.map((product) => (
                      <button
                        key={product.id}
                        type="button"
                        onClick={() => {
                          if (product.variants.length === 0) return;
                          setSelectedProduct(product);
                          setSelectedVariant(product.variants[0]);
                          setVariantQtyInput('1');
                          setVariantPriceInput(String(product.variants[0].unit_price));
                        }}
                        className="flex flex-col items-center p-3 border border-gray-200 rounded-lg hover:border-red-500 hover:bg-red-50 transition-all group relative"
                      >
                        {product.image_url ? (
                          <img src={product.image_url} alt={product.name} className="w-12 h-12 object-cover rounded-lg mb-2" />
                        ) : (
                          <div className="w-12 h-12 bg-gray-100 rounded-lg flex items-center justify-center mb-2 group-hover:bg-red-100 transition-colors">
                            <Package className="w-6 h-6 text-gray-600 group-hover:text-red-600" />
                          </div>
                        )}
                        <div className="text-xs font-medium text-gray-900 text-center line-clamp-2">{product.name}</div>
                      </button>
                    ))}
                  </div>
                )}

                {/* Order Items List */}
                {orderItems.length === 0 ? (
                  <div className="text-center py-12 text-gray-500">
                    <Package className="w-12 h-12 mx-auto mb-3 text-gray-300" />
                    <p className="font-medium">No items added yet</p>
                    <p className="text-sm mt-1">Search and add products to start building the order</p>
                  </div>
                ) : (
                  <div className="space-y-3">
                    {orderItems.map((item, idx) => (
                      <div 
                        key={idx} 
                        className="flex items-center gap-4 p-4 bg-gray-50 rounded-lg hover:bg-gray-100 transition-colors cursor-pointer group"
                        onClick={() => editOrderItem(idx)}
                      >
                        <div className="flex-1">
                          <div className="flex items-center gap-2">
                            <span className="font-semibold text-gray-900 group-hover:text-red-600 transition-colors">{item.productName}</span>
                            <Badge variant="default" className="text-xs">{item.variantSize}</Badge>
                          </div>
                          <div className="text-sm text-gray-600 mt-1">{item.variantDescription}</div>
                          <div className="flex items-center gap-2 mt-2">
                            <div className="text-xs text-gray-500">
                              Base: ₱{item.price.toLocaleString()}/unit
                            </div>
                            {item.negotiatedPrice !== item.price && (
                              <>
                                <div className="text-xs text-gray-400">•</div>
                                <div className="text-xs text-red-600 font-medium">
                                  Custom: ₱{item.negotiatedPrice.toLocaleString()}/unit
                                </div>
                              </>
                            )}
                          </div>
                          {item.discounts && item.discounts.length > 0 && (
                            <div className="flex items-center gap-1 mt-1 flex-wrap">
                              <span className="text-xs text-gray-500">Discounts:</span>
                              {item.discounts.map((discount, dIdx) => (
                                <Badge key={dIdx} variant="secondary" className="text-xs">
                                  {discount.name} ({discount.percentage}%)
                                </Badge>
                              ))}
                            </div>
                          )}
                          <div className="flex items-center gap-2 mt-1">
                            <div className="text-xs text-gray-500">
                              Qty: {item.quantity} × ₱{(item.subtotal / item.quantity).toLocaleString()}/unit
                            </div>
                            {item.quantity > item.stockAvailable && (
                              <>
                                <div className="text-xs text-gray-400">•</div>
                                <span className="text-xs text-red-600 font-medium">
                                  ⚠️ Exceeds stock ({item.stockAvailable})
                                </span>
                              </>
                            )}
                          </div>
                        </div>

                        {/* Subtotal */}
                        <div className="w-32 text-right">
                          <div className="text-sm text-gray-600 font-medium mb-1">Total</div>
                          {item.discounts && item.discounts.length > 0 && (
                            <div className="text-xs text-gray-400 line-through mb-0.5">
                              ₱{(item.negotiatedPrice * item.quantity).toLocaleString()}
                            </div>
                          )}
                          <div className="font-semibold text-gray-900 text-lg">₱{item.subtotal.toLocaleString()}</div>
                        </div>

                        {/* Remove Button */}
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation(); // Prevent triggering edit
                            removeItem(idx);
                          }}
                          className="text-red-600 hover:text-red-700 transition-colors"
                        >
                          <Trash2 className="w-5 h-5" />
                        </button>
                      </div>
                    ))}

                    {/* Total with Discount Summary */}
                    <div className="space-y-2">
                      {/* Calculate total discount */}
                      {(() => {
                        const totalOriginal = orderItems.reduce((sum, item) => sum + (item.originalPrice * item.quantity), 0);
                        const totalNegotiated = calculateTotal();
                        const totalSavings = totalOriginal - totalNegotiated;
                        
                        return totalSavings > 0 ? (
                          <>
                            <div className="flex items-center justify-between p-3 bg-green-50 border border-green-200 rounded-lg">
                              <div className="text-sm text-gray-700">Original Total:</div>
                              <div className="text-sm text-gray-500 line-through">₱{totalOriginal.toLocaleString()}</div>
                            </div>
                            <div className="flex items-center justify-between p-3 bg-red-50 border border-red-200 rounded-lg">
                              <div className="flex items-center gap-2">
                                <span className="font-semibold text-gray-900">Total Savings:</span>
                                <Badge variant="destructive" className="text-xs">
                                  {Math.round((totalSavings / totalOriginal) * 100)}% OFF
                                </Badge>
                              </div>
                              <div className="text-lg font-bold text-green-600">-₱{totalSavings.toLocaleString()}</div>
                            </div>
                          </>
                        ) : null;
                      })()}
                      
                      <div className="flex items-center justify-between p-4 bg-red-600 text-white rounded-lg">
                        <div className="font-semibold text-lg">Final Amount:</div>
                        <div className="text-3xl font-bold">₱{calculateTotal().toLocaleString()}</div>
                      </div>
                    </div>
                  </div>
                )}
              </CardContent>
            </Card>

            {/* Delivery Details */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Calendar className="w-5 h-5" />
                  Delivery Details
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Scheduled Delivery Date *
                  </label>
                  <input
                    type="date"
                    min={today}
                    value={deliveryDate}
                    onChange={(e) => setDeliveryDate(e.target.value)}
                    required
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-red-500"
                  />
                  <p className="text-xs text-gray-500 mt-1">Select the expected delivery date for this order</p>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Urgency
                  </label>
                  <select
                    value={orderUrgency}
                    onChange={(e) => setOrderUrgency(e.target.value as OrderUrgency)}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-red-500 text-sm bg-white"
                  >
                    {ORDER_URGENCY_OPTIONS.map((u) => (
                      <option key={u} value={u}>
                        {u}
                      </option>
                    ))}
                  </select>
                  <p className="text-xs text-gray-500 mt-1">Used for logistics and route planning prioritization</p>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Order Notes (Optional)
                  </label>
                  <textarea
                    value={notes}
                    onChange={(e) => setNotes(e.target.value)}
                    rows={3}
                    placeholder="Add any special instructions or notes for this order..."
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-red-500 resize-none"
                  />
                </div>
              </CardContent>
            </Card>

            {/* Info Alert */}
            <div className="flex items-start gap-3 p-4 bg-blue-50 border border-blue-200 rounded-lg">
              <AlertCircle className="w-5 h-5 text-blue-600 flex-shrink-0 mt-0.5" />
              <div className="text-sm text-blue-900">
                <p className="font-medium">Order Approval Required</p>
                <p className="text-blue-700 mt-1">
                  This order will be created with <strong>Pending</strong> status and must be reviewed and approved by an executive before processing.
                </p>
              </div>
            </div>
          </form>
        </div>

        {/* Footer */}
        <div className="sticky bottom-0 px-4 md:px-6 py-4 border-t border-gray-200 flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 bg-gray-50">
          <div className="text-sm text-gray-600 text-center sm:text-left">
            {orderItems.length} item{orderItems.length !== 1 ? 's' : ''} • Total: ₱{calculateTotal().toLocaleString()}
          </div>
          <div className="flex flex-col-reverse sm:flex-row gap-3 w-full sm:w-auto">
            <Button
              type="button"
              variant="outline"
              onClick={onClose}
              disabled={isSubmitting}
              className="w-full sm:w-auto"
            >
              Cancel
            </Button>
            <Button
              type="submit"
              variant="primary"
              onClick={handleSubmit}
              disabled={orderItems.length === 0 || !deliveryDate || isSubmitting}
              className="w-full sm:w-auto"
            >
              {isSubmitting ? (
                <>Creating Order...</>
              ) : (
                <>
                  <ShoppingCart className="w-4 h-4 mr-2" />
                  Create Order
                </>
              )}
            </Button>
          </div>
        </div>
      </div>

      {/* Product Detail Modal - E-commerce Style */}
      {selectedProduct && selectedVariant && (
        <div className="absolute inset-0 bg-black/70 flex items-center justify-center z-10 p-4">
          <div className="bg-white rounded-none lg:rounded-lg shadow-2xl w-full h-full lg:h-auto lg:max-w-4xl lg:max-h-[85vh] overflow-hidden flex flex-col min-h-0" onClick={(e) => e.stopPropagation()}>
            
            {/* Close Button */}
            <button
              onClick={() => {
                setSelectedProduct(null);
                setSelectedVariant(null);
                setVariantQtyInput('1');
                setVariantPriceInput('0');
                setVariantDiscounts([]);
                setEditingItemIndex(null); // Cancel editing
              }}
              className="absolute top-4 right-4 z-20 p-2 bg-white rounded-full shadow-lg hover:bg-gray-100 transition-colors"
            >
              <X className="w-5 h-5 text-gray-600" />
            </button>

            {/* Product Content */}
            <div className="flex-1 min-h-0 overflow-y-auto overscroll-contain">
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 lg:gap-8 p-4 md:p-8">
                
                {/* Left: Product Image */}
                <div className="space-y-4">
                  <div className="aspect-square bg-gradient-to-br from-gray-50 to-gray-100 rounded-xl flex items-center justify-center border-2 border-gray-200 overflow-hidden">
                    {selectedProduct.image_url ? (
                      <img src={selectedProduct.image_url} alt={selectedProduct.name} className="w-full h-full object-cover" />
                    ) : (
                      <Package className="w-32 h-32 text-gray-300" />
                    )}
                  </div>
                  
                  {/* Price */}
                  <div className="bg-gray-50 rounded-lg p-4">
                    <div className="flex items-center justify-between mb-2">
                      <div className="text-sm text-gray-600">Price per unit</div>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className="text-2xl font-bold text-gray-900">₱</span>
                      <input
                        type="text"
                        inputMode="decimal"
                        autoComplete="off"
                        value={variantPriceInput}
                        onWheel={(e) => e.currentTarget.blur()}
                        onChange={(e) => {
                          const v = e.target.value;
                          if (v === '') {
                            setVariantPriceInput('');
                            return;
                          }
                          if (/^\d*\.?\d*$/.test(v)) setVariantPriceInput(v);
                        }}
                        onBlur={() => {
                          setVariantPriceInput((prev) => {
                            const t = prev.trim();
                            if (t === '') return '';
                            if (t.endsWith('.')) return t.slice(0, -1) || '0';
                            return prev;
                          });
                        }}
                        className="flex-1 min-w-0 text-4xl font-bold text-gray-900 bg-white px-3 py-2 border-2 border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-red-500 focus:border-red-500"
                      />
                    </div>
                    <p className="text-xs text-gray-500 mt-2">Base price: ₱{selectedVariant.unit_price.toLocaleString()}</p>
                  </div>
                </div>

                {/* Right: Product Details */}
                <div className="space-y-6">
                  {/* Product Title */}
                  <div>
                    <h2 className="text-3xl font-bold text-gray-900 mb-2">{selectedProduct.name}</h2>
                    <p className="text-gray-600">{selectedVariant.description}</p>
                  </div>

                  {/* Stock Status */}
                  <div className="flex items-center gap-4">
                    <div className="text-sm text-gray-600">
                      <span className="font-medium">Available Stock:</span>{' '}
                      <span className={`font-bold ${selectedVariant.stock > 50 ? 'text-green-600' : selectedVariant.stock > 0 ? 'text-yellow-600' : 'text-red-600'}`}>
                        {selectedVariant.stock} Units
                      </span>
                    </div>
                  </div>

                  {/* Variant Selector */}
                  <div>
                    <label className="block text-sm font-semibold text-gray-900 mb-3">Select Size</label>
                    <div className="grid grid-cols-2 gap-2">
                      {selectedProduct.variants.map((variant) => (
                        <button
                          key={variant.id}
                          type="button"
                          onClick={() => {
                            setSelectedVariant(variant);
                            setVariantQtyInput('1');
                            setVariantPriceInput(String(variant.unit_price));
                          }}
                          className={`px-4 py-3 border-2 rounded-lg font-medium transition-all text-left relative ${
                            selectedVariant.id === variant.id
                              ? 'border-red-600 bg-red-50 text-red-700'
                              : 'border-gray-200 hover:border-gray-300 text-gray-700'
                          }`}
                        >
                          <div className="font-semibold">{variant.size}</div>
                          <div className="flex items-baseline gap-1 mt-1">
                            <span className="text-sm font-bold">₱{variant.unit_price.toLocaleString()}</span>
                          </div>
                          <div className="text-xs text-gray-500 mt-1">Stock: {variant.stock}</div>
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Quantity Selector */}
                  <div>
                    <label className="block text-sm font-semibold text-gray-900 mb-3">Quantity Request</label>
                    <div className="flex items-center gap-2 sm:gap-4">
                      <button
                        type="button"
                        onClick={() => setVariantQtyInput(String(Math.max(1, parseStepQty() - 1)))}
                        className="w-12 h-12 flex shrink-0 items-center justify-center border-2 border-gray-300 rounded-lg hover:bg-gray-50 transition-colors"
                      >
                        <Minus className="w-5 h-5" />
                      </button>
                      <div className="relative min-w-0 flex-1 max-w-[9rem]">
                        <input
                          type="text"
                          inputMode="numeric"
                          autoComplete="off"
                          value={variantQtyInput}
                          onWheel={(e) => e.currentTarget.blur()}
                          onChange={(e) => {
                            const v = e.target.value;
                            if (v === '') {
                              setVariantQtyInput('');
                              return;
                            }
                            if (/^\d+$/.test(v)) setVariantQtyInput(v);
                          }}
                          placeholder="1"
                          className="w-full text-center text-2xl font-bold pl-3 pr-10 py-3 border-2 border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-red-500 focus:border-red-500"
                        />
                        {variantQtyInput !== '' && (
                          <button
                            type="button"
                            onClick={() => setVariantQtyInput('')}
                            className="absolute right-2 top-1/2 -translate-y-1/2 rounded-full p-1.5 text-gray-400 hover:bg-gray-100 hover:text-gray-600"
                            aria-label="Clear quantity"
                          >
                            <X className="w-4 h-4" />
                          </button>
                        )}
                      </div>
                      <button
                        type="button"
                        onClick={() => setVariantQtyInput(String(Math.min(selectedVariant.stock, parseStepQty() + 1)))}
                        className="w-12 h-12 flex shrink-0 items-center justify-center border-2 border-gray-300 rounded-lg hover:bg-gray-50 transition-colors"
                      >
                        <Plus className="w-5 h-5" />
                      </button>
                    </div>
                    {variantQtyInput.trim() !== '' &&
                      (parseInt(variantQtyInput, 10) || 0) > selectedVariant.stock && (
                        <p className="text-sm text-red-600 mt-2">⚠️ Quantity exceeds available stock</p>
                      )}
                  </div>

                  {/* Discounts Section */}
                  <div>
                    <div className="flex items-center justify-between mb-3">
                      <label className="block text-sm font-semibold text-gray-900">Discounts</label>
                      <button
                        type="button"
                        onClick={addDiscount}
                        className="flex items-center gap-1 px-3 py-1.5 text-sm font-medium text-red-600 border border-red-600 rounded-lg hover:bg-red-50 transition-colors"
                      >
                        <Plus className="w-4 h-4" />
                        Add Discount
                      </button>
                    </div>
                    
                    {variantDiscounts.length > 0 ? (
                      <div className="space-y-2">
                        {variantDiscounts.map((discount, index) => (
                          <div key={index} className="flex items-center gap-2">
                            <input
                              type="text"
                              placeholder="Discount name"
                              value={discount.name}
                              onChange={(e) => updateDiscount(index, 'name', e.target.value)}
                              className="flex-1 px-3 py-2 text-sm border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-red-500 focus:border-red-500"
                            />
                            <div className="flex items-center gap-1">
                              <input
                                type="text"
                                inputMode="decimal"
                                autoComplete="off"
                                placeholder="0"
                                value={discount.percentage}
                                onChange={(e) => updateDiscount(index, 'percentage', e.target.value)}
                                className="w-20 px-3 py-2 text-sm text-center border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-red-500 focus:border-red-500"
                              />
                              <span className="text-sm text-gray-600">%</span>
                            </div>
                            <button
                              type="button"
                              onClick={() => removeDiscount(index)}
                              className="p-2 text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </div>
                        ))}
                        {calculateTotalDiscount() > 0 && (
                          <div className="mt-2 p-2 bg-green-50 border border-green-200 rounded-lg">
                            <p className="text-sm text-green-700 font-medium">
                              Total Discount: {calculateTotalDiscount().toFixed(1)}%
                            </p>
                          </div>
                        )}
                      </div>
                    ) : (
                      <p className="text-sm text-gray-500 italic">No discounts applied</p>
                    )}
                  </div>

                  {/* Subtotal */}
                  <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 space-y-2">
                    <div className="flex items-center justify-between">
                      <span className="text-sm font-medium text-blue-900">Subtotal</span>
                      <span className="text-lg font-bold text-blue-900">
                        ₱{(priceForPreview() * qtyForPreview()).toLocaleString()}
                      </span>
                    </div>
                    {variantDiscounts.length > 0 && (
                      <>
                        {(() => {
                          let currentPrice = priceForPreview() * qtyForPreview();
                          return variantDiscounts.map((discount, index) => {
                            const pct = discountPctPreview(discount.percentage);
                            const discountAmount = currentPrice * (pct / 100);
                            currentPrice = currentPrice - discountAmount;
                            
                            return (
                              <div key={index} className="flex items-center justify-between text-sm">
                                <span className="text-green-700">
                                  {discount.name || `Discount ${index + 1}`} ({pct}%)
                                </span>
                                <span className="text-green-700 font-semibold">
                                  -₱{discountAmount.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                                </span>
                              </div>
                            );
                          });
                        })()}
                        <div className="pt-2 border-t border-blue-300">
                          <div className="flex items-center justify-between">
                            <span className="text-sm font-bold text-blue-900">Final Cost</span>
                            <span className="text-2xl font-bold text-blue-900">
                              ₱{calculateFinalPrice().toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                            </span>
                          </div>
                        </div>
                      </>
                    )}
                  </div>

                  {/* Add to Order Button */}
                  <button
                    type="button"
                    onClick={() => addItemFromVariant(selectedProduct, selectedVariant)}
                    className="w-full py-4 bg-red-600 text-white text-lg font-semibold rounded-lg hover:bg-red-700 transition-colors flex items-center justify-center gap-2"
                  >
                    <ShoppingCart className="w-5 h-5" />
                    Add to Order List
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </PortalModalOverlay>
  );
}
