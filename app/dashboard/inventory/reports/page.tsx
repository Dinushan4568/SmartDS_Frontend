'use client';

import React, { useEffect, useState } from 'react';
import { api } from '@/lib/api';
import {
  InventoryItem,
  StockInflow,
  ItemRequisition,
} from '@/lib/types';
import { Button } from '@/components/ui/Button';
import { AlertBanner } from '@/components/ui/AlertBanner';
import { PageScrollContainer } from '@/components/common/scroll';
import { CardSkeleton, TableSkeleton } from '@/components/common/skeletons';
import {
  Package,
  AlertTriangle,
  CheckCircle2,
  Clock,
  RefreshCw,
  Plus,
  ShieldCheck,
  ShieldAlert,
  Building2,
  FileSpreadsheet,
  Download,
  Printer,
  ChevronRight,
  TrendingDown,
  Layers,
  Sparkles,
  Truck,
  Check,
  X,
  DollarSign,
  ShoppingCart,
  Eye,
  ClipboardList,
  ClipboardCheck,
  BarChart3,
  PieChart,
  ArrowUpRight,
} from 'lucide-react';
import { useLanguage } from '@/hooks/useLanguage';

export default function StoreInventoryReportsPage() {
  const { t, formatDate, formatNumber, formatCurrency, localizeField } = useLanguage();
  const [currentUser, setCurrentUser] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [summary, setSummary] = useState<any>(null);
  const [catalogItems, setCatalogItems] = useState<InventoryItem[]>([]);
  const [inflows, setInflows] = useState<StockInflow[]>([]);
  const [requisitions, setRequisitions] = useState<ItemRequisition[]>([]);
  const [feedback, setFeedback] = useState<{ type: 'success' | 'error'; message: string } | null>(null);

  useEffect(() => {
    const user = api.getUser();
    setCurrentUser(user);
    loadAllReportsData();
  }, []);

  const loadAllReportsData = async () => {
    setLoading(true);
    try {
      const [sumRes, catRes, infRes, reqRes] = await Promise.all([
        api.get<any>('/inventory/summary'),
        api.get<any>('/inventory/items?pageSize=100'),
        api.get<any>('/inventory/inflows?pageSize=20'),
        api.get<any>('/inventory/requisitions?pageSize=50'),
      ]);

      if (sumRes.data) setSummary(sumRes.data);
      if (catRes.data) setCatalogItems(catRes.data.items || []);
      if (infRes.data) setInflows(infRes.data.inflows || []);
      if (reqRes.data) setRequisitions(reqRes.data.requisitions || []);
    } catch (err: any) {
      console.error('Failed to load reports data', err);
      setFeedback({ type: 'error', message: err.message || t('inventory.loadReportDataError') });
    } finally {
      setLoading(false);
    }
  };

  const handlePrint = () => {
    window.print();
  };

  const translateCategory = (cat?: string | null) =>
    cat ? t(`inventory.category.${cat}`, undefined, cat) : t('inventory.category.General');

  const translateUnit = (unit?: string | null) =>
    unit ? t(`inventory.unit.${unit}`, undefined, unit) : '';

  // Compute urgent reorder items
  const lowStockItems = catalogItems.filter(
    (item) => item.currentStock <= item.reorderLevel
  );

  // Compute category valuation breakdown
  const categoryStats = React.useMemo(() => {
    const map: Record<string, { count: number; totalUnits: number; totalValuation: number }> = {};
    catalogItems.forEach((it) => {
      const cat = it.category || 'General';
      if (!map[cat]) {
        map[cat] = { count: 0, totalUnits: 0, totalValuation: 0 };
      }
      map[cat].count += 1;
      map[cat].totalUnits += it.currentStock;
      map[cat].totalValuation += it.currentStock * Number(it.unitCost || 0);
    });
    return Object.entries(map).map(([category, stats]) => ({
      category,
      ...stats,
    }));
  }, [catalogItems]);

  const totalWarehouseValuation = categoryStats.reduce(
    (acc, curr) => acc + curr.totalValuation,
    0
  );

  const userRole = currentUser?.role || '';
  const isStorekeeper =
    currentUser?.primaryDuty?.dutyCode === 'STOREKEEPER' ||
    (currentUser?.dutyAssignments || []).some((d: any) => d.dutyCode === 'STOREKEEPER');
  const isAdministrative = ['ADMIN', 'DEV', 'STAFF_OFFICER'].includes(userRole);
  const isAuthorized = isStorekeeper || isAdministrative;

  if (currentUser && !isAuthorized) {
    return (
      <PageScrollContainer>
        <div className="p-8 max-w-xl mx-auto my-12 text-center bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl shadow-sm space-y-4">
          <div className="w-14 h-14 mx-auto rounded-full bg-rose-50 dark:bg-rose-950/50 flex items-center justify-center text-rose-600 dark:text-rose-400">
            <ShieldAlert className="w-7 h-7" />
          </div>
          <h2 className="text-xl font-bold text-slate-900 dark:text-white">
            {t('inventory.accessRestrictedTitle')}
          </h2>
          <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
            {t('inventory.accessRestrictedDesc')}
          </p>
          <div className="pt-2">
            <span className="text-[11px] text-slate-400">
              {t('inventory.accessRestrictedHint')}
            </span>
          </div>
        </div>
      </PageScrollContainer>
    );
  }

  return (
    <PageScrollContainer>
      <div className="space-y-3.5 max-w-7xl mx-auto">
        {/* Compact Low-Profile Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 border-b border-purple-100 dark:border-purple-900/40 pb-2.5">
          <div className="min-w-0">
            <div className="flex items-center gap-2 mb-0.5 flex-wrap">
              <span className="px-2 py-0.5 rounded text-[10px] font-semibold bg-purple-100 text-purple-800 dark:bg-purple-900/60 dark:text-purple-300 border border-purple-200 dark:border-purple-800">
                {t('common.modules.inventory')}
              </span>
              <span className="text-[11px] text-slate-500 dark:text-slate-400">
                {t('inventory.reportsBadgeSubtitle')}
              </span>
            </div>
            <div className="flex items-baseline gap-2 flex-wrap">
              <h1 className="text-lg sm:text-xl font-bold tracking-tight text-slate-900 dark:text-white">
                {t('inventory.reportsPageTitle')}
              </h1>
              <span className="text-xs text-slate-500 dark:text-slate-400">
                {t('inventory.reportsPageSubtitle')}
              </span>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <Button
              variant="outline"
              size="sm"
              onClick={loadAllReportsData}
              disabled={loading}
              className="h-8 text-xs px-2.5 text-slate-700 dark:text-slate-200"
            >
              <RefreshCw className={`w-3.5 h-3.5 mr-1.5 ${loading ? 'animate-spin' : ''}`} />
              {t('common.refresh')}
            </Button>

            <Button
              variant="primary"
              size="sm"
              onClick={handlePrint}
              className="h-8 text-xs px-3 bg-purple-600 hover:bg-purple-700 text-white shadow-sm"
            >
              <Printer className="w-3.5 h-3.5 mr-1.5" />
              {t('inventory.printExportReportBtn')}
            </Button>
          </div>
        </div>

        {/* Feedback alert */}
        {feedback && (
          <AlertBanner
            type={feedback.type}
            message={feedback.message}
            onClose={() => setFeedback(null)}
          />
        )}

        {/* Executive Summary Cards */}
        <div className="grid grid-cols-2 sm:grid-cols-2 lg:grid-cols-4 gap-2.5 sm:gap-3">
          <div className="p-3 rounded-lg border border-purple-200 dark:border-purple-900/50 bg-purple-50/40 dark:bg-purple-950/20 shadow-xs">
            <div className="flex items-center justify-between text-xs text-purple-800 dark:text-purple-300">
              <span className="font-medium">{t('inventory.summaryTotalCatalogItems')}</span>
              <Package className="w-4 h-4 text-purple-600" />
            </div>
            <div className="mt-1 text-xl sm:text-2xl font-bold text-purple-950 dark:text-purple-100">
              {formatNumber(summary?.totalItems || catalogItems.length)}
            </div>
            <div className="text-[10px] text-purple-700 dark:text-purple-400 mt-0.5">
              {t('inventory.summaryActiveWarehouseSkus')}
            </div>
          </div>

          <div className="p-3 rounded-lg border border-emerald-200 dark:border-emerald-900/50 bg-emerald-50/40 dark:bg-emerald-950/20 shadow-xs">
            <div className="flex items-center justify-between text-xs text-emerald-800 dark:text-emerald-300">
              <span className="font-medium">{t('inventory.summaryInventoryValuation')}</span>
              <DollarSign className="w-4 h-4 text-emerald-600" />
            </div>
            <div className="mt-1 text-xl sm:text-2xl font-bold text-emerald-950 dark:text-emerald-100">
              {formatCurrency(summary?.totalStockValuation || totalWarehouseValuation)}
            </div>
            <div className="text-[10px] text-emerald-700 dark:text-emerald-400 mt-0.5">
              {t('inventory.summaryAssetBookValue')}
            </div>
          </div>

          <div className="p-3 rounded-lg border border-amber-200 dark:border-amber-900/50 bg-amber-50/40 dark:bg-amber-950/20 shadow-xs">
            <div className="flex items-center justify-between text-xs text-amber-800 dark:text-amber-300">
              <span className="font-medium">{t('inventory.summaryReorderAlerts')}</span>
              <AlertTriangle className="w-4 h-4 text-amber-600" />
            </div>
            <div className="mt-1 text-xl sm:text-2xl font-bold text-amber-950 dark:text-amber-100">
              {formatNumber(summary?.lowStockCount ?? lowStockItems.length)}
            </div>
            <div className="text-[10px] text-amber-700 dark:text-amber-400 mt-0.5">
              {t('inventory.summaryStockBelowReorder')}
            </div>
          </div>

          <div className="p-3 rounded-lg border border-blue-200 dark:border-blue-900/50 bg-blue-50/40 dark:bg-blue-950/20 shadow-xs">
            <div className="flex items-center justify-between text-xs text-blue-800 dark:text-blue-300">
              <span className="font-medium">{t('inventory.summaryCompletedRequisitions')}</span>
              <CheckCircle2 className="w-4 h-4 text-blue-600" />
            </div>
            <div className="mt-1 text-xl sm:text-2xl font-bold text-blue-950 dark:text-blue-100">
              {formatNumber(summary?.pendingRequisitions !== undefined ? requisitions.filter(r => r.status === 'CONFIRMED').length : 0)}
            </div>
            <div className="text-[10px] text-blue-700 dark:text-blue-400 mt-0.5">
              {t('inventory.summaryDispatchedConfirmed')}
            </div>
          </div>
        </div>

        {/* Section 1: Category-wise Asset Valuation Balance Sheet */}
        <div className="p-5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-xs space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-slate-100 dark:border-slate-800 pb-3">
            <div>
              <h2 className="text-base font-bold text-slate-900 dark:text-white flex items-center gap-2">
                <PieChart className="w-4 h-4 text-purple-600" />
                {t('inventory.sec1Title')}
              </h2>
              <p className="text-xs text-slate-500">
                {t('inventory.sec1Subtitle')}
              </p>
            </div>
            <span className="text-xs font-semibold px-2.5 py-1 rounded-full bg-purple-50 text-purple-700 border border-purple-200 dark:bg-purple-950/60 dark:text-purple-300">
              {t('inventory.totalCategoriesBadge', { count: formatNumber(categoryStats.length) })}
            </span>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50 dark:bg-slate-800/60 text-slate-600 dark:text-slate-400 uppercase tracking-wider border-b border-slate-200 dark:border-slate-800">
                <tr>
                  <th className="py-2.5 px-3 font-semibold">{t('common.category')}</th>
                  <th className="py-2.5 px-3 font-semibold text-center">{t('inventory.colDistinctItems')}</th>
                  <th className="py-2.5 px-3 font-semibold text-center">{t('inventory.colTotalInStockUnits')}</th>
                  <th className="py-2.5 px-3 font-semibold text-right">{t('inventory.colValuationLkr')}</th>
                  <th className="py-2.5 px-3 font-semibold text-right">{t('inventory.colShareOfStore')}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                {categoryStats.map((cat, idx) => {
                  const sharePctNumeric =
                    totalWarehouseValuation > 0
                      ? (cat.totalValuation / totalWarehouseValuation) * 100
                      : 0;
                  const sharePctFormatted = formatNumber(sharePctNumeric, {
                    minimumFractionDigits: 1,
                    maximumFractionDigits: 1,
                  });

                  return (
                    <tr key={idx} className="hover:bg-slate-50/60 dark:hover:bg-slate-800/30">
                      <td className="py-3 px-3 font-semibold text-slate-800 dark:text-slate-200">
                        {translateCategory(cat.category)}
                      </td>
                      <td className="py-3 px-3 text-center text-slate-600 dark:text-slate-400">
                        {t('inventory.skuCount', { count: formatNumber(cat.count) })}
                      </td>
                      <td className="py-3 px-3 text-center font-mono font-medium text-slate-700 dark:text-slate-300">
                        {t('inventory.unitsCount', { count: formatNumber(cat.totalUnits) })}
                      </td>
                      <td className="py-3 px-3 text-right font-mono font-bold text-slate-900 dark:text-white">
                        {formatCurrency(cat.totalValuation)}
                      </td>
                      <td className="py-3 px-3 text-right">
                        <div className="flex items-center justify-end gap-2">
                          <div className="w-16 bg-slate-100 dark:bg-slate-700 rounded-full h-1.5 overflow-hidden">
                            <div
                              className="bg-purple-600 h-1.5 rounded-full"
                              style={{ width: `${Math.min(100, Math.max(5, sharePctNumeric))}%` }}
                            />
                          </div>
                          <span className="font-mono text-slate-600 dark:text-slate-400 w-10 text-right">
                            {sharePctFormatted}%
                          </span>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
              <tfoot className="bg-slate-50 dark:bg-slate-800 font-bold border-t-2 border-slate-300 dark:border-slate-700">
                <tr>
                  <td className="py-3 px-3">{t('inventory.totalWarehousePortfolio')}</td>
                  <td className="py-3 px-3 text-center">
                    {t('inventory.skuCount', { count: formatNumber(catalogItems.length) })}
                  </td>
                  <td className="py-3 px-3 text-center">
                    {t('inventory.unitsCount', {
                      count: formatNumber(categoryStats.reduce((a, b) => a + b.totalUnits, 0)),
                    })}
                  </td>
                  <td className="py-3 px-3 text-right font-mono text-purple-700 dark:text-purple-300">
                    {formatCurrency(totalWarehouseValuation)}
                  </td>
                  <td className="py-3 px-3 text-right">
                    {formatNumber(100, { minimumFractionDigits: 1, maximumFractionDigits: 1 })}%
                  </td>
                </tr>
              </tfoot>
            </table>
          </div>
        </div>

        {/* Section 2: Urgent Procurement / Reorder Needed List */}
        <div className="p-5 rounded-xl border border-amber-200 dark:border-amber-900/60 bg-amber-50/20 dark:bg-amber-950/10 shadow-xs space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-amber-200 dark:border-amber-800/60 pb-3">
            <div>
              <h2 className="text-base font-bold text-amber-900 dark:text-amber-200 flex items-center gap-2">
                <AlertTriangle className="w-4 h-4 text-amber-600" />
                {t('inventory.sec2Title')}
              </h2>
              <p className="text-xs text-amber-700 dark:text-amber-400">
                {t('inventory.sec2Subtitle')}
              </p>
            </div>
            <span className="text-xs font-semibold px-2.5 py-1 rounded-full bg-amber-100 text-amber-800 border border-amber-300 dark:bg-amber-900/60 dark:text-amber-200">
              {t('inventory.deficitItemsBadge', { count: formatNumber(lowStockItems.length) })}
            </span>
          </div>

          {lowStockItems.length === 0 ? (
            <div className="p-6 text-center text-emerald-700 dark:text-emerald-400 text-xs">
              <CheckCircle2 className="w-8 h-8 mx-auto mb-2 text-emerald-500" />
              {t('inventory.allItemsAboveThreshold')}
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="bg-amber-100/60 dark:bg-amber-900/40 text-amber-900 dark:text-amber-200 uppercase tracking-wider border-b border-amber-200 dark:border-amber-800">
                  <tr>
                    <th className="py-2.5 px-3 font-semibold">{t('inventory.colItemCode')}</th>
                    <th className="py-2.5 px-3 font-semibold">{t('inventory.colItemName')}</th>
                    <th className="py-2.5 px-3 font-semibold">{t('common.category')}</th>
                    <th className="py-2.5 px-3 font-semibold text-center">{t('inventory.colCurrentStock')}</th>
                    <th className="py-2.5 px-3 font-semibold text-center">{t('inventory.colReorderLevel')}</th>
                    <th className="py-2.5 px-3 font-semibold text-center">{t('inventory.colDeficit')}</th>
                    <th className="py-2.5 px-3 font-semibold text-right">{t('inventory.colEstUnitCost')}</th>
                    <th className="py-2.5 px-3 font-semibold text-right">{t('inventory.colEstReorderCost')}</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-amber-100 dark:divide-amber-900/30">
                  {lowStockItems.map((item) => {
                    const deficit = Math.max(0, item.reorderLevel - item.currentStock + 10);
                    const estReorderCost = deficit * Number(item.unitCost || 0);

                    return (
                      <tr key={item.id} className="hover:bg-amber-50/60 dark:hover:bg-amber-950/20">
                        <td className="py-3 px-3 font-mono font-bold text-amber-800 dark:text-amber-300">
                          {item.code}
                        </td>
                        <td className="py-3 px-3 font-medium text-slate-800 dark:text-slate-200">
                          {localizeField(item.name, item.nameSinhala)}
                        </td>
                        <td className="py-3 px-3 text-slate-600 dark:text-slate-400">
                          {translateCategory(item.category)}
                        </td>
                        <td className="py-3 px-3 text-center">
                          <span
                            className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                              item.currentStock === 0
                                ? 'bg-rose-100 text-rose-800 dark:bg-rose-950/60 dark:text-rose-300'
                                : 'bg-amber-100 text-amber-800 dark:bg-amber-950/60 dark:text-amber-300'
                            }`}
                          >
                            {formatNumber(item.currentStock)} {translateUnit(item.unit)}
                          </span>
                        </td>
                        <td className="py-3 px-3 text-center font-mono text-slate-600 dark:text-slate-400">
                          {formatNumber(item.reorderLevel)} {translateUnit(item.unit)}
                        </td>
                        <td className="py-3 px-3 text-center font-mono font-bold text-rose-600 dark:text-rose-400">
                          +{formatNumber(deficit)} {translateUnit(item.unit)}
                        </td>
                        <td className="py-3 px-3 text-right font-mono">
                          {formatCurrency(item.unitCost)}
                        </td>
                        <td className="py-3 px-3 text-right font-mono font-bold text-slate-900 dark:text-slate-100">
                          {formatCurrency(estReorderCost)}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </div>

        {/* Section 3: Recent Stock Inflows (GRN Deliveries) */}
        <div className="p-5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-xs space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-slate-100 dark:border-slate-800 pb-3">
            <div>
              <h2 className="text-base font-bold text-slate-900 dark:text-white flex items-center gap-2">
                <Truck className="w-4 h-4 text-purple-600" />
                {t('inventory.sec3Title')}
              </h2>
              <p className="text-xs text-slate-500">
                {t('inventory.sec3Subtitle')}
              </p>
            </div>
            <span className="text-xs text-slate-400">
              {t('inventory.showingLastDeliveries', { count: formatNumber(inflows.length) })}
            </span>
          </div>

          {inflows.length === 0 ? (
            <div className="p-6 text-center text-slate-400 text-xs">
              {t('inventory.noRecentInflows')}
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="bg-slate-50 dark:bg-slate-800/60 text-slate-600 dark:text-slate-400 uppercase tracking-wider border-b border-slate-200 dark:border-slate-800">
                  <tr>
                    <th className="py-2.5 px-3 font-semibold">{t('inventory.colDeliveryDate')}</th>
                    <th className="py-2.5 px-3 font-semibold">{t('inventory.colInvoiceGrnNum')}</th>
                    <th className="py-2.5 px-3 font-semibold">{t('inventory.colSupplierVendor')}</th>
                    <th className="py-2.5 px-3 font-semibold">{t('inventory.colItemName')}</th>
                    <th className="py-2.5 px-3 font-semibold text-center">{t('inventory.colQuantityAdded')}</th>
                    <th className="py-2.5 px-3 font-semibold text-right">{t('inventory.colUnitCost')}</th>
                    <th className="py-2.5 px-3 font-semibold">{t('inventory.colReceivedBy')}</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                  {inflows.map((inf) => (
                    <tr key={inf.id} className="hover:bg-slate-50/60 dark:hover:bg-slate-800/30">
                      <td className="py-3 px-3 text-slate-500">
                        {formatDate(inf.createdAt)}
                      </td>
                      <td className="py-3 px-3 font-mono font-bold text-purple-700 dark:text-purple-300">
                        {inf.invoiceNumber || 'GRN-AUTO'}
                      </td>
                      <td className="py-3 px-3 font-medium text-slate-800 dark:text-slate-200">
                        {inf.supplierName || t('inventory.defaultSupplierRegistered')}
                      </td>
                      <td className="py-3 px-3">
                        <span className="font-semibold text-slate-900 dark:text-slate-100">
                          {localizeField(inf.item?.name, (inf.item as any)?.nameSinhala)}
                        </span>
                        <span className="text-[10px] text-slate-400 ml-1">[{inf.item?.code}]</span>
                      </td>
                      <td className="py-3 px-3 text-center font-mono font-bold text-emerald-600 dark:text-emerald-400">
                        +{formatNumber(inf.quantity)} {translateUnit(inf.item?.unit)}
                      </td>
                      <td className="py-3 px-3 text-right font-mono">
                        {inf.unitCost ? formatCurrency(inf.unitCost) : '—'}
                      </td>
                      <td className="py-3 px-3 text-slate-600 dark:text-slate-400">
                        {localizeField(
                          inf.receivedBy?.officer?.fullName,
                          (inf.receivedBy?.officer as any)?.fullNameSinhala
                        ) ||
                          inf.receivedBy?.username ||
                          t('common.duties.STOREKEEPER')}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>

        {/* Printable Official Government Audit Sign-off Sheet */}
        <div className="p-6 bg-slate-50 dark:bg-slate-800/40 border border-slate-200 dark:border-slate-700 rounded-xl space-y-4 print:block hidden">
          <div className="text-center pb-3 border-b border-slate-300">
            <h3 className="font-bold uppercase text-sm">
              {t('inventory.printAuditCertHeader')}
            </h3>
            <p className="text-[11px] text-slate-500">
              {t('inventory.printAuditCertSub')}
            </p>
          </div>

          <div className="grid grid-cols-2 gap-8 pt-4 text-xs">
            <div className="text-center space-y-1">
              <div className="h-10 border-b border-slate-400"></div>
              <div className="font-bold">{t('inventory.printSigStorekeeperTitle')}</div>
              <div className="text-slate-500">{t('inventory.printSigStorekeeperSub')}</div>
            </div>
            <div className="text-center space-y-1">
              <div className="h-10 border-b border-slate-400"></div>
              <div className="font-bold">{t('inventory.printSigDsTitle')}</div>
              <div className="text-slate-500">{t('inventory.printSigDsSub')}</div>
            </div>
          </div>
        </div>
      </div>
    </PageScrollContainer>
  );
}
