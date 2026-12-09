'use client';

import React, { useEffect, useState, useMemo, useRef } from 'react';
import { api } from '../../../lib/api';
import {
  LeaveRequest,
  LeaveQuota,
  LeaveType,
  LeaveApprovalHistory,
} from '../../../lib/types';
import {
  CalendarDays,
  Plus,
  CheckCircle2,
  AlertCircle,
  FileText,
  RefreshCw,
  X,
  Clock,
  Printer,
  History,
  UserCheck,
  Building2,
  Briefcase,
  Search,
  Users,
  ChevronDown,
  ChevronUp,
  Check,
} from 'lucide-react';

import { Button } from '@/components/ui/Button';
import { Modal } from '@/components/ui/Modal';
import { Field, inputCls } from '@/components/ui/PageHelpers';
import {
  ResponsiveHeader,
  ResponsiveSection,
  ResponsiveGrid,
  ResponsiveCard,
  ResponsiveTable,
} from '@/components/responsive';
import { Pagination } from '@/components/common/Pagination';
import { LoadingButton } from '@/components/common/LoadingButton';
import { TableSkeleton, CardSkeleton } from '@/components/common/skeletons';
import { usePagination } from '@/hooks/usePagination';
import { PageScrollContainer } from '@/components/common/scroll';
import {
  OfficialLeaveSlipModal,
  LeaveWorkflowTrackerModal,
} from '@/components/leaves';
import { useLanguage } from '@/hooks/useLanguage';

function parseIsoDateParts(iso: string): { y: number; m: number; d: number } | null {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec((iso || '').trim());
  if (!match) return null;
  const y = Number(match[1]);
  const m = Number(match[2]);
  const d = Number(match[3]);
  const dt = new Date(Date.UTC(y, m - 1, d));
  if (dt.getUTCFullYear() !== y || dt.getUTCMonth() !== m - 1 || dt.getUTCDate() !== d) {
    return null;
  }
  return { y, m, d };
}

