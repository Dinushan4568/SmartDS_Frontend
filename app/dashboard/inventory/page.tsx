'use client';

import React, { useEffect, useState, useMemo } from 'react';
import { api } from '@/lib/api';
import {
  InventoryItem,
  StockInflow,
  ItemRequisition,
  RequisitionStatus,
} from '@/lib/types';
import { Button } from '@/components/ui/Button';
import { LoadingButton } from '@/components/common/LoadingButton';
import { AlertBanner } from '@/components/ui/AlertBanner';
import { Modal } from '@/components/ui/Modal';
import { Pagination } from '@/components/common/Pagination';
import {
  ResponsiveHeader,
  ResponsiveSection,
  ResponsiveGrid,
  ResponsiveCard,
  ResponsiveTable,
} from '@/components/responsive';
import { PageScrollContainer } from '@/components/common/scroll';
import { TableSkeleton, CardSkeleton } from '@/components/common/skeletons';
import {
  Package,
  AlertTriangle,
  CheckCircle2,
  Clock,
  RefreshCw,
  Plus,
  ArrowRight,
  ShieldCheck,
  CheckSquare,
  Building2,
  Search,
  SlidersHorizontal,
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
  UserCheck,
  FileText,
  DollarSign,
  ShoppingCart,
  Eye,
  ClipboardList,
  ClipboardCheck,
  Send,
  FileCheck,
} from 'lucide-react';
import { useNotification } from '@/components/ui/NotificationProvider';
import { useLanguage } from '@/hooks/useLanguage';

