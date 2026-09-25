import React, { useState, useEffect, useMemo } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { notifyInventoryDeleted } from '@/src/lib/notifications/notificationsData';
import { scopedProductIdList, warehouseScopeEmptyMessage } from '@/src/lib/warehouseScope';
import { effectiveInventoryBranch } from '@/src/lib/inventoryAccess';
import { useAppContext } from '@/src/store/AppContext';
import { Card, CardContent, CardHeader, CardTitle } from '@/src/components/ui/Card';
import { StatKpiCard, STAT_KPI_GRID_CLASS } from '@/src/components/ui/StatKpiCard';
import { Badge } from '@/src/components/ui/Badge';
import { Button } from '@/src/components/ui/Button';
import {
  Package,
  Search,
  Plus,
  DollarSign,
  Box,
  AlertTriangle,
  Download,
  Edit,
  Loader2,
  Factory,
} from 'lucide-react';
import AddCategoryModal, { CategoryFormData } from '@/src/components/products/AddCategoryModal';
import { supabase } from '@/src/lib/supabase';
import { isCategoryCatalogHidden, CATALOG_HIDDEN_CLASS } from '@/src/lib/productCatalogVisibility';
import { computeStockStatus } from '@/src/lib/stockStatus';
import { useProductPermissions } from '@/src/lib/permissions/productPermissions';
import { useProductionRequestPermissions } from '@/src/lib/permissions/productionRequestPermissions';
import { ModuleAccessDenied } from '@/src/components/permissions/ModuleAccessDenied';
import {
  productCategoryHref,
  isUncategorizedProductCategorySlug,
  UNCATEGORIZED_CATEGORY_SLUG,
} from '@/src/lib/productRoutes';

interface CategoryRow {
  id: string;
  name: string;
  slug: string;
  branch: string | null;
  category_code: string | null;
  description: string | null;
  image_url: string | null;
  sort_order: number;
  is_active: boolean;
}

interface ProductStatVariantStock {
  branch_id: string | null;
  quantity: number | null;
  branches?: { name?: string | null } | { name?: string | null }[] | null;
}

interface ProductStatVariant {
  id: string;
  is_hidden: boolean | null;
  status?: string | null;
  total_stock: number | null;
  reorder_point: number | null;
  product_variant_stock?: ProductStatVariantStock[] | null;
}

interface ProductStatRow {
  id: string;
  category_id: string | null;
  status: string;
  total_variants: number;
  total_revenue: number;
  /** Derived client-side from the worst visible variant (branch-scoped when applicable). */
  derived_status?: string;
  product_variants?: ProductStatVariant[] | ProductStatVariant | null;
}

interface SummaryStats {
  totalProducts: number;
  totalVariants: number;
  lowStockCount: number;
  totalRevenue: number;
}

interface CategoryExportRow {
  category_code: string | null;
  name: string;
  description: string | null;
  sort_order: number;
  product_family_count: number;
}

interface ProductVariantExportRow {
  category_code: string | null;
  category_name: string | null;
  product_name: string;
  sku: string;
  variant_name: string;
  unit_price: number;
  status: string;
  total_stock: number;
}

function embedOne<T extends Record<string, unknown>>(v: unknown): T | null {
  if (v == null) return null;
  if (Array.isArray(v)) return (v[0] as T | undefined) ?? null;
  if (typeof v === 'object') return v as T;
  return null;
}

function xlsxOptionalNumber(v: number | string | null | undefined): number | '' {
  if (v == null || v === '') return '';
  const n = typeof v === 'number' ? v : Number(v);
  return Number.isFinite(n) ? n : '';
}

