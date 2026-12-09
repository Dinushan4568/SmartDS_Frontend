'use client';

import React, { useEffect, useState } from 'react';
import { api } from '../../../../lib/api';
import { LeaveRequest, LeaveApprovalHistory } from '../../../../lib/types';
import {
  CheckSquare,
  Check,
  X,
  AlertCircle,
  CheckCircle2,
  Calendar,
  Building2,
  RefreshCw,
  Printer,
  History,
  Send,
} from 'lucide-react';

import { Button } from '@/components/ui/Button';
import { Modal } from '@/components/ui/Modal';
import { Field, inputCls } from '@/components/ui/PageHelpers';
import {
  ResponsiveHeader,
  ResponsiveCard,
  ResponsiveForm,
} from '@/components/responsive';
import { Pagination } from '@/components/common/Pagination';
import { LoadingButton } from '@/components/common/LoadingButton';
import { CardSkeleton } from '@/components/common/skeletons';
import { usePagination } from '@/hooks/usePagination';
import { PageScrollContainer } from '@/components/common/scroll';
import {
  OfficialLeaveSlipModal,
  LeaveWorkflowTrackerModal,
} from '@/components/leaves';
import { useLanguage } from '@/hooks/useLanguage';

export default function LeaveApprovalsPage() {
  const { t, formatDate, formatDateTime, formatNumber, localizeField } = useLanguage();
  const [currentUser, setCurrentUser] = useState<any>(null);
  const [pendingLeaves, setPendingLeaves] = useState<LeaveRequest[]>([]);
  const [loading, setLoading] = useState(true);
  const [accessDenied, setAccessDenied] = useState(false);
  const [processingId, setProcessingId] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<{ type: 'success' | 'error'; message: string } | null>(
    null
  );
  const [rejectModalLeave, setRejectModalLeave] = useState<LeaveRequest | null>(null);
  const [rejectionReason, setRejectionReason] = useState('');

  // Recommendation Modal State (Page 4 UI)
  const [recommendModalLeave, setRecommendModalLeave] = useState<LeaveRequest | null>(null);
  const [recommendationRemarks, setRecommendationRemarks] = useState('');

  // Modals state for History & Form 126 Slip
  const [selectedHistoryLeave, setSelectedHistoryLeave] = useState<LeaveRequest | null>(null);
  const [historyData, setHistoryData] = useState<LeaveApprovalHistory[]>([]);
  const [loadingHistory, setLoadingHistory] = useState(false);

  const [selectedSlipLeave, setSelectedSlipLeave] = useState<LeaveRequest | null>(null);
  const [loadingSlip, setLoadingSlip] = useState(false);

  /* ── Pagination ───────────────────────────────────────────────── */
  const pagination = usePagination(pendingLeaves, 5);
  const { reset: resetPagination } = pagination;

  const isLeaveClerk =
    currentUser?.primaryDuty?.dutyCode === 'LEAVE_CLERK' ||
    (currentUser?.dutyAssignments || []).some((d: any) => d.dutyCode === 'LEAVE_CLERK');

  const canApproveOrRecommend =
    currentUser?.role === 'ADMIN' ||
    currentUser?.role === 'DEV' ||
    currentUser?.role === 'SECTION_HEAD' ||
    currentUser?.role === 'STAFF_OFFICER';

  const loadPendingLeaves = async () => {
    setLoading(true);
    try {
      const res = await api.get<any>('/leaves/pending-approvals');
      setPendingLeaves(res.data || []);
      setAccessDenied(false);
      resetPagination();
    } catch (err: any) {
      // Detect 403 Forbidden - user's role does not have approval access
      if (err?.status === 403 || err?.response?.status === 403 || /forbidden/i.test(err?.message ?? '')) {
        setAccessDenied(true);
      } else {
        setFeedback({
          type: 'error',
          message: err.message || t('leaves.approvals.fetchError'),
        });
      }
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const user = api.getUser();
    setCurrentUser(user);

    // Refresh duties to ensure latest duty assignment is active
    api
      .get<any>('/duties/my-duties')
      .then((res) => {
        if (res.data) {
          const updatedUser = {
            ...user,
            dutyAssignments: res.data.dutyAssignments || [],
            primaryDuty: res.data.primaryDuty || null,
            effectiveModules: res.data.effectiveModules || [],
          };
          api.setUser(updatedUser);
          setCurrentUser(updatedUser);
        }
      })
      .catch(() => {});

    loadPendingLeaves();
  }, []);

  const openHistoryModal = async (leave: LeaveRequest) => {
    setSelectedHistoryLeave(leave);
    setLoadingHistory(true);
    try {
      const res = await api.get<any>(`/leaves/${leave.id}/history`);
      setHistoryData(res.data || leave.history || []);
    } catch {
      setHistoryData(leave.history || []);
    } finally {
      setLoadingHistory(false);
    }
  };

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

  const handleAction = async (
    leaveId: string,
    status: 'APPROVED' | 'RECOMMENDED' | 'REJECTED',
    reason?: string,
    remarks?: string
  ) => {
    setProcessingId(leaveId);
    setFeedback(null);

    try {
      await api.patch(`/leaves/${leaveId}/approval`, {
        status,
        rejectionReason: reason || null,
        remarks: remarks || null,
      });

      setFeedback({
        type: 'success',
        message:
          status === 'RECOMMENDED'
            ? t('leaves.approvals.recommendSuccess')
            : status === 'APPROVED'
            ? t('leaves.approvals.approveSuccess')
            : t('leaves.approvals.rejectSuccess'),
      });
      setRejectModalLeave(null);
      setRejectionReason('');
      setRecommendModalLeave(null);
      setRecommendationRemarks('');
      loadPendingLeaves();
    } catch (err: any) {
      setFeedback({
        type: 'error',
        message:
          err.message ||
          t('leaves.approvals.updateStatusError', {
            status: t(`common.status.${status}`, undefined, status),
          }),
      });
    } finally {
      setProcessingId(null);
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
        icon={<CheckSquare className="w-5 h-5 sm:w-6 sm:h-6 text-emerald-600 dark:text-emerald-400" />}
        title={
          isLeaveClerk
            ? t('leaves.approvals.titleLeaveClerk')
            : currentUser?.role === 'SECTION_HEAD'
            ? t('leaves.approvals.titleSectionHead')
            : t('leaves.approvals.titleAuthority')
        }
        subtitle={
          isLeaveClerk
            ? t('leaves.approvals.subtitleLeaveClerk')
            : currentUser?.role === 'SECTION_HEAD'
            ? t('leaves.approvals.subtitleSectionHead')
            : undefined
        }
        actions={
          <div className="flex items-center gap-2">
            <Button
              variant="outline"
              size="sm"
              icon={<Printer className="w-3.5 h-3.5" />}
              onClick={() => window.print()}
            >
              {t('leaves.approvals.printList')}
            </Button>
            <LoadingButton
              variant="outline"
              size="sm"
              icon={<RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />}
              onClick={loadPendingLeaves}
              loading={loading}
              loadingText={t('leaves.common.refreshing')}
            >
              {t('leaves.approvals.refreshPendingList')}
            </LoadingButton>
          </div>
        }
      />

      {/* ── Feedback Message ───────────────────────────────────────── */}
      {feedback && (
        <div
          className={`p-3.5 rounded-lg flex items-center justify-between text-xs font-medium ${
            feedback.type === 'success'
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

      {/* ── Access Denied Panel ───────────────────────────────────── */}
      {accessDenied && (
        <div className="flex flex-col items-center justify-center py-16 text-center rounded-xl border border-rose-200 bg-rose-50 dark:bg-rose-950/20 dark:border-rose-800">
          <AlertCircle className="w-12 h-12 text-rose-500 mb-3 opacity-80" />
          <h3 className="text-base font-bold text-rose-700 dark:text-rose-300 mb-1">
            {t('leaves.approvals.accessRestrictedTitle')}
          </h3>
          <p className="text-xs text-rose-600 dark:text-rose-400 max-w-sm">
            {t('leaves.approvals.accessRestrictedDesc')}
          </p>
        </div>
      )}

      {/* ── Pending Applications List ──────────────────────────────── */}
      {loading ? (
        <CardSkeleton count={3} cols={1} />
      ) : pendingLeaves.length === 0 ? (
        <ResponsiveCard padding="spacious" className="rounded-xl shadow-none text-center">
          <div className="max-w-md mx-auto space-y-2 py-6">
            <CheckCircle2 className="w-12 h-12 text-emerald-500 mx-auto opacity-80" />
            <h3 className="text-base font-bold text-slate-900 dark:text-white">
              {t('leaves.approvals.emptyTitle')}
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
              {t('leaves.approvals.emptyDesc')}
            </p>
          </div>
        </ResponsiveCard>
      ) : (
        <div className="space-y-3">
          {pagination.pageItems.map((leave) => {
            const isProcessing = processingId === leave.id;
            const applicantQuota = leave.applicantQuota;
            const applicantName =
              localizeField(
                leave.applicant.officer?.fullName,
                leave.applicant.officer?.fullNameSinhala
              ) || leave.applicant.username;
            const applicantBranch = leave.applicant.officer?.branch
              ? localizeField(
                  leave.applicant.officer.branch.name,
                  leave.applicant.officer.branch.nameSinhala
                )
              : null;
            const actingName = leave.actingOfficer
              ? localizeField(
                  leave.actingOfficer.officer?.fullName,
                  leave.actingOfficer.officer?.fullNameSinhala
                ) || leave.actingOfficer.username
              : null;
            const recommenderName =
              localizeField(
                leave.recommendedBy?.officer?.fullName,
                leave.recommendedBy?.officer?.fullNameSinhala
              ) ||
              leave.recommendedBy?.username ||
              t('common.roles.SECTION_HEAD');

            return (
              <ResponsiveCard
                key={leave.id}
                padding="compact"
                className="rounded-xl shadow-none hover:border-slate-300 dark:hover:border-slate-700 transition-colors"
              >
                {/* ── Tier 1: Compact Header (Applicant, Tag, & Balance) ── */}
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-2 pb-2.5 border-b border-slate-100 dark:border-slate-800">
                  <div className="space-y-0.5">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="font-mono text-xs font-bold text-primary-600 dark:text-primary-400">
                        {leave.leaveNumber}
                      </span>
                      <span
                        className={`text-[11px] font-semibold px-2 py-0.5 rounded-md ${
                          leave.leaveType === 'CASUAL'
                            ? 'bg-blue-50 text-blue-700 dark:bg-blue-950/60 dark:text-blue-300'
                            : leave.leaveType === 'MEDICAL'
                            ? 'bg-rose-50 text-rose-700 dark:bg-rose-950/60 dark:text-rose-300'
                            : 'bg-emerald-50 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300'
                        }`}
                      >
                        {t(`leaves.typeFull.${leave.leaveType}`, undefined, leave.leaveType)}
                      </span>
                      <span className="text-xs text-slate-300 dark:text-slate-700">•</span>
                      <span className="text-xs font-semibold text-slate-800 dark:text-slate-200 tabular-nums">
                        {t('leaves.common.daysValue', {
                          count: formatNumber(leave.numberOfDays),
                        })}
                      </span>
                      <span className="text-xs text-slate-300 dark:text-slate-700">•</span>
                      <h4 className="text-sm font-semibold text-slate-900 dark:text-white">
                        {applicantName}
                      </h4>
                      {leave.applicant.officer?.officerCode && (
                        <span className="text-[11px] font-mono text-slate-500 dark:text-slate-400 bg-slate-100 dark:bg-slate-800 px-1.5 py-0.5 rounded-md border border-slate-200/80 dark:border-slate-700/60">
                          {leave.applicant.officer.officerCode}
                        </span>
                      )}
                    </div>

                    <div className="text-xs text-slate-500 dark:text-slate-400 flex items-center gap-2 flex-wrap">
                      <span>{leave.applicant.officer?.designation || t('leaves.common.staff')}</span>
                      {applicantBranch && (
                        <>
                          <span className="text-slate-300 dark:text-slate-700">•</span>
                          <span className="flex items-center gap-1 text-slate-500 dark:text-slate-400">
                            <Building2 className="w-3 h-3" />
                            {applicantBranch}
                          </span>
                        </>
                      )}
                    </div>
                  </div>

                  {/* Applicant Live Quota Quick Pill - Sleek & compact */}
                  {applicantQuota && (
                    <div className="flex items-center gap-2 px-2.5 py-1 rounded-lg bg-slate-50 dark:bg-slate-800/60 border border-slate-200/80 dark:border-slate-700/60 text-[11px] tabular-nums self-start md:self-center shrink-0">
                      <span className="font-medium text-slate-500 dark:text-slate-400">
                        {t('leaves.approvals.balanceLabel', { year: applicantQuota.year })}
                      </span>
                      <span className="font-mono font-semibold text-blue-600 dark:text-blue-400">
                        {t('leaves.approvals.casualShort', {
                          count: formatNumber(applicantQuota.casual.remaining),
                        })}
                      </span>
                      <span className="text-slate-300 dark:text-slate-600">|</span>
                      <span className="font-mono font-semibold text-rose-600 dark:text-rose-400">
                        {t('leaves.approvals.medicalShort', {
                          count: formatNumber(applicantQuota.medical.remaining),
                        })}
                      </span>
                      <span className="text-slate-300 dark:text-slate-600">|</span>
                      <span className="font-mono font-semibold text-slate-900 dark:text-white">
                        {t('leaves.approvals.totalRemShort', {
                          count: formatNumber(applicantQuota.combined.remaining),
                        })}
                      </span>
                    </div>
                  )}
                </div>

                {/* ── Tier 2: Compact Details Grid (Duration, Reason, Acting Status) ── */}
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 py-2.5 px-3 rounded-lg bg-slate-50/70 dark:bg-slate-800/40 border border-slate-200/60 dark:border-slate-800 text-xs my-2.5">
                  <div>
                    <span className="text-[11px] font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider block leading-none mb-1">
                      {t('leaves.approvals.requestedDuration')}
                    </span>
                    <div className="flex items-center gap-1.5 font-medium text-slate-800 dark:text-slate-200">
                      <Calendar className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400 shrink-0" />
                      <span className="truncate">
                        {t('leaves.common.dateRange', {
                          from: formatDate(leave.fromDate),
                          to: formatDate(leave.toDate),
                        })}
                      </span>
                    </div>
                  </div>

                  <div className="min-w-0">
                    <span className="text-[11px] font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider block leading-none mb-1">
                      {t('leaves.approvals.reasonForAbsence')}
                    </span>
                    <div className="text-slate-700 dark:text-slate-300 font-medium truncate" title={leave.reason}>
                      {leave.reason}
                    </div>
                    {leave.contactAddress && (
                      <div className="text-[11px] text-slate-500 dark:text-slate-400 truncate leading-tight mt-0.5" title={leave.contactAddress}>
                        {t('leaves.approvals.addressLabel', { address: leave.contactAddress })}
                      </div>
                    )}
                  </div>

                  <div className="min-w-0">
                    <span className="text-[11px] font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider block leading-none mb-1">
                      {t('leaves.approvals.actingOfficerStatus')}
                    </span>
                    {actingName ? (
                      <div className="text-slate-700 dark:text-slate-300 font-medium flex items-center gap-1.5 truncate">
                        <span className="truncate">{actingName}</span>
                        <span
                          className={`text-[10px] font-semibold px-1.5 py-0.5 rounded-md shrink-0 ${
                            leave.actingStatus === 'ACCEPTED'
                              ? 'bg-emerald-50 text-emerald-700 dark:bg-emerald-950/60'
                              : 'bg-amber-50 text-amber-700 dark:bg-amber-950/60'
                          }`}
                        >
                          {t(`common.status.${leave.actingStatus}`, undefined, leave.actingStatus)}
                        </span>
                      </div>
                    ) : (
                      <span className="text-slate-400 text-xs">
                        {t('leaves.approvals.noneAssigned')}
                      </span>
                    )}
                  </div>
                </div>

                {/* ── Tier 3: Section Head Recommendation Banner (if already recommended) ── */}
                {(leave.recommendedBy || leave.recommendationRemarks) && (
                  <div className="flex items-center gap-2 px-2.5 py-1.5 rounded-lg bg-emerald-50/70 border border-emerald-200/70 dark:bg-emerald-950/30 dark:border-emerald-800/60 text-xs text-emerald-900 dark:text-emerald-200 my-2">
                    <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400 shrink-0" />
                    <div className="flex items-center gap-1.5 flex-wrap min-w-0">
                      <span className="font-semibold text-slate-800 dark:text-slate-200 shrink-0">
                        {t('leaves.approvals.recommendedByLabel', { name: recommenderName })}
                        {leave.recommendedAt && (
                          <span className="font-normal text-[11px] text-slate-400 ml-1">
                            ({formatDateTime(leave.recommendedAt)})
                          </span>
                        )}
                      </span>
                      {leave.recommendationRemarks && (
                        <span className="text-slate-600 dark:text-slate-300 italic truncate before:content-['•_']">
                          &ldquo;{leave.recommendationRemarks}&rdquo;
                        </span>
                      )}
                    </div>
                  </div>
                )}

                {/* ── Tier 4: Supervisor Action Bar ── */}
                <div className="pt-2 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between gap-2 flex-wrap">
                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => openHistoryModal(leave)}
                      className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-semibold text-slate-600 bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:text-slate-300 dark:hover:bg-slate-700 rounded-lg transition cursor-pointer"
                      title={t('leaves.common.viewHistoryTooltip')}
                    >
                      <History className="w-3.5 h-3.5" />
                      <span>{t('leaves.common.history')}</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => openSlipModal(leave)}
                      className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-semibold text-slate-600 bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:text-slate-300 dark:hover:bg-slate-700 rounded-lg transition cursor-pointer"
                      title={t('leaves.common.viewForm126Tooltip')}
                    >
                      <Printer className="w-3.5 h-3.5" />
                      <span>{t('leaves.approvals.viewForm126')}</span>
                    </button>
                  </div>

                  <div className="flex items-center gap-2 flex-wrap">
                    {canApproveOrRecommend ? (
                      <>
                        <button
                          type="button"
                          onClick={() => setRejectModalLeave(leave)}
                          disabled={isProcessing}
                          className="inline-flex items-center gap-1 px-3 py-1.5 text-xs font-semibold text-rose-600 bg-rose-50 border border-rose-200 rounded-lg hover:bg-rose-100 dark:bg-rose-950/40 dark:border-rose-900 dark:text-rose-300 transition cursor-pointer disabled:opacity-50"
                        >
                          <X className="w-3.5 h-3.5" />
                          <span>{t('leaves.approvals.rejectApplication')}</span>
                        </button>

                        {/* Section Head: Recommend & Forward button */}
                        {(currentUser?.role === 'SECTION_HEAD' || currentUser?.role === 'ADMIN' || currentUser?.role === 'DEV') && (
                          <button
                            type="button"
                            onClick={() => {
                              setRecommendModalLeave(leave);
                              setRecommendationRemarks('');
                            }}
                            disabled={isProcessing}
                            className="inline-flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-semibold text-white bg-primary-600 hover:bg-primary-700 rounded-lg transition-colors cursor-pointer disabled:opacity-50"
                          >
                            <Send className="w-3.5 h-3.5" />
                            <span>{t('leaves.approvals.recommendAndForward')}</span>
                          </button>
                        )}

                        {/* Higher Authority: Final Approval button */}
                        {(currentUser?.role === 'STAFF_OFFICER' || currentUser?.role === 'ADMIN' || currentUser?.role === 'DEV') && (
                          <LoadingButton
                            type="button"
                            variant="primary"
                            size="sm"
                            loading={isProcessing}
                            loadingText={t('leaves.approvals.approving')}
                            icon={<Check className="w-3.5 h-3.5" />}
                            onClick={() => handleAction(leave.id, 'APPROVED')}
                            className="!py-1.5 !px-3.5 !text-xs !rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white"
                          >
                            {t('leaves.approvals.grantFinalApproval')}
                          </LoadingButton>
                        )}
                      </>
                    ) : isLeaveClerk ? (
                      <span className="inline-flex items-center gap-1 px-3 py-1.5 text-xs font-semibold text-emerald-700 bg-emerald-50 border border-emerald-200 rounded-lg dark:bg-emerald-950/40 dark:border-emerald-800 dark:text-emerald-300">
                        <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                        <span>{t('leaves.approvals.leaveDeskMonitored')}</span>
                      </span>
                    ) : null}
                  </div>
                </div>
              </ResponsiveCard>
            );
          })}

          {pendingLeaves.length > 0 && (
            <div className="rounded-xl border border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900 overflow-hidden">
              <Pagination
                currentPage={pagination.page}
                totalItems={pagination.total}
                pageSize={pagination.pageSize}
                onPageChange={pagination.goTo}
                onPageSizeChange={pagination.setPageSize}
                pageSizeOptions={[3, 5, 10, 20]}
                itemLabel={t('leaves.approvals.pendingRequestsItemLabel')}
                disabled={loading}
              />
            </div>
          )}
        </div>
      )}

      {/* ── Recommendation Modal (Page 4 UI Reference) ────────────── */}
      {recommendModalLeave && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/50 backdrop-blur-[2px]"
          onClick={(e) => {
            if (e.target === e.currentTarget && processingId === null) {
              setRecommendModalLeave(null);
              setRecommendationRemarks('');
            }
          }}
        >
          <div className="w-full max-w-md bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-6 shadow-xl space-y-4">
            {/* Header: Icon + Title + Subtitle */}
            <div className="flex items-start gap-3">
              <div className="p-2 rounded-lg bg-primary-50 dark:bg-primary-950/60 text-primary-600 dark:text-primary-400 shrink-0 mt-0.5">
                <Send className="w-5 h-5" />
              </div>
              <div className="flex-1 min-w-0">
                <h3 className="text-base font-bold text-slate-900 dark:text-white leading-snug">
                  {t('leaves.approvals.recommendModalTitle')}
                </h3>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 leading-relaxed">
                  {t('leaves.approvals.recommendModalDesc', {
                    name:
                      localizeField(
                        recommendModalLeave.applicant.officer?.fullName,
                        recommendModalLeave.applicant.officer?.fullNameSinhala
                      ) || recommendModalLeave.applicant.username,
                  })}
                </p>
              </div>
            </div>

            {/* Label + Textarea */}
            <div className="space-y-1.5 pt-1">
              <label
                htmlFor="recommendation-remarks"
                className="block text-xs font-semibold text-slate-800 dark:text-slate-200"
              >
                {t('leaves.approvals.recommendationRemarksLabel')}
              </label>
              <textarea
                id="recommendation-remarks"
                value={recommendationRemarks}
                onChange={(e) => setRecommendationRemarks(e.target.value)}
                placeholder={t('leaves.approvals.recommendationPlaceholder')}
                rows={4}
                disabled={processingId !== null}
                className="w-full px-3 py-2 text-sm rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-800 dark:text-slate-200 focus:outline-none focus:ring-2 focus:ring-primary-500/20 focus:border-primary-500 resize-y placeholder:text-slate-400 dark:placeholder:text-slate-500 disabled:opacity-50"
              />
            </div>

            {/* Actions */}
            <div className="flex items-center justify-end gap-3 pt-2 border-t border-slate-100 dark:border-slate-800">
              <button
                type="button"
                onClick={() => {
                  setRecommendModalLeave(null);
                  setRecommendationRemarks('');
                }}
                disabled={processingId !== null}
                className="px-4 py-2 text-xs font-medium text-slate-600 dark:text-slate-400 hover:text-slate-800 dark:hover:text-slate-200 transition-colors cursor-pointer disabled:opacity-50"
              >
                {t('common.cancel')}
              </button>
              <button
                type="button"
                onClick={() => {
                  const remarksToSubmit =
                    recommendationRemarks.trim() ||
                    t('leaves.approvals.defaultRecommendationRemark');
                  handleAction(
                    recommendModalLeave.id,
                    'RECOMMENDED',
                    undefined,
                    remarksToSubmit
                  );
                }}
                disabled={processingId !== null}
                className="flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-white bg-primary-600 hover:bg-primary-700 disabled:opacity-50 rounded-lg transition-colors cursor-pointer"
              >
                {processingId === recommendModalLeave.id ? (
                  <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                ) : null}
                <span>{t('leaves.approvals.confirmAndForward')}</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ── Rejection Modal ────────────────────────────────────────── */}
      <Modal
        open={!!rejectModalLeave}
        onClose={() => setRejectModalLeave(null)}
        title={t('leaves.approvals.rejectModalTitle')}
        icon={<X className="w-5 h-5 text-rose-600" />}
        maxWidth="max-w-md"
      >
        {rejectModalLeave && (
          <ResponsiveForm
            columns={1}
            onSubmit={(e) => {
              e.preventDefault();
              handleAction(rejectModalLeave.id, 'REJECTED', rejectionReason);
            }}
            actions={
              <>
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  onClick={() => setRejectModalLeave(null)}
                >
                  {t('common.cancel')}
                </Button>
                <LoadingButton
                  type="submit"
                  size="sm"
                  loading={processingId !== null}
                  loadingText={t('leaves.approvals.rejecting')}
                  className="bg-rose-600 hover:bg-rose-700 text-white border-transparent"
                >
                  {t('leaves.approvals.confirmRejection')}
                </LoadingButton>
              </>
            }
          >
            <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
              {t('leaves.approvals.rejectModalDesc', {
                leaveNumber: rejectModalLeave.leaveNumber,
                name:
                  localizeField(
                    rejectModalLeave.applicant.officer?.fullName,
                    rejectModalLeave.applicant.officer?.fullNameSinhala
                  ) || rejectModalLeave.applicant.username,
              })}
            </p>

            <Field label={t('leaves.approvals.rejectionReasonLabel')} required>
              <textarea
                required
                value={rejectionReason}
                onChange={(e) => setRejectionReason(e.target.value)}
                placeholder={t('leaves.approvals.rejectionPlaceholder')}
                className={`${inputCls} h-20 resize-none`}
              />
            </Field>
          </ResponsiveForm>
        )}
      </Modal>

      {/* ── Approval History & Stepper Progress Visualizer Modal ───── */}
      <LeaveWorkflowTrackerModal
        leave={selectedHistoryLeave}
        onClose={() => setSelectedHistoryLeave(null)}
        historyData={historyData}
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