export default function StoreInventoryPage() {
  const { confirm, notify } = useNotification();
  const { language, t, formatDate, formatNumber, formatCurrency, localizeField } = useLanguage();
  const translateCategory = (cat?: string | null) =>
    cat ? t(`inventory.category.${cat}`, undefined, cat) : t('inventory.category.General');
  const translateUnit = (unit?: string | null) =>
    unit ? t(`inventory.unit.${unit}`, undefined, unit) : '';
  const [currentUser, setCurrentUser] = useState<any>(null);
  const [summary, setSummary] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [tableLoading, setTableLoading] = useState(false);
  const [activeTab, setActiveTab] = useState<'catalog' | 'requisitions' | 'inflows' | 'reports'>('catalog');

  // Complete Catalog Lookup & Branches (for Requisition selectors)
  const [allItemsLookup, setAllItemsLookup] = useState<InventoryItem[]>([]);
  const [branches, setBranches] = useState<any[]>([]);

  // Requisition Basket (Multi-item cart for office requisitions)
  const [requisitionBasket, setRequisitionBasket] = useState<{ item: InventoryItem; requestedQty: number }[]>([]);

  // Catalog Table State
  const [catalogItems, setCatalogItems] = useState<InventoryItem[]>([]);
  const [catalogTotal, setCatalogTotal] = useState(0);
  const [catalogPage, setCatalogPage] = useState(1);
  const [catalogPageSize, setCatalogPageSize] = useState(8); // Default 8 as requested
  const [catalogSearch, setCatalogSearch] = useState('');
  const [catalogCategory, setCatalogCategory] = useState('ALL');
  const [catalogStockStatus, setCatalogStockStatus] = useState('ALL');

  // Requisitions State
  const [requisitions, setRequisitions] = useState<ItemRequisition[]>([]);
  const [requisitionsTotal, setRequisitionsTotal] = useState(0);
  const [reqPage, setReqPage] = useState(1);
  const [reqPageSize, setReqPageSize] = useState(8);
  const [reqStatusFilter, setReqStatusFilter] = useState('ALL');
  const [reqSearch, setReqSearch] = useState('');
  const [reqStatusCounts, setReqStatusCounts] = useState<Record<string, number>>({});
  const [reqOwnershipFilter, setReqOwnershipFilter] = useState<'ALL' | 'MY_BRANCH' | 'PENDING_ME' | 'MY'>('ALL');

  // Stock Inflows State
  const [inflows, setInflows] = useState<StockInflow[]>([]);
  const [inflowsTotal, setInflowsTotal] = useState(0);
  const [inflowPage, setInflowPage] = useState(1);
  const [inflowPageSize, setInflowPageSize] = useState(8);

  // Feedback Notification
  const [feedback, setFeedback] = useState<{ type: 'success' | 'error'; message: string } | null>(null);

  // Modals
  const [stockInflowModalOpen, setStockInflowModalOpen] = useState(false);
  const [selectedItemForInflow, setSelectedItemForInflow] = useState<InventoryItem | null>(null);
  const [inflowForm, setInflowForm] = useState({
    itemId: '',
    addQty: 10,
    invoiceNumber: '',
    supplierName: '',
    unitCost: 0,
    notes: '',
  });

  const [newItemModalOpen, setNewItemModalOpen] = useState(false);
  const [itemCodePreview, setItemCodePreview] = useState('');
  const [itemCodePreviewError, setItemCodePreviewError] = useState(false);
  const [newItemForm, setNewItemForm] = useState({
    name: '',
    nameSinhala: '',
    category: 'Stationery',
    unit: 'Units',
    unitCost: 0,
    currentStock: 0,
    reorderLevel: 10,
    location: '',
    description: '',
  });

  // Requisition Submission Modal State (`make_request`)
  const [createReqModalOpen, setCreateReqModalOpen] = useState(false);
  const [reqForm, setReqForm] = useState({
    purpose: '',
    branchId: '',
    items: [{ itemId: '', requestedQty: 1 }],
  });

  // Workflow Stage Action Modal (Recommend / Approve / Reject)
  const [actionReqModalOpen, setActionReqModalOpen] = useState(false);
  const [selectedReqForAction, setSelectedReqForAction] = useState<ItemRequisition | null>(null);
  const [actionStage, setActionStage] = useState<'recommend' | 'approve' | 'reject'>('recommend');
  const [actionRemarks, setActionRemarks] = useState('');
  const [actionItemQuantities, setActionItemQuantities] = useState<Record<string, number>>({});
  const [submittingAction, setSubmittingAction] = useState(false);

  // Requisition Details / Voucher Modal
  const [voucherModalOpen, setVoucherModalOpen] = useState(false);
  const [selectedVoucherReq, setSelectedVoucherReq] = useState<ItemRequisition | null>(null);

  // Initial Load
  useEffect(() => {
    const user = api.getUser();
    setCurrentUser(user);
    const role = user?.role || '';
    const hasStore =
      user?.primaryDuty?.dutyCode === 'STOREKEEPER' ||
      (user?.dutyAssignments || []).some((d: any) => d.dutyCode === 'STOREKEEPER');
    const authAll = hasStore || role === 'ADMIN' || role === 'DEV' || role === 'STAFF_OFFICER';
    const authBranch = role === 'SECTION_HEAD';

    if (!authAll && !authBranch) {
      setReqOwnershipFilter('MY');
    } else if (authBranch && !authAll) {
      setReqOwnershipFilter('MY_BRANCH');
    } else {
      setReqOwnershipFilter('ALL');
    }

    loadSummaryData();
    loadCatalogData(1, 8);
    loadAllItemsLookup();
    loadBranches();
  }, []);

  useEffect(() => {
    if (!newItemModalOpen) return;

    let active = true;
    setItemCodePreview('');
    setItemCodePreviewError(false);
    api
      .get<any>('/inventory/items/next-code-preview')
      .then((res) => {
        if (active && res.data?.code) setItemCodePreview(res.data.code);
      })
      .catch((err: any) => {
        if (!active) return;
        setItemCodePreviewError(true);
        notify({
          type: 'error',
          title: t('inventory.codePreviewUnavailableTitle'),
          message: err.message || t('inventory.codePreviewUnavailableMessage'),
        });
      });

    return () => {
      active = false;
    };
  }, [newItemModalOpen, notify, t]);

  const loadSummaryData = async () => {
    try {
      const res = await api.get<any>('/inventory/summary');
      if (res.data) setSummary(res.data);
    } catch (err) {
      console.error('Failed to load summary', err);
    }
  };

  const loadAllItemsLookup = async () => {
    try {
      const res = await api.get<any>('/inventory/items/lookup');
      if (res.data) setAllItemsLookup(res.data);
    } catch (err) {
      console.error('Failed to load items lookup', err);
    }
  };

  const loadBranches = async () => {
    try {
      const res = await api.get<any>('/branches');
      if (res.data) {
        setBranches(res.data.branches || res.data || []);
      }
    } catch (err) {
      console.error('Failed to load branches', err);
    }
  };

  // Load Catalog Items
  const loadCatalogData = async (page = catalogPage, pageSize = catalogPageSize) => {
    setTableLoading(true);
    try {
      const params = new URLSearchParams({
        page: String(page),
        pageSize: String(pageSize),
        search: catalogSearch,
        category: catalogCategory,
        stockStatus: catalogStockStatus,
      });

      const res = await api.get<any>(`/inventory/items?${params.toString()}`);
      if (res.data) {
        setCatalogItems(res.data.items || []);
        setCatalogTotal(res.data.total || 0);
      }
    } catch (err) {
      console.error('Failed to load catalog', err);
    } finally {
      setTableLoading(false);
      setLoading(false);
    }
  };

  // Load Requisitions
  const loadRequisitionsData = async (page = reqPage, pageSize = reqPageSize) => {
    setTableLoading(true);
    try {
      const params = new URLSearchParams({
        page: String(page),
        pageSize: String(pageSize),
        status: reqStatusFilter,
        search: reqSearch,
        scope: reqOwnershipFilter,
      });

      const res = await api.get<any>(`/inventory/requisitions?${params.toString()}`);
      if (res.data) {
        setRequisitions(res.data.requisitions || []);
        setRequisitionsTotal(res.data.total || 0);
        setReqStatusCounts(res.data.statusCounts || {});
      }
    } catch (err) {
      console.error('Failed to load requisitions', err);
    } finally {
      setTableLoading(false);
    }
  };

  // Load Stock Inflows
  const loadInflowsData = async (page = inflowPage, pageSize = inflowPageSize) => {
    setTableLoading(true);
    try {
      const params = new URLSearchParams({
        page: String(page),
        pageSize: String(pageSize),
      });

      const res = await api.get<any>(`/inventory/inflows?${params.toString()}`);
      if (res.data) {
        setInflows(res.data.inflows || []);
        setInflowsTotal(res.data.total || 0);
      }
    } catch (err) {
      console.error('Failed to load inflows', err);
    } finally {
      setTableLoading(false);
    }
  };

  // Watch filters
  useEffect(() => {
    if (activeTab === 'catalog') {
      loadCatalogData(1, catalogPageSize);
    } else if (activeTab === 'requisitions') {
      loadRequisitionsData(1, reqPageSize);
    } else if (activeTab === 'inflows') {
      loadInflowsData(1, inflowPageSize);
    }
  }, [activeTab, catalogCategory, catalogStockStatus, reqStatusFilter, reqOwnershipFilter]);

  // Handle Direct Requisition from Item Row
  const handleDirectRequestItem = (item: InventoryItem) => {
    const userBranchId = currentUser?.officer?.branchId || branches[0]?.id || '';
    setReqForm({
      purpose: '',
      branchId: userBranchId,
      items: [{ itemId: item.id, requestedQty: 1 }],
    });
    setCreateReqModalOpen(true);
  };

  // Add Item to Requisition Basket
  const handleAddToBasket = (item: InventoryItem, qty = 1) => {
    setRequisitionBasket((prev) => {
      const existing = prev.find((b) => b.item.id === item.id);
      if (existing) {
        return prev.map((b) =>
          b.item.id === item.id ? { ...b, requestedQty: b.requestedQty + qty } : b
        );
      }
      return [...prev, { item, requestedQty: qty }];
    });
    setFeedback({
      type: 'success',
      message: t('inventory.addedToBasketSuccess', {
        name: localizeField(item.name, item.nameSinhala),
      }),
    });
  };

  const handleOpenBasketRequisition = () => {
    if (requisitionBasket.length === 0) return;
    const userBranchId = currentUser?.officer?.branchId || branches[0]?.id || '';
    setReqForm({
      purpose: '',
      branchId: userBranchId,
      items: requisitionBasket.map((b) => ({
        itemId: b.item.id,
        requestedQty: b.requestedQty,
      })),
    });
    setCreateReqModalOpen(true);
  };

  // Handle Stock Inflow Submission (Storekeeper GRN)
  const handleStockInflowSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!inflowForm.itemId || inflowForm.addQty <= 0) return;

    setSubmittingAction(true);
    try {
      await api.post<any>('/inventory/stock-inflow', inflowForm);
      setFeedback({ type: 'success', message: t('inventory.stockReceivedSuccess') });
      setStockInflowModalOpen(false);
      loadSummaryData();
      loadCatalogData();
      loadAllItemsLookup();
      if (activeTab === 'inflows') loadInflowsData();
    } catch (err: any) {
      setFeedback({ type: 'error', message: err.message || t('inventory.stockReceivedError') });
    } finally {
      setSubmittingAction(false);
    }
  };

  // Handle New Item Submission
  const handleNewItemSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newItemForm.name) return;

    setSubmittingAction(true);
    try {
      const res = await api.post<any>('/inventory/items', newItemForm);
      setFeedback({
        type: 'success',
        message: res.data?.code
          ? t('inventory.itemAddedWithCodeSuccess', { code: res.data.code })
          : t('inventory.itemAddedSuccess'),
      });
      setNewItemModalOpen(false);
      setNewItemForm({
        name: '',
        nameSinhala: '',
        category: 'Stationery',
        unit: 'Units',
        unitCost: 0,
        currentStock: 0,
        reorderLevel: 10,
        location: '',
        description: '',
      });
      loadSummaryData();
      loadCatalogData();
      loadAllItemsLookup();
    } catch (err: any) {
      setFeedback({ type: 'error', message: err.message || t('inventory.itemAddedError') });
    } finally {
      setSubmittingAction(false);
    }
  };

  // Handle Create Requisition Submission (`make_request`)
  const handleCreateRequisitionSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!reqForm.purpose.trim() || reqForm.items.some((i) => !i.itemId || i.requestedQty <= 0)) {
      setFeedback({ type: 'error', message: t('inventory.requisitionValidationError') });
      return;
    }

    setSubmittingAction(true);
    try {
      const res = await api.post<any>('/inventory/requisitions', reqForm);
      setFeedback({
        type: 'success',
        message: res.data?.requisitionNumber
          ? t('inventory.requisitionSubmittedWithNumberSuccess', { number: res.data.requisitionNumber })
          : t('inventory.requisitionSubmittedSuccess'),
      });
      setCreateReqModalOpen(false);
      setRequisitionBasket([]); // Clear basket on submission
      setReqForm({
        purpose: '',
        branchId: currentUser?.officer?.branchId || '',
        items: [{ itemId: allItemsLookup[0]?.id || '', requestedQty: 1 }],
      });
      loadSummaryData();
      loadCatalogData();
      loadAllItemsLookup();
      setActiveTab('requisitions');
      loadRequisitionsData();
    } catch (err: any) {
      setFeedback({ type: 'error', message: err.message || t('inventory.requisitionCreateError') });
    } finally {
      setSubmittingAction(false);
    }
  };

  // Handle Stage Actions (Recommend / Approve / Reject / Issue / Confirm)
  const openActionModal = (req: ItemRequisition, stage: 'recommend' | 'approve' | 'reject') => {
    setSelectedReqForAction(req);
    setActionStage(stage);
    setActionRemarks('');
    const initialQty: Record<string, number> = {};
    req.items.forEach((it) => {
      if (stage === 'recommend') {
        initialQty[it.id] = it.recommendedQty || it.requestedQty;
      } else if (stage === 'approve') {
        initialQty[it.id] = it.approvedQty || it.recommendedQty || it.requestedQty;
      }
    });
    setActionItemQuantities(initialQty);
    setActionReqModalOpen(true);
  };

  const submitRequisitionAction = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedReqForAction) return;

    setSubmittingAction(true);
    try {
      if (actionStage === 'recommend') {
        const payload = {
          remarks: actionRemarks,
          items: Object.entries(actionItemQuantities).map(([id, recommendedQty]) => ({
            id,
            recommendedQty,
          })),
        };
        await api.post<any>(`/inventory/requisitions/${selectedReqForAction.id}/recommend`, payload);
        setFeedback({ type: 'success', message: t('inventory.requisitionRecommendedSuccess') });
      } else if (actionStage === 'approve') {
        const payload = {
          remarks: actionRemarks,
          items: Object.entries(actionItemQuantities).map(([id, approvedQty]) => ({
            id,
            approvedQty,
          })),
        };
        await api.post<any>(`/inventory/requisitions/${selectedReqForAction.id}/approve`, payload);
        setFeedback({ type: 'success', message: t('inventory.requisitionApprovedSuccess') });
      } else if (actionStage === 'reject') {
        await api.post<any>(`/inventory/requisitions/${selectedReqForAction.id}/reject`, {
          reason: actionRemarks,
        });
        setFeedback({ type: 'success', message: t('inventory.requisitionRejectedSuccess') });
      }

      setActionReqModalOpen(false);
      loadSummaryData();
      loadRequisitionsData();
      if (voucherModalOpen && selectedVoucherReq?.id === selectedReqForAction.id) {
        setVoucherModalOpen(false);
      }
    } catch (err: any) {
      setFeedback({ type: 'error', message: err.message || t('inventory.actionFailedError') });
    } finally {
      setSubmittingAction(false);
    }
  };

  const handleIssueRequisition = async (reqId: string, reqNum: string) => {
    const confirmed = await confirm({
      title: t('inventory.confirmIssueTitle'),
      message: t('inventory.confirmIssueMessage', { number: reqNum }),
      confirmLabel: t('inventory.confirmIssueLabel'),
      tone: 'danger',
    });
    if (!confirmed) {
      return;
    }

    try {
      await api.post<any>(`/inventory/requisitions/${reqId}/issue`, {});
      setFeedback({ type: 'success', message: t('inventory.itemsIssuedForReqSuccess', { number: reqNum }) });
      loadSummaryData();
      loadCatalogData();
      loadAllItemsLookup();
      loadRequisitionsData();
      if (voucherModalOpen) setVoucherModalOpen(false);
    } catch (err: any) {
      setFeedback({ type: 'error', message: err.message || t('inventory.issueItemsError') });
    }
  };

  const handleConfirmRequisition = async (reqId: string, reqNum: string) => {
    try {
      await api.post<any>(`/inventory/requisitions/${reqId}/confirm`, {});
      setFeedback({ type: 'success', message: t('inventory.requisitionConfirmedSuccess', { number: reqNum }) });
      loadSummaryData();
      loadRequisitionsData();
      if (voucherModalOpen) setVoucherModalOpen(false);
    } catch (err: any) {
      setFeedback({ type: 'error', message: err.message || t('inventory.confirmReceiptError') });
    }
  };

  // Open Requisition Details / Voucher Modal (Only own requests for all users; Storekeeper can access all)
  const openVoucherModal = (req: ItemRequisition) => {
    const isApplicant = req.applicantId === currentUser?.id;
    if (!isStorekeeper && !isApplicant) {
      setFeedback({ type: 'error', message: t('inventory.voucherAccessDeniedError') });
      return;
    }
    setSelectedVoucherReq(req);
    setVoucherModalOpen(true);
  };

  // Role permissions: Only explicit STOREKEEPER duty can manage warehouse stock & issue items
  const role = currentUser?.role || '';
  const isStorekeeper =
    currentUser?.primaryDuty?.dutyCode === 'STOREKEEPER' ||
    (currentUser?.dutyAssignments || []).some((d: any) => d.dutyCode === 'STOREKEEPER');

  const isSectionHead = role === 'SECTION_HEAD' || role === 'ADMIN' || role === 'DEV';
  const isStaffOfficer = role === 'STAFF_OFFICER' || role === 'ADMIN' || role === 'DEV';

  const isAuthorizedToViewAll = isStorekeeper || role === 'ADMIN' || role === 'DEV' || role === 'STAFF_OFFICER';
  const isAuthorizedScopeUser = isAuthorizedToViewAll || role === 'SECTION_HEAD';

  // Requisitions are scoped accurately by the backend based on user authority
  const filteredRequisitions = useMemo(() => {
    return requisitions;
  }, [requisitions]);

  // Helper status badge styling
  const renderRequisitionStatusBadge = (status: RequisitionStatus) => {
    switch (status) {
      case 'REQUESTED':
        return (
          <span className="px-2 py-0.5 rounded text-[11px] font-semibold bg-blue-50 text-blue-700 border border-blue-200 dark:bg-blue-950/50 dark:text-blue-300 dark:border-blue-800 flex items-center gap-1 w-fit">
            <Clock className="w-3 h-3 text-blue-600" />
            <span>{t('inventory.stageBadge.REQUESTED')}</span>
          </span>
        );
      case 'RECOMMENDED':
        return (
          <span className="px-2 py-0.5 rounded text-[11px] font-semibold bg-amber-50 text-amber-700 border border-amber-200 dark:bg-amber-950/50 dark:text-amber-300 dark:border-amber-800 flex items-center gap-1 w-fit">
            <Check className="w-3 h-3 text-amber-600" />
            <span>{t('inventory.stageBadge.RECOMMENDED')}</span>
          </span>
        );
      case 'APPROVED':
        return (
          <span className="px-2 py-0.5 rounded text-[11px] font-semibold bg-purple-50 text-purple-700 border border-purple-200 dark:bg-purple-950/50 dark:text-purple-300 dark:border-purple-800 flex items-center gap-1 w-fit">
            <CheckCircle2 className="w-3 h-3 text-purple-600" />
            <span>{t('inventory.stageBadge.APPROVED')}</span>
          </span>
        );
      case 'ISSUED':
        return (
          <span className="px-2 py-0.5 rounded text-[11px] font-semibold bg-indigo-50 text-indigo-700 border border-indigo-200 dark:bg-indigo-950/50 dark:text-indigo-300 dark:border-indigo-800 flex items-center gap-1 w-fit">
            <Package className="w-3 h-3 text-indigo-600" />
            <span>{t('inventory.stageBadge.ISSUED')}</span>
          </span>
        );
      case 'CONFIRMED':
        return (
          <span className="px-2 py-0.5 rounded text-[11px] font-semibold bg-emerald-50 text-emerald-700 border border-emerald-200 dark:bg-emerald-950/50 dark:text-emerald-300 dark:border-emerald-800 flex items-center gap-1 w-fit">
            <CheckCircle2 className="w-3 h-3 text-emerald-600" />
            <span>{t('inventory.stageBadge.CONFIRMED')}</span>
          </span>
        );
      case 'REJECTED':
        return (
          <span className="px-2 py-0.5 rounded text-[11px] font-semibold bg-rose-50 text-rose-700 border border-rose-200 dark:bg-rose-950/50 dark:text-rose-300 dark:border-rose-800 flex items-center gap-1 w-fit">
            <X className="w-3 h-3 text-rose-600" />
            <span>{t('inventory.stageBadge.REJECTED')}</span>
          </span>
        );
      default:
        return null;
    }
  };

  return (
    <PageScrollContainer spacing="tight">
      {/* ── Top Header ────────────────────────────────────────────── */}
      <ResponsiveHeader
        breadcrumb={
          <>
            <span className="text-primary-600 dark:text-primary-400">{t('inventory.breadcrumbGroup')}</span>
            <span>•</span>
            <span>{t('inventory.breadcrumbModule')}</span>
          </>
        }
        icon={<Package className="w-4 h-4 sm:w-5 sm:h-5 text-purple-600 dark:text-purple-400" />}
        title={t('inventory.pageTitle')}
        actions={
          <div className="flex items-center gap-2 flex-wrap">
            <LoadingButton
              variant="outline"
              size="sm"
              icon={<RefreshCw className={`w-3.5 h-3.5 ${tableLoading ? 'animate-spin' : ''}`} />}
              onClick={() => {
                loadSummaryData();
                loadAllItemsLookup();
                if (activeTab === 'catalog') loadCatalogData();
                else if (activeTab === 'requisitions') loadRequisitionsData();
                else if (activeTab === 'inflows') loadInflowsData();
              }}
              loading={tableLoading}
              loadingText={t('inventory.refreshing')}
            >
              {t('common.refresh')}
            </LoadingButton>

            {/* Requisition Basket / Request Items Action */}
            <Button
              variant={requisitionBasket.length > 0 ? 'primary' : 'outline'}
              size="sm"
              icon={<ShoppingCart className="w-3.5 h-3.5" />}
              onClick={() => {
                if (requisitionBasket.length > 0) {
                  handleOpenBasketRequisition();
                } else {
                  const userBranchId = currentUser?.officer?.branchId || branches[0]?.id || '';
                  setReqForm({
                    purpose: '',
                    branchId: userBranchId,
                    items: [{ itemId: allItemsLookup[0]?.id || '', requestedQty: 1 }],
                  });
                  setCreateReqModalOpen(true);
                }
              }}
              className={
                requisitionBasket.length > 0
                  ? 'bg-purple-600 hover:bg-purple-700 text-white border-purple-600'
                  : 'text-purple-700 border-purple-300 hover:bg-purple-50 dark:text-purple-300 dark:border-purple-800 dark:hover:bg-purple-950/40'
              }
            >
              {requisitionBasket.length > 0
                ? t('inventory.basketAndSubmit', { count: formatNumber(requisitionBasket.length) })
                : t('inventory.newRequisitionBtn')}
            </Button>

            {isStorekeeper && (
              <>
                <Button
                  variant="outline"
                  size="sm"
                  icon={<Truck className="w-3.5 h-3.5 text-emerald-600" />}
                  onClick={() => {
                    setSelectedItemForInflow(catalogItems[0] || null);
                    setInflowForm({
                      itemId: catalogItems[0]?.id || allItemsLookup[0]?.id || '',
                      addQty: 20,
                      invoiceNumber: '',
                      supplierName: '',
                      unitCost: Number(catalogItems[0]?.unitCost || 0),
                      notes: '',
                    });
                    setStockInflowModalOpen(true);
                  }}
                >
                  {t('inventory.receiveStockBtn')}
                </Button>

                <Button
                  variant="primary"
                  size="sm"
                  icon={<Plus className="w-3.5 h-3.5" />}
                  className="bg-purple-600 hover:bg-purple-700 text-white border-purple-600"
                  onClick={() => setNewItemModalOpen(true)}
                >
                  {t('inventory.addCatalogItemBtn')}
                </Button>
              </>
            )}
          </div>
        }
      />

      {/* ── Feedback Notification Banner ──────────────────────────── */}
      {feedback && (
        <AlertBanner
          type={feedback.type}
          message={feedback.message}
          onClose={() => setFeedback(null)}
        />
      )}

      {/* ── Requisition Basket Bar (When items are in basket) ──────── */}
      {requisitionBasket.length > 0 && (
        <div className="p-3.5 rounded-xl border border-purple-300 bg-purple-50/80 dark:bg-purple-950/40 dark:border-purple-800 flex items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-9 h-9 rounded-lg bg-purple-600 text-white flex items-center justify-center font-semibold shrink-0">
              <ShoppingCart className="w-4 h-4" />
            </div>
            <div className="min-w-0">
              <div className="text-xs font-semibold text-purple-950 dark:text-purple-100 flex items-center gap-2">
                <span>
                  {t('inventory.basketSelectedTitle', { count: formatNumber(requisitionBasket.length) })}
                </span>
                <span className="px-2 py-0.5 rounded-md text-[11px] font-medium bg-purple-100 dark:bg-purple-900 text-purple-800 dark:text-purple-200 border border-purple-200/80 dark:border-purple-800">
                  {t('inventory.readyToRequest')}
                </span>
              </div>
              <div className="text-xs text-purple-700 dark:text-purple-300 truncate max-w-xl mt-0.5">
                {requisitionBasket
                  .map((b) => `${formatNumber(b.requestedQty)}× ${localizeField(b.item.name, b.item.nameSinhala)}`)
                  .join(' • ')}
              </div>
            </div>
          </div>
          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => setRequisitionBasket([])}
              className="text-xs text-slate-600 hover:text-slate-900 dark:text-slate-300 dark:hover:text-white px-2.5 py-1"
            >
              {t('common.clear')}
            </button>
            <Button
              variant="primary"
              size="sm"
              className="text-xs bg-purple-600 hover:bg-purple-700 text-white border-purple-600 flex items-center gap-1.5"
              onClick={handleOpenBasketRequisition}
            >
              <span>{t('inventory.submitRequisition')}</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Button>
          </div>
        </div>
      )}

      {/* ── KPI Metrics Grid ───────────────────────────────────────── */}
      <ResponsiveGrid className="grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5">
        {/* Total Catalog Items */}
        <ResponsiveCard padding="normal" className="rounded-xl shadow-none">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider">
              {t('inventory.kpiWarehouseItems')}
            </span>
            <div className="p-1.5 rounded-lg bg-purple-50 text-purple-600 dark:bg-purple-950/50 dark:text-purple-400">
              <Package className="w-4 h-4" />
            </div>
          </div>
          <div className="mt-2 text-2xl font-bold tabular-nums text-slate-900 dark:text-white">
            {formatNumber(summary?.totalItems ?? catalogTotal)}
          </div>
          <div className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
            {t('inventory.kpiActiveCatalogSkus')}
          </div>
        </ResponsiveCard>

        {/* Low Stock Alerts */}
        <ResponsiveCard padding="normal" className="rounded-xl shadow-none">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider">
              {t('inventory.kpiLowStockAlerts')}
            </span>
            <div className="p-1.5 rounded-lg bg-amber-50 text-amber-600 dark:bg-amber-950/50 dark:text-amber-400">
              <AlertTriangle className="w-4 h-4" />
            </div>
          </div>
          <div className="mt-2 text-2xl font-bold tabular-nums text-amber-600 dark:text-amber-400">
            {formatNumber(summary?.lowStockCount ?? 0)}
          </div>
          <div className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
            {t('inventory.kpiBelowReorderThreshold')}
          </div>
        </ResponsiveCard>

        {/* Pending Stage 2 & 3 Approvals */}
        <ResponsiveCard padding="normal" className="rounded-xl shadow-none">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider">
              {t('inventory.kpiPendingApprovals')}
            </span>
            <div className="p-1.5 rounded-lg bg-blue-50 text-blue-600 dark:bg-blue-950/50 dark:text-blue-400">
              <Clock className="w-4 h-4" />
            </div>
          </div>
          <div className="mt-2 text-2xl font-bold tabular-nums text-blue-600 dark:text-blue-400">
            {formatNumber(summary?.pendingApprovalCount ?? 0)}
          </div>
          <div className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
            {t('inventory.kpiStage12Review')}
          </div>
        </ResponsiveCard>

        {/* Pending Stage 4 Warehouse Issues */}
        <ResponsiveCard padding="normal" className="rounded-xl shadow-none">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider">
              {t('inventory.kpiReadyToIssue')}
            </span>
            <div className="p-1.5 rounded-lg bg-indigo-50 text-indigo-600 dark:bg-indigo-950/50 dark:text-indigo-400">
              <Truck className="w-4 h-4" />
            </div>
          </div>
          <div className="mt-2 text-2xl font-bold tabular-nums text-indigo-600 dark:text-indigo-400">
            {formatNumber(summary?.pendingIssueCount ?? 0)}
          </div>
          <div className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
            {t('inventory.kpiApprovedForStorekeeper')}
          </div>
        </ResponsiveCard>

        {/* Total Stock Valuation */}
        <ResponsiveCard padding="normal" className="rounded-xl shadow-none">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider">
              {t('inventory.kpiStockValuation')}
            </span>
            <div className="p-1.5 rounded-lg bg-emerald-50 text-emerald-600 dark:bg-emerald-950/50 dark:text-emerald-400">
              <DollarSign className="w-4 h-4" />
            </div>
          </div>
          <div className="mt-2 text-xl font-bold tabular-nums text-emerald-700 dark:text-emerald-400 truncate">
            {formatCurrency(summary?.totalValuation || 0, {
              minimumFractionDigits: 0,
              maximumFractionDigits: 0,
            })}
          </div>
          <div className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
            {t('inventory.kpiCurrentWarehouseAssets')}
          </div>
        </ResponsiveCard>
      </ResponsiveGrid>

      {/* ── Operational Navigation Tabs ────────────────────────────── */}
      <div className="border-b border-slate-200 dark:border-slate-800">
        <div className="flex items-center gap-6 overflow-x-auto">
          <button
            type="button"
            onClick={() => setActiveTab('catalog')}
            className={`pb-3 text-xs sm:text-sm font-semibold border-b-2 transition-colors whitespace-nowrap flex items-center gap-1.5 ${
              activeTab === 'catalog'
                ? 'border-purple-600 text-purple-600 dark:text-purple-400'
                : 'border-transparent text-slate-500 hover:text-slate-800 dark:hover:text-slate-200'
            }`}
          >
            <Package className="w-4 h-4" />
            <span>{t('inventory.tabCatalog')}</span>
            <span className="px-1.5 py-0.5 rounded-md text-[11px] bg-purple-50 text-purple-700 border border-purple-200/80 dark:bg-purple-900/60 dark:text-purple-200 dark:border-purple-800 font-mono">
              {formatNumber(catalogTotal)}
            </span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('requisitions')}
            className={`pb-3 text-xs sm:text-sm font-semibold border-b-2 transition-colors whitespace-nowrap flex items-center gap-1.5 ${
              activeTab === 'requisitions'
                ? 'border-purple-600 text-purple-600 dark:text-purple-400'
                : 'border-transparent text-slate-500 hover:text-slate-800 dark:hover:text-slate-200'
            }`}
          >
            <Clock className="w-4 h-4" />
            <span>{t('inventory.tabRequisitions')}</span>
            {(summary?.pendingIssueCount > 0 || summary?.pendingApprovalCount > 0) && (
              <span className="w-2 h-2 rounded-full bg-purple-600" />
            )}
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('inflows')}
            className={`pb-3 text-xs sm:text-sm font-semibold border-b-2 transition-colors whitespace-nowrap flex items-center gap-1.5 ${
              activeTab === 'inflows'
                ? 'border-purple-600 text-purple-600 dark:text-purple-400'
                : 'border-transparent text-slate-500 hover:text-slate-800 dark:hover:text-slate-200'
            }`}
          >
            <Truck className="w-4 h-4" />
            <span>{t('inventory.tabInflows')}</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('reports')}
            className={`pb-3 text-xs sm:text-sm font-semibold border-b-2 transition-colors whitespace-nowrap flex items-center gap-1.5 ${
              activeTab === 'reports'
                ? 'border-purple-600 text-purple-600 dark:text-purple-400'
                : 'border-transparent text-slate-500 hover:text-slate-800 dark:hover:text-slate-200'
            }`}
          >
            <Printer className="w-4 h-4" />
            <span>{t('inventory.tabReports')}</span>
          </button>
        </div>
      </div>

      {/* ── TAB 1: MASTER WAREHOUSE CATALOG ─────────────────────────── */}
      {activeTab === 'catalog' && (
        <div className="space-y-4">
          {/* Search & Filter Panel */}
          <ResponsiveCard padding="normal" className="rounded-xl shadow-none">
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
              {/* Search */}
              <div className="relative">
                <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1.5">
                  {t('inventory.searchItemLabel')}
                </label>
                <div className="relative">
                  <Search className="w-4 h-4 absolute left-3 top-2.5 text-slate-400" />
                  <input
                    type="text"
                    aria-label={t('inventory.searchItemAria')}
                    placeholder={t('inventory.searchItemPlaceholder')}
                    value={catalogSearch}
                    onChange={(e) => {
                      setCatalogSearch(e.target.value);
                      setCatalogPage(1);
                    }}
                    onKeyDown={(e) => e.key === 'Enter' && loadCatalogData(1, catalogPageSize)}
                    className="w-full h-9 pl-9 pr-3 text-sm rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 focus:outline-none focus:ring-2 focus:ring-purple-500/20 focus:border-purple-500"
                  />
                </div>
              </div>

              {/* Category Filter */}
              <div>
                <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1.5">
                  {t('common.category')}
                </label>
                <select
                  aria-label={t('inventory.filterByCategoryAria')}
                  value={catalogCategory}
                  onChange={(e) => {
                    setCatalogCategory(e.target.value);
                    setCatalogPage(1);
                  }}
                  className="w-full h-9 px-3 text-sm rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 focus:outline-none focus:ring-2 focus:ring-purple-500/20 focus:border-purple-500"
                >
                  <option value="ALL">{t('inventory.allCategories')}</option>
                  <option value="Stationery">{t('inventory.category.Stationery')}</option>
                  <option value="IT Equipment">{t('inventory.category.IT Equipment')}</option>
                  <option value="Filing & Office">{t('inventory.category.Filing & Office')}</option>
                  <option value="Printing">{t('inventory.category.Printing')}</option>
                  <option value="Sanitation">{t('inventory.category.Sanitation')}</option>
                  <option value="Equipment">{t('inventory.category.Equipment')}</option>
                </select>
              </div>

              {/* Stock Status Filter */}
              <div>
                <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1.5">
                  {t('inventory.stockLevelLabel')}
                </label>
                <select
                  aria-label={t('inventory.filterByStockLevelAria')}
                  value={catalogStockStatus}
                  onChange={(e) => {
                    setCatalogStockStatus(e.target.value);
                    setCatalogPage(1);
                  }}
                  className="w-full h-9 px-3 text-sm rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 focus:outline-none focus:ring-2 focus:ring-purple-500/20 focus:border-purple-500"
                >
                  <option value="ALL">{t('inventory.allStockLevels')}</option>
                  <option value="LOW_STOCK">{t('inventory.stockLevelLow')}</option>
                  <option value="OUT_OF_STOCK">{t('inventory.stockLevelOut')}</option>
                </select>
              </div>

              {/* Action trigger */}
              <div className="flex items-end">
                <Button
                  variant="outline"
                  size="sm"
                  className="w-full h-9 justify-center"
                  onClick={() => loadCatalogData(1, catalogPageSize)}
                >
                  {t('common.applyFilters')}
                </Button>
              </div>
            </div>
          </ResponsiveCard>

          {/* Table Container */}
          <ResponsiveCard padding="none" className="rounded-xl shadow-none">
            {tableLoading ? (
              <div className="p-4">
                <TableSkeleton rows={8} cols={7} />
              </div>
            ) : catalogItems.length === 0 ? (
              <div className="text-center py-12 text-xs text-slate-400">
                {t('inventory.catalogEmpty')}
              </div>
            ) : (
              <ResponsiveTable minWidthClass="min-w-[850px]">
                <table className="w-full text-left text-xs sm:text-[13px]">
                  <thead className="border-b border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/80 text-slate-500 dark:text-slate-400 font-semibold uppercase tracking-wider text-[11px]">
                    <tr>
                      <th className="py-3 px-4 min-w-[110px]">{t('inventory.colItemCode')}</th>
                      <th className="py-3 px-4 min-w-[230px]">{t('inventory.colItemNameDesc')}</th>
                      <th className="py-3 px-4 min-w-[120px]">{t('common.category')}</th>
                      <th className="py-3 px-4 min-w-[130px]">{t('inventory.colCurrentStock')}</th>
                      <th className="py-3 px-4 min-w-[110px]">{t('inventory.colReorderLevelShort')}</th>
                      <th className="py-3 px-4 min-w-[110px]">{t('inventory.colUnitCost')}</th>
                      <th className="py-3 px-4 min-w-[100px]">{t('inventory.colBinLocation')}</th>
                      <th className="py-3 px-4 text-right min-w-[180px]">{t('common.actions')}</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 dark:divide-slate-800/60">
                    {catalogItems.map((item) => {
                      const isLowStock = item.currentStock <= item.reorderLevel;
                      const isOutOfStock = item.currentStock === 0;
                      const primaryName = localizeField(item.name, item.nameSinhala);
                      const secondaryName =
                        language === 'si'
                          ? item.nameSinhala && item.name !== item.nameSinhala
                            ? item.name
                            : null
                          : item.nameSinhala && item.nameSinhala !== item.name
                          ? item.nameSinhala
                          : null;

                      return (
                        <tr
                          key={item.id}
                          className="hover:bg-slate-50/60 dark:hover:bg-slate-800/40 transition-colors"
                        >
                          {/* Code */}
                          <td className="py-3 px-4 font-mono font-bold text-purple-700 dark:text-purple-400">
                            {item.code}
                          </td>

                          {/* Name */}
                          <td className="py-3 px-4">
                            <div className="font-bold text-slate-900 dark:text-white">
                              {primaryName}
                            </div>
                            {secondaryName && (
                              <div className="text-[11px] text-slate-500">
                                {secondaryName}
                              </div>
                            )}
                          </td>

                          {/* Category */}
                          <td className="py-3 px-4">
                            <span className="px-2 py-0.5 rounded text-[10px] font-semibold bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300">
                              {translateCategory(item.category)}
                            </span>
                          </td>

                          {/* Current Stock */}
                          <td className="py-3 px-4">
                            <div className="flex items-center gap-1.5">
                              <span
                                className={`text-sm font-extrabold ${
                                  isOutOfStock
                                    ? 'text-rose-600'
                                    : isLowStock
                                    ? 'text-amber-600 font-bold'
                                    : 'text-slate-900 dark:text-white'
                                }`}
                              >
                                {formatNumber(item.currentStock)}
                              </span>
                              <span className="text-[10px] text-slate-500">{translateUnit(item.unit)}</span>
                            </div>
                            {isLowStock && (
                              <div
                                className={`mt-0.5 inline-flex items-center gap-1 text-[10px] font-semibold ${
                                  isOutOfStock ? 'text-rose-600' : 'text-amber-600'
                                }`}
                              >
                                <AlertTriangle className="w-3 h-3" />
                                <span>
                                  {isOutOfStock
                                    ? t('inventory.stockStatusOutOfStock')
                                    : t('inventory.reorderNeeded')}
                                </span>
                              </div>
                            )}
                          </td>

                          {/* Reorder Level */}
                          <td className="py-3 px-4 text-slate-500">
                            {formatNumber(item.reorderLevel)} {translateUnit(item.unit)}
                          </td>

                          {/* Unit Cost */}
                          <td className="py-3 px-4 font-mono text-slate-700 dark:text-slate-300">
                            {formatCurrency(item.unitCost)}
                          </td>

                          {/* Location */}
                          <td className="py-3 px-4 text-slate-500 font-medium">
                            {item.location || '—'}
                          </td>

                          {/* Actions Column */}
                          <td className="py-3 px-4 text-right">
                            <div className="flex items-center justify-end gap-1.5 flex-wrap">
                              {/* Direct Request Item Button */}
                              <Button
                                variant="primary"
                                size="sm"
                                className="text-xs bg-purple-600 hover:bg-purple-700 text-white border-purple-600 flex items-center gap-1 px-2.5 py-1"
                                onClick={() => handleDirectRequestItem(item)}
                                title={t('inventory.requestItemTitle')}
                              >
                                <FileText className="w-3 h-3" />
                                <span>{t('inventory.requestBtn')}</span>
                              </Button>

                              {/* Add to Basket Button */}
                              <Button
                                variant="outline"
                                size="sm"
                                className="text-xs border-purple-200 text-purple-700 hover:bg-purple-50 dark:border-purple-800 dark:text-purple-300 px-2 py-1"
                                onClick={() => handleAddToBasket(item)}
                                title={t('inventory.addToBasketTitle')}
                              >
                                <ShoppingCart className="w-3 h-3" />
                                <span>{t('inventory.addToBasketBtn')}</span>
                              </Button>

                              {/* Storekeeper Stock Inflow */}
                              {isStorekeeper && (
                                <Button
                                  variant="outline"
                                  size="sm"
                                  className="text-xs border-slate-300 text-slate-700 dark:border-slate-700 dark:text-slate-300 px-2 py-1"
                                  onClick={() => {
                                    setSelectedItemForInflow(item);
                                    setInflowForm({
                                      itemId: item.id,
                                      addQty: item.reorderLevel * 2,
                                      invoiceNumber: '',
                                      supplierName: '',
                                      unitCost: Number(item.unitCost),
                                      notes: '',
                                    });
                                    setStockInflowModalOpen(true);
                                  }}
                                  title={t('inventory.addStockTitle')}
                                >
                                  <Plus className="w-3 h-3 text-emerald-600" />
                                  <span>{t('inventory.addStockBtn')}</span>
                                </Button>
                              )}
                            </div>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </ResponsiveTable>
            )}

            {/* Pagination Component matching image */}
            <div className="px-4 py-3 border-t border-slate-100 dark:border-slate-800">
              <Pagination
                currentPage={catalogPage}
                totalItems={catalogTotal}
                pageSize={catalogPageSize}
                onPageChange={(newPage) => {
                  setCatalogPage(newPage);
                  loadCatalogData(newPage, catalogPageSize);
                }}
                onPageSizeChange={(newSize) => {
                  setCatalogPageSize(newSize);
                  setCatalogPage(1);
                  loadCatalogData(1, newSize);
                }}
                pageSizeOptions={[8, 16, 24, 48]}
                showPageSizeSelector
                showRecordInfo
                showFirstLastButtons
                itemLabel={t('common.records')}
              />
            </div>
          </ResponsiveCard>
        </div>
      )}

      {/* ── TAB 2: REQUISITIONS & 5-STAGE WORKFLOW ───────────────────── */}
      {activeTab === 'requisitions' && (
        <div className="space-y-4">
          {/* Sub-Filters: Ownership & Quick Scopes */}
          <div className="flex items-center justify-between flex-wrap gap-2 pb-2 border-b border-slate-200 dark:border-slate-800">
            <div className="flex items-center gap-1.5 flex-wrap">
              <span className="text-xs font-semibold text-slate-500 dark:text-slate-400 mr-1">
                {t('inventory.scopeLabel')}
              </span>
              {isAuthorizedToViewAll && (
                <button
                  type="button"
                  onClick={() => {
                    setReqOwnershipFilter('ALL');
                    setReqPage(1);
                  }}
                  className={`px-2.5 py-1.5 text-xs rounded-lg font-medium transition-colors ${
                    reqOwnershipFilter === 'ALL'
                      ? 'bg-purple-600 text-white'
                      : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800'
                  }`}
                >
                  {t('inventory.scopeAllDivisional')}
                </button>
              )}
              {isAuthorizedScopeUser && (
                <button
                  type="button"
                  onClick={() => {
                    setReqOwnershipFilter('MY_BRANCH');
                    setReqPage(1);
                  }}
                  className={`px-2.5 py-1.5 text-xs rounded-lg font-medium transition-colors ${
                    reqOwnershipFilter === 'MY_BRANCH'
                      ? 'bg-purple-600 text-white'
                      : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800'
                  }`}
                >
                  {t('inventory.scopeMyBranchRequests')}
                </button>
              )}
              {isAuthorizedScopeUser && (
                <button
                  type="button"
                  onClick={() => {
                    setReqOwnershipFilter('PENDING_ME');
                    setReqPage(1);
                  }}
                  className={`px-2.5 py-1.5 text-xs rounded-lg font-medium transition-colors ${
                    reqOwnershipFilter === 'PENDING_ME'
                      ? 'bg-purple-600 text-white'
                      : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800'
                  }`}
                >
                  {isStorekeeper ? t('inventory.scopePendingIssue') : t('inventory.scopePendingApproval')}
                </button>
              )}
              <button
                type="button"
                onClick={() => {
                  setReqOwnershipFilter('MY');
                  setReqPage(1);
                }}
                className={`px-2.5 py-1.5 text-xs rounded-lg font-medium transition-colors ${
                  reqOwnershipFilter === 'MY'
                    ? 'bg-purple-600 text-white'
                    : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800'
                }`}
              >
                {t('inventory.scopeMyRequisitions')}
              </button>
            </div>

            <Button
              variant="primary"
              size="sm"
              icon={<Plus className="w-3.5 h-3.5" />}
              className="text-xs bg-purple-600 hover:bg-purple-700 text-white border-purple-600"
              onClick={() => {
                const userBranchId = currentUser?.officer?.branchId || branches[0]?.id || '';
                setReqForm({
                  purpose: '',
                  branchId: userBranchId,
                  items: [{ itemId: allItemsLookup[0]?.id || '', requestedQty: 1 }],
                });
                setCreateReqModalOpen(true);
              }}
            >
              {t('inventory.submitRequisitionBtn')}
            </Button>
          </div>

          {/* Status Chips Filter */}
          <div className="flex items-center gap-2 overflow-x-auto pb-1">
            {[
              { id: 'ALL', label: t('inventory.statusFilterAll') },
              { id: 'REQUESTED', label: t('inventory.stageChip.REQUESTED') },
              { id: 'RECOMMENDED', label: t('inventory.stageChip.RECOMMENDED') },
              { id: 'APPROVED', label: t('inventory.stageChip.APPROVED') },
              { id: 'ISSUED', label: t('inventory.stageChip.ISSUED') },
              { id: 'CONFIRMED', label: t('inventory.stageChip.CONFIRMED') },
              { id: 'REJECTED', label: t('inventory.stageChip.REJECTED') },
            ].map((tab) => {
              const active = reqStatusFilter === tab.id;
              const count = reqStatusCounts[tab.id] || 0;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => {
                    setReqStatusFilter(tab.id);
                    setReqPage(1);
                  }}
                  className={`px-3 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap transition-colors flex items-center gap-1.5 border ${
                    active
                      ? 'bg-purple-50 text-purple-700 border-purple-300 dark:bg-purple-950/60 dark:text-purple-300 dark:border-purple-800'
                      : 'border-slate-200 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-800/50 text-slate-600 dark:text-slate-400'
                  }`}
                >
                  <span>{tab.label}</span>
                  <span
                    className={`px-1.5 py-0.5 rounded-md text-[11px] font-mono ${
                      active ? 'bg-purple-100 text-purple-800 dark:bg-purple-900 dark:text-purple-200' : 'bg-slate-100 dark:bg-slate-800 text-slate-500'
                    }`}
                  >
                    {formatNumber(count)}
                  </span>
                </button>
              );
            })}
          </div>

          {/* Table Container */}
          <ResponsiveCard padding="none" className="rounded-xl shadow-none">
            {tableLoading ? (
              <div className="p-4">
                <TableSkeleton rows={8} cols={6} />
              </div>
            ) : filteredRequisitions.length === 0 ? (
              <div className="text-center py-12 text-xs text-slate-400">
                {t('inventory.requisitionsEmpty')}
              </div>
            ) : (
              <ResponsiveTable minWidthClass="min-w-[880px]">
                <table className="w-full text-left text-xs sm:text-[13px]">
                  <thead className="border-b border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/80 text-slate-500 dark:text-slate-400 font-semibold uppercase tracking-wider text-[11px]">
                    <tr>
                      <th className="py-3 px-4 min-w-[120px]">{t('inventory.colReqNumber')}</th>
                      <th className="py-3 px-4 min-w-[160px]">{t('inventory.colApplicantBranch')}</th>
                      <th className="py-3 px-4 min-w-[220px]">{t('inventory.colRequestedItems')}</th>
                      <th className="py-3 px-4 min-w-[160px]">{t('inventory.colPurpose')}</th>
                      <th className="py-3 px-4 min-w-[150px]">{t('inventory.colWorkflowStatus')}</th>
                      <th className="py-3 px-4 text-right min-w-[170px]">{t('inventory.colWorkflowActions')}</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 dark:divide-slate-800/60">
                    {filteredRequisitions.map((req) => {
                      const isApplicant = currentUser?.id === req.applicantId;

                      return (
                        <tr
                          key={req.id}
                          className="hover:bg-slate-50/60 dark:hover:bg-slate-800/40 transition-colors"
                        >
                          {/* Req Number */}
                          <td className="py-3 px-4">
                            <span className="font-mono font-bold text-purple-700 dark:text-purple-400">
                              {req.requisitionNumber}
                            </span>
                            <div className="text-[10px] text-slate-400">
                              {formatDate(req.createdAt)}
                            </div>
                          </td>

                          {/* Applicant */}
                          <td className="py-3 px-4">
                            <div className="font-bold text-slate-900 dark:text-white">
                              {localizeField(
                                req.applicant?.officer?.fullName,
                                (req.applicant?.officer as any)?.fullNameSinhala
                              ) || req.applicant?.username}
                            </div>
                            <div className="text-[11px] text-slate-500">
                              {localizeField(req.branch?.name, (req.branch as any)?.nameSinhala) ||
                                t('inventory.generalBranch')}
                            </div>
                          </td>

                          {/* Items List */}
                          <td className="py-3 px-4">
                            <div className="space-y-1">
                              {req.items.map((it) => (
                                <div key={it.id} className="text-xs flex items-center gap-1.5">
                                  <span className="font-semibold text-slate-800 dark:text-slate-200">
                                    {formatNumber(it.requestedQty)} {translateUnit(it.item?.unit)}
                                  </span>
                                  <span className="text-slate-600 dark:text-slate-400 truncate max-w-[180px]">
                                    {localizeField(it.item?.name, (it.item as any)?.nameSinhala)}
                                  </span>
                                </div>
                              ))}
                            </div>
                          </td>

                          {/* Purpose */}
                          <td className="py-3 px-4 text-slate-600 dark:text-slate-300 max-w-xs truncate">
                            {req.purpose}
                          </td>

                          {/* Status */}
                          <td className="py-3 px-4">
                            {renderRequisitionStatusBadge(req.status)}
                          </td>

                          {/* Action Button depending on Stage */}
                          <td className="py-3 px-4 text-right">
                            <div className="flex items-center justify-end gap-1.5 flex-wrap">
                              {/* View Voucher / Details Button (Only own requests for all users; Storekeeper can view all) */}
                              {(isStorekeeper || isApplicant) && (
                                <Button
                                  variant="outline"
                                  size="sm"
                                  className="text-xs px-2 py-1 text-slate-700 dark:text-slate-300 hover:bg-slate-100"
                                  onClick={() => openVoucherModal(req)}
                                  title={t('inventory.viewVoucherDetailsTitle')}
                                >
                                  <Eye className="w-3 h-3 text-purple-600" />
                                  <span>{t('inventory.voucherBtn')}</span>
                                </Button>
                              )}

                              {/* Stage 1: Recommend (Section Head) */}
                              {req.status === 'REQUESTED' && isSectionHead && (
                                <>
                                  <Button
                                    variant="primary"
                                    size="sm"
                                    className="text-xs bg-amber-600 hover:bg-amber-700 text-white border-amber-600 px-2 py-1"
                                    onClick={() => openActionModal(req, 'recommend')}
                                  >
                                    {t('common.recommend')}
                                  </Button>
                                  <Button
                                    variant="outline"
                                    size="sm"
                                    className="text-xs text-rose-600 border-rose-200 hover:bg-rose-50 px-2 py-1"
                                    onClick={() => openActionModal(req, 'reject')}
                                  >
                                    {t('common.reject')}
                                  </Button>
                                </>
                              )}

                              {/* Stage 2: Approve (Staff Officer) */}
                              {req.status === 'RECOMMENDED' && isStaffOfficer && (
                                <>
                                  <Button
                                    variant="primary"
                                    size="sm"
                                    className="text-xs bg-purple-600 hover:bg-purple-700 text-white border-purple-600 px-2 py-1"
                                    onClick={() => openActionModal(req, 'approve')}
                                  >
                                    {t('common.approve')}
                                  </Button>
                                  <Button
                                    variant="outline"
                                    size="sm"
                                    className="text-xs text-rose-600 border-rose-200 hover:bg-rose-50 px-2 py-1"
                                    onClick={() => openActionModal(req, 'reject')}
                                  >
                                    {t('common.reject')}
                                  </Button>
                                </>
                              )}

                              {/* Stage 3: Store Issue (Only Storekeeper can issue goods from warehouse; Admin cannot issue) */}
                              {req.status === 'APPROVED' && isStorekeeper && (
                                <Button
                                  variant="primary"
                                  size="sm"
                                  className="text-xs bg-indigo-600 hover:bg-indigo-700 text-white border-indigo-600 px-2.5 py-1"
                                  icon={<Package className="w-3.5 h-3.5" />}
                                  onClick={() => handleIssueRequisition(req.id, req.requisitionNumber)}
                                >
                                  {t('inventory.issueGoodsBtn')}
                                </Button>
                              )}

                              {/* Stage 4: Confirm Receipt (ONLY the requesting applicant can confirm; same for admin and others) */}
                              {req.status === 'ISSUED' && isApplicant && (
                                <Button
                                  variant="primary"
                                  size="sm"
                                  className="text-xs bg-emerald-600 hover:bg-emerald-700 text-white border-emerald-600 px-2.5 py-1"
                                  icon={<CheckCircle2 className="w-3.5 h-3.5" />}
                                  onClick={() => handleConfirmRequisition(req.id, req.requisitionNumber)}
                                >
                                  {t('inventory.confirmReceiptBtn')}
                                </Button>
                              )}

                              {/* Stage 5: Completed */}
                              {req.status === 'CONFIRMED' && (
                                <span className="text-[11px] text-emerald-600 font-semibold inline-flex items-center gap-1">
                                  <CheckCircle2 className="w-3.5 h-3.5" />
                                  {t('common.status.COMPLETED')}
                                </span>
                              )}

                              {req.status === 'REJECTED' && (
                                <span className="text-[11px] text-rose-500 font-medium">
                                  {t('inventory.statusClosed')}
                                </span>
                              )}
                            </div>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </ResponsiveTable>
            )}

            {/* Pagination Component matching image */}
            <div className="px-4 py-3 border-t border-slate-100 dark:border-slate-800">
              <Pagination
                currentPage={reqPage}
                totalItems={requisitionsTotal}
                pageSize={reqPageSize}
                onPageChange={(newPage) => {
                  setReqPage(newPage);
                  loadRequisitionsData(newPage, reqPageSize);
                }}
                onPageSizeChange={(newSize) => {
                  setReqPageSize(newSize);
                  setReqPage(1);
                  loadRequisitionsData(1, newSize);
                }}
                pageSizeOptions={[8, 16, 24, 48]}
                showPageSizeSelector
                showRecordInfo
                showFirstLastButtons
                itemLabel={t('common.records')}
              />
            </div>
          </ResponsiveCard>
        </div>
      )}

      {/* ── TAB 3: GOODS RECEIVED LEDGER (INFLOWS) ──────────────────── */}
      {activeTab === 'inflows' && (
        <div className="space-y-4">
          <ResponsiveCard padding="none" className="rounded-xl shadow-none">
            {tableLoading ? (
              <div className="p-4">
                <TableSkeleton rows={8} cols={6} />
              </div>
            ) : inflows.length === 0 ? (
              <div className="text-center py-12 text-xs text-slate-400">
                {t('inventory.inflowsEmpty')}
              </div>
            ) : (
              <ResponsiveTable minWidthClass="min-w-[750px]">
                <table className="w-full text-left text-xs sm:text-[13px]">
                  <thead className="border-b border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/80 text-slate-500 dark:text-slate-400 font-semibold uppercase tracking-wider text-[11px]">
                    <tr>
                      <th className="py-3 px-4">{t('inventory.colGrnInvoice')}</th>
                      <th className="py-3 px-4">{t('inventory.colItemDelivered')}</th>
                      <th className="py-3 px-4">{t('inventory.colSupplierVendor')}</th>
                      <th className="py-3 px-4">{t('inventory.colQtyReceived')}</th>
                      <th className="py-3 px-4">{t('inventory.colUnitCost')}</th>
                      <th className="py-3 px-4">{t('inventory.colReceivedDate')}</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 dark:divide-slate-800/60">
                    {inflows.map((inf) => (
                      <tr
                        key={inf.id}
                        className="hover:bg-slate-50 dark:hover:bg-slate-800/40 transition-colors"
                      >
                        <td className="py-3 px-4 font-mono font-semibold text-purple-700 dark:text-purple-400">
                          {inf.invoiceNumber || 'GRN-DIRECT'}
                        </td>
                        <td className="py-3 px-4">
                          <div className="font-semibold text-slate-900 dark:text-white">
                            {localizeField(inf.item?.name, (inf.item as any)?.nameSinhala)}
                          </div>
                          <div className="text-[11px] text-slate-500 dark:text-slate-400 font-mono">
                            {inf.item?.code}
                          </div>
                        </td>
                        <td className="py-3 px-4 text-slate-600 dark:text-slate-300">
                          {inf.supplierName || t('inventory.defaultSupplierGovDept')}
                        </td>
                        <td className="py-3 px-4 font-bold tabular-nums text-emerald-600 dark:text-emerald-400">
                          +{formatNumber(inf.quantity)} {translateUnit(inf.item?.unit)}
                        </td>
                        <td className="py-3 px-4 font-mono tabular-nums text-slate-600 dark:text-slate-300">
                          {inf.unitCost ? formatCurrency(inf.unitCost) : '—'}
                        </td>
                        <td className="py-3 px-4 text-slate-500 dark:text-slate-400">
                          {formatDate(inf.createdAt)}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </ResponsiveTable>
            )}

            <div className="px-4 py-3 border-t border-slate-100 dark:border-slate-800">
              <Pagination
                currentPage={inflowPage}
                totalItems={inflowsTotal}
                pageSize={inflowPageSize}
                onPageChange={(newPage) => {
                  setInflowPage(newPage);
                  loadInflowsData(newPage, inflowPageSize);
                }}
                onPageSizeChange={(newSize) => {
                  setInflowPageSize(newSize);
                  setInflowPage(1);
                  loadInflowsData(1, newSize);
                }}
                pageSizeOptions={[8, 16, 24, 48]}
                showPageSizeSelector
                showRecordInfo
                showFirstLastButtons
                itemLabel={t('common.records')}
              />
            </div>
          </ResponsiveCard>
        </div>
      )}

      {/* ── TAB 4: REPORTS & BALANCE SHEET ─────────────────────────── */}
      {activeTab === 'reports' && (
        <div className="space-y-4">
          <ResponsiveGrid preset="split">
            {/* Category Valuation Report */}
            <ResponsiveCard padding="normal" className="rounded-xl shadow-none">
              <h3 className="text-xs font-semibold text-slate-900 dark:text-white uppercase tracking-wider mb-3 flex items-center gap-1.5">
                <FileSpreadsheet className="w-4 h-4 text-purple-600" />
                <span>{t('inventory.reportValuationByCategory')}</span>
              </h3>
              <div className="space-y-2">
                {summary?.categoryCounts?.map((cat: any) => (
                  <div
                    key={cat.category}
                    className="flex items-center justify-between p-2.5 rounded-lg bg-slate-50 dark:bg-slate-800/50 text-xs"
                  >
                    <span className="font-semibold text-slate-700 dark:text-slate-300">
                      {translateCategory(cat.category)}
                    </span>
                    <span className="font-mono font-semibold tabular-nums text-purple-700 dark:text-purple-400">
                      {t('inventory.itemCountLabel', { count: formatNumber(cat._count) })}
                    </span>
                  </div>
                ))}
              </div>
            </ResponsiveCard>

            {/* Reorder Procurement Notice */}
            <ResponsiveCard padding="normal" className="rounded-xl shadow-none">
              <h3 className="text-xs font-semibold text-slate-900 dark:text-white uppercase tracking-wider mb-3 flex items-center gap-1.5">
                <AlertTriangle className="w-4 h-4 text-amber-500" />
                <span>{t('inventory.reportUrgentReorderList')}</span>
              </h3>
              <div className="space-y-2 max-h-64 overflow-y-auto pr-1">
                {catalogItems
                  .filter((i) => i.currentStock <= i.reorderLevel)
                  .map((item) => (
                    <div
                      key={item.id}
                      className="p-2.5 rounded-lg border border-amber-200 bg-amber-50/50 dark:border-amber-900/60 dark:bg-amber-950/20 text-xs flex items-center justify-between"
                    >
                      <div>
                        <div className="font-semibold text-slate-900 dark:text-white">
                          {localizeField(item.name, item.nameSinhala)}
                        </div>
                        <div className="text-[11px] text-slate-500 font-mono">
                          {t('inventory.codeAndShelf', {
                            code: item.code,
                            location: item.location || t('common.notAvailable'),
                          })}
                        </div>
                      </div>
                      <div className="text-right">
                        <span className="text-rose-600 font-semibold font-mono tabular-nums">
                          {formatNumber(item.currentStock)} / {formatNumber(item.reorderLevel)}{' '}
                          {translateUnit(item.unit)}
                        </span>
                        <div
                          className={`text-[11px] font-medium ${
                            item.currentStock === 0 ? 'text-rose-600' : 'text-amber-600'
                          }`}
                        >
                          {item.currentStock === 0
                            ? t('inventory.stockStatusOutOfStock')
                            : t('inventory.stockStatusLowStock')}
                        </div>
                      </div>
                    </div>
                  ))}
              </div>
            </ResponsiveCard>
          </ResponsiveGrid>
        </div>
      )}

      {/* ── MODAL 1: STOCK INFLOW (GRN DELIVERY) ────────────────────── */}
      <Modal
        isOpen={stockInflowModalOpen}
        onClose={() => setStockInflowModalOpen(false)}
        title={t('inventory.modalReceiveStockTitle')}
        subtitle={t('inventory.modalReceiveStockSubtitle')}
        size="md"
      >
        <form onSubmit={handleStockInflowSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-semibold text-slate-700 dark:text-slate-200 mb-1.5">
              {t('inventory.selectCatalogItemLabel')}
            </label>
            <select
              value={inflowForm.itemId}
              onChange={(e) => setInflowForm({ ...inflowForm, itemId: e.target.value })}
              className="w-full h-9 px-3 text-sm rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 focus:outline-none focus:ring-2 focus:ring-purple-500/20 focus:border-purple-500 font-medium"
              required
            >
              <option value="">{t('inventory.selectAnItemOption')}</option>
              {allItemsLookup.map((it) => (
                <option key={it.id} value={it.id}>
                  {t('inventory.itemOptionWithCurrentStock', {
                    code: it.code,
                    name: localizeField(it.name, it.nameSinhala),
                    stock: formatNumber(it.currentStock),
                    unit: translateUnit(it.unit),
                  })}
                </option>
              ))}
            </select>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-200 mb-1.5">
                {t('inventory.quantityReceivedLabel')}
              </label>
              <input
                type="number"
                min="1"
                value={inflowForm.addQty}
                onChange={(e) => setInflowForm({ ...inflowForm, addQty: parseInt(e.target.value) || 1 })}
                className="w-full h-9 px-3 text-sm rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 focus:outline-none focus:ring-2 focus:ring-purple-500/20 focus:border-purple-500 font-semibold"
                required
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-200 mb-1.5">
                {t('inventory.unitCostLkrLabel')}
              </label>
              <input
                type="number"
                step="0.01"
                value={inflowForm.unitCost}
                onChange={(e) => setInflowForm({ ...inflowForm, unitCost: parseFloat(e.target.value) || 0 })}
                className="w-full h-9 px-3 text-sm rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 focus:outline-none focus:ring-2 focus:ring-purple-500/20 focus:border-purple-500"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-200 mb-1.5">
                {t('inventory.invoiceGrnNumberLabel')}
              </label>
              <input
                type="text"
                placeholder={t('inventory.invoiceGrnPlaceholder')}
                value={inflowForm.invoiceNumber}
                onChange={(e) => setInflowForm({ ...inflowForm, invoiceNumber: e.target.value })}
                className="w-full h-9 px-3 text-sm rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 focus:outline-none focus:ring-2 focus:ring-purple-500/20 focus:border-purple-500 font-mono"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-200 mb-1.5">
                {t('inventory.supplierVendorNameLabel')}
              </label>
              <input
                type="text"
                placeholder={t('inventory.supplierVendorPlaceholder')}
                value={inflowForm.supplierName}
                onChange={(e) => setInflowForm({ ...inflowForm, supplierName: e.target.value })}
                className="w-full h-9 px-3 text-sm rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 focus:outline-none focus:ring-2 focus:ring-purple-500/20 focus:border-purple-500"
              />
            </div>
          </div>

          <div className="flex justify-end gap-2 pt-2 border-t border-slate-100 dark:border-slate-800">
            <Button variant="outline" size="sm" type="button" onClick={() => setStockInflowModalOpen(false)}>
              {t('common.cancel')}
            </Button>
            <LoadingButton
              variant="primary"
              size="sm"
              type="submit"
              loading={submittingAction}
              className="bg-purple-600 hover:bg-purple-700 text-white border-purple-600"
            >
              {t('inventory.addToStockBalanceBtn')}
            </LoadingButton>
          </div>
        </form>
      </Modal>

      {/* ── MODAL 2: NEW CATALOG ITEM ───────────────────────────────── */}
      <Modal
        isOpen={newItemModalOpen}
        onClose={() => setNewItemModalOpen(false)}
        title={t('inventory.modalAddItemTitle')}
        subtitle={t('inventory.modalAddItemSubtitle')}
        size="lg"
      >
        <form onSubmit={handleNewItemSubmit} className="space-y-4">
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-200 mb-1.5">
                {t('inventory.itemCodeAutoLabel')}
              </label>
              <input
                type="text"
                value={
                  itemCodePreviewError
                    ? t('inventory.codeAssignedWhenSaved')
                    : itemCodePreview || t('inventory.loadingPreview')
                }
                readOnly
                aria-describedby="item-code-preview-help"
                className="w-full h-9 px-3 text-sm rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-600 dark:text-slate-300 font-mono font-semibold cursor-not-allowed"
              />
              <p id="item-code-preview-help" className="mt-1 text-[10px] text-slate-500 dark:text-slate-400">
                {t('inventory.itemCodePreviewHelp')}
              </p>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-200 mb-1.5">
                {t('inventory.categoryRequiredLabel')}
              </label>
              <select
                value={newItemForm.category}
                onChange={(e) => setNewItemForm({ ...newItemForm, category: e.target.value })}
                className="w-full h-9 px-3 text-sm rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 focus:outline-none focus:ring-2 focus:ring-purple-500/20 focus:border-purple-500"
                required
              >
                <option value="Stationery">{t('inventory.category.Stationery')}</option>
                <option value="IT Equipment">{t('inventory.category.IT Equipment')}</option>
                <option value="Filing & Office">{t('inventory.category.Filing & Office')}</option>
                <option value="Printing">{t('inventory.category.Printing')}</option>
                <option value="Sanitation">{t('inventory.category.Sanitation')}</option>
                <option value="Equipment">{t('inventory.category.Equipment')}</option>
              </select>
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 dark:text-slate-200 mb-1.5">
              {t('inventory.itemNameEnLabel')}
            </label>
            <input
              type="text"
              placeholder={t('inventory.itemNameEnPlaceholder')}
              value={newItemForm.name}
              onChange={(e) => setNewItemForm({ ...newItemForm, name: e.target.value })}
              className="w-full h-9 px-3 text-sm rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 focus:outline-none focus:ring-2 focus:ring-purple-500/20 focus:border-purple-500 font-medium"
              required
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 dark:text-slate-200 mb-1.5">
              {t('inventory.itemNameSiLabel')}
            </label>
            <input
              type="text"
              placeholder={t('inventory.itemNameSiPlaceholder')}
              value={newItemForm.nameSinhala}
              onChange={(e) => setNewItemForm({ ...newItemForm, nameSinhala: e.target.value })}
              className="w-full h-9 px-3 text-sm rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 focus:outline-none focus:ring-2 focus:ring-purple-500/20 focus:border-purple-500"
            />
          </div>

          <div className="grid grid-cols-3 gap-3">
            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-200 mb-1.5">
                {t('inventory.measuringUnitLabel')}
              </label>
              <select
                value={newItemForm.unit}
                onChange={(e) => setNewItemForm({ ...newItemForm, unit: e.target.value })}
                className="w-full h-9 px-3 text-sm rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 focus:outline-none focus:ring-2 focus:ring-purple-500/20 focus:border-purple-500"
              >
                <option value="Units">{t('inventory.unit.Units')}</option>
                <option value="Boxes">{t('inventory.unit.Boxes')}</option>
                <option value="Reams">{t('inventory.unit.Reams')}</option>
                <option value="Packets">{t('inventory.unit.Packets')}</option>
                <option value="Books">{t('inventory.unit.Books')}</option>
                <option value="Bundles">{t('inventory.unit.Bundles')}</option>
                <option value="Bottles">{t('inventory.unit.Bottles')}</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-200 mb-1.5">
                {t('inventory.unitCostLkrLabel')}
              </label>
              <input
                type="number"
                step="0.01"
                value={newItemForm.unitCost}
                onChange={(e) => setNewItemForm({ ...newItemForm, unitCost: parseFloat(e.target.value) || 0 })}
                className="w-full h-9 px-3 text-sm rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 focus:outline-none focus:ring-2 focus:ring-purple-500/20 focus:border-purple-500"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-200 mb-1.5">
                {t('inventory.reorderLevelLabel')}
              </label>
              <input
                type="number"
                value={newItemForm.reorderLevel}
                onChange={(e) => setNewItemForm({ ...newItemForm, reorderLevel: parseInt(e.target.value) || 10 })}
                className="w-full h-9 px-3 text-sm rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 focus:outline-none focus:ring-2 focus:ring-purple-500/20 focus:border-purple-500"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-200 mb-1.5">
                {t('inventory.initialStockLabel')}
              </label>
              <input
                type="number"
                value={newItemForm.currentStock}
                onChange={(e) => setNewItemForm({ ...newItemForm, currentStock: parseInt(e.target.value) || 0 })}
                className="w-full h-9 px-3 text-sm rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 focus:outline-none focus:ring-2 focus:ring-purple-500/20 focus:border-purple-500"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-200 mb-1.5">
                {t('inventory.shelfBinLocationLabel')}
              </label>
              <input
                type="text"
                placeholder={t('inventory.shelfBinPlaceholder')}
                value={newItemForm.location}
                onChange={(e) => setNewItemForm({ ...newItemForm, location: e.target.value })}
                className="w-full h-9 px-3 text-sm rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 focus:outline-none focus:ring-2 focus:ring-purple-500/20 focus:border-purple-500"
              />
            </div>
          </div>

          <div className="flex justify-end gap-2 pt-2 border-t border-slate-100 dark:border-slate-800">
            <Button variant="outline" size="sm" type="button" onClick={() => setNewItemModalOpen(false)}>
              {t('common.cancel')}
            </Button>
            <LoadingButton
              variant="primary"
              size="sm"
              type="submit"
              loading={submittingAction}
              className="bg-purple-600 hover:bg-purple-700 text-white border-purple-600"
            >
              {t('inventory.addToCatalogBtn')}
            </LoadingButton>
          </div>
        </form>
      </Modal>

      {/* ── MODAL 3: CREATE REQUISITION (`make_request`) ────────────── */}
      <Modal
        isOpen={createReqModalOpen}
        onClose={() => setCreateReqModalOpen(false)}
        title={t('inventory.modalCreateReqTitle')}
        subtitle={t('inventory.modalCreateReqSubtitle')}
        size="lg"
      >
        <form onSubmit={handleCreateRequisitionSubmit} className="space-y-4">
          {/* Target Branch */}
          <div>
            <label className="block text-xs font-semibold text-slate-700 dark:text-slate-200 mb-1.5">
              {t('inventory.requestingBranchLabel')}
            </label>
            <select
              value={reqForm.branchId}
              onChange={(e) => setReqForm({ ...reqForm, branchId: e.target.value })}
              className="w-full h-9 px-3 text-sm rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 focus:outline-none focus:ring-2 focus:ring-purple-500/20 focus:border-purple-500"
            >
              <option value="">{t('inventory.selectBranchOrDefaultOption')}</option>
              {branches.map((b) => (
                <option key={b.id} value={b.id}>
                  {localizeField(b.name, b.nameSinhala)} ({b.code})
                </option>
              ))}
            </select>
          </div>

          {/* Purpose */}
          <div>
            <label className="block text-xs font-semibold text-slate-700 dark:text-slate-200 mb-1.5">
              {t('inventory.purposeJustificationLabel')}
            </label>
            <textarea
              rows={2}
              placeholder={t('inventory.purposePlaceholderLong')}
              value={reqForm.purpose}
              onChange={(e) => setReqForm({ ...reqForm, purpose: e.target.value })}
              className="w-full px-3 py-2 text-sm rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 focus:outline-none focus:ring-2 focus:ring-purple-500/20 focus:border-purple-500"
              data-gramm="false"
              data-gramm_editor="false"
              data-enable-grammarly="false"
              data-quillbot="false"
              spellCheck={false}
              autoComplete="off"
              required
            />
          </div>

          {/* Requested Items List */}
          <div>
            <div className="flex items-center justify-between mb-2">
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-200">
                {t('inventory.requestedItemsCatalogLabel')}
              </label>
              <button
                type="button"
                onClick={() =>
                  setReqForm({
                    ...reqForm,
                    items: [...reqForm.items, { itemId: allItemsLookup[0]?.id || '', requestedQty: 1 }],
                  })
                }
                className="text-xs text-purple-600 hover:text-purple-700 font-semibold inline-flex items-center gap-1"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>{t('inventory.addAnotherItemBtn')}</span>
              </button>
            </div>

            <div className="space-y-2.5 max-h-64 overflow-y-auto pr-1">
              {reqForm.items.map((row, idx) => {
                const selectedItem = allItemsLookup.find((it) => it.id === row.itemId);

                return (
                  <div
                    key={idx}
                    className="p-2.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50/50 dark:bg-slate-900/50 space-y-2"
                  >
                    <div className="flex items-center gap-2">
                      {/* Item Selector with ALL items */}
                      <select
                        value={row.itemId}
                        onChange={(e) => {
                          const updated = [...reqForm.items];
                          updated[idx].itemId = e.target.value;
                          setReqForm({ ...reqForm, items: updated });
                        }}
                        className="flex-1 h-9 px-3 text-xs rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 focus:outline-none focus:ring-2 focus:ring-purple-500/20 focus:border-purple-500 font-medium"
                        required
                      >
                        <option value="">{t('inventory.selectItemMasterOption')}</option>
                        {allItemsLookup.map((it) => (
                          <option key={it.id} value={it.id}>
                            {t('inventory.itemOptionWithStock', {
                              code: it.code,
                              name: localizeField(it.name, it.nameSinhala),
                              stock: formatNumber(it.currentStock),
                              unit: translateUnit(it.unit),
                            })}
                          </option>
                        ))}
                      </select>

                      {/* Quantity Input */}
                      <div className="flex items-center gap-1">
                        <span className="text-[11px] text-slate-400">{t('inventory.qtyShortLabel')}</span>
                        <input
                          type="number"
                          min="1"
                          placeholder={t('inventory.qtyPlaceholder')}
                          value={row.requestedQty}
                          onChange={(e) => {
                            const updated = [...reqForm.items];
                            updated[idx].requestedQty = parseInt(e.target.value) || 1;
                            setReqForm({ ...reqForm, items: updated });
                          }}
                          className="w-20 px-2 py-1.5 text-xs rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 focus:outline-none focus:ring-2 focus:ring-purple-500 font-bold text-center"
                          required
                        />
                      </div>

                      {/* Remove Row Button */}
                      {reqForm.items.length > 1 && (
                        <button
                          type="button"
                          onClick={() => {
                            const updated = reqForm.items.filter((_, i) => i !== idx);
                            setReqForm({ ...reqForm, items: updated });
                          }}
                          className="p-1.5 text-rose-500 hover:bg-rose-50 rounded"
                          title={t('inventory.removeItemTitle')}
                        >
                          <X className="w-4 h-4" />
                        </button>
                      )}
                    </div>

                    {/* Stock status indicator badge */}
                    {selectedItem && (
                      <div className="flex items-center justify-between text-[11px] px-1">
                        <span className="text-slate-500">
                          {t('inventory.categoryInlineLabel')}{' '}
                          <span className="font-semibold text-slate-700 dark:text-slate-300">
                            {translateCategory(selectedItem.category)}
                          </span>{' '}
                          ({translateUnit(selectedItem.unit)})
                        </span>
                        <span
                          className={`font-semibold flex items-center gap-1 ${
                            selectedItem.currentStock === 0
                              ? 'text-rose-600'
                              : selectedItem.currentStock <= selectedItem.reorderLevel
                              ? 'text-amber-600'
                              : 'text-emerald-600'
                          }`}
                        >
                          {selectedItem.currentStock === 0
                            ? t('inventory.outOfStockInWarehouse')
                            : t('inventory.availableStockLabel', {
                                stock: formatNumber(selectedItem.currentStock),
                                unit: translateUnit(selectedItem.unit),
                              })}
                        </span>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>

          <div className="flex justify-end gap-2 pt-2 border-t border-slate-100 dark:border-slate-800">
            <Button variant="outline" size="sm" type="button" onClick={() => setCreateReqModalOpen(false)}>
              {t('common.cancel')}
            </Button>
            <LoadingButton
              variant="primary"
              size="sm"
              type="submit"
              loading={submittingAction}
              className="bg-purple-600 hover:bg-purple-700 text-white border-purple-600 flex items-center gap-1.5"
            >
              <Send className="w-3.5 h-3.5" />
              <span>{t('inventory.submitRequisition')}</span>
            </LoadingButton>
          </div>
        </form>
      </Modal>

      {/* ── MODAL 4: WORKFLOW STAGE ACTION (RECOMMEND / APPROVE / REJECT) ─ */}
      <Modal
        isOpen={actionReqModalOpen}
        onClose={() => setActionReqModalOpen(false)}
        title={
          actionStage === 'recommend'
            ? t('inventory.modalRecommendTitle', { number: selectedReqForAction?.requisitionNumber || '' })
            : actionStage === 'approve'
            ? t('inventory.modalApproveTitle', { number: selectedReqForAction?.requisitionNumber || '' })
            : t('inventory.modalRejectTitle', { number: selectedReqForAction?.requisitionNumber || '' })
        }
        subtitle={t('inventory.modalActionSubtitle')}
        size="md"
      >
        <form onSubmit={submitRequisitionAction} className="space-y-4">
          <div className="p-3 rounded-lg bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-xs space-y-1">
            <div>
              <span className="text-slate-400">{t('inventory.applicantLabel')} </span>
              <span className="font-semibold text-slate-800 dark:text-slate-200">
                {localizeField(
                  selectedReqForAction?.applicant?.officer?.fullName,
                  (selectedReqForAction?.applicant?.officer as any)?.fullNameSinhala
                ) || selectedReqForAction?.applicant?.username}
              </span>
            </div>
            <div>
              <span className="text-slate-400">{t('inventory.branchColonLabel')} </span>
              <span className="font-medium text-slate-700 dark:text-slate-300">
                {localizeField(
                  selectedReqForAction?.branch?.name,
                  (selectedReqForAction?.branch as any)?.nameSinhala
                ) || t('inventory.generalBranch')}
              </span>
            </div>
            <div>
              <span className="text-slate-400">{t('inventory.purposeColonLabel')} </span>
              <span className="text-slate-600 dark:text-slate-400 italic">
                {selectedReqForAction?.purpose}
              </span>
            </div>
          </div>

          {actionStage !== 'reject' && (
            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-200 mb-2">
                {t('inventory.itemQuantitiesAdjustLabel')}
              </label>
              <div className="space-y-2">
                {selectedReqForAction?.items.map((it) => (
                  <div key={it.id} className="flex items-center justify-between p-2.5 rounded-lg border border-slate-200/80 dark:border-slate-800 text-xs">
                    <div>
                      <div className="font-semibold text-slate-900 dark:text-white">
                        {localizeField(it.item?.name, (it.item as any)?.nameSinhala)}
                      </div>
                      <div className="text-[11px] text-slate-500">
                        {t('inventory.requestedQtyLine', {
                          qty: formatNumber(it.requestedQty),
                          unit: translateUnit(it.item?.unit),
                        })}
                      </div>
                    </div>
                    <div className="flex items-center gap-1.5">
                      <span className="text-[11px] text-slate-500">
                        {actionStage === 'recommend' ? t('inventory.recShortLabel') : t('inventory.appShortLabel')}
                      </span>
                      <input
                        type="number"
                        min="1"
                        max={it.requestedQty * 2}
                        value={actionItemQuantities[it.id] ?? it.requestedQty}
                        onChange={(e) =>
                          setActionItemQuantities({
                            ...actionItemQuantities,
                            [it.id]: parseInt(e.target.value) || 1,
                          })
                        }
                        className="w-16 h-8 px-2 text-xs rounded-md border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-center font-semibold"
                      />
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          <div>
            <label className="block text-xs font-semibold text-slate-700 dark:text-slate-200 mb-1.5">
              {actionStage === 'reject'
                ? t('inventory.rejectionReasonRequiredLabel')
                : t('inventory.officialAdminRemarksLabel')}
            </label>
            <textarea
              rows={3}
              placeholder={
                actionStage === 'reject'
                  ? t('inventory.rejectReasonPlaceholder')
                  : t('inventory.approvalNotesPlaceholder')
              }
              value={actionRemarks}
              onChange={(e) => setActionRemarks(e.target.value)}
              className="w-full px-3 py-2 text-sm rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 focus:outline-none focus:ring-2 focus:ring-purple-500/20 focus:border-purple-500"
              data-gramm="false"
              data-gramm_editor="false"
              data-enable-grammarly="false"
              data-quillbot="false"
              spellCheck={false}
              autoComplete="off"
              required={actionStage === 'reject'}
            />
          </div>

          <div className="flex justify-end gap-2 pt-2 border-t border-slate-100 dark:border-slate-800">
            <Button variant="outline" size="sm" type="button" onClick={() => setActionReqModalOpen(false)}>
              {t('common.cancel')}
            </Button>
            <LoadingButton
              variant="primary"
              size="sm"
              type="submit"
              loading={submittingAction}
              className={
                actionStage === 'reject'
                  ? 'bg-rose-600 hover:bg-rose-700 text-white border-rose-600'
                  : 'bg-purple-600 hover:bg-purple-700 text-white border-purple-600'
              }
            >
              {actionStage === 'recommend'
                ? t('inventory.signAndRecommendBtn')
                : actionStage === 'approve'
                ? t('inventory.signAndApproveBtn')
                : t('inventory.confirmRejectionBtn')}
            </LoadingButton>
          </div>
        </form>
      </Modal>

      {/* ── MODAL 5: REQUISITION VOUCHER & 5-STAGE AUDIT TIMELINE ────── */}
      <Modal
        isOpen={voucherModalOpen}
        onClose={() => setVoucherModalOpen(false)}
        title={t('inventory.modalVoucherTitle', { number: selectedVoucherReq?.requisitionNumber || '' })}
        subtitle={t('inventory.modalVoucherSubtitle')}
        size="lg"
      >
        {selectedVoucherReq && (
          <div className="space-y-4 text-xs">
            {/* Government Voucher Header */}
            <div className="p-4 rounded-lg border border-purple-200 bg-purple-50/50 dark:bg-purple-950/20 dark:border-purple-800 space-y-2">
              <div className="flex items-center justify-between">
                <div>
                  <div className="text-[11px] font-semibold text-purple-700 dark:text-purple-400 uppercase tracking-widest">
                    {t('inventory.secretariatHeaderUpper')}
                  </div>
                  <div className="text-sm font-bold text-slate-900 dark:text-white">
                    {t('inventory.storeRequisitionVoucherHeader', {
                      number: selectedVoucherReq.requisitionNumber,
                    })}
                  </div>
                </div>
                <div className="text-right">
                  <div className="text-[10px] text-slate-400">{t('inventory.dateSubmitted')}</div>
                  <div className="font-mono font-bold text-slate-800 dark:text-slate-200">
                    {formatDate(selectedVoucherReq.createdAt)}
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-2 pt-2 border-t border-purple-100 dark:border-purple-800/60 text-xs">
                <div>
                  <span className="text-slate-400">{t('inventory.requestingOfficerLabel')} </span>
                  <span className="font-bold text-slate-800 dark:text-slate-200">
                    {localizeField(
                      selectedVoucherReq.applicant?.officer?.fullName,
                      (selectedVoucherReq.applicant?.officer as any)?.fullNameSinhala
                    ) || selectedVoucherReq.applicant?.username}
                  </span>
                  {selectedVoucherReq.applicant?.officer?.officerCode && (
                    <span className="text-slate-500 font-mono text-[10px]"> ({selectedVoucherReq.applicant.officer.officerCode})</span>
                  )}
                </div>
                <div>
                  <span className="text-slate-400">{t('inventory.branchColonLabel')} </span>
                  <span className="font-bold text-slate-800 dark:text-slate-200">
                    {localizeField(
                      selectedVoucherReq.branch?.name,
                      (selectedVoucherReq.branch as any)?.nameSinhala
                    ) || t('inventory.generalBranch')}
                  </span>
                </div>
                <div className="col-span-2">
                  <span className="text-slate-400">{t('inventory.purposeJustificationColonLabel')} </span>
                  <span className="text-slate-700 dark:text-slate-300 font-medium italic">
                    {selectedVoucherReq.purpose}
                  </span>
                </div>
              </div>
            </div>

            {/* 5-Stage Stepper Visual Timeline */}
            <div>
              <div className="text-[11px] font-bold text-slate-500 uppercase tracking-wider mb-2">
                {t('inventory.timelineHeading')}
              </div>
              <div className="grid grid-cols-5 gap-1.5 text-center">
                {/* 1. Requested */}
                <div className="p-2 rounded-lg bg-blue-50 dark:bg-blue-950/40 border border-blue-200 dark:border-blue-800">
                  <div className="text-[10px] font-bold text-blue-700">{t('inventory.timelineStage1')}</div>
                  <div className="text-[10px] text-slate-600 dark:text-slate-400 truncate">
                    {localizeField(
                      selectedVoucherReq.applicant?.officer?.fullName,
                      (selectedVoucherReq.applicant?.officer as any)?.fullNameSinhala
                    ) || selectedVoucherReq.applicant?.username}
                  </div>
                  <div className="text-[9px] text-slate-400 font-mono">
                    {formatDate(selectedVoucherReq.createdAt)}
                  </div>
                </div>

                {/* 2. Recommended */}
                <div
                  className={`p-2 rounded-lg border ${
                    selectedVoucherReq.recommendedAt
                      ? 'bg-amber-50 dark:bg-amber-950/40 border-amber-200 dark:border-amber-800 text-amber-700'
                      : 'bg-slate-50 dark:bg-slate-900 border-slate-200 dark:border-slate-800 text-slate-400'
                  }`}
                >
                  <div className="text-[10px] font-bold">{t('inventory.timelineStage2')}</div>
                  <div className="text-[10px] truncate">
                    {localizeField(
                      selectedVoucherReq.recommendedBy?.officer?.fullName,
                      (selectedVoucherReq.recommendedBy?.officer as any)?.fullNameSinhala
                    ) ||
                      selectedVoucherReq.recommendedBy?.username ||
                      '—'}
                  </div>
                  <div className="text-[9px] font-mono">
                    {selectedVoucherReq.recommendedAt
                      ? formatDate(selectedVoucherReq.recommendedAt)
                      : t('common.status.PENDING')}
                  </div>
                </div>

                {/* 3. Approved */}
                <div
                  className={`p-2 rounded-lg border ${
                    selectedVoucherReq.approvedAt
                      ? 'bg-purple-50 dark:bg-purple-950/40 border-purple-200 dark:border-purple-800 text-purple-700'
                      : 'bg-slate-50 dark:bg-slate-900 border-slate-200 dark:border-slate-800 text-slate-400'
                  }`}
                >
                  <div className="text-[10px] font-bold">{t('inventory.timelineStage3')}</div>
                  <div className="text-[10px] truncate">
                    {localizeField(
                      selectedVoucherReq.approvedBy?.officer?.fullName,
                      (selectedVoucherReq.approvedBy?.officer as any)?.fullNameSinhala
                    ) ||
                      selectedVoucherReq.approvedBy?.username ||
                      '—'}
                  </div>
                  <div className="text-[9px] font-mono">
                    {selectedVoucherReq.approvedAt
                      ? formatDate(selectedVoucherReq.approvedAt)
                      : t('common.status.PENDING')}
                  </div>
                </div>

                {/* 4. Issued */}
                <div
                  className={`p-2 rounded-lg border ${
                    selectedVoucherReq.issuedAt
                      ? 'bg-indigo-50 dark:bg-indigo-950/40 border-indigo-200 dark:border-indigo-800 text-indigo-700'
                      : 'bg-slate-50 dark:bg-slate-900 border-slate-200 dark:border-slate-800 text-slate-400'
                  }`}
                >
                  <div className="text-[10px] font-bold">{t('inventory.timelineStage4')}</div>
                  <div className="text-[10px] truncate">
                    {localizeField(
                      selectedVoucherReq.issuedBy?.officer?.fullName,
                      (selectedVoucherReq.issuedBy?.officer as any)?.fullNameSinhala
                    ) ||
                      selectedVoucherReq.issuedBy?.username ||
                      '—'}
                  </div>
                  <div className="text-[9px] font-mono">
                    {selectedVoucherReq.issuedAt
                      ? formatDate(selectedVoucherReq.issuedAt)
                      : t('common.status.PENDING')}
                  </div>
                </div>

                {/* 5. Confirmed */}
                <div
                  className={`p-2 rounded-lg border ${
                    selectedVoucherReq.confirmedAt
                      ? 'bg-emerald-50 dark:bg-emerald-950/40 border-emerald-200 dark:border-emerald-800 text-emerald-700'
                      : 'bg-slate-50 dark:bg-slate-900 border-slate-200 dark:border-slate-800 text-slate-400'
                  }`}
                >
                  <div className="text-[10px] font-bold">{t('inventory.timelineStage5')}</div>
                  <div className="text-[10px] truncate">
                    {selectedVoucherReq.confirmedAt
                      ? t('inventory.verified')
                      : t('inventory.pendingReceipt')}
                  </div>
                  <div className="text-[9px] font-mono">
                    {selectedVoucherReq.confirmedAt
                      ? formatDate(selectedVoucherReq.confirmedAt)
                      : t('common.status.PENDING')}
                  </div>
                </div>
              </div>
            </div>

            {/* Remarks if any */}
            {(selectedVoucherReq.recommendationRemarks || selectedVoucherReq.approvalRemarks || selectedVoucherReq.rejectionReason) && (
              <div className="p-2.5 rounded-lg bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 space-y-1">
                {selectedVoucherReq.recommendationRemarks && (
                  <div>
                    <span className="font-semibold text-amber-700">{t('inventory.sectionHeadNoteLabel')} </span>
                    <span className="text-slate-600 dark:text-slate-300">{selectedVoucherReq.recommendationRemarks}</span>
                  </div>
                )}
                {selectedVoucherReq.approvalRemarks && (
                  <div>
                    <span className="font-semibold text-purple-700">{t('inventory.staffOfficerApprovalNoteLabel')} </span>
                    <span className="text-slate-600 dark:text-slate-300">{selectedVoucherReq.approvalRemarks}</span>
                  </div>
                )}
                {selectedVoucherReq.rejectionReason && (
                  <div>
                    <span className="font-semibold text-rose-600">{t('inventory.rejectionReasonColonLabel')} </span>
                    <span className="text-slate-600 dark:text-slate-300">{selectedVoucherReq.rejectionReason}</span>
                  </div>
                )}
              </div>
            )}

            {/* Items Table */}
            <div>
              <div className="text-[11px] font-bold text-slate-500 uppercase tracking-wider mb-2">
                {t('inventory.itemizedBreakdownHeading')}
              </div>
              <div className="border border-slate-200 dark:border-slate-800 rounded-lg overflow-hidden">
                <table className="w-full text-left text-xs">
                  <thead className="bg-slate-50 dark:bg-slate-800/60 border-b border-slate-200 dark:border-slate-800 text-slate-400 text-[10px] uppercase font-semibold">
                    <tr>
                      <th className="py-2 px-3">{t('inventory.colItemCodeName')}</th>
                      <th className="py-2 px-3 text-center">{t('common.status.REQUESTED')}</th>
                      <th className="py-2 px-3 text-center">{t('common.status.RECOMMENDED')}</th>
                      <th className="py-2 px-3 text-center">{t('common.status.APPROVED')}</th>
                      <th className="py-2 px-3 text-center">{t('common.status.ISSUED')}</th>
                      <th className="py-2 px-3 text-center">{t('inventory.colUnit')}</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 dark:divide-slate-800/60">
                    {selectedVoucherReq.items.map((it) => (
                      <tr key={it.id}>
                        <td className="py-2 px-3">
                          <span className="font-mono font-bold text-purple-700">{it.item?.code}</span>
                          <span className="ml-2 font-medium text-slate-800 dark:text-slate-200">
                            {localizeField(it.item?.name, (it.item as any)?.nameSinhala)}
                          </span>
                        </td>
                        <td className="py-2 px-3 text-center font-bold">{formatNumber(it.requestedQty)}</td>
                        <td className="py-2 px-3 text-center text-amber-700 font-semibold">
                          {it.recommendedQty != null ? formatNumber(it.recommendedQty) : '—'}
                        </td>
                        <td className="py-2 px-3 text-center text-purple-700 font-semibold">
                          {it.approvedQty != null ? formatNumber(it.approvedQty) : '—'}
                        </td>
                        <td className="py-2 px-3 text-center text-indigo-700 font-bold">
                          {it.issuedQty != null ? formatNumber(it.issuedQty) : '—'}
                        </td>
                        <td className="py-2 px-3 text-center text-slate-500">
                          {translateUnit(it.item?.unit)}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            {/* Modal Actions */}
            <div className="flex items-center justify-between pt-3 border-t border-slate-100 dark:border-slate-800">
              <Button
                variant="outline"
                size="sm"
                icon={<Printer className="w-3.5 h-3.5" />}
                onClick={() => window.print()}
              >
                {t('inventory.printSlipBtn')}
              </Button>

              <div className="flex items-center gap-2">
                {selectedVoucherReq.status === 'REQUESTED' && isSectionHead && (
                  <Button
                    variant="primary"
                    size="sm"
                    className="bg-amber-600 hover:bg-amber-700 text-white"
                    onClick={() => openActionModal(selectedVoucherReq, 'recommend')}
                  >
                    {t('inventory.recommendRequisitionBtn')}
                  </Button>
                )}

                {selectedVoucherReq.status === 'RECOMMENDED' && isStaffOfficer && (
                  <Button
                    variant="primary"
                    size="sm"
                    className="bg-purple-600 hover:bg-purple-700 text-white"
                    onClick={() => openActionModal(selectedVoucherReq, 'approve')}
                  >
                    {t('inventory.approveForIssueBtn')}
                  </Button>
                )}

                {selectedVoucherReq.status === 'APPROVED' && isStorekeeper && (
                  <Button
                    variant="primary"
                    size="sm"
                    className="bg-indigo-600 hover:bg-indigo-700 text-white"
                    onClick={() => handleIssueRequisition(selectedVoucherReq.id, selectedVoucherReq.requisitionNumber)}
                  >
                    {t('inventory.issueFromStoreBtn')}
                  </Button>
                )}

                {selectedVoucherReq.status === 'ISSUED' && (
                  <Button
                    variant="primary"
                    size="sm"
                    className="bg-emerald-600 hover:bg-emerald-700 text-white"
                    onClick={() => handleConfirmRequisition(selectedVoucherReq.id, selectedVoucherReq.requisitionNumber)}
                  >
                    {t('inventory.confirmReceiptBtn')}
                  </Button>
                )}

                <Button variant="outline" size="sm" onClick={() => setVoucherModalOpen(false)}>
                  {t('common.close')}
                </Button>
              </div>
            </div>
          </div>
        )}
      </Modal>
    </PageScrollContainer>
  );
}