async function fetchProductCatalogForExport(branchName: string): Promise<{
  categories: CategoryExportRow[];
  variants: ProductVariantExportRow[];
}> {
  let catQ = supabase
    .from('product_categories')
    .select('id, category_code, name, description, sort_order, is_active')
    .order('sort_order', { ascending: true });
  if (branchName) catQ = catQ.eq('branch', branchName);

  let prodQ = supabase
    .from('products')
    .select(
      'name, category_id, product_categories(category_code, name), product_variants(sku, size, unit_price, status, total_stock)',
    )
    .order('name', { ascending: true });
  if (branchName) prodQ = prodQ.eq('branch', branchName);

  const [{ data: catData, error: catErr }, { data: prodData, error: prodErr }] = await Promise.all([
    catQ,
    prodQ,
  ]);
  if (catErr) throw new Error(catErr.message);
  if (prodErr) throw new Error(prodErr.message);

  const familyCountByCategory = new Map<string, number>();
  for (const row of prodData ?? []) {
    const categoryId = row.category_id as string | null;
    if (!categoryId) continue;
    familyCountByCategory.set(categoryId, (familyCountByCategory.get(categoryId) ?? 0) + 1);
  }

  const categories: CategoryExportRow[] = (catData ?? []).map((c) => ({
    category_code: c.category_code ? String(c.category_code) : null,
    name: String(c.name ?? ''),
    description: c.description ? String(c.description) : null,
    sort_order: Number(c.sort_order ?? 0),
    product_family_count: familyCountByCategory.get(String(c.id)) ?? 0,
  }));

  const variants: ProductVariantExportRow[] = [];
  for (const row of prodData ?? []) {
    const cat = embedOne<{ category_code?: string | null; name?: string | null }>(row.product_categories);
    const category_code = cat?.category_code ? String(cat.category_code) : null;
    const category_name = cat?.name ? String(cat.name) : null;
    const product_name = String(row.name ?? '');
    const variantRows = row.product_variants;
    const list = Array.isArray(variantRows) ? variantRows : variantRows ? [variantRows] : [];
    for (const v of list) {
      const variant = v as Record<string, unknown>;
      variants.push({
        category_code,
        category_name,
        product_name,
        sku: String(variant.sku ?? ''),
        variant_name: String(variant.size ?? ''),
        unit_price: Number(variant.unit_price ?? 0),
        status: String(variant.status ?? ''),
        total_stock: Number(variant.total_stock ?? 0),
      });
    }
  }

  variants.sort((a, b) => {
    const byCat = (a.category_code ?? '').localeCompare(b.category_code ?? '');
    if (byCat !== 0) return byCat;
    const byProduct = a.product_name.localeCompare(b.product_name);
    if (byProduct !== 0) return byProduct;
    return a.sku.localeCompare(b.sku);
  });

  return { categories, variants };
}

async function downloadProductsWorkbook(
  categories: CategoryExportRow[],
  variants: ProductVariantExportRow[],
  branchLabel: string,
) {
  const XLSX = await import('xlsx');
  const wb = XLSX.utils.book_new();

  const categoryHeaders = ['Category Code', 'Category Name', 'Description', 'Product Families'];
  const categoryAoA: unknown[][] = [
    categoryHeaders,
    ...categories.map((c) => [
      c.category_code ?? '',
      c.name,
      c.description ?? '',
      c.product_family_count,
    ]),
  ];
  XLSX.utils.book_append_sheet(wb, XLSX.utils.aoa_to_sheet(categoryAoA), 'Categories');

  const productHeaders = [
    'Category Code',
    'Category Name',
    'Product Name',
    'SKU',
    'Variant Name',
    'Unit Price',
    'Status',
    'Total Stock',
  ];
  const productAoA: unknown[][] = [
    productHeaders,
    ...variants.map((v) => [
      v.category_code ?? '',
      v.category_name ?? '',
      v.product_name,
      v.sku,
      v.variant_name,
      xlsxOptionalNumber(v.unit_price),
      v.status,
      v.total_stock,
    ]),
  ];
  XLSX.utils.book_append_sheet(wb, XLSX.utils.aoa_to_sheet(productAoA), 'Products');

  const buf = XLSX.write(wb, { bookType: 'xlsx', type: 'array' });
  const blob = new Blob([buf], {
    type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
  });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  const safeBranch = branchLabel.replace(/[^\w.-]+/g, '_').slice(0, 40);
  a.download = `products-${safeBranch || 'export'}-${new Date().toISOString().slice(0, 10)}.xlsx`;
  a.click();
  URL.revokeObjectURL(url);
}

