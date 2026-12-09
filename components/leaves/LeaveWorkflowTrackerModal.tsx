'use client';

import React from 'react';
import { LeaveRequest, LeaveApprovalHistory } from '@/lib/types';
import { History, X, Check, RefreshCw } from 'lucide-react';
import { useLanguage } from '@/hooks/useLanguage';

interface LeaveWorkflowTrackerModalProps {
  leave: LeaveRequest | null;
  onClose: () => void;
  historyData: LeaveApprovalHistory[];
  loading?: boolean;
}

export const LeaveWorkflowTrackerModal: React.FC<LeaveWorkflowTrackerModalProps> = ({
  leave,
  onClose,
  historyData,
  loading = false,
}) => {
  const { t, formatDateTime, formatNumber } = useLanguage();

  if (!leave) return null;

  const isRecommended = leave.status === 'RECOMMENDED' || leave.status === 'APPROVED';
  const isRejectedAtSection = leave.status === 'REJECTED' && !leave.recommendedById;
  const isApproved = leave.status === 'APPROVED';
  const isRejectedAtHigher = leave.status === 'REJECTED' && Boolean(leave.recommendedById);

  const getActionLabel = (action: string) => {
    switch (action) {
      case 'SUBMITTED':
        return t('leaves.workflow.actionSubmitted');
      case 'DUTY_ASSIGNED':
        return t('leaves.workflow.actionDutyAssigned');
      case 'RECOMMENDED':
        return t('leaves.workflow.actionRecommended');
      case 'APPROVED':
        return t('leaves.workflow.actionApproved');
      case 'REJECTED':
        return t('leaves.workflow.actionRejected');
      case 'CANCELLED':
        return t('leaves.workflow.actionCancelled');
      default:
        return action;
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs">
      <div className="w-full max-w-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 shadow-2xl max-h-[90vh] overflow-y-auto">
        {/* Header */}
        <div className="flex items-center justify-between pb-4 mb-4 border-b border-slate-100 dark:border-slate-800">
          <div className="flex items-center gap-2.5">
            <History className="w-5 h-5 text-primary-600 dark:text-primary-400" />
            <div>
              <h3 className="text-base font-bold text-slate-900 dark:text-white">
                {t('leaves.workflow.title')}
              </h3>
              <p className="text-xs text-slate-500 font-mono">
                {t('leaves.workflow.referenceMeta', {
                  leaveNumber: leave.leaveNumber,
                  leaveType: t(`leaves.typeFull.${leave.leaveType}`, undefined, leave.leaveType),
                  days: formatNumber(leave.numberOfDays),
                })}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 rounded-lg transition cursor-pointer"
            aria-label={t('common.close')}
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Stepper Progress Visualizer */}
        <div className="mb-6 p-4 rounded-2xl bg-slate-50 border border-slate-100 dark:bg-slate-800/40 dark:border-slate-800">
          <div className="grid grid-cols-4 gap-2 text-center text-xs relative">
            {/* Step 1: Submitted */}
            <div className="flex flex-col items-center">
              <div className="w-8 h-8 rounded-full bg-emerald-600 text-white flex items-center justify-center font-bold text-xs shadow-xs mb-1">
                <Check className="w-4 h-4" />
              </div>
              <span className="font-semibold text-slate-900 dark:text-white text-[11px]">
                {t('leaves.workflow.stepSubmitted')}
              </span>
              <span className="text-[10px] text-slate-400">{t('leaves.workflow.byApplicant')}</span>
            </div>

            {/* Step 2: Duty Assigned */}
            <div className="flex flex-col items-center">
              <div className="w-8 h-8 rounded-full bg-emerald-600 text-white flex items-center justify-center font-bold text-xs shadow-xs mb-1">
                <Check className="w-4 h-4" />
              </div>
              <span className="font-semibold text-slate-900 dark:text-white text-[11px]">
                {t('leaves.workflow.stepDutyAssigned')}
              </span>
              <span className="text-[10px] text-slate-400">
                {t('leaves.workflow.coveringOfficer')}
              </span>
            </div>

            {/* Step 3: Section Head */}
            <div className="flex flex-col items-center">
              <div
                className={`w-8 h-8 rounded-full flex items-center justify-center font-bold text-xs shadow-xs mb-1 ${
                  isRecommended
                    ? 'bg-emerald-600 text-white'
                    : isRejectedAtSection
                    ? 'bg-rose-600 text-white'
                    : 'bg-amber-500 text-white animate-pulse'
                }`}
              >
                {isRecommended ? (
                  <Check className="w-4 h-4" />
                ) : isRejectedAtSection ? (
                  <X className="w-4 h-4" />
                ) : (
                  '3'
                )}
              </div>
              <span className="font-semibold text-slate-900 dark:text-white text-[11px]">
                {t('leaves.workflow.stepSectionHead')}
              </span>
              <span className="text-[10px] text-slate-400">
                {leave.status === 'PENDING'
                  ? t('leaves.workflow.inReview')
                  : isRejectedAtSection
                  ? t('common.status.REJECTED')
                  : t('common.status.RECOMMENDED')}
              </span>
            </div>

            {/* Step 4: Higher Authority */}
            <div className="flex flex-col items-center">
              <div
                className={`w-8 h-8 rounded-full flex items-center justify-center font-bold text-xs shadow-xs mb-1 ${
                  isApproved
                    ? 'bg-emerald-600 text-white'
                    : isRejectedAtHigher
                    ? 'bg-rose-600 text-white'
                    : 'bg-slate-200 text-slate-500 dark:bg-slate-700 dark:text-slate-400'
                }`}
              >
                {isApproved ? (
                  <Check className="w-4 h-4" />
                ) : isRejectedAtHigher ? (
                  <X className="w-4 h-4" />
                ) : (
                  '4'
                )}
              </div>
              <span className="font-semibold text-slate-900 dark:text-white text-[11px]">
                {t('leaves.workflow.stepHigherAuthority')}
              </span>
              <span className="text-[10px] text-slate-400">
                {isApproved
                  ? t('leaves.workflow.finalApproved')
                  : isRejectedAtHigher
                  ? t('common.status.REJECTED')
                  : t('leaves.workflow.finalOrder')}
              </span>
            </div>
          </div>
        </div>

        {/* Audit Trail Timeline */}
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h4 className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
              {t('leaves.workflow.auditLogsTitle')}
            </h4>
            {loading && <RefreshCw className="w-3.5 h-3.5 text-primary-600 animate-spin" />}
          </div>

          {loading ? (
            <div className="p-8 text-center text-xs text-slate-400">
              {t('leaves.workflow.loadingTimeline')}
            </div>
          ) : historyData.length === 0 ? (
            <div className="p-8 text-center text-xs text-slate-400 rounded-xl bg-slate-50 dark:bg-slate-800/40">
              {t('leaves.workflow.noHistoryFallback')}
            </div>
          ) : (
            <div className="relative pl-6 space-y-4 before:absolute before:left-2 before:top-2 before:bottom-2 before:w-0.5 before:bg-slate-200 dark:before:bg-slate-800">
              {historyData.map((item, idx) => (
                <div key={item.id || idx} className="relative">
                  <div
                    className={`absolute -left-6 top-1 w-4 h-4 rounded-full border-2 border-white dark:border-slate-900 ${
                      item.action === 'APPROVED'
                        ? 'bg-emerald-500'
                        : item.action === 'REJECTED'
                        ? 'bg-rose-500'
                        : item.action === 'RECOMMENDED'
                        ? 'bg-indigo-500'
                        : item.action === 'DUTY_ASSIGNED'
                        ? 'bg-purple-500'
                        : 'bg-primary-500'
                    }`}
                  />

                  <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-100 dark:bg-slate-800/50 dark:border-slate-800 text-xs">
                    <div className="flex items-center justify-between gap-2 flex-wrap">
                      <span className="font-bold text-slate-900 dark:text-white">
                        {getActionLabel(item.action)}
                      </span>
                      <span className="text-[10px] text-slate-400 font-mono">
                        {formatDateTime(item.createdAt)}
                      </span>
                    </div>

                    <div className="text-[11px] text-slate-600 dark:text-slate-300 mt-1 flex items-center gap-2 flex-wrap">
                      <span>
                        {t('leaves.workflow.actorLabel')} <strong>{item.actorName}</strong> (
                        {t(`common.roles.${item.actorRole}`, undefined, item.actorRole)})
                      </span>
                      {item.statusAfter && (
                        <span className="px-1.5 py-0.5 rounded text-[9px] font-bold bg-slate-200 dark:bg-slate-700 text-slate-700 dark:text-slate-200">
                          {t('leaves.workflow.statusBadge', {
                            status: t(
                              `common.status.${item.statusAfter}`,
                              undefined,
                              item.statusAfter
                            ),
                          })}
                        </span>
                      )}
                    </div>

                    {item.remarks && (
                      <p className="mt-2 text-[11px] text-slate-700 dark:text-slate-300 italic bg-white dark:bg-slate-900/60 p-2 rounded-lg border border-slate-200/60 dark:border-slate-800">
                        &ldquo;{item.remarks}&rdquo;
                      </p>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="mt-6 pt-4 border-t border-slate-100 dark:border-slate-800 flex justify-end">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 text-xs font-semibold text-slate-700 bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700 rounded-xl transition cursor-pointer"
          >
            {t('leaves.workflow.closeHistory')}
          </button>
        </div>
      </div>
    </div>
  );
};

