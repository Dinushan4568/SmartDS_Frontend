'use client';

import React, { useEffect, useState, useMemo } from 'react';
import { api } from '@/lib/api';
import {
  InventoryItem,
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
import { TableSkeleton } from '@/components/common/skeletons';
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
  Users,
} from 'lucide-react';
import { useNotification } from '@/components/ui/NotificationProvider';
import { useLanguage } from '@/hooks/useLanguage';

export default function StoreRequisitionsPage() {
  const { confirm } = useNotification();
  const { t, formatDate, formatNumber, localizeField } = useLanguage();
  const translateUnit = (unit?: string | null) =>
    unit ? t(`inventory.unit.${unit}`, undefined, unit) : '';
  const [currentUser, setCurrentUser] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [tableLoading, setTableLoading] = useState(false);

  // Complete Catalog Lookup & Branches (for Requisition selectors)
  const [allItemsLookup, setAllItemsLookup] = useState<InventoryItem[]>([]);
  const [branches, setBranches] = useState<any[]>([]);

  // Requisitions State
  const [requisitions, setRequisitions] = useState<ItemRequisition[]>([]);
  const [requisitionsTotal, setRequisitionsTotal] = useState(0);
  const [reqPage, setReqPage] = useState(1);
  const [reqPageSize, setReqPageSize] = useState(8);
  const [reqStatusFilter, setReqStatusFilter] = useState<string>('ALL');
  const [reqSearch, setReqSearch] = useState('');
  const [reqStatusCounts, setReqStatusCounts] = useState<Record<string, number>>({});
  const [reqOwnershipFilter, setReqOwnershipFilter] = useState<'ALL' | 'MY_BRANCH' | 'PENDING_ME' | 'MY'>('ALL');

  // Feedback Notification
  const [feedback, setFeedback] = useState<{ type: 'success' | 'error'; message: string } | null>(null);

  // Modals
  const [createReqModalOpen, setCreateReqModalOpen] = useState(false);
  const [actionModalOpen, setActionModalOpen] = useState(false);
  const [selectedReqForAction, setSelectedReqForAction] = useState<ItemRequisition | null>(null);
  const [actionStage, setActionStage] = useState<'recommend' | 'approve' | 'reject'>('recommend');
  const [actionRemarks, setActionRemarks] = useState('');
  const [submittingAction, setSubmittingAction] = useState(false);

  // Official Voucher Modal
  const [voucherModalOpen, setVoucherModalOpen] = useState(false);
  const [selectedVoucherReq, setSelectedVoucherReq] = useState<ItemRequisition | null>(null);

  // New Requisition Form State
  const [reqForm, setReqForm] = useState({
    purpose: '',
    branchId: '',
    items: [{ itemId: '', requestedQty: 1 }],
  });

  // Requisition Basket (Multi-item cart for office requisitions)
  const [requisitionBasket, setRequisitionBasket] = useState<{ item: InventoryItem; requestedQty: number }[]>([]);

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

    loadAllItemsLookup();
    loadBranches();
  }, []);

  const loadAllItemsLookup = async () => {
    try {
      const res = await api.get<any>('/inventory/items/lookup');
      if (res.data) {
        setAllItemsLookup(res.data || []);
      }
    } catch (err) {
      console.error('Failed to load item lookup', err);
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
      setLoading(false);
    }
  };

  useEffect(() => {
    loadRequisitionsData(reqPage, reqPageSize);
  }, [reqPage, reqPageSize, reqStatusFilter, reqOwnershipFilter]);

  // Derived user roles & permissions
  const userRole = currentUser?.role || '';
  const isAdmin = userRole === 'ADMIN' || userRole === 'DEV';
  const isStaffOfficer = userRole === 'STAFF_OFFICER';
  const isSectionHead = userRole === 'SECTION_HEAD';
  // Strict Storekeeper: Only user explicitly assigned STOREKEEPER duty
  const isStorekeeper =
    currentUser?.primaryDuty?.dutyCode === 'STOREKEEPER' ||
    (currentUser?.dutyAssignments || []).some((d: any) => d.dutyCode === 'STOREKEEPER');

  const isAuthorizedToViewAll = isStorekeeper || isAdmin || isStaffOfficer;
  const isAuthorizedScopeUser = isAuthorizedToViewAll || isSectionHead;

  // Can recommend: Section heads (for their branch), staff officers, admin
  const canRecommend = (req: ItemRequisition) => {
    if (req.status !== 'REQUESTED') return false;
    if (isAdmin || isStaffOfficer) return true;
    if (isSectionHead) {
      if (!currentUser?.officer?.branchId || !req.branchId) return true;
      return currentUser.officer.branchId === req.branchId;
    }
    return false;
  };

  // Can approve: Staff officers, admin
  const canApprove = (req: ItemRequisition) => {
    if (req.status !== 'RECOMMENDED') return false;
    return isAdmin || isStaffOfficer;
  };

  // Can issue: ONLY Storekeeper (Admin cannot issue goods from warehouse)
  const canIssue = (req: ItemRequisition) => {
    if (req.status !== 'APPROVED') return false;
    return isStorekeeper;
  };

  // Can confirm receipt: ONLY the requesting applicant who submitted the request (same for admin and all others)
  const canConfirmReceipt = (req: ItemRequisition) => {
    if (req.status !== 'ISSUED') return false;
    return req.applicantId === currentUser?.id;
  };

  // View / Print Voucher: Only own request for all users (Storekeeper can view and print all)
  const canViewVoucher = (req: ItemRequisition) => {
    if (isStorekeeper) return true;
    return req.applicantId === currentUser?.id;
  };

  // Requisitions are scoped accurately by the backend based on user authority
  const filteredRequisitions = useMemo(() => {
    return requisitions;
  }, [requisitions]);

  // Handle Create Requisition Submission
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
      setRequisitionBasket([]);
      setReqForm({
        purpose: '',
        branchId: currentUser?.officer?.branchId || '',
        items: [{ itemId: allItemsLookup[0]?.id || '', requestedQty: 1 }],
      });
      loadRequisitionsData(1, reqPageSize);
    } catch (err: any) {
      setFeedback({ type: 'error', message: err.message || t('inventory.requisitionCreateError') });
    } finally {
      setSubmittingAction(false);
    }
  };

  // Handle Stage Actions (Recommend / Approve / Reject)
  const openActionModal = (req: ItemRequisition, stage: 'recommend' | 'approve' | 'reject') => {
    setSelectedReqForAction(req);
    setActionStage(stage);
    setActionRemarks('');
    setActionModalOpen(true);
  };

  const handleActionSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedReqForAction) return;

    if (actionStage === 'reject' && !actionRemarks.trim()) {
      setFeedback({ type: 'error', message: t('inventory.rejectionReasonRequiredError') });
      return;
    }

    setSubmittingAction(true);
    try {
      const endpoint = `/inventory/requisitions/${selectedReqForAction.id}/${actionStage}`;
      const payload =
        actionStage === 'reject'
          ? { reason: actionRemarks }
          : { remarks: actionRemarks };

      await api.post<any>(endpoint, payload);
      const successMsg =
        actionStage === 'recommend'
          ? t('inventory.requisitionRecommendedSuccess')
          : actionStage === 'approve'
          ? t('inventory.requisitionApprovedSuccess')
          : t('inventory.requisitionRejectedSuccess');
      setFeedback({ type: 'success', message: successMsg });
      setActionModalOpen(false);
      loadRequisitionsData();
    } catch (err: any) {
      const fallbackError =
        actionStage === 'recommend'
          ? t('inventory.failedToRecommendError')
          : actionStage === 'approve'
          ? t('inventory.failedToApproveError')
          : t('inventory.failedToRejectError');
      setFeedback({ type: 'error', message: err.message || fallbackError });
    } finally {
      setSubmittingAction(false);
    }
  };

  // Direct Issue by Storekeeper
  const handleConfirmDirectIssue = async (req: ItemRequisition) => {
    const confirmed = await confirm({
      title: t('inventory.confirmIssueTitle'),
      message: t('inventory.confirmDirectIssueMessage', { number: req.requisitionNumber }),
      confirmLabel: t('inventory.confirmIssueLabel'),
      tone: 'danger',
    });
    if (!confirmed) {
      return;
    }

    setSubmittingAction(true);
    try {
      await api.post<any>(`/inventory/requisitions/${req.id}/issue`, {});
      setFeedback({ type: 'success', message: t('inventory.itemsIssuedSuccess') });
      loadRequisitionsData();
    } catch (err: any) {
      setFeedback({ type: 'error', message: err.message || t('inventory.issueItemsError') });
    } finally {
      setSubmittingAction(false);
    }
  };

  // Direct Confirm Receipt by Requester
  const handleConfirmReceipt = async (req: ItemRequisition) => {
    const confirmed = await confirm({
      title: t('inventory.confirmReceiptTitle'),
      message: t('inventory.confirmReceiptMessage', { number: req.requisitionNumber }),
      confirmLabel: t('inventory.confirmReceiptBtn'),
      tone: 'primary',
    });
    if (!confirmed) {
      return;
    }

    setSubmittingAction(true);
    try {
      await api.post<any>(`/inventory/requisitions/${req.id}/confirm`, {});
      setFeedback({ type: 'success', message: t('inventory.receiptConfirmedSuccess') });
      loadRequisitionsData();
    } catch (err: any) {
      setFeedback({ type: 'error', message: err.message || t('inventory.confirmReceiptError') });
    } finally {
      setSubmittingAction(false);
    }
  };

  const openVoucherModal = (req: ItemRequisition) => {
    if (!canViewVoucher(req)) {
      setFeedback({ type: 'error', message: t('inventory.voucherAccessDeniedError') });
      return;
    }
    setSelectedVoucherReq(req);
    setVoucherModalOpen(true);
  };

  const handlePrintVoucher = () => {
    window.print();
  };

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
                {t('inventory.requisitionsLifecycleBadge')}
              </span>
            </div>
            <div className="flex items-baseline gap-2 flex-wrap">
              <h1 className="text-lg sm:text-xl font-bold tracking-tight text-slate-900 dark:text-white">
                {t('inventory.requisitionsPageTitle')}
              </h1>
              <span className="text-xs text-slate-500 dark:text-slate-400">
                {t('inventory.requisitionsPageSubtitle')}
              </span>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <Button
              variant="outline"
              size="sm"
              onClick={() => loadRequisitionsData()}
              disabled={tableLoading}
              className="h-8 text-xs px-2.5 text-slate-700 dark:text-slate-200"
            >
              <RefreshCw className={`w-3.5 h-3.5 mr-1.5 ${tableLoading ? 'animate-spin' : ''}`} />
              {t('common.refresh')}
            </Button>

            <Button
              variant="primary"
              size="sm"
              onClick={() => {
                const userBranchId = currentUser?.officer?.branchId || branches[0]?.id || '';
                setReqForm({
                  purpose: '',
                  branchId: userBranchId,
                  items: [{ itemId: allItemsLookup[0]?.id || '', requestedQty: 1 }],
                });
                setCreateReqModalOpen(true);
              }}
              className="h-8 text-xs px-3 bg-purple-600 hover:bg-purple-700 text-white shadow-sm"
            >
              <Plus className="w-3.5 h-3.5 mr-1.5" />
              {t('inventory.newRequisitionShortBtn')}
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

        {/* Metric Cards */}
        <div className="grid grid-cols-2 sm:grid-cols-2 lg:grid-cols-4 gap-2.5 sm:gap-3">
          <div className="p-3 rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-xs">
            <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
              <span className="font-medium">{t('inventory.metricTotalRequisitions')}</span>
              <ClipboardList className="w-4 h-4 text-purple-600" />
            </div>
            <div className="mt-1 text-xl sm:text-2xl font-bold text-slate-900 dark:text-white">
              {formatNumber(requisitionsTotal)}
            </div>
            <div className="text-[10px] text-slate-500 mt-0.5">
              {t('inventory.metricRecordedInRegistry')}
            </div>
          </div>

          <div className="p-3 rounded-lg border border-amber-200 dark:border-amber-900/50 bg-amber-50/50 dark:bg-amber-950/20 shadow-xs">
            <div className="flex items-center justify-between text-xs text-amber-800 dark:text-amber-300">
              <span className="font-medium">{t('inventory.metricPendingReviews')}</span>
              <Clock className="w-4 h-4 text-amber-600" />
            </div>
            <div className="mt-1 text-xl sm:text-2xl font-bold text-amber-900 dark:text-amber-200">
              {formatNumber((reqStatusCounts['REQUESTED'] || 0) + (reqStatusCounts['RECOMMENDED'] || 0))}
            </div>
            <div className="text-[10px] text-amber-700 dark:text-amber-400 mt-0.5">
              {t('inventory.metricReqRecSplit', {
                reqCount: formatNumber(reqStatusCounts['REQUESTED'] || 0),
                recCount: formatNumber(reqStatusCounts['RECOMMENDED'] || 0),
              })}
            </div>
          </div>

          <div className="p-3 rounded-lg border border-purple-200 dark:border-purple-900/50 bg-purple-50/50 dark:bg-purple-950/20 shadow-xs">
            <div className="flex items-center justify-between text-xs text-purple-800 dark:text-purple-300">
              <span className="font-medium">{t('inventory.metricReadyForStoreIssue')}</span>
              <Package className="w-4 h-4 text-purple-600" />
            </div>
            <div className="mt-1 text-xl sm:text-2xl font-bold text-purple-900 dark:text-purple-200">
              {formatNumber(reqStatusCounts['APPROVED'] || 0)}
            </div>
            <div className="text-[10px] text-purple-700 dark:text-purple-400 mt-0.5">
              {t('inventory.metricStorekeeperActionReq')}
            </div>
          </div>

          <div className="p-3 rounded-lg border border-emerald-200 dark:border-emerald-900/50 bg-emerald-50/50 dark:bg-emerald-950/20 shadow-xs">
            <div className="flex items-center justify-between text-xs text-emerald-800 dark:text-emerald-300">
              <span className="font-medium">{t('inventory.metricCompletedConfirmed')}</span>
              <CheckCircle2 className="w-4 h-4 text-emerald-600" />
            </div>
            <div className="mt-1 text-xl sm:text-2xl font-bold text-emerald-900 dark:text-emerald-200">
              {formatNumber(reqStatusCounts['CONFIRMED'] || 0)}
            </div>
            <div className="text-[10px] text-emerald-700 dark:text-emerald-400 mt-0.5">
              {t('inventory.metricFullyClosedVouchers')}
            </div>
          </div>
        </div>

        {/* Ownership & Status Filter Toolbar */}
        <div className="p-3 rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 space-y-3 shadow-xs">
          <div className="flex flex-col md:flex-row items-stretch md:items-center justify-between gap-3">
            {/* Ownership / Visibility Scope Toolbar */}
            <div className="flex items-center gap-1.5 p-1 bg-slate-100 dark:bg-slate-800 rounded-lg text-xs font-medium flex-wrap">
              {isAuthorizedToViewAll && (
                <button
                  type="button"
                  onClick={() => {
                    setReqOwnershipFilter('ALL');
                    setReqPage(1);
                  }}
                  className={`px-3 py-1.5 rounded-md transition-all ${
                    reqOwnershipFilter === 'ALL'
                      ? 'bg-white dark:bg-slate-700 text-purple-700 dark:text-purple-300 font-semibold shadow-xs'
                      : 'text-slate-600 dark:text-slate-400 hover:text-slate-900'
                  }`}
                >
                  {t('inventory.scopeAllSecretariat')}
                </button>
              )}
              {isAuthorizedScopeUser && (
                <button
                  type="button"
                  onClick={() => {
                    setReqOwnershipFilter('MY_BRANCH');
                    setReqPage(1);
                  }}
                  className={`px-3 py-1.5 rounded-md transition-all ${
                    reqOwnershipFilter === 'MY_BRANCH'
                      ? 'bg-white dark:bg-slate-700 text-purple-700 dark:text-purple-300 font-semibold shadow-xs'
                      : 'text-slate-600 dark:text-slate-400 hover:text-slate-900'
                  }`}
                >
                  {t('inventory.scopeMyBranch')}
                </button>
              )}
              {isAuthorizedScopeUser && (
                <button
                  type="button"
                  onClick={() => {
                    setReqOwnershipFilter('PENDING_ME');
                    setReqPage(1);
                  }}
                  className={`px-3 py-1.5 rounded-md transition-all ${
                    reqOwnershipFilter === 'PENDING_ME'
                      ? 'bg-white dark:bg-slate-700 text-purple-700 dark:text-purple-300 font-semibold shadow-xs'
                      : 'text-slate-600 dark:text-slate-400 hover:text-slate-900'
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
                className={`px-3 py-1.5 rounded-md transition-all ${
                  reqOwnershipFilter === 'MY'
                    ? 'bg-white dark:bg-slate-700 text-purple-700 dark:text-purple-300 font-semibold shadow-xs'
                    : 'text-slate-600 dark:text-slate-400 hover:text-slate-900'
                }`}
              >
                {t('inventory.scopeMyRequisitions')}
              </button>
            </div>

            {/* Search Box */}
            <div className="relative flex-1 max-w-md">
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                aria-label={t('inventory.searchRequisitionsPlaceholder')}
                placeholder={t('inventory.searchRequisitionsPlaceholder')}
                value={reqSearch}
                onChange={(e) => setReqSearch(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && loadRequisitionsData(1, reqPageSize)}
                className="w-full pl-9 pr-3 py-1.5 text-xs bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500"
              />
            </div>
          </div>

          {/* Status Tabs */}
          <div className="flex items-center gap-1.5 overflow-x-auto border-t border-slate-100 dark:border-slate-800 pt-3 text-xs">
            {[
              { key: 'ALL', label: t('inventory.statusFilterAll') },
              { key: 'REQUESTED', label: t('common.status.REQUESTED'), count: reqStatusCounts['REQUESTED'] },
              { key: 'RECOMMENDED', label: t('common.status.RECOMMENDED'), count: reqStatusCounts['RECOMMENDED'] },
              { key: 'APPROVED', label: t('common.status.APPROVED'), count: reqStatusCounts['APPROVED'] },
              { key: 'ISSUED', label: t('common.status.ISSUED'), count: reqStatusCounts['ISSUED'] },
              { key: 'CONFIRMED', label: t('common.status.CONFIRMED'), count: reqStatusCounts['CONFIRMED'] },
              { key: 'REJECTED', label: t('common.status.REJECTED'), count: reqStatusCounts['REJECTED'] },
            ].map((tab) => (
              <button
                key={tab.key}
                type="button"
                onClick={() => {
                  setReqStatusFilter(tab.key);
                  setReqPage(1);
                }}
                className={`px-3 py-1.5 rounded-lg whitespace-nowrap transition-all ${
                  reqStatusFilter === tab.key
                    ? 'bg-purple-600 text-white font-semibold shadow-xs'
                    : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800'
                }`}
              >
                {tab.label}
                {tab.count !== undefined && (
                  <span
                    className={`ml-1.5 px-1.5 py-0.2 rounded-full text-[10px] ${
                      reqStatusFilter === tab.key
                        ? 'bg-purple-800 text-purple-100'
                        : 'bg-slate-200 dark:bg-slate-700 text-slate-700 dark:text-slate-300'
                    }`}
                  >
                    {formatNumber(tab.count)}
                  </span>
                )}
              </button>
            ))}
          </div>
        </div>

        {/* Requisitions Table */}
        <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 overflow-hidden shadow-xs">
          {tableLoading ? (
            <div className="p-6">
              <TableSkeleton rows={8} />
            </div>
          ) : filteredRequisitions.length === 0 ? (
            <div className="p-12 text-center text-slate-500">
              <Package className="w-12 h-12 mx-auto text-slate-300 dark:text-slate-600 mb-3" />
              <p className="text-sm font-medium text-slate-700 dark:text-slate-300">
                {t('inventory.reqListEmptyTitle')}
              </p>
              <p className="text-xs text-slate-400 mt-1">
                {t('inventory.reqListEmptyHint')}
              </p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="bg-slate-50 dark:bg-slate-800/60 text-slate-600 dark:text-slate-400 uppercase tracking-wider border-b border-slate-200 dark:border-slate-800">
                  <tr>
                    <th className="py-3 px-4 font-semibold">{t('inventory.colRequisitionNumber')}</th>
                    <th className="py-3 px-4 font-semibold">{t('inventory.colRequestingOfficerBranch')}</th>
                    <th className="py-3 px-4 font-semibold">{t('inventory.colItemsRequested')}</th>
                    <th className="py-3 px-4 font-semibold">{t('inventory.colPurpose')}</th>
                    <th className="py-3 px-4 font-semibold">{t('inventory.colWorkflowStatus')}</th>
                    <th className="py-3 px-4 font-semibold text-right">{t('common.actions')}</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800 text-slate-700 dark:text-slate-300">
                  {filteredRequisitions.map((req) => {
                    const statusBadgeClass =
                      req.status === 'CONFIRMED'
                        ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950/70 dark:text-emerald-300'
                        : req.status === 'ISSUED'
                        ? 'bg-blue-100 text-blue-800 dark:bg-blue-950/70 dark:text-blue-300'
                        : req.status === 'APPROVED'
                        ? 'bg-purple-100 text-purple-800 dark:bg-purple-950/70 dark:text-purple-300'
                        : req.status === 'RECOMMENDED'
                        ? 'bg-amber-100 text-amber-800 dark:bg-amber-950/70 dark:text-amber-300'
                        : req.status === 'REJECTED'
                        ? 'bg-rose-100 text-rose-800 dark:bg-rose-950/70 dark:text-rose-300'
                        : 'bg-slate-100 text-slate-800 dark:bg-slate-800 dark:text-slate-300';

                    return (
                      <tr key={req.id} className="hover:bg-slate-50/70 dark:hover:bg-slate-800/40 transition-colors">
                        <td className="py-3.5 px-4 font-medium">
                          <div className="font-mono text-purple-700 dark:text-purple-300 font-bold">
                            {req.requisitionNumber}
                          </div>
                          <div className="text-[10px] text-slate-400 mt-0.5">
                            {formatDate(req.createdAt)}
                          </div>
                        </td>

                        <td className="py-3.5 px-4">
                          <div className="font-semibold text-slate-900 dark:text-slate-100">
                            {localizeField(
                              req.applicant?.officer?.fullName,
                              (req.applicant?.officer as any)?.fullNameSinhala
                            ) ||
                              req.applicant?.username ||
                              t('inventory.defaultEmployee')}
                          </div>
                          <div className="text-[11px] text-slate-500 flex items-center gap-1 mt-0.5">
                            <Building2 className="w-3 h-3 text-slate-400" />
                            <span>
                              {localizeField(req.branch?.name, (req.branch as any)?.nameSinhala) ||
                                t('inventory.generalBranch')}
                            </span>
                          </div>
                        </td>

                        <td className="py-3.5 px-4 max-w-xs">
                          <div className="space-y-1">
                            {req.items?.slice(0, 3).map((it) => (
                              <div
                                key={it.id}
                                className="flex items-center justify-between gap-2 p-1 rounded bg-slate-50 dark:bg-slate-800/60 text-[11px]"
                              >
                                <span className="truncate">
                                  {localizeField(it.item?.name, (it.item as any)?.nameSinhala)}
                                </span>
                                <span className="font-mono font-semibold text-slate-600 dark:text-slate-300 shrink-0">
                                  {formatNumber(it.requestedQty)} {translateUnit(it.item?.unit)}
                                </span>
                              </div>
                            ))}
                            {req.items?.length > 3 && (
                              <div className="text-[10px] text-slate-400 italic">
                                {t('inventory.moreItemsCount', { count: formatNumber(req.items.length - 3) })}
                              </div>
                            )}
                          </div>
                        </td>

                        <td className="py-3.5 px-4 max-w-xs">
                          <p className="text-slate-600 dark:text-slate-400 text-xs line-clamp-2">
                            {req.purpose || t('inventory.defaultOfficialDuties')}
                          </p>
                          {req.rejectionReason && (
                            <div className="text-[10px] text-rose-600 dark:text-rose-400 mt-1 flex items-center gap-1">
                              <AlertTriangle className="w-3 h-3" />
                              <span>{t('inventory.rejectionReasonInline', { reason: req.rejectionReason })}</span>
                            </div>
                          )}
                        </td>

                        <td className="py-3.5 px-4">
                          <span
                            className={`inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-semibold ${statusBadgeClass}`}
                          >
                            {t(`common.status.${req.status}`, undefined, req.status)}
                          </span>
                          {req.approvedBy?.officer?.fullName && (
                            <div className="text-[10px] text-slate-500 mt-1">
                              {t('inventory.approvedByShort', {
                                name: localizeField(
                                  req.approvedBy.officer.fullName,
                                  (req.approvedBy.officer as any)?.fullNameSinhala
                                ),
                              })}
                            </div>
                          )}
                        </td>

                        <td className="py-3.5 px-4 text-right whitespace-nowrap">
                          <div className="flex items-center justify-end gap-1.5">
                            {/* Voucher view (Only own requests for all users; Storekeeper can view all) */}
                            {canViewVoucher(req) && (
                              <Button
                                variant="outline"
                                size="sm"
                                onClick={() => openVoucherModal(req)}
                                title={t('inventory.viewOfficialVoucherTitle')}
                                className="text-slate-700 dark:text-slate-300 h-7 text-xs px-2"
                              >
                                <FileText className="w-3.5 h-3.5 mr-1" />
                                {t('inventory.voucherBtn')}
                              </Button>
                            )}

                            {/* Recommend Button */}
                            {canRecommend(req) && (
                              <Button
                                variant="outline"
                                size="sm"
                                onClick={() => openActionModal(req, 'recommend')}
                                className="bg-amber-50 text-amber-700 border-amber-300 hover:bg-amber-100 h-7 text-xs px-2"
                              >
                                {t('common.recommend')}
                              </Button>
                            )}

                            {/* Approve Button */}
                            {canApprove(req) && (
                              <Button
                                variant="primary"
                                size="sm"
                                onClick={() => openActionModal(req, 'approve')}
                                className="bg-purple-600 hover:bg-purple-700 text-white h-7 text-xs px-2"
                              >
                                {t('common.approve')}
                              </Button>
                            )}

                            {/* Issue Button */}
                            {canIssue(req) && (
                              <Button
                                variant="primary"
                                size="sm"
                                onClick={() => handleConfirmDirectIssue(req)}
                                className="bg-blue-600 hover:bg-blue-700 text-white h-7 text-xs px-2"
                              >
                                {t('inventory.issueItemsBtn')}
                              </Button>
                            )}

                            {/* Confirm Receipt Button */}
                            {canConfirmReceipt(req) && (
                              <Button
                                variant="primary"
                                size="sm"
                                onClick={() => handleConfirmReceipt(req)}
                                className="bg-emerald-600 hover:bg-emerald-700 text-white h-7 text-xs px-2"
                              >
                                {t('inventory.confirmReceiptBtn')}
                              </Button>
                            )}

                            {/* Reject Button (Only for recommenders/approvers) */}
                            {(canRecommend(req) || canApprove(req)) && (
                              <Button
                                variant="outline"
                                size="sm"
                                onClick={() => openActionModal(req, 'reject')}
                                className="text-rose-600 border-rose-200 hover:bg-rose-50 h-7 text-xs px-2"
                              >
                                {t('common.reject')}
                              </Button>
                            )}
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}

          {/* User Requested Pagination Matching Image */}
          <div className="border-t border-slate-200 dark:border-slate-800 p-3 bg-slate-50/50 dark:bg-slate-800/30">
            <Pagination
              currentPage={reqPage}
              pageSize={reqPageSize}
              totalItems={requisitionsTotal}
              onPageChange={(page) => {
                setReqPage(page);
                loadRequisitionsData(page, reqPageSize);
              }}
              onPageSizeChange={(size) => {
                setReqPageSize(size);
                setReqPage(1);
                loadRequisitionsData(1, size);
              }}
              pageSizeOptions={[8, 15, 25, 50]}
            />
          </div>
        </div>

        {/* MODAL: New Store Requisition Form */}
        {createReqModalOpen && (
          <Modal
            isOpen={createReqModalOpen}
            onClose={() => setCreateReqModalOpen(false)}
            title={t('inventory.modalNewStoreReqTitle')}
          >
            <form onSubmit={handleCreateRequisitionSubmit} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  {t('inventory.adminBranchLabel')}
                </label>
                <select
                  value={reqForm.branchId}
                  onChange={(e) => setReqForm({ ...reqForm, branchId: e.target.value })}
                  className="w-full text-xs bg-white dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-lg p-2"
                  required
                >
                  <option value="">{t('inventory.selectBranchOption')}</option>
                  {branches.map((b) => (
                    <option key={b.id} value={b.id}>
                      {localizeField(b.name, b.nameSinhala)} ({b.code})
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  {t('inventory.officialPurposeLabel')}
                </label>
                <textarea
                  value={reqForm.purpose}
                  onChange={(e) => setReqForm({ ...reqForm, purpose: e.target.value })}
                  placeholder={t('inventory.purposePlaceholderShort')}
                  rows={2}
                  className="w-full text-xs bg-white dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-lg p-2"
                  data-gramm="false"
                  data-gramm_editor="false"
                  data-enable-grammarly="false"
                  data-quillbot="false"
                  spellCheck={false}
                  autoComplete="off"
                  required
                />
              </div>

              {/* Items List */}
              <div className="space-y-2">
                <div className="flex items-center justify-between text-xs font-semibold text-slate-700 dark:text-slate-300">
                  <span>{t('inventory.requestedItemsCountLabel', { count: formatNumber(reqForm.items.length) })}</span>
                  <button
                    type="button"
                    onClick={() =>
                      setReqForm({
                        ...reqForm,
                        items: [
                          ...reqForm.items,
                          { itemId: allItemsLookup[0]?.id || '', requestedQty: 1 },
                        ],
                      })
                    }
                    className="text-purple-600 hover:text-purple-700 text-xs font-medium flex items-center gap-1"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    {t('inventory.addAnotherItemBtn')}
                  </button>
                </div>

                <div className="space-y-2 max-h-60 overflow-y-auto p-1">
                  {reqForm.items.map((row, idx) => {
                    const selectedItem = allItemsLookup.find((i) => i.id === row.itemId);
                    return (
                      <div
                        key={idx}
                        className="flex items-center gap-2 p-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/50"
                      >
                        <select
                          value={row.itemId}
                          onChange={(e) => {
                            const updated = [...reqForm.items];
                            updated[idx].itemId = e.target.value;
                            setReqForm({ ...reqForm, items: updated });
                          }}
                          className="flex-1 text-xs bg-white dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded p-1.5"
                          required
                        >
                          <option value="">{t('inventory.chooseItemWarehouseOption')}</option>
                          {allItemsLookup.map((it) => (
                            <option key={it.id} value={it.id}>
                              {t('inventory.itemOptionWarehouseStock', {
                                name: localizeField(it.name, it.nameSinhala),
                                code: it.code,
                                stock: formatNumber(it.currentStock),
                                unit: translateUnit(it.unit),
                              })}
                            </option>
                          ))}
                        </select>

                        <div className="w-24">
                          <input
                            type="number"
                            min="1"
                            value={row.requestedQty}
                            onChange={(e) => {
                              const updated = [...reqForm.items];
                              updated[idx].requestedQty = parseInt(e.target.value) || 1;
                              setReqForm({ ...reqForm, items: updated });
                            }}
                            className="w-full text-xs bg-white dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded p-1.5 text-center"
                            placeholder={t('inventory.qtyPlaceholder')}
                            required
                          />
                        </div>

                        {selectedItem && (
                          <span className="text-[11px] text-slate-500 w-12 text-center">
                            {translateUnit(selectedItem.unit)}
                          </span>
                        )}

                        {reqForm.items.length > 1 && (
                          <button
                            type="button"
                            onClick={() => {
                              const updated = reqForm.items.filter((_, i) => i !== idx);
                              setReqForm({ ...reqForm, items: updated });
                            }}
                            className="text-rose-500 hover:text-rose-700 p-1"
                            title={t('inventory.removeItemTitle')}
                          >
                            <X className="w-4 h-4" />
                          </button>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>

              <div className="flex items-center justify-end gap-2 pt-3 border-t border-slate-200 dark:border-slate-800">
                <Button
                  variant="outline"
                  size="sm"
                  type="button"
                  onClick={() => setCreateReqModalOpen(false)}
                >
                  {t('common.cancel')}
                </Button>
                <LoadingButton
                  type="submit"
                  size="sm"
                  loading={submittingAction}
                  className="bg-purple-600 hover:bg-purple-700 text-white"
                >
                  <Send className="w-3.5 h-3.5 mr-1.5" />
                  {t('inventory.submitRequisition')}
                </LoadingButton>
              </div>
            </form>
          </Modal>
        )}

        {/* MODAL: Stage Action (Recommend / Approve / Reject) */}
        {actionModalOpen && selectedReqForAction && (
          <Modal
            isOpen={actionModalOpen}
            onClose={() => setActionModalOpen(false)}
            title={
              actionStage === 'recommend'
                ? t('inventory.modalStageRecommendTitle')
                : actionStage === 'approve'
                ? t('inventory.modalStageApproveTitle')
                : t('inventory.modalStageRejectTitle')
            }
          >
            <form onSubmit={handleActionSubmit} className="space-y-4">
              <div className="p-3 rounded-lg bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs">
                <div className="flex justify-between font-semibold text-slate-900 dark:text-slate-100">
                  <span>{t('inventory.requisitionInline', { number: selectedReqForAction.requisitionNumber })}</span>
                  <span>
                    {t('inventory.branchInline', {
                      name:
                        localizeField(
                          selectedReqForAction.branch?.name,
                          (selectedReqForAction.branch as any)?.nameSinhala
                        ) || t('inventory.generalBranch'),
                    })}
                  </span>
                </div>
                <div className="text-slate-500 mt-1">
                  {t('inventory.applicantInline', {
                    name:
                      localizeField(
                        selectedReqForAction.applicant?.officer?.fullName,
                        (selectedReqForAction.applicant?.officer as any)?.fullNameSinhala
                      ) ||
                      selectedReqForAction.applicant?.username ||
                      t('inventory.defaultEmployee'),
                  })}
                </div>
                <div className="text-slate-600 dark:text-slate-400 mt-1 italic">
                  &quot;{selectedReqForAction.purpose}&quot;
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  {actionStage === 'reject'
                    ? t('inventory.reasonForRejectionRequiredLabel')
                    : t('inventory.remarksDirectivesOptionalLabel')}
                </label>
                <textarea
                  value={actionRemarks}
                  onChange={(e) => setActionRemarks(e.target.value)}
                  placeholder={
                    actionStage === 'reject'
                      ? t('inventory.rejectSpecifyPlaceholder')
                      : t('inventory.instructionsPlaceholder')
                  }
                  rows={3}
                  className="w-full text-xs bg-white dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-lg p-2"
                  data-gramm="false"
                  data-gramm_editor="false"
                  data-enable-grammarly="false"
                  data-quillbot="false"
                  spellCheck={false}
                  autoComplete="off"
                  required={actionStage === 'reject'}
                />
              </div>

              <div className="flex items-center justify-end gap-2 pt-3 border-t border-slate-200 dark:border-slate-800">
                <Button
                  variant="outline"
                  size="sm"
                  type="button"
                  onClick={() => setActionModalOpen(false)}
                >
                  {t('common.cancel')}
                </Button>
                <LoadingButton
                  type="submit"
                  size="sm"
                  loading={submittingAction}
                  className={
                    actionStage === 'reject'
                      ? 'bg-rose-600 hover:bg-rose-700 text-white'
                      : 'bg-purple-600 hover:bg-purple-700 text-white'
                  }
                >
                  {actionStage === 'recommend'
                    ? t('inventory.confirmRecommendBtn')
                    : actionStage === 'approve'
                    ? t('inventory.confirmApproveBtn')
                    : t('inventory.confirmRejectionBtn')}
                </LoadingButton>
              </div>
            </form>
          </Modal>
        )}

        {/* MODAL: Official DS Form ST-03 Store Requisition & Issue Voucher */}
        {voucherModalOpen && selectedVoucherReq && (
          <Modal
            isOpen={voucherModalOpen}
            onClose={() => setVoucherModalOpen(false)}
            title={t('inventory.voucherModalOfficialTitle')}
          >
            <div className="space-y-4 text-xs">
              {/* Printable Voucher Sheet */}
              <div className="p-6 bg-white dark:bg-slate-900 border-2 border-slate-800 dark:border-slate-300 rounded-lg shadow-sm text-slate-900 dark:text-slate-100 print:border-black">
                {/* Header */}
                <div className="text-center border-b-2 border-slate-800 dark:border-slate-300 pb-3 mb-4">
                  <div className="text-[10px] font-mono tracking-widest text-slate-500 dark:text-slate-400">
                    {t('inventory.republicName')}
                  </div>
                  <h2 className="text-base font-bold uppercase tracking-wider">
                    {t('inventory.secretariatName')}
                  </h2>
                  <h3 className="text-xs font-semibold">
                    {t('inventory.voucherDepartmentSubtitle')}
                  </h3>
                  <div className="inline-block px-3 py-1 mt-2 text-xs font-bold uppercase tracking-widest bg-slate-100 dark:bg-slate-800 border border-slate-400 rounded">
                    {t('inventory.voucherFormBanner')}
                  </div>
                </div>

                {/* Voucher Meta */}
                <div className="grid grid-cols-2 gap-4 pb-3 border-b border-slate-300 dark:border-slate-700">
                  <div>
                    <span className="font-semibold">{t('inventory.voucherNoLabel')}</span>{' '}
                    <span className="font-mono font-bold text-purple-700 dark:text-purple-300">
                      {selectedVoucherReq.requisitionNumber}
                    </span>
                  </div>
                  <div className="text-right">
                    <span className="font-semibold">{t('inventory.dateOfRequestLabel')}</span>{' '}
                    <span>{formatDate(selectedVoucherReq.createdAt)}</span>
                  </div>
                  <div>
                    <span className="font-semibold">{t('inventory.requestingBranchColonLabel')}</span>{' '}
                    <span>
                      {localizeField(
                        selectedVoucherReq.branch?.name,
                        (selectedVoucherReq.branch as any)?.nameSinhala
                      ) || t('inventory.adminBranchLabel')}
                    </span>
                  </div>
                  <div className="text-right">
                    <span className="font-semibold">{t('inventory.applicantOfficerLabel')}</span>{' '}
                    <span>
                      {localizeField(
                        selectedVoucherReq.applicant?.officer?.fullName,
                        (selectedVoucherReq.applicant?.officer as any)?.fullNameSinhala
                      ) || selectedVoucherReq.applicant?.username}
                    </span>
                  </div>
                </div>

                {/* Justification */}
                <div className="py-2 border-b border-slate-300 dark:border-slate-700">
                  <span className="font-semibold">{t('inventory.officialPurposeColonLabel')}</span>{' '}
                  <span className="italic">{selectedVoucherReq.purpose}</span>
                </div>

                {/* Items Table */}
                <div className="my-4">
                  <table className="w-full text-left border-collapse border border-slate-300 dark:border-slate-700">
                    <thead className="bg-slate-100 dark:bg-slate-800 text-[11px] font-bold">
                      <tr>
                        <th className="border border-slate-300 dark:border-slate-700 p-2 text-center w-8">#</th>
                        <th className="border border-slate-300 dark:border-slate-700 p-2">{t('inventory.colItemDescription')}</th>
                        <th className="border border-slate-300 dark:border-slate-700 p-2 text-center">{t('inventory.colUnit')}</th>
                        <th className="border border-slate-300 dark:border-slate-700 p-2 text-center">{t('inventory.colReqQty')}</th>
                        <th className="border border-slate-300 dark:border-slate-700 p-2 text-center">{t('inventory.colApprQty')}</th>
                        <th className="border border-slate-300 dark:border-slate-700 p-2 text-center">{t('inventory.colIssuedQty')}</th>
                      </tr>
                    </thead>
                    <tbody>
                      {selectedVoucherReq.items?.map((it, idx) => {
                        const approvedVal =
                          it.approvedQty ??
                          (selectedVoucherReq.status !== 'REQUESTED' ? it.requestedQty : null);
                        const issuedVal =
                          it.issuedQty ??
                          (['ISSUED', 'CONFIRMED'].includes(selectedVoucherReq.status)
                            ? it.requestedQty
                            : null);

                        return (
                          <tr key={it.id}>
                            <td className="border border-slate-300 dark:border-slate-700 p-2 text-center">
                              {formatNumber(idx + 1)}
                            </td>
                            <td className="border border-slate-300 dark:border-slate-700 p-2 font-medium">
                              {localizeField(it.item?.name, (it.item as any)?.nameSinhala)} [{it.item?.code}]
                            </td>
                            <td className="border border-slate-300 dark:border-slate-700 p-2 text-center">
                              {translateUnit(it.item?.unit)}
                            </td>
                            <td className="border border-slate-300 dark:border-slate-700 p-2 text-center font-bold">
                              {formatNumber(it.requestedQty)}
                            </td>
                            <td className="border border-slate-300 dark:border-slate-700 p-2 text-center">
                              {approvedVal !== null && approvedVal !== undefined
                                ? formatNumber(approvedVal)
                                : '—'}
                            </td>
                            <td className="border border-slate-300 dark:border-slate-700 p-2 text-center">
                              {issuedVal !== null && issuedVal !== undefined
                                ? formatNumber(issuedVal)
                                : '—'}
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>

                {/* Signatures Grid */}
                <div className="grid grid-cols-3 gap-4 pt-6 mt-6 border-t-2 border-slate-800 dark:border-slate-300 text-[10px]">
                  <div className="text-center space-y-1">
                    <div className="h-8 border-b border-dashed border-slate-400"></div>
                    <div className="font-bold">{t('inventory.sigApplicantOfficer')}</div>
                    <div className="text-slate-500">{t('inventory.sigSignatureDate')}</div>
                  </div>

                  <div className="text-center space-y-1">
                    <div className="h-8 border-b border-dashed border-slate-400">
                      {selectedVoucherReq.recommendedBy && (
                        <span className="text-[10px] text-purple-700 font-mono">
                          {t('inventory.stampRecommended')}
                        </span>
                      )}
                    </div>
                    <div className="font-bold">{t('common.roles.SECTION_HEAD')}</div>
                    <div className="text-slate-500">{t('inventory.sigRecommendation')}</div>
                  </div>

                  <div className="text-center space-y-1">
                    <div className="h-8 border-b border-dashed border-slate-400">
                      {selectedVoucherReq.approvedBy && (
                        <span className="text-[10px] text-emerald-700 font-mono">
                          {t('inventory.stampSanctioned')}
                        </span>
                      )}
                    </div>
                    <div className="font-bold">{t('inventory.sigStaffOfficer')}</div>
                    <div className="text-slate-500">{t('inventory.sigFinalApproval')}</div>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-6 pt-6 mt-6 border-t border-slate-300 dark:border-slate-700 text-[10px]">
                  <div className="text-center space-y-1">
                    <div className="h-8 border-b border-dashed border-slate-400">
                      {selectedVoucherReq.issuedBy && (
                        <span className="text-[10px] text-blue-700 font-mono">
                          {t('inventory.stampIssued')}
                        </span>
                      )}
                    </div>
                    <div className="font-bold">{t('common.duties.STOREKEEPER')}</div>
                    <div className="text-slate-500">{t('inventory.sigIssueCertification')}</div>
                  </div>

                  <div className="text-center space-y-1">
                    <div className="h-8 border-b border-dashed border-slate-400">
                      {selectedVoucherReq.confirmedAt && (
                        <span className="text-[10px] text-emerald-700 font-mono">
                          {t('inventory.stampConfirmed')}
                        </span>
                      )}
                    </div>
                    <div className="font-bold">{t('inventory.sigReceivingOfficer')}</div>
                    <div className="text-slate-500">{t('inventory.sigPhysicalReceipt')}</div>
                  </div>
                </div>
              </div>

              {/* Actions Footer */}
              <div className="flex items-center justify-end gap-2 pt-2">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setVoucherModalOpen(false)}
                >
                  {t('common.close')}
                </Button>
                <Button
                  variant="primary"
                  size="sm"
                  onClick={handlePrintVoucher}
                  className="bg-purple-600 hover:bg-purple-700 text-white"
                >
                  <Printer className="w-4 h-4 mr-1.5" />
                  {t('inventory.printOfficialVoucherBtn')}
                </Button>
              </div>
            </div>
          </Modal>
        )}
      </div>
    </PageScrollContainer>
  );
}