function formatUtcPartsToIso(dt: Date): string {
  const y = dt.getUTCFullYear();
  const m = String(dt.getUTCMonth() + 1).padStart(2, '0');
  const d = String(dt.getUTCDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

function getTodayLocalIso(): string {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

function getDefaultWorkingDateIso(): string {
  const todayIso = getTodayLocalIso();
  const p = parseIsoDateParts(todayIso);
  if (!p) return todayIso;
  const dt = new Date(Date.UTC(p.y, p.m - 1, p.d));
  while (dt.getUTCDay() === 0 || dt.getUTCDay() === 6) {
    dt.setUTCDate(dt.getUTCDate() + 1);
  }
  return formatUtcPartsToIso(dt);
}

function countWorkingDays(fromIso: string, toIso: string): number {
  const p1 = parseIsoDateParts(fromIso);
  const p2 = parseIsoDateParts(toIso);
  if (!p1 || !p2) return 0;
  const cur = new Date(Date.UTC(p1.y, p1.m - 1, p1.d));
  const end = new Date(Date.UTC(p2.y, p2.m - 1, p2.d));
  if (end < cur) return 0;
  let workingDays = 0;
  while (cur <= end) {
    const day = cur.getUTCDay();
    if (day !== 0 && day !== 6) {
      workingDays++;
    }
    cur.setUTCDate(cur.getUTCDate() + 1);
  }
  return workingDays;
}

function getMaxToDateForWorkingDays(fromIso: string, maxWorkingDays: number): string | undefined {
  const p = parseIsoDateParts(fromIso);
  if (!p || maxWorkingDays <= 0) return undefined;
  const wholeLimit = Math.ceil(maxWorkingDays);
  const cur = new Date(Date.UTC(p.y, p.m - 1, p.d));
  let counted = 0;
  // Cap loop cleanly at 400 calendar days to stay bounded
  for (let i = 0; i < 400; i++) {
    const day = cur.getUTCDay();
    if (day !== 0 && day !== 6) {
      counted++;
      if (counted >= wholeLimit) {
        return formatUtcPartsToIso(cur);
      }
    }
    cur.setUTCDate(cur.getUTCDate() + 1);
  }
  return undefined;
}

function getMaxDaysForLeaveType(leaveType: LeaveType, quotaData: LeaveQuota | null): number | null {
  if (leaveType === 'CASUAL') {
    const casualRemaining = quotaData?.casual?.remaining ?? 21;
    const combinedRemaining = quotaData?.combined?.remaining ?? 45;
    return Math.max(0, Math.min(21, casualRemaining, combinedRemaining));
  }
  if (leaveType === 'MEDICAL') {
    const medicalRemaining = quotaData?.medical?.remaining ?? 24;
    const combinedRemaining = quotaData?.combined?.remaining ?? 45;
    return Math.max(0, Math.min(24, medicalRemaining, combinedRemaining));
  }
  return null;
}

export default function LeavesDashboardPage() {
  const { t, formatDate, formatNumber, localizeField } = useLanguage();
  const [quota, setQuota] = useState<LeaveQuota | null>(null);
  const [leaves, setLeaves] = useState<LeaveRequest[]>([]);
  const [actingDuties, setActingDuties] = useState<LeaveRequest[]>([]);
  const [officers, setOfficers] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [applyModalOpen, setApplyModalOpen] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [modalError, setModalError] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<{ type: 'success' | 'error'; message: string } | null>(
    null
  );

  // Active Tab
  const [activeTab, setActiveTab] = useState<'MY_LEAVES' | 'ACTING_DUTIES'>('MY_LEAVES');

  // Modals state for History & Form 126 Slip
  const [selectedHistoryLeave, setSelectedHistoryLeave] = useState<LeaveRequest | null>(null);
  const [leaveHistoryData, setLeaveHistoryData] = useState<LeaveApprovalHistory[]>([]);
  const [loadingHistory, setLoadingHistory] = useState(false);

  const [selectedSlipLeave, setSelectedSlipLeave] = useState<LeaveRequest | null>(null);
  const [loadingSlip, setLoadingSlip] = useState(false);

  // Form State
  const initialLeaveDate = getDefaultWorkingDateIso();
  const [formData, setFormData] = useState({
    leaveType: 'CASUAL' as LeaveType,
    fromDate: initialLeaveDate,
    toDate: initialLeaveDate,
    numberOfDays: '1',
    reason: '',
    contactAddress: '',
    actingOfficerId: '',
  });

  // Acting Officer Duty Coverage Selection State (Page 7 UI Reference)
  const [actingData, setActingData] = useState<{
    applicantBranchId: string | null;
    applicantBranchName: string | null;
    totalCount: number;
    sameBranchCount: number;
    sameBranchOfficers: any[];
    otherBranchOfficers: any[];
    allOfficers: any[];
  }>({
    applicantBranchId: null,
    applicantBranchName: null,
    totalCount: 0,
    sameBranchCount: 0,
    sameBranchOfficers: [],
    otherBranchOfficers: [],
    allOfficers: [],
  });

  const [actingScope, setActingScope] = useState<'HERE' | 'WHOLE_STAFF'>('HERE');
  const [actingSearchQuery, setActingSearchQuery] = useState('');
  const [actingDropdownOpen, setActingDropdownOpen] = useState(false);
  const actingDropdownRef = useRef<HTMLDivElement>(null);

  // Close acting dropdown on outside click
  useEffect(() => {
    const handleOutsideClick = (event: MouseEvent) => {
      if (
        actingDropdownRef.current &&
        !actingDropdownRef.current.contains(event.target as Node)
      ) {
        setActingDropdownOpen(false);
      }
    };
    document.addEventListener('mousedown', handleOutsideClick);
    return () => document.removeEventListener('mousedown', handleOutsideClick);
  }, []);

  // Filter acting officers by scope and search query
  const filteredActingOfficers = useMemo(() => {
    const pool =
      actingScope === 'HERE'
        ? actingData.sameBranchOfficers || []
        : actingData.allOfficers || officers || [];

    if (!actingSearchQuery.trim()) {
      return pool;
    }

    const q = actingSearchQuery.trim().toLowerCase();
    return pool.filter((u) => {
      const o = u.officer;
      const name = (o?.fullName || '').toLowerCase();
      const nameSinhala = (o?.fullNameSinhala || '').toLowerCase();
      const username = (u.username || '').toLowerCase();
      const code = (o?.officerCode || '').toLowerCase();
      const designation = (o?.designation || '').toLowerCase();
      const branchName = (o?.branch?.name || '').toLowerCase();
      const branchSinhala = (o?.branch?.nameSinhala || '').toLowerCase();
      const branchCode = (o?.branch?.code || '').toLowerCase();

      return (
        name.includes(q) ||
        nameSinhala.includes(q) ||
        username.includes(q) ||
        code.includes(q) ||
        designation.includes(q) ||
        branchName.includes(q) ||
        branchSinhala.includes(q) ||
        branchCode.includes(q)
      );
    });
  }, [actingScope, actingData, officers, actingSearchQuery]);

  // Find currently selected acting officer details
  const selectedActingOfficer = useMemo(() => {
    if (!formData.actingOfficerId) return null;
    return (
      officers.find((o) => o.id === formData.actingOfficerId) ||
      actingData.allOfficers?.find((o) => o.id === formData.actingOfficerId) ||
      null
    );
  }, [formData.actingOfficerId, officers, actingData.allOfficers]);

  const applicantBranchDisplayName = useMemo(() => {
    const branchSinhala = actingData.sameBranchOfficers?.[0]?.officer?.branch?.nameSinhala;
    return (
      localizeField(actingData.applicantBranchName, branchSinhala) ||
      t('leaves.form.currentBranch')
    );
  }, [actingData.applicantBranchName, actingData.sameBranchOfficers, localizeField, t]);

  // Active display items depending on tab
  const activeItems = useMemo(() => {
    return activeTab === 'MY_LEAVES' ? leaves : actingDuties;
  }, [activeTab, leaves, actingDuties]);

  /* ── Pagination ───────────────────────────────────────────────── */
  const pagination = usePagination(activeItems, 5);
  const { reset: resetPagination } = pagination;

  const loadData = async () => {
    setLoading(true);
    try {
      const [quotaRes, leavesRes, actingDutiesRes, actingRes] = await Promise.all([
        api.get<any>('/leaves/my-quota').catch(() => ({ data: null })),
        api.get<any>('/leaves/my-leaves').catch(() => ({ data: [] })),
        api.get<any>('/leaves/my-acting-duties').catch(() => ({ data: [] })),
        api.get<any>('/leaves/acting-officers').catch(() => ({ data: {} })),
      ]);

      setQuota(quotaRes.data || null);
      setLeaves(leavesRes.data || []);
      setActingDuties(actingDutiesRes.data || []);
      resetPagination();

      // acting-officers endpoint returns { applicantBranchId, applicantBranchName, totalCount, sameBranchCount, sameBranchOfficers, otherBranchOfficers, allOfficers }
      const aData = actingRes.data || {};
      const allActingOfficers = aData.allOfficers || [
        ...(aData.sameBranchOfficers || []),
        ...(aData.otherBranchOfficers || []),
      ];
      setOfficers(allActingOfficers);
      setActingData({
        applicantBranchId: aData.applicantBranchId || null,
        applicantBranchName: aData.applicantBranchName || null,
        totalCount: aData.totalCount ?? allActingOfficers.length,
        sameBranchCount: aData.sameBranchCount ?? (aData.sameBranchOfficers?.length || 0),
        sameBranchOfficers: aData.sameBranchOfficers || [],
        otherBranchOfficers: aData.otherBranchOfficers || [],
        allOfficers: allActingOfficers,
      });
    } catch (err: any) {
      setFeedback({ type: 'error', message: err.message || t('leaves.portal.loadError') });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  // Reset pagination when switching tabs
  useEffect(() => {
    resetPagination();
  }, [activeTab]);

  // Open Approval History & Stepper Progress Visualizer
  const openHistoryModal = async (leave: LeaveRequest) => {
    setSelectedHistoryLeave(leave);
    setLoadingHistory(true);
    try {
      const res = await api.get<any>(`/leaves/${leave.id}/history`);
      setLeaveHistoryData(res.data || leave.history || []);
    } catch {
      setLeaveHistoryData(leave.history || []);
    } finally {
      setLoadingHistory(false);
    }
  };

  // Open Official Public Service Form 126 Slip Modal
  const openSlipModal = async (leave: LeaveRequest) => {
    setSelectedSlipLeave(leave);
    setLoadingSlip(true);
    try {
      const res = await api.get<any>(`/leaves/${leave.id}/slip`);
      if (res.data?.leave) {
        setSelectedSlipLeave(res.data.leave);
      }
    } catch {
      // Row data is already loaded in selectedSlipLeave
    } finally {
      setLoadingSlip(false);
    }
  };

  // Leave Date & Quota Derived Validation
  const todayIso = getTodayLocalIso();
  const workingDaysInRange = useMemo(
    () => countWorkingDays(formData.fromDate, formData.toDate),
    [formData.fromDate, formData.toDate]
  );
  const maxDaysForType = useMemo(
    () => getMaxDaysForLeaveType(formData.leaveType, quota),
    [formData.leaveType, quota]
  );
  const effectiveFromMin = formData.fromDate >= todayIso ? formData.fromDate : todayIso;
  const maxToDate = useMemo(() => {
    if (maxDaysForType === null || maxDaysForType <= 0) return undefined;
    return getMaxToDateForWorkingDays(effectiveFromMin, maxDaysForType);
  }, [effectiveFromMin, maxDaysForType]);

  const maxAllowedNumberOfDays = useMemo(() => {
    if (maxDaysForType !== null) {
      return Math.max(0, Math.min(workingDaysInRange, maxDaysForType));
    }
    return workingDaysInRange;
  }, [workingDaysInRange, maxDaysForType]);

  const parsedNumberOfDays = Number(formData.numberOfDays);
  const leaveValidationError = useMemo(() => {
    const leaveTypeLabel = t(`leaves.type.${formData.leaveType}`, undefined, formData.leaveType);
    if (!formData.fromDate || !formData.toDate) {
      return t('leaves.validation.selectBothDates');
    }
    if (formData.fromDate < todayIso) {
      return t('leaves.validation.noPastDates');
    }
    if (formData.toDate < formData.fromDate) {
      return t('leaves.validation.toBeforeFrom');
    }
    if (workingDaysInRange <= 0) {
      return t('leaves.validation.zeroWorkingDays');
    }
    if (maxDaysForType !== null && maxDaysForType <= 0) {
      return t('leaves.validation.insufficientBalance', { leaveType: leaveTypeLabel });
    }
    if (maxDaysForType !== null && workingDaysInRange > Math.ceil(maxDaysForType)) {
      return t('leaves.validation.rangeExceedsMax', {
        workingDays: formatNumber(workingDaysInRange),
        maxDays: formatNumber(maxDaysForType),
        leaveType: leaveTypeLabel,
      });
    }
    if (
      !Number.isFinite(parsedNumberOfDays) ||
      parsedNumberOfDays <= 0 ||
      Math.abs(parsedNumberOfDays * 2 - Math.round(parsedNumberOfDays * 2)) >= 1e-9
    ) {
      return t('leaves.validation.invalidDaysIncrement');
    }
    if (parsedNumberOfDays > workingDaysInRange) {
      return t('leaves.validation.daysExceedRange', {
        days: formatNumber(parsedNumberOfDays),
        workingDays: formatNumber(workingDaysInRange),
      });
    }
    if (maxDaysForType !== null && parsedNumberOfDays > maxDaysForType) {
      return t('leaves.validation.daysExceedMax', {
        days: formatNumber(parsedNumberOfDays),
        maxDays: formatNumber(maxDaysForType),
        leaveType: leaveTypeLabel,
      });
    }
    return null;
  }, [
    formData.fromDate,
    formData.toDate,
    formData.leaveType,
    todayIso,
    workingDaysInRange,
    maxDaysForType,
    parsedNumberOfDays,
    t,
    formatNumber,
  ]);

  // Open Apply Leave Modal with fresh local date & cleared error state
  const handleOpenApplyModal = () => {
    const defaultDate = getDefaultWorkingDateIso();
    const initialMax = getMaxDaysForLeaveType('CASUAL', quota);
    const initialDays = initialMax !== null && initialMax < 1 ? String(initialMax) : '1';
    setFeedback(null);
    setModalError(null);
    setFormData({
      leaveType: 'CASUAL',
      fromDate: defaultDate,
      toDate: defaultDate,
      numberOfDays: initialDays,
      reason: '',
      contactAddress: '',
      actingOfficerId: '',
    });
    setActingScope('HERE');
    setActingSearchQuery('');
    setActingDropdownOpen(false);
    setApplyModalOpen(true);
  };

  // Switch leave type and clamp selected working days / To Date to the type's maximum
  const handleLeaveTypeChange = (nextType: LeaveType) => {
    setModalError(null);
    const nextMax = getMaxDaysForLeaveType(nextType, quota);
    let nextTo = formData.toDate;
    const baseFrom = formData.fromDate >= todayIso ? formData.fromDate : todayIso;
    let workingDays = countWorkingDays(baseFrom, nextTo);

    if (nextMax !== null && nextMax > 0 && workingDays > Math.ceil(nextMax)) {
      const cappedTo = getMaxToDateForWorkingDays(baseFrom, nextMax);
      if (cappedTo) {
        nextTo = cappedTo;
        workingDays = countWorkingDays(baseFrom, nextTo);
      }
    }

    const nextDays =
      workingDays <= 0
        ? '0'
        : nextMax !== null
        ? String(Math.min(workingDays, nextMax))
        : String(workingDays);

    setFormData((prev) => ({
      ...prev,
      leaveType: nextType,
      fromDate: baseFrom,
      toDate: nextTo < baseFrom ? baseFrom : nextTo,
      numberOfDays: nextDays,
    }));
  };

  // Auto-calculate working days (Mon–Fri) & enforce past-date / max-days bounds when dates change
  const handleDateChange = (from: string, to: string) => {
    setModalError(null);
    const safeFrom = from && from < todayIso ? todayIso : from;
    let safeTo = to && safeFrom && to < safeFrom ? safeFrom : to;
    if (safeTo && safeTo < todayIso) {
      safeTo = todayIso;
    }

    if (maxDaysForType !== null && maxDaysForType > 0 && safeFrom && safeTo) {
      const rangeWorking = countWorkingDays(safeFrom, safeTo);
      if (rangeWorking > Math.ceil(maxDaysForType)) {
        const cappedTo = getMaxToDateForWorkingDays(safeFrom, maxDaysForType);
        if (cappedTo) {
          safeTo = cappedTo;
        }
      }
    }

    const workingDays = countWorkingDays(safeFrom, safeTo);
    const nextDays =
      workingDays <= 0
        ? '0'
        : maxDaysForType !== null
        ? String(Math.min(workingDays, maxDaysForType))
        : String(workingDays);

    setFormData((prev) => ({
      ...prev,
      fromDate: safeFrom,
      toDate: safeTo,
      numberOfDays: nextDays,
    }));
  };

  const handleApplySubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setModalError(null);

    if (leaveValidationError) {
      setModalError(leaveValidationError);
      return;
    }
    if (formData.reason.trim().length < 3) {
      setModalError(t('leaves.validation.reasonTooShort'));
      return;
    }
    if (formData.contactAddress.trim().length < 3) {
      setModalError(t('leaves.validation.addressTooShort'));
      return;
    }

    setSubmitting(true);
    setFeedback(null);

    try {
      await api.post('/leaves/apply', {
        ...formData,
        reason: formData.reason.trim(),
        contactAddress: formData.contactAddress.trim(),
        actingOfficerId: formData.actingOfficerId || null,
        numberOfDays: parsedNumberOfDays,
      });

      const defaultDate = getDefaultWorkingDateIso();
      setFeedback({
        type: 'success',
        message: t('leaves.portal.submitSuccess'),
      });
      setApplyModalOpen(false);
      setModalError(null);
      setFormData({
        leaveType: 'CASUAL',
        fromDate: defaultDate,
        toDate: defaultDate,
        numberOfDays: '1',
        reason: '',
        contactAddress: '',
        actingOfficerId: '',
      });
      setActingScope('HERE');
      setActingSearchQuery('');
      setActingDropdownOpen(false);
      loadData();
    } catch (err: any) {
      setModalError(err.message || t('leaves.portal.submitError'));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <PageScrollContainer spacing="normal">
      {/* ── Top Header ────────────────────────────────────────────── */}
      <ResponsiveHeader
        breadcrumb={
          <>
            <span className="text-primary-600 dark:text-primary-400">
              {t('leaves.breadcrumbModule')}
            </span>
            <span>•</span>
            <span>{t('leaves.breadcrumbFps')}</span>
          </>
        }
        icon={<CalendarDays className="w-5 h-5 sm:w-6 sm:h-6 text-emerald-600 dark:text-emerald-400" />}
        title={t('leaves.portal.pageTitle')}
        actions={
          <div className="flex items-center gap-2">
            <Button
              variant="outline"
              size="sm"
              icon={<Printer className="w-4 h-4" />}
              onClick={() => window.print()}
              title={t('leaves.portal.printOverviewTooltip')}
            >
              {t('leaves.portal.printOverview')}
            </Button>
            <Button
              variant="primary"
              size="sm"
              icon={<Plus className="w-4 h-4" />}
              onClick={handleOpenApplyModal}
            >
              {t('leaves.portal.applyForLeave')}
            </Button>
          </div>
        }
      />

      {/* ── Feedback Banner ────────────────────────────────────────── */}
      {feedback && (
        <div
          className={`p-3.5 rounded-lg flex items-center justify-between text-xs font-medium ${feedback.type === 'success'
              ? 'bg-emerald-50 text-emerald-800 border border-emerald-200 dark:bg-emerald-950/40 dark:text-emerald-300 dark:border-emerald-800'
              : 'bg-rose-50 text-rose-800 border border-rose-200 dark:bg-rose-950/40 dark:text-rose-300 dark:border-rose-800'
            }`}
        >
          <div className="flex items-center gap-2">
            {feedback.type === 'success' ? (
              <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
            ) : (
              <AlertCircle className="w-4 h-4 text-rose-600 shrink-0" />
            )}
            <span>{feedback.message}</span>
          </div>
          <button
            type="button"
            aria-label={t('common.dismissNotification')}
            onClick={() => setFeedback(null)}
            className="p-1 hover:opacity-75 cursor-pointer"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      )}

      {/* ── Live Quota Entitlement Cards With Progress Bars ────────── */}
      {loading && !quota ? (
        <ResponsiveSection spacing="tight">
          <CardSkeleton count={4} cols={4} showFooter={false} />
        </ResponsiveSection>
      ) : quota && (
        <ResponsiveSection spacing="tight">
          <ResponsiveGrid preset="kpi">
            {/* Casual Leave Card */}
            <ResponsiveCard padding="normal" className="rounded-xl shadow-none">
              <div className="flex items-center justify-between mb-2">
                <span className="text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider">
                  {t('leaves.typeFull.CASUAL')}
                </span>
                <span className="text-xs font-semibold text-blue-700 bg-blue-50 dark:bg-blue-950/60 dark:text-blue-300 px-2 py-0.5 rounded-md border border-blue-200/80 dark:border-blue-900">
                  {t('leaves.quota.maxDays', { count: formatNumber(21) })}
                </span>
              </div>
              <div className="flex items-baseline gap-2">
                <span className="text-2xl sm:text-3xl font-bold tabular-nums text-slate-900 dark:text-white">
                  {formatNumber(quota.casual.remaining)}
                </span>
                <span className="text-xs text-slate-500 dark:text-slate-400 font-medium">
                  {t('leaves.quota.daysLeft')}
                </span>
              </div>
              <div className="mt-3">
                <div className="w-full bg-slate-100 dark:bg-slate-800 h-1.5 rounded-full overflow-hidden">
                  <div
                    className="bg-blue-600 h-1.5 rounded-full transition-all"
                    style={{ width: `${Math.min(100, (quota.casual.totalUsed / 21) * 100)}%` }}
                  />
                </div>
                <div className="flex justify-between items-center text-xs text-slate-500 dark:text-slate-400 mt-1.5">
                  <span>{t('leaves.quota.takenDays', { count: formatNumber(quota.casual.approved) })}</span>
                  {quota.casual.pending > 0 && (
                    <span className="text-amber-600 dark:text-amber-400 font-semibold">
                      {t('leaves.quota.pendingShort', { count: formatNumber(quota.casual.pending) })}
                    </span>
                  )}
                </div>
              </div>
            </ResponsiveCard>

            {/* Medical Leave Card */}
            <ResponsiveCard padding="normal" className="rounded-xl shadow-none">
              <div className="flex items-center justify-between mb-2">
                <span className="text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider">
                  {t('leaves.typeFull.MEDICAL')}
                </span>
                <span className="text-xs font-semibold text-rose-700 bg-rose-50 dark:bg-rose-950/60 dark:text-rose-300 px-2 py-0.5 rounded-md border border-rose-200/80 dark:border-rose-900">
                  {t('leaves.quota.maxDays', { count: formatNumber(24) })}
                </span>
              </div>
              <div className="flex items-baseline gap-2">
                <span className="text-2xl sm:text-3xl font-bold tabular-nums text-slate-900 dark:text-white">
                  {formatNumber(quota.medical.remaining)}
                </span>
                <span className="text-xs text-slate-500 dark:text-slate-400 font-medium">
                  {t('leaves.quota.daysLeft')}
                </span>
              </div>
              <div className="mt-3">
                <div className="w-full bg-slate-100 dark:bg-slate-800 h-1.5 rounded-full overflow-hidden">
                  <div
                    className="bg-rose-600 h-1.5 rounded-full transition-all"
                    style={{ width: `${Math.min(100, (quota.medical.totalUsed / 24) * 100)}%` }}
                  />
                </div>
                <div className="flex justify-between items-center text-xs text-slate-500 dark:text-slate-400 mt-1.5">
                  <span>{t('leaves.quota.takenDays', { count: formatNumber(quota.medical.approved) })}</span>
                  {quota.medical.pending > 0 && (
                    <span className="text-amber-600 dark:text-amber-400 font-semibold">
                      {t('leaves.quota.pendingShort', { count: formatNumber(quota.medical.pending) })}
                    </span>
                  )}
                </div>
              </div>
            </ResponsiveCard>

            {/* Duty Leave Card */}
            <ResponsiveCard padding="normal" className="rounded-xl shadow-none">
              <div className="flex items-center justify-between mb-2">
                <span className="text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider">
                  {t('leaves.typeFull.DUTY')}
                </span>
                <span className="text-xs font-semibold text-emerald-700 bg-emerald-50 dark:bg-emerald-950/60 dark:text-emerald-300 px-2 py-0.5 rounded-md border border-emerald-200/80 dark:border-emerald-900">
                  {t('leaves.quota.officialBadge')}
                </span>
              </div>
              <div className="flex items-baseline gap-2">
                <span className="text-2xl sm:text-3xl font-bold tabular-nums text-slate-900 dark:text-white">
                  {formatNumber(quota.duty.approved)}
                </span>
                <span className="text-xs text-slate-500 dark:text-slate-400 font-medium">
                  {t('leaves.quota.daysTaken')}
                </span>
              </div>
              <div className="mt-3 text-xs text-slate-500 dark:text-slate-400 pt-2 border-t border-slate-100 dark:border-slate-800 truncate">
                {t('leaves.quota.dutyExamples')}
              </div>
            </ResponsiveCard>

            {/* Combined Quota Card with Progress Bar */}
            <ResponsiveCard
              padding="normal"
              className="rounded-xl shadow-none border-primary-200 dark:border-primary-800/70 flex flex-col justify-between"
            >
              <div>
                <div className="flex items-center justify-between mb-2">
                  <span className="text-xs font-semibold text-primary-700 dark:text-primary-300 uppercase tracking-wider">
                    {t('leaves.quota.totalBalanceYear', { year: quota.year })}
                  </span>
                  <span className="text-xs font-semibold bg-primary-50 text-primary-700 dark:bg-primary-950/60 dark:text-primary-300 px-2 py-0.5 rounded-md border border-primary-200/80 dark:border-primary-800">
                    {t('leaves.quota.maxDays', { count: formatNumber(45) })}
                  </span>
                </div>
                <div className="flex items-baseline gap-2">
                  <span className="text-2xl sm:text-3xl font-bold tabular-nums text-slate-900 dark:text-white">
                    {formatNumber(quota.combined.remaining)}
                  </span>
                  <span className="text-xs text-slate-500 dark:text-slate-400 font-medium">
                    {t('leaves.quota.daysRemaining')}
                  </span>
                </div>
              </div>

              {/* Progress Bar for Overall 45-day entitlement */}
              <div className="mt-3">
                <div className="w-full bg-slate-100 dark:bg-slate-800 h-1.5 rounded-full overflow-hidden">
                  <div
                    className="bg-primary-600 dark:bg-primary-500 h-1.5 rounded-full transition-all"
                    style={{
                      width: `${Math.min(100, (quota.combined.totalUsed / 45) * 100)}%`,
                    }}
                  />
                </div>
                <div className="flex justify-between items-center text-xs text-slate-500 dark:text-slate-400 mt-1.5 tabular-nums">
                  <span>
                    {t('leaves.quota.usedOfTotal', {
                      used: formatNumber(quota.combined.totalUsed),
                      total: formatNumber(45),
                    })}
                  </span>
                  <span>{formatNumber(Math.round((quota.combined.totalUsed / 45) * 100))}%</span>
                </div>
              </div>

              <p className="mt-2 text-[11px] text-slate-500 dark:text-slate-400 leading-relaxed pt-2 border-t border-slate-100 dark:border-slate-800">
                {t('leaves.quota.combinedBreakdown', {
                  casual: formatNumber(quota.casual.totalUsed),
                  medical: formatNumber(quota.medical.totalUsed),
                  total: formatNumber(quota.combined.totalUsed),
                })}
              </p>
            </ResponsiveCard>
          </ResponsiveGrid>
        </ResponsiveSection>
      )}

      {/* ── Subsystem Tabs Switcher ─────────────────────────────────── */}
      <div className="flex items-center gap-4 sm:gap-6 border-b border-slate-200 dark:border-slate-800 text-xs sm:text-sm font-semibold overflow-x-auto scrollbar-none">
        <button
          type="button"
          onClick={() => setActiveTab('MY_LEAVES')}
          className={`flex items-center gap-2 py-2.5 border-b-2 transition-colors cursor-pointer whitespace-nowrap shrink-0 ${activeTab === 'MY_LEAVES'
              ? 'border-primary-600 text-primary-600 dark:border-primary-400 dark:text-primary-400'
              : 'border-transparent text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-200'
            }`}
        >
          <FileText className="w-4 h-4 shrink-0" />
          <span>{t('leaves.portal.tabMyLeaves', { count: formatNumber(leaves.length) })}</span>
        </button>

        <button
          type="button"
          onClick={() => setActiveTab('ACTING_DUTIES')}
          className={`flex items-center gap-2 py-2.5 border-b-2 transition-colors cursor-pointer whitespace-nowrap shrink-0 ${activeTab === 'ACTING_DUTIES'
              ? 'border-primary-600 text-primary-600 dark:border-primary-400 dark:text-primary-400'
              : 'border-transparent text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-200'
            }`}
        >
          <UserCheck className="w-4 h-4 shrink-0" />
          <span>{t('leaves.portal.tabActingDuties', { count: formatNumber(actingDuties.length) })}</span>
          {actingDuties.length > 0 && (
            <span className="px-1.5 py-0.5 bg-primary-50 text-primary-700 border border-primary-200/80 dark:bg-primary-950/60 dark:text-primary-300 dark:border-primary-800 text-[11px] font-medium rounded-md">
              {t('common.status.ACTIVE')}
            </span>
          )}
        </button>
      </div>

      {/* ── Tab 1: My Leave Applications History ─────────────────────── */}
      {activeTab === 'MY_LEAVES' && (
        <ResponsiveCard
          padding="none"
          className="rounded-xl shadow-none"
          footerClassName="p-0 border-t-0 bg-transparent"
          title={
            <div className="flex items-center gap-2">
              <FileText className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
              <span className="font-semibold text-slate-900 dark:text-white">
                {t('leaves.portal.myHistoryTitle')}
              </span>
              <span className="text-xs font-medium px-2 py-0.5 rounded-md bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 border border-slate-200/80 dark:border-slate-700">
                {t('leaves.portal.applicationsCountBadge', { count: formatNumber(leaves.length) })}
              </span>
            </div>
          }
          action={
            <LoadingButton
              variant="ghost"
              size="sm"
              icon={<RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />}
              onClick={loadData}
              loading={loading}
              loadingText={t('leaves.common.refreshing')}
            >
              {t('common.refresh')}
            </LoadingButton>
          }
          footer={
            !loading && leaves.length > 0 ? (
              <div className="px-4 py-3 border-t border-slate-100 dark:border-slate-800">
                <Pagination
                  currentPage={pagination.page}
                  totalItems={pagination.total}
                  pageSize={pagination.pageSize}
                  onPageChange={pagination.goTo}
                  onPageSizeChange={pagination.setPageSize}
                  pageSizeOptions={[5, 10, 20]}
                  itemLabel={t('leaves.portal.applicationsItemLabel')}
                  disabled={loading}
                />
              </div>
            ) : undefined
          }
        >
          {loading ? (
            <div className="p-4">
              <TableSkeleton rows={5} cols={8} />
            </div>
          ) : (
            <ResponsiveTable
              minWidthClass="min-w-[940px]"
              showScrollShadows
              empty={leaves.length === 0}
              emptyMessage={t('leaves.portal.emptyMyLeaves')}
            >
              <table className="w-full text-left text-xs sm:text-[13px]">
                <thead className="sticky top-0 bg-slate-50 dark:bg-slate-800 z-10 border-b border-slate-200 dark:border-slate-800 text-slate-500 dark:text-slate-400 font-semibold uppercase tracking-wider text-[11px]">
                  <tr>
                    <th className="py-3 px-4">{t('leaves.table.refNumber')}</th>
                    <th className="py-3 px-4">{t('common.type')}</th>
                    <th className="py-3 px-4">{t('leaves.table.fromTo')}</th>
                    <th className="py-3 px-4">{t('leaves.table.days')}</th>
                    <th className="py-3 px-4">{t('leaves.table.reasonDestination')}</th>
                    <th className="py-3 px-4">{t('leaves.table.actingOfficer')}</th>
                    <th className="py-3 px-4">{t('common.status')}</th>
                    <th className="py-3 px-4 text-right">{t('common.actions')}</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800/60">
                  {pagination.pageItems.map((l) => (
                    <tr
                      key={l.id}
                      className="hover:bg-slate-50/60 dark:hover:bg-slate-800/30 transition-colors"
                    >
                      <td className="py-3 px-4 font-mono font-bold text-primary-600 dark:text-primary-400">
                        {l.leaveNumber}
                      </td>

                      <td className="py-3 px-4">
                        <span
                          className={`inline-flex items-center px-2 py-0.5 rounded-md text-[10px] font-bold ${l.leaveType === 'CASUAL'
                              ? 'bg-blue-50 text-blue-700 dark:bg-blue-950/60 dark:text-blue-300'
                              : l.leaveType === 'MEDICAL'
                                ? 'bg-rose-50 text-rose-700 dark:bg-rose-950/60 dark:text-rose-300'
                                : 'bg-emerald-50 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300'
                            }`}
                        >
                          {t(`leaves.type.${l.leaveType}`, undefined, l.leaveType)}
                        </span>
                      </td>

                      <td className="py-3 px-4 font-medium text-slate-800 dark:text-slate-200">
                        <div>{formatDate(l.fromDate)}</div>
                        <div className="text-[10px] text-slate-400">
                          {t('leaves.table.toDatePrefix', { date: formatDate(l.toDate) })}
                        </div>
                      </td>

                      <td className="py-3 px-4 font-bold text-slate-900 dark:text-white">
                        {t('leaves.common.daysShort', { count: formatNumber(Number(l.numberOfDays)) })}
                      </td>

                      <td className="py-3 px-4 max-w-xs">
                        <div className="font-medium text-slate-800 dark:text-slate-200 truncate">
                          {l.reason}
                        </div>
                        <div className="text-[10px] text-slate-400 truncate">
                          {l.contactAddress}
                        </div>
                      </td>

                      <td className="py-3 px-4">
                        {l.actingOfficer ? (
                          <div>
                            <div className="font-medium text-slate-800 dark:text-slate-200">
                              {localizeField(
                                l.actingOfficer.officer?.fullName,
                                l.actingOfficer.officer?.fullNameSinhala
                              ) || l.actingOfficer.username}
                            </div>
                            <span
                              className={`text-[9px] font-semibold px-1.5 py-0.5 rounded ${l.actingStatus === 'ACCEPTED'
                                  ? 'bg-emerald-50 text-emerald-700 dark:bg-emerald-950/50'
                                  : 'bg-amber-50 text-amber-700 dark:bg-amber-950/50'
                                }`}
                            >
                              {t('leaves.table.actingStatusBadge', {
                                status: t(`leaves.actingStatus.${l.actingStatus}`, undefined, l.actingStatus),
                              })}
                            </span>
                          </div>
                        ) : (
                          <span className="text-slate-400 text-[11px]">{t('common.none')}</span>
                        )}
                      </td>

                      <td className="py-3 px-4">
                        <span
                          className={`inline-flex items-center gap-1.5 px-2 py-0.5 rounded-md text-xs font-medium ${l.status === 'APPROVED'
                              ? 'bg-emerald-50 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300'
                              : l.status === 'REJECTED'
                                ? 'bg-rose-50 text-rose-700 dark:bg-rose-950/60 dark:text-rose-300'
                                : 'bg-amber-50 text-amber-700 dark:bg-amber-950/60 dark:text-amber-300'
                            }`}
                        >
                          <span className="w-1.5 h-1.5 rounded-full bg-current" />
                          <span>{t(`common.status.${l.status}`, undefined, l.status)}</span>
                        </span>
                        {l.approvedBy && (
                          <div className="text-[11px] text-slate-400 mt-0.5">
                            {t('leaves.table.approvedBy', {
                              name:
                                localizeField(
                                  l.approvedBy.officer?.fullName,
                                  l.approvedBy.officer?.fullNameSinhala
                                ) || l.approvedBy.username,
                            })}
                          </div>
                        )}
                        {l.rejectionReason && (
                          <div className="text-[11px] text-rose-600 dark:text-rose-400 mt-0.5">
                            {l.rejectionReason}
                          </div>
                        )}
                      </td>

                      <td className="py-3 px-4 text-right">
                        <div className="flex items-center justify-end gap-1.5">
                          <button
                            type="button"
                            aria-label={t('leaves.table.viewHistoryAria', { leaveNumber: l.leaveNumber })}
                            onClick={() => openHistoryModal(l)}
                            className="p-1.5 text-slate-500 hover:text-primary-600 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-md transition-colors cursor-pointer"
                            title={t('leaves.common.viewHistoryTooltipFull')}
                          >
                            <History className="w-4 h-4" />
                          </button>
                          <button
                            type="button"
                            aria-label={t('leaves.table.printFormAria', { leaveNumber: l.leaveNumber })}
                            onClick={() => openSlipModal(l)}
                            className="p-1.5 text-slate-500 hover:text-indigo-600 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-md transition-colors cursor-pointer"
                            title={t('leaves.common.printForm126Tooltip')}
                          >
                            <Printer className="w-4 h-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </ResponsiveTable>
          )}
        </ResponsiveCard>
      )}

      {/* ── Tab 2: Acting Duties Covered by Me ──────────────────────── */}
      {activeTab === 'ACTING_DUTIES' && (
        <ResponsiveCard
          padding="none"
          className="rounded-xl shadow-none"
          footerClassName="p-0 border-t-0 bg-transparent"
          title={
            <div className="flex items-center gap-2">
              <Briefcase className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
              <span className="font-semibold text-slate-900 dark:text-white">
                {t('leaves.portal.actingDutiesTitle')}
              </span>
              <span className="text-xs font-medium px-2 py-0.5 rounded-md bg-primary-50 dark:bg-primary-950/60 text-primary-700 dark:text-primary-300 border border-primary-200/80 dark:border-primary-800">
                {t('leaves.portal.assignmentsCountBadge', { count: formatNumber(actingDuties.length) })}
              </span>
            </div>
          }
          subtitle={t('leaves.portal.actingDutiesSubtitle')}
          action={
            <LoadingButton
              variant="ghost"
              size="sm"
              icon={<RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />}
              onClick={loadData}
              loading={loading}
              loadingText={t('leaves.common.refreshing')}
            >
              {t('common.refresh')}
            </LoadingButton>
          }
          footer={
            !loading && actingDuties.length > 0 ? (
              <div className="px-4 py-3 border-t border-slate-100 dark:border-slate-800">
                <Pagination
                  currentPage={pagination.page}
                  totalItems={pagination.total}
                  pageSize={pagination.pageSize}
                  onPageChange={pagination.goTo}
                  onPageSizeChange={pagination.setPageSize}
                  pageSizeOptions={[5, 10, 20]}
                  itemLabel={t('leaves.portal.assignmentsItemLabel')}
                  disabled={loading}
                />
              </div>
            ) : undefined
          }
        >
          {loading ? (
            <div className="p-4">
              <TableSkeleton rows={4} cols={8} />
            </div>
          ) : (
            <ResponsiveTable
              minWidthClass="min-w-[940px]"
              showScrollShadows
              empty={actingDuties.length === 0}
              emptyMessage={t('leaves.portal.emptyActingDuties')}
            >
              <table className="w-full text-left text-xs sm:text-[13px]">
                <thead className="sticky top-0 bg-slate-50 dark:bg-slate-800 z-10 border-b border-slate-200 dark:border-slate-800 text-slate-500 dark:text-slate-400 font-semibold uppercase tracking-wider text-[11px]">
                  <tr>
                    <th className="py-3 px-4">{t('leaves.table.refNumber')}</th>
                    <th className="py-3 px-4">{t('leaves.table.applicantColleague')}</th>
                    <th className="py-3 px-4">{t('common.branch')}</th>
                    <th className="py-3 px-4">{t('leaves.table.leaveType')}</th>
                    <th className="py-3 px-4">{t('leaves.table.coveragePeriod')}</th>
                    <th className="py-3 px-4">{t('leaves.table.days')}</th>
                    <th className="py-3 px-4">{t('leaves.table.reasonNotes')}</th>
                    <th className="py-3 px-4">{t('leaves.table.workflowStatus')}</th>
                    <th className="py-3 px-4 text-right">{t('common.actions')}</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800/60">
                  {pagination.pageItems.map((l) => (
                    <tr
                      key={l.id}
                      className="hover:bg-slate-50/60 dark:hover:bg-slate-800/30 transition-colors"
                    >
                      <td className="py-3 px-4 font-mono font-bold text-primary-600 dark:text-primary-400">
                        {l.leaveNumber}
                      </td>

                      <td className="py-3 px-4">
                        <div className="font-bold text-slate-900 dark:text-white">
                          {localizeField(
                            l.applicant?.officer?.fullName,
                            l.applicant?.officer?.fullNameSinhala
                          ) ||
                            l.applicant?.username ||
                            t('leaves.portal.colleagueFallback')}
                        </div>
                        <div className="text-[10px] text-slate-400 font-mono">
                          {l.applicant?.officer?.officerCode || t('common.notAvailable')} -{' '}
                          {l.applicant?.officer?.designation || t('leaves.common.staff')}
                        </div>
                      </td>

                      <td className="py-3 px-4">
                        <span className="inline-flex items-center gap-1 text-[11px] text-slate-600 dark:text-slate-300">
                          <Building2 className="w-3 h-3 text-slate-400" />
                          <span>
                            {localizeField(
                              l.applicant?.officer?.branch?.name,
                              l.applicant?.officer?.branch?.nameSinhala
                            ) || t('leaves.portal.generalBranchShort')}
                          </span>
                        </span>
                      </td>

                      <td className="py-3 px-4">
                        <span
                          className={`inline-flex items-center px-2 py-0.5 rounded-md text-[10px] font-bold ${l.leaveType === 'CASUAL'
                              ? 'bg-blue-50 text-blue-700 dark:bg-blue-950/60 dark:text-blue-300'
                              : l.leaveType === 'MEDICAL'
                                ? 'bg-rose-50 text-rose-700 dark:bg-rose-950/60 dark:text-rose-300'
                                : 'bg-emerald-50 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300'
                            }`}
                        >
                          {t(`leaves.type.${l.leaveType}`, undefined, l.leaveType)}
                        </span>
                      </td>

                      <td className="py-3 px-4 font-medium text-slate-800 dark:text-slate-200">
                        <div>{formatDate(l.fromDate)}</div>
                        <div className="text-[10px] text-slate-400">
                          {t('leaves.table.toDatePrefix', { date: formatDate(l.toDate) })}
                        </div>
                      </td>

                      <td className="py-3 px-4 font-bold text-slate-900 dark:text-white">
                        {t('leaves.common.daysShort', { count: formatNumber(Number(l.numberOfDays)) })}
                      </td>

                      <td className="py-3 px-4 max-w-xs">
                        <div className="text-slate-700 dark:text-slate-300 truncate">{l.reason}</div>
                        <div className="text-[10px] text-slate-400 truncate">
                          {t('leaves.table.contactPrefix', { address: l.contactAddress })}
                        </div>
                      </td>

                      <td className="py-3 px-4">
                        <span
                          className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-xs font-medium ${l.status === 'APPROVED'
                              ? 'bg-emerald-50 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300'
                              : l.status === 'REJECTED'
                                ? 'bg-rose-50 text-rose-700 dark:bg-rose-950/60 dark:text-rose-300'
                                : 'bg-amber-50 text-amber-700 dark:bg-amber-950/60 dark:text-amber-300'
                            }`}
                        >
                          {t(`common.status.${l.status}`, undefined, l.status)}
                        </span>
                      </td>

                      <td className="py-3 px-4 text-right">
                        <div className="flex items-center justify-end gap-1.5">
                          <button
                            type="button"
                            aria-label={t('leaves.table.viewHistoryAria', { leaveNumber: l.leaveNumber })}
                            onClick={() => openHistoryModal(l)}
                            className="p-1.5 text-slate-500 hover:text-primary-600 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-md transition-colors cursor-pointer"
                            title={t('leaves.common.viewHistoryTooltip')}
                          >
                            <History className="w-4 h-4" />
                          </button>
                          <button
                            type="button"
                            aria-label={t('leaves.table.printFormAria', { leaveNumber: l.leaveNumber })}
                            onClick={() => openSlipModal(l)}
                            className="p-1.5 text-slate-500 hover:text-indigo-600 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-md transition-colors cursor-pointer"
                            title={t('leaves.common.printForm126Tooltip')}
                          >
                            <Printer className="w-4 h-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </ResponsiveTable>
          )}
        </ResponsiveCard>
      )}

      {/* ── Apply Leave Modal ──────────────────────────────────────── */}
      <Modal
        open={applyModalOpen}
        onClose={() => setApplyModalOpen(false)}
        title={t('leaves.form.modalTitle')}
        icon={<CalendarDays className="w-5 h-5 text-primary-600" />}
        maxWidth="max-w-xl"
      >
        <form onSubmit={handleApplySubmit} className="space-y-4 text-xs">
          {(modalError || leaveValidationError) && (
            <div
              role="alert"
              className="p-3 rounded-lg bg-rose-50 text-rose-800 border border-rose-200 dark:bg-rose-950/40 dark:text-rose-300 dark:border-rose-800 flex items-start gap-2 text-xs font-medium"
            >
              <AlertCircle className="w-4 h-4 text-rose-600 dark:text-rose-400 shrink-0 mt-0.5" />
              <span>{modalError || leaveValidationError}</span>
            </div>
          )}

          <div>
            <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
              {t('leaves.form.leaveTypeLabel')}
            </label>
            <div className="grid grid-cols-3 gap-2">
              {(['CASUAL', 'MEDICAL', 'DUTY'] as LeaveType[]).map((lt) => (
                <button
                  key={lt}
                  type="button"
                  onClick={() => handleLeaveTypeChange(lt)}
                  className={`py-2 px-3 rounded-lg border text-center font-semibold transition-colors cursor-pointer ${formData.leaveType === lt
                      ? 'bg-primary-50 border-primary-500 text-primary-700 dark:bg-primary-950/60 dark:text-primary-300'
                      : 'bg-white border-slate-200 text-slate-600 hover:bg-slate-50 dark:bg-slate-900 dark:border-slate-700 dark:text-slate-300'
                    }`}
                >
                  {t(`leaves.type.${lt}`)}
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <Field label={t('leaves.form.fromDate')} required>
              <input
                type="date"
                required
                min={todayIso}
                value={formData.fromDate}
                onChange={(e) => handleDateChange(e.target.value, formData.toDate)}
                className={inputCls}
              />
            </Field>

            <Field label={t('leaves.form.toDate')} required>
              <input
                type="date"
                required
                min={effectiveFromMin}
                max={maxToDate}
                value={formData.toDate}
                onChange={(e) => handleDateChange(formData.fromDate, e.target.value)}
                className={inputCls}
              />
            </Field>
          </div>

          <Field label={t('leaves.form.numberOfWorkingDays')} required>
            <input
              type="number"
              step="0.5"
              min="0.5"
              max={maxAllowedNumberOfDays > 0 ? maxAllowedNumberOfDays : undefined}
              required
              value={formData.numberOfDays}
              onChange={(e) => {
                setModalError(null);
                setFormData({
                  ...formData,
                  numberOfDays: e.target.value,
                });
              }}
              className={`${inputCls} font-bold`}
            />
            <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-1">
              {t('leaves.form.workingDaysSummary', { count: formatNumber(workingDaysInRange) })}
              {maxDaysForType !== null && (
                <>
                  {' '}
                  •{' '}
                  {t('leaves.form.maxSelectableHint', {
                    leaveType: t(`leaves.type.${formData.leaveType}`),
                    maxDays: formatNumber(maxDaysForType),
                  })}
                </>
              )}
            </p>
          </Field>

          <Field label={t('leaves.form.reasonLabel')} required>
            <textarea
              required
              value={formData.reason}
              onChange={(e) => setFormData({ ...formData, reason: e.target.value })}
              placeholder={t('leaves.form.reasonPlaceholder')}
              className={`${inputCls} h-20 resize-none`}
            />
          </Field>

          <Field label={t('leaves.form.contactAddressLabel')} required>
            <input
              type="text"
              required
              value={formData.contactAddress}
              onChange={(e) => setFormData({ ...formData, contactAddress: e.target.value })}
              placeholder={t('leaves.form.contactAddressPlaceholder')}
              className={inputCls}
            />
          </Field>

          {/* Acting Officer for Duty Coverage (Page 7 UI Reference) */}
          <div className="space-y-2.5 pt-2 border-t border-slate-100 dark:border-slate-800" ref={actingDropdownRef}>
            {/* Header: Title on Left, Here vs Whole Staff Toggle Tabs on Right */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
              <div>
                <label className="block text-xs font-bold text-slate-800 dark:text-slate-200">
                  {t('leaves.form.actingOfficerTitle')}
                </label>
                <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">
                  {t('leaves.form.actingOfficerSubtitle')}
                </p>
              </div>

              {/* Two selection options: Here vs Whole Staff */}
              <div className="flex items-center gap-1 self-start sm:self-auto p-1 rounded-lg bg-slate-100 dark:bg-slate-800/80 border border-slate-200/80 dark:border-slate-700/60">
                <button
                  type="button"
                  onClick={() => {
                    setActingScope('HERE');
                  }}
                  className={`flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-semibold transition-colors cursor-pointer ${actingScope === 'HERE'
                      ? 'bg-primary-600 text-white'
                      : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
                    }`}
                >
                  <Building2 className="w-3.5 h-3.5" />
                  <span>
                    {t('leaves.form.scopeHere', {
                      branch: actingData.applicantBranchName || t('leaves.form.currentBranch'),
                      count: formatNumber(actingData.sameBranchCount),
                    })}
                  </span>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    setActingScope('WHOLE_STAFF');
                  }}
                  className={`flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-semibold transition-colors cursor-pointer ${actingScope === 'WHOLE_STAFF'
                      ? 'bg-primary-600 text-white'
                      : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
                    }`}
                >
                  <Users className="w-3.5 h-3.5" />
                  <span>{t('leaves.form.scopeWholeStaff', { count: formatNumber(actingData.totalCount) })}</span>
                </button>
              </div>
            </div>

            {/* Search Input Box with Dropdown Toggle */}
            <div className="relative">
              <div className="relative flex items-center">
                <Search className="absolute left-3 w-4 h-4 text-slate-400 pointer-events-none" />
                <input
                  type="text"
                  value={actingSearchQuery}
                  onChange={(e) => {
                    setActingSearchQuery(e.target.value);
                    if (!actingDropdownOpen) setActingDropdownOpen(true);
                  }}
                  onFocus={() => setActingDropdownOpen(true)}
                  placeholder={t('leaves.form.searchActingPlaceholder')}
                  className="w-full h-9 pl-9 pr-10 text-xs rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-800 dark:text-slate-200 focus:outline-none focus:ring-2 focus:ring-primary-500/20 focus:border-primary-500 placeholder:text-slate-400"
                />
                <button
                  type="button"
                  onClick={() => setActingDropdownOpen((prev) => !prev)}
                  className="absolute right-3 p-1 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 cursor-pointer"
                  aria-label={t('leaves.form.toggleStaffDropdownAria')}
                >
                  {actingDropdownOpen ? (
                    <ChevronUp className="w-4 h-4" />
                  ) : (
                    <ChevronDown className="w-4 h-4" />
                  )}
                </button>
              </div>

              {/* Selected Officer Preview Pill when dropdown is closed */}
              {!actingDropdownOpen && selectedActingOfficer && (
                <div className="mt-2 flex items-center justify-between p-2.5 rounded-lg bg-blue-50/80 dark:bg-blue-950/40 border border-blue-200/80 dark:border-blue-900 text-xs">
                  <div className="flex items-center gap-2.5 min-w-0">
                    <div className="w-6 h-6 rounded-md bg-blue-600 text-white flex items-center justify-center font-bold text-[11px] shrink-0">
                      {(selectedActingOfficer.officer?.fullName || selectedActingOfficer.username).charAt(0).toUpperCase()}
                    </div>
                    <div className="min-w-0">
                      <div className="font-bold text-slate-900 dark:text-white truncate">
                        {localizeField(
                          selectedActingOfficer.officer?.fullName,
                          selectedActingOfficer.officer?.fullNameSinhala
                        ) || selectedActingOfficer.username}
                        {selectedActingOfficer.officer?.officerCode && (
                          <span className="font-mono text-[10px] ml-1.5 font-bold text-blue-700 dark:text-blue-300">
                            ({selectedActingOfficer.officer.officerCode})
                          </span>
                        )}
                      </div>
                      <div className="text-[10px] text-slate-500 dark:text-slate-400 truncate">
                        {selectedActingOfficer.officer?.designation}
                        {selectedActingOfficer.officer?.branch?.name && (
                          <span>
                            {' '}
                            •{' '}
                            {localizeField(
                              selectedActingOfficer.officer.branch.name,
                              selectedActingOfficer.officer.branch.nameSinhala
                            )}
                          </span>
                        )}
                      </div>
                    </div>
                  </div>
                  <button
                    type="button"
                    aria-label={t('leaves.form.removeActingOfficer')}
                    onClick={() => setFormData((prev) => ({ ...prev, actingOfficerId: '' }))}
                    className="p-1 text-slate-400 hover:text-rose-600 transition-colors cursor-pointer"
                    title={t('leaves.form.removeActingOfficer')}
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                </div>
              )}

              {/* Searchable Dropdown Menu */}
              {actingDropdownOpen && (
                <div className="mt-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 shadow-lg overflow-hidden z-20">
                  {/* Option: None / No Acting Officer Assigned */}
                  <div
                    onClick={() => {
                      setFormData((prev) => ({ ...prev, actingOfficerId: '' }));
                      setActingDropdownOpen(false);
                      setActingSearchQuery('');
                    }}
                    className={`flex items-center justify-between px-4 py-2.5 text-xs italic font-medium transition cursor-pointer border-b border-slate-100 dark:border-slate-800 ${!formData.actingOfficerId
                        ? 'bg-blue-50/60 dark:bg-blue-950/30 text-blue-700 dark:text-blue-300 font-semibold'
                        : 'text-slate-500 hover:bg-slate-50 dark:hover:bg-slate-800/50'
                      }`}
                  >
                    <span>{t('leaves.form.noActingOfficerOption')}</span>
                    {!formData.actingOfficerId && <Check className="w-4 h-4 text-blue-600 dark:text-blue-400" />}
                  </div>

                  {/* Category Header */}
                  <div className="flex items-center justify-between px-4 py-2 bg-slate-50 dark:bg-slate-800/60 border-b border-slate-100 dark:border-slate-800 text-[10px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider">
                    <span className="flex items-center gap-1.5">
                      <Building2 className="w-3 h-3 text-slate-400" />
                      {actingScope === 'HERE'
                        ? t('leaves.form.categoryHereHeader', {
                            branch: (actingData.applicantBranchName || t('leaves.form.currentBranch')).toUpperCase(),
                          })
                        : t('leaves.form.categoryWholeStaffHeader')}
                    </span>
                    <span>
                      {t('leaves.form.officersCountHeader', {
                        count: formatNumber(filteredActingOfficers.length),
                      })}
                    </span>
                  </div>

                  {/* List of Officers */}
                  <div className="max-h-60 overflow-y-auto divide-y divide-slate-100 dark:divide-slate-800/60">
                    {filteredActingOfficers.length === 0 ? (
                      <div className="p-4 text-center text-xs text-slate-400">
                        {actingSearchQuery ? (
                          <div className="space-y-1">
                            <p>{t('leaves.form.noMatchingOfficers', { query: actingSearchQuery })}</p>
                            {actingScope === 'HERE' && (
                              <button
                                type="button"
                                onClick={() => setActingScope('WHOLE_STAFF')}
                                className="text-blue-600 dark:text-blue-400 font-semibold hover:underline cursor-pointer"
                              >
                                {t('leaves.form.searchWholeStaffAction', {
                                  count: formatNumber(actingData.totalCount),
                                })}
                              </button>
                            )}
                          </div>
                        ) : (
                          <p>{t('leaves.form.noOfficersInCategory')}</p>
                        )}
                      </div>
                    ) : (
                      filteredActingOfficers.map((u) => {
                        const isSelected = formData.actingOfficerId === u.id;
                        const initial = (u.officer?.fullName || u.username || '?').charAt(0).toUpperCase();

                        return (
                          <div
                            key={u.id}
                            onClick={() => {
                              setFormData((prev) => ({ ...prev, actingOfficerId: u.id }));
                              setActingDropdownOpen(false);
                              setActingSearchQuery('');
                            }}
                            className={`flex items-center justify-between px-4 py-2.5 text-xs transition cursor-pointer relative ${isSelected
                                ? 'bg-blue-50/80 dark:bg-blue-950/40 text-blue-950 dark:text-blue-200 font-semibold'
                                : 'hover:bg-slate-50 dark:hover:bg-slate-800/60 text-slate-800 dark:text-slate-200'
                              }`}
                          >
                            <div className="flex items-center gap-3 min-w-0 pr-2">
                              {/* Initial Letter Avatar */}
                              <div
                                className={`w-7 h-7 rounded-lg flex items-center justify-center font-bold text-xs shrink-0 ${isSelected
                                    ? 'bg-blue-600 text-white'
                                    : 'bg-slate-100 dark:bg-slate-800 text-primary-600 dark:text-primary-400 border border-slate-200/80 dark:border-slate-700'
                                  }`}
                              >
                                {initial}
                              </div>

                              <div className="min-w-0">
                                <div className="font-bold truncate">
                                  {localizeField(u.officer?.fullName, u.officer?.fullNameSinhala) || u.username}
                                </div>
                                <div className="text-[10px] text-slate-500 dark:text-slate-400 truncate">
                                  {u.officer?.designation || t('common.officer')}
                                  {u.officer?.branch?.name && (
                                    <span>
                                      {' '}
                                      •{' '}
                                      {localizeField(
                                        u.officer.branch.name,
                                        u.officer.branch.nameSinhala
                                      )}
                                    </span>
                                  )}
                                </div>
                              </div>
                            </div>

                            <div className="flex items-center gap-2 shrink-0">
                              {u.officer?.officerCode && (
                                <span className="font-mono text-[10px] font-bold px-1.5 py-0.5 rounded bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 border border-slate-200 dark:border-slate-700">
                                  {u.officer.officerCode}
                                </span>
                              )}
                              {isSelected && (
                                <div className="w-1.5 h-6 rounded-full bg-blue-600 dark:bg-blue-400" />
                              )}
                            </div>
                          </div>
                        );
                      })
                    )}
                  </div>

                  {/* Bottom Scope Switcher Shortcut (Matching Page 7) */}
                  {actingScope === 'HERE' && actingData.otherBranchOfficers?.length > 0 && (
                    <div className="p-2 border-t border-slate-100 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-800/40 text-center">
                      <button
                        type="button"
                        onClick={() => setActingScope('WHOLE_STAFF')}
                        className="inline-flex items-center gap-1.5 text-[11px] font-semibold text-blue-600 dark:text-blue-400 hover:underline cursor-pointer"
                      >
                        <Users className="w-3.5 h-3.5" />
                        <span>
                          {t('leaves.form.viewMoreOtherBranches', {
                            count: formatNumber(actingData.otherBranchOfficers.length),
                          })}
                        </span>
                      </button>
                    </div>
                  )}

                  {actingScope === 'WHOLE_STAFF' && actingData.sameBranchOfficers?.length > 0 && (
                    <div className="p-2 border-t border-slate-100 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-800/40 text-center">
                      <button
                        type="button"
                        onClick={() => setActingScope('HERE')}
                        className="inline-flex items-center gap-1.5 text-[11px] font-semibold text-blue-600 dark:text-blue-400 hover:underline cursor-pointer"
                      >
                        <Building2 className="w-3.5 h-3.5" />
                        <span>
                          {t('leaves.form.filterCurrentBranchOnly', {
                            branch: actingData.applicantBranchName || t('leaves.form.hereFallback'),
                            count: formatNumber(actingData.sameBranchCount),
                          })}
                        </span>
                      </button>
                    </div>
                  )}
                </div>
              )}
            </div>
          </div>

          <div className="pt-3 flex items-center justify-end gap-2 border-t border-slate-100 dark:border-slate-800">
            <Button
              type="button"
              variant="ghost"
              size="sm"
              onClick={() => setApplyModalOpen(false)}
            >
              {t('common.cancel')}
            </Button>
            <LoadingButton
              type="submit"
              variant="primary"
              size="sm"
              disabled={Boolean(leaveValidationError)}
              loading={submitting}
              loadingText={t('leaves.form.submittingApplication')}
            >
              {t('leaves.form.submitApplication')}
            </LoadingButton>
          </div>
        </form>
      </Modal>

      {/* ── Approval History & Stepper Progress Visualizer Modal ───── */}
      <LeaveWorkflowTrackerModal
        leave={selectedHistoryLeave}
        onClose={() => setSelectedHistoryLeave(null)}
        historyData={leaveHistoryData}
        loading={loadingHistory}
      />

      {/* ── Official Leave Slip Modal (General Form 126 / Print) ───── */}
      <OfficialLeaveSlipModal
        leave={selectedSlipLeave}
        onClose={() => setSelectedSlipLeave(null)}
        loading={loadingSlip}
      />
    </PageScrollContainer>
  );
}