export function ProductsPage() {
  const navigate = useNavigate();
  const { branch, role, isExecutiveUser, employeeName, session, addAuditLog, warehouseScope, warehouseScopeLoading } = useAppContext();
  const perms = useProductPermissions();
  const prPerms = useProductionRequestPermissions();
  const inventoryBranch = effectiveInventoryBranch(role, branch);
  const scopedProductIds = scopedProductIdList(warehouseScope);

  const [searchQuery, setSearchQuery]             = useState('');
  const [categories, setCategories]               = useState<CategoryRow[]>([]);
  const [categoriesLoading, setCategoriesLoading] = useState(true);
  const [productStats, setProductStats]           = useState<ProductStatRow[]>([]);
  const [summaryStats, setSummaryStats]           = useState<SummaryStats>({
    totalProducts: 0, totalVariants: 0, lowStockCount: 0, totalRevenue: 0,
  });
  const [summaryLoading, setSummaryLoading] = useState(true);

  const [showAddCategoryModal, setShowAddCategoryModal] = useState(false);
  const [editingCategory, setEditingCategory]           = useState<CategoryFormData | null>(null);
  const [editingCategoryId, setEditingCategoryId]       = useState<string | null>(null);
  const [isEditMode, setIsEditMode]                     = useState(false);
  const [saving, setSaving]                             = useState(false);
  const [exportingProducts, setExportingProducts]       = useState(false);

  // â”€â”€ Fetch categories â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
  const fetchCategories = async () => {
    setCategoriesLoading(true);
    let q = supabase
      .from('product_categories')
      .select('*')
      .order('sort_order', { ascending: true });
    if (inventoryBranch) q = q.eq('branch', inventoryBranch);
    const { data, error } = await q;
    if (!error) setCategories(data ?? []);
    setCategoriesLoading(false);
  };

  // â”€â”€ Fetch product stats (branch-aware) â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
  const fetchProductStats = async (currentBranch: string | null) => {
    setSummaryLoading(true);
    if (scopedProductIds && scopedProductIds.length === 1 && scopedProductIds[0] === '00000000-0000-0000-0000-000000000000') {
      setProductStats([]);
      setSummaryStats({ totalProducts: 0, totalVariants: 0, lowStockCount: 0, totalRevenue: 0 });
      setSummaryLoading(false);
      return;
    }
    let q = supabase
      .from('products')
      .select(
        `id, category_id, status, total_variants, total_revenue,
         product_variants(id, is_hidden, status, total_stock, reorder_point,
           product_variant_stock(branch_id, quantity, branches(name)))`,
      );
    if (currentBranch) q = q.eq('branch', currentBranch);
    if (scopedProductIds) q = q.in('id', scopedProductIds);
    const { data } = await q;
    if (data) {
      // Derive each family's worst variant status so a single low-stock variant
      // surfaces in the low/critical/out-of-stock counts even if the persisted
      // product.status (rolled up best-case) still says Active.
      const wantBranch = currentBranch?.trim().toLowerCase() ?? null;
      const rows = (data as ProductStatRow[]).map((p) => {
        const variantEmbed = p.product_variants;
        const variants: ProductStatVariant[] = Array.isArray(variantEmbed)
          ? variantEmbed
          : variantEmbed
          ? [variantEmbed]
          : [];
        // Archived (Discontinued) variants are hidden on archive, so they're
        // already excluded here — but guard on status too for good measure.
        const visibleVariants = variants.filter(
          (v) => v?.is_hidden !== true && v?.status !== 'Discontinued',
        );
        let worst = 'Active';
        for (const v of visibleVariants) {
          const reorder = Number(v.reorder_point) || 0;
          let stock = Number(v.total_stock) || 0;
          if (wantBranch) {
            const stockRows = Array.isArray(v.product_variant_stock) ? v.product_variant_stock : [];
            let branchQty: number | null = null;
            for (const row of stockRows) {
              const rel = row?.branches;
              const branchObj = Array.isArray(rel) ? rel[0] : rel;
              const name = branchObj?.name ? String(branchObj.name).trim().toLowerCase() : null;
              if (name === wantBranch) {
                branchQty = Number(row.quantity) || 0;
                break;
              }
            }
            stock = branchQty ?? 0;
          }
          const computed = computeStockStatus(stock, reorder);
          const rank = computed === 'Out of Stock' ? 3
            : computed === 'Critical' ? 2
            : computed === 'Low Stock' ? 1
            : 0;
          const worstRank = worst === 'Out of Stock' ? 3
            : worst === 'Critical' ? 2
            : worst === 'Low Stock' ? 1
            : 0;
          if (rank > worstRank) worst = computed;
        }
        return { ...p, derived_status: worst } as ProductStatRow;
      });

      // Archived (Discontinued) families are permanent records kept for
      // stats/receipts but must not be counted in the live catalog totals.
      const activeRows = rows.filter((p) => p.status !== 'Discontinued');

      const countVisibleVariants = (p: ProductStatRow): number => {
        const ve = p.product_variants;
        const vs = Array.isArray(ve) ? ve : ve ? [ve] : [];
        return vs.filter((v) => v?.status !== 'Discontinued').length;
      };

      setProductStats(activeRows);
      setSummaryStats({
        totalProducts: activeRows.length,
        totalVariants: activeRows.reduce((s, p) => s + countVisibleVariants(p), 0),
        lowStockCount: activeRows.filter((p) =>
          ['Low Stock', 'Critical', 'Out of Stock'].includes(p.derived_status ?? p.status),
        ).length,
        totalRevenue: activeRows.reduce((s, p) => s + (Number(p.total_revenue) || 0), 0),
      });
    }
    setSummaryLoading(false);
  };

  useEffect(() => { fetchCategories(); }, [inventoryBranch]);
  useEffect(() => { fetchProductStats(inventoryBranch); }, [inventoryBranch, scopedProductIds?.join('|') ?? '']);

  const scopedCategoryIds = useMemo(() => {
    if (!scopedProductIds) return null;
    return new Set(productStats.map(p => p.category_id).filter(Boolean) as string[]);
  }, [productStats, scopedProductIds]);

  const getCategoryImage = (cat: CategoryRow) => cat.image_url;

  const getStatsForCategory = (catId: string) => {
    const rows = productStats.filter(p => p.category_id === catId);
    return {
      count:    rows.length,
      lowStock: rows.filter(p =>
        ['Low Stock', 'Critical', 'Out of Stock'].includes(p.derived_status ?? p.status),
      ).length,
    };
  };

  const filteredCategories = categories.filter(cat => {
    if (scopedCategoryIds && !scopedCategoryIds.has(cat.id)) return false;
    return cat.name.toLowerCase().includes(searchQuery.toLowerCase());
  });

  const editingCategoryIsUncategorized = (() => {
    if (!editingCategoryId) return false;
    const cat = categories.find((c) => c.id === editingCategoryId);
    return cat ? isUncategorizedProductCategorySlug(cat.slug) : false;
  })();

  // â”€â”€ Category CRUD â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
  const handleEditCategory = (cat: CategoryRow, e: React.MouseEvent) => {
    e.stopPropagation();
    setEditingCategory({
      name: cat.name,
      description: cat.description ?? '',
      imageUrl: cat.image_url ?? '',
      icon: 'category',
      isVisible: cat.is_active,
    });
    setEditingCategoryId(cat.id);
    setIsEditMode(true);
    setShowAddCategoryModal(true);
  };

  const handleCloseModal = () => {
    setShowAddCategoryModal(false);
    setIsEditMode(false);
    setEditingCategory(null);
    setEditingCategoryId(null);
  };

  const handleSaveCategory = async (formData: CategoryFormData) => {
    setSaving(true);
    try {
      if (isEditMode && editingCategoryId) {
        const { error } = await supabase.from('product_categories').update({
          name: formData.name.trim(),
          description: formData.description?.trim() || null,
          image_url: formData.imageUrl || null,
          is_active: formData.isVisible,
          updated_at: new Date().toISOString(),
        }).eq('id', editingCategoryId);
        if (error) throw error;
      } else {
        const nameSlug = formData.name.trim().toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
        const branchPrefix = branch ? branch.toLowerCase().slice(0, 3) + '-' : '';
        const slug = branchPrefix + nameSlug;
        const maxOrder = categories.length > 0 ? Math.max(...categories.map(c => c.sort_order)) : 0;
        const { error } = await supabase.from('product_categories').insert({
          name: formData.name.trim(), slug,
          description: formData.description?.trim() || null,
          image_url: formData.imageUrl || null,
          sort_order: maxOrder + 1, is_active: true,
          branch: branch || null,
        });
        if (error) throw error;
      }
      await fetchCategories();
      handleCloseModal();
    } catch (err: any) {
      alert(`Failed to save category: ${err.message ?? 'Unknown error'}`);
    } finally {
      setSaving(false);
    }
  };

  const handleDeleteCategory = async () => {
    if (!editingCategoryId) return;
    const target = categories.find((c) => c.id === editingCategoryId);

    // The Uncategorized category is the fallback bucket and can never be deleted.
    // (The delete button is already hidden for it; this is a safety net.)
    if (target && isUncategorizedProductCategorySlug(target.slug)) {
      alert('The Uncategorized category cannot be deleted.');
      return;
    }

    setSaving(true);
    try {
      // Resolve (or create) the Uncategorized bucket to move the families into.
      let uncatId: string | null = null;
      const { data: uncatRows, error: uncatErr } = await supabase
        .from('product_categories')
        .select('id, branch')
        .eq('slug', UNCATEGORIZED_CATEGORY_SLUG);
      if (uncatErr) throw uncatErr;

      if (uncatRows && uncatRows.length > 0) {
        const sameBranch = uncatRows.find((c) => (c.branch ?? null) === (target?.branch ?? null));
        uncatId = String((sameBranch ?? uncatRows[0]).id);
      } else {
        const { data: created, error: createErr } = await supabase
          .from('product_categories')
          .insert({
            name: 'Uncategorized',
            slug: UNCATEGORIZED_CATEGORY_SLUG,
            sort_order: 9999,
            is_active: true,
            branch: target?.branch ?? null,
          })
          .select('id')
          .single();
        if (createErr) throw createErr;
        uncatId = created?.id ? String(created.id) : null;
      }

      // Move every product family in this category into Uncategorized.
      if (uncatId) {
        const { error: moveErr } = await supabase
          .from('products')
          .update({ category_id: uncatId, updated_at: new Date().toISOString() })
          .eq('category_id', editingCategoryId);
        if (moveErr) throw moveErr;
      }

      // Remove the now-empty category.
      const { error } = await supabase
        .from('product_categories')
        .delete()
        .eq('id', editingCategoryId);
      if (error) throw error;

      void notifyInventoryDeleted({
        entityType: 'product_category',
        entityId: editingCategoryId,
        entityName: target?.name ?? 'Category',
        deletedBy: employeeName || session?.user?.email || 'User',
        deletedByRole: isExecutiveUser ? 'executive' : 'warehouse',
        actionUrl: '/products',
      });

      await fetchCategories();
      handleCloseModal();
    } catch (err: any) {
      alert(`Failed to delete: ${err.message ?? 'Unknown error'}`);
    } finally {
      setSaving(false);
    }
  };

  if (!perms.pageAccess) {
    return <ModuleAccessDenied moduleName="Products" />;
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Product Catalog</h1>
          <p className="text-sm text-gray-500 mt-1">
            Browse products by category{inventoryBranch ? ` · ${inventoryBranch}` : ' · All branches'}
          </p>
        </div>
        <div className="flex flex-wrap gap-2 justify-end w-full md:w-auto">
          {prPerms.pageAccess && (
          <Button
            type="button"
            variant="outline"
            className="flex-1 sm:flex-none"
            onClick={() => navigate('/production-requests')}
          >
            <Factory className="w-4 h-4 mr-2" />
            Production requests
          </Button>
          )}
          {perms.exportAccess && (
          <Button
            variant="outline"
            className="flex-1 sm:flex-none"
            disabled={exportingProducts || categoriesLoading || (!isExecutiveUser && !branch)}
            onClick={async () => {
              if (exportingProducts || categoriesLoading || (!isExecutiveUser && !branch)) return;
              setExportingProducts(true);
              try {
                const exportBranch = inventoryBranch ?? '';
                const { categories: exportCategories, variants } = await fetchProductCatalogForExport(exportBranch);
                await downloadProductsWorkbook(
                  exportCategories,
                  variants,
                  exportBranch || 'All branches',
                );
                addAuditLog(
                  'Exported products workbook',
                  'Product',
                  `${exportCategories.length} categories, ${variants.length} variants (${exportBranch || 'All branches'})`,
                );
              } catch (e) {
                window.alert(e instanceof Error ? e.message : 'Export failed.');
              } finally {
                setExportingProducts(false);
              }
            }}
          >
            {exportingProducts ? (
              <Loader2 className="w-4 h-4 mr-2 animate-spin" aria-hidden />
            ) : (
              <Download className="w-4 h-4 mr-2" />
            )}
            {exportingProducts ? 'Exporting…' : 'Export'}
          </Button>
          )}
        </div>
      </div>

      {/* Summary Cards — dashboard KPI grid */}
      <div className={STAT_KPI_GRID_CLASS}>
        <StatKpiCard
          label="Product Families"
          value={summaryLoading ? '…' : String(summaryStats.totalProducts)}
          tone="blue"
          icon={<Package />}
          loading={summaryLoading}
          sub={
            perms.stockAccess && !summaryLoading && summaryStats.lowStockCount > 0
              ? `${summaryStats.lowStockCount} low / critical stock`
              : undefined
          }
        />
        <StatKpiCard
          label="Total Variants"
          value={summaryLoading ? '…' : String(summaryStats.totalVariants)}
          tone="emerald"
          icon={<Box />}
          loading={summaryLoading}
        />
        {perms.stockAccess && (
          <StatKpiCard
            label="Low / Out of Stock"
            value={summaryLoading ? '…' : String(summaryStats.lowStockCount)}
            tone="amber"
            icon={<AlertTriangle />}
            loading={summaryLoading}
          />
        )}
        {perms.paymentData && (
          <StatKpiCard
            label="Revenue YTD"
            value={summaryLoading ? '…' : `₱${(summaryStats.totalRevenue / 1_000_000).toFixed(1)}M`}
            tone="violet"
            icon={<DollarSign />}
            loading={summaryLoading}
          />
        )}
      </div>

      {/* Search */}
      <Card>
        <CardContent className="p-4">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />
            <input
              type="text"
              placeholder="Search categories..."
              className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-red-500"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
          </div>
        </CardContent>
      </Card>

      {/* Categories Grid */}
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle className="text-xl">Browse by Category</CardTitle>
            {perms.categoryCreation && (
            <Button variant="primary" onClick={() => { setEditingCategory(null); setIsEditMode(false); setShowAddCategoryModal(true); }}>
              <Plus className="w-4 h-4 mr-2" />
              Add Category
            </Button>
            )}
          </div>
        </CardHeader>
        <CardContent>
          {categoriesLoading || warehouseScopeLoading ? (
            <div className="flex items-center justify-center py-12 gap-2 text-gray-500">
              <Loader2 className="w-5 h-5 animate-spin" />
              <span>{warehouseScopeLoading ? 'Loading your catalog access…' : 'Loading categories...'}</span>
            </div>
          ) : filteredCategories.length === 0 ? (
            <div className="text-center py-12 text-gray-400">
              <Package className="w-12 h-12 mx-auto mb-3" />
              <p>{scopedProductIds ? warehouseScopeEmptyMessage('products') : 'No categories found'}</p>
            </div>
          ) : (
            <div className="grid grid-cols-2 max-[400px]:grid-cols-1 md:grid-cols-3 min-[1300px]:grid-cols-4 gap-4 max-[400px]:gap-2.5">
              {filteredCategories.map((cat) => {
                const stats = getStatsForCategory(cat.id);
                const hidden = isCategoryCatalogHidden(cat.is_active);
                return (
                  <div
                    key={cat.id}
                    className={`group relative overflow-hidden border-2 rounded-lg hover:shadow-lg transition-all duration-200 max-[400px]:rounded-md ${
                      hidden
                        ? `border-gray-300 ${CATALOG_HIDDEN_CLASS}`
                        : 'border-gray-200 hover:border-red-500'
                    }`}
                  >
                    {perms.categoryCreation && (
                    <button
                      onClick={(e) => handleEditCategory(cat, e)}
                      className="absolute top-2 right-2 z-10 p-2.5 bg-white hover:bg-red-600 text-gray-700 hover:text-white rounded-lg shadow-lg border border-gray-300 group-hover:border-red-600 transition-all duration-200 hover:scale-110 max-[400px]:top-1.5 max-[400px]:right-1.5 max-[400px]:p-1.5"
                      title="Edit category"
                    >
                      <Edit className="w-4 h-4 max-[400px]:w-3.5 max-[400px]:h-3.5" />
                    </button>
                    )}
                    <Link
                      to={productCategoryHref(cat.slug, cat.name, cat.branch)}
                      className="w-full text-left block max-[400px]:flex max-[400px]:min-h-[4.75rem]"
                    >
                      <div className="aspect-video w-full min-h-[120px] overflow-hidden bg-gray-100 flex items-center justify-center max-[400px]:aspect-auto max-[400px]:w-[7.25rem] max-[400px]:min-h-[4.75rem] max-[400px]:shrink-0 max-[400px]:border-r max-[400px]:border-gray-100">
                        {getCategoryImage(cat) ? (
                        <img
                          src={getCategoryImage(cat)!}
                          alt={cat.name}
                          className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-300 max-[400px]:min-h-[4.75rem]"
                        />
                        ) : (
                          <Package className="w-12 h-12 text-gray-300 max-[400px]:w-8 max-[400px]:h-8" aria-hidden />
                        )}
                      </div>
                      <div className="p-3 sm:p-4 max-[400px]:flex-1 max-[400px]:min-w-0 max-[400px]:py-2 max-[400px]:pl-2.5 max-[400px]:pr-10">
                        <div className="flex items-start justify-between gap-2 max-[400px]:gap-1">
                          <h3 className={`font-semibold transition-colors max-[400px]:text-sm max-[400px]:leading-snug max-[400px]:line-clamp-2 ${hidden ? 'text-gray-600' : 'text-gray-900 group-hover:text-red-600'}`}>
                            {cat.name}
                          </h3>
                          {hidden ? (
                            <span className="text-[10px] uppercase tracking-wide font-semibold text-gray-500 bg-gray-200 px-1.5 py-0.5 rounded flex-shrink-0 max-[400px]:hidden">
                              Hidden
                            </span>
                          ) : null}
                        </div>
                        <p className="text-sm text-gray-500 mt-1 max-[400px]:mt-0.5 max-[400px]:text-xs max-[400px]:truncate">
                          {stats.count} {stats.count === 1 ? 'product family' : 'product families'}
                        </p>
                        {perms.stockAccess && stats.lowStock > 0 && (
                          <p className="text-xs text-orange-600 font-medium mt-1.5 flex items-center gap-1 max-[400px]:mt-0.5 max-[400px]:text-[11px]">
                            <AlertTriangle className="w-3 h-3 shrink-0 max-[400px]:w-2.5 max-[400px]:h-2.5" />
                            <span className="truncate">{stats.lowStock} low / critical stock</span>
                          </p>
                        )}
                      </div>
                    </Link>
                  </div>
                );
              })}
            </div>
          )}
        </CardContent>
      </Card>

      {/* Add / Edit Category Modal */}
      {showAddCategoryModal && (
        <AddCategoryModal
          isOpen={showAddCategoryModal}
          onClose={handleCloseModal}
          onSave={handleSaveCategory}
          onDelete={
            isEditMode && !editingCategoryIsUncategorized ? handleDeleteCategory : undefined
          }
          initialData={editingCategory || undefined}
          isEditMode={isEditMode}
        />
      )}
    </div>
  );
}
