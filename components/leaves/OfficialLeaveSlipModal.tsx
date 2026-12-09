'use client';

import React from 'react';
import { LeaveRequest } from '@/lib/types';
import { FileText, Printer, X, RefreshCw } from 'lucide-react';
import { useLanguage } from '@/hooks/useLanguage';

interface OfficialLeaveSlipModalProps {
  leave: LeaveRequest | null;
  onClose: () => void;
  loading?: boolean;
}

export const OfficialLeaveSlipModal: React.FC<OfficialLeaveSlipModalProps> = ({
  leave,
  onClose,
  loading = false,
}) => {
  const { t, formatDate, formatDateTime, formatNumber, localizeField } = useLanguage();

  if (!leave) return null;

  const applicantName =
    localizeField(
      leave.applicant?.officer?.fullName,
      leave.applicant?.officer?.fullNameSinhala
    ) ||
    leave.applicant?.username ||
    t('leaves.slip.defaultOfficer');

  const applicantBranch =
    localizeField(
      leave.applicant?.officer?.branch?.name,
      leave.applicant?.officer?.branch?.nameSinhala
    ) || t('leaves.slip.generalBranch');

  const actingName =
    localizeField(
      leave.actingOfficer?.officer?.fullName,
      leave.actingOfficer?.officer?.fullNameSinhala
    ) ||
    leave.actingOfficer?.username ||
    t('leaves.slip.designatedOfficer');

  const actingBranch = localizeField(
    leave.actingOfficer?.officer?.branch?.name,
    leave.actingOfficer?.officer?.branch?.nameSinhala
  );

  const actingDetails = `${leave.actingOfficer?.officer?.designation || t('leaves.common.staff')}${
    actingBranch ? ` • ${actingBranch}` : ''
  }`;

  const actingStatusCode = leave.actingStatus || 'ASSIGNED';
  const actingStatusLabel = t(
    `leaves.actingStatus.${actingStatusCode}`,
    undefined,
    actingStatusCode
  );

  const recommenderName =
    localizeField(
      leave.recommendedBy?.officer?.fullName,
      leave.recommendedBy?.officer?.fullNameSinhala
    ) ||
    leave.recommendedBy?.username ||
    t('common.roles.SECTION_HEAD');

  const approverName =
    localizeField(
      leave.approvedBy?.officer?.fullName,
      leave.approvedBy?.officer?.fullNameSinhala
    ) ||
    leave.approvedBy?.username ||
    t('leaves.slip.executiveOfficer');

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs print:p-0 print:bg-white print:fixed print:inset-0 print:z-[99999] print:block">
      <div className="w-full max-w-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 sm:p-8 shadow-2xl max-h-[92vh] overflow-y-auto print:max-h-none print:shadow-none print:border-none print:p-6 print:overflow-visible print:w-full print:max-w-none print:text-black">
        {/* Modal Top Bar - Hidden during print */}
        <div className="flex items-center justify-between pb-4 border-b border-slate-200 dark:border-slate-800 print:hidden">
          <div className="flex items-center gap-2">
            <FileText className="w-5 h-5 text-primary-600 dark:text-primary-400" />
            <span className="font-bold text-slate-900 dark:text-white text-sm">
              {t('leaves.slip.modalTitle')}
            </span>
            {loading && (
              <RefreshCw className="w-3.5 h-3.5 text-primary-600 animate-spin ml-2" />
            )}
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => window.print()}
              className="flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-semibold text-white bg-primary-600 hover:bg-primary-700 rounded-xl shadow-xs transition cursor-pointer"
            >
              <Printer className="w-3.5 h-3.5" />
              <span>{t('leaves.slip.printSlip')}</span>
            </button>
            <button
              type="button"
              onClick={onClose}
              className="p-1.5 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 rounded-lg transition cursor-pointer"
              aria-label={t('common.close')}
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Printable Form 126 Content */}
        <div className="py-6 space-y-6 text-slate-900 dark:text-slate-100 print:text-black font-serif">
          {/* Header */}
          <div className="text-center space-y-1 border-b border-slate-300 dark:border-slate-700 print:border-gray-400 pb-4">
            <span className="text-[10px] font-mono tracking-widest uppercase block text-slate-500 print:text-gray-600">
              {t('leaves.slip.formCode')}
            </span>
            <h2 className="text-base font-bold tracking-wide uppercase">
              {t('leaves.slip.secretariatTitle')}
            </h2>
            <h3 className="text-sm font-semibold">{t('leaves.slip.secretariatSubtitle')}</h3>
            <p className="text-xs font-medium text-slate-600 dark:text-slate-400 print:text-gray-700">
              {t('leaves.slip.formHeading')}
            </p>
            <div className="pt-2 flex justify-between items-center text-xs font-mono text-slate-500 print:text-gray-600">
              <span>
                {t('leaves.slip.referenceLabel')} <strong>{leave.leaveNumber}</strong>
              </span>
              <span>
                {t('leaves.slip.datePrefix')} <strong>{formatDate(leave.createdAt)}</strong>
              </span>
            </div>
          </div>

          {/* 1. Officer Particulars */}
          <div className="space-y-2 text-xs">
            <h4 className="font-bold uppercase tracking-wider text-[11px] border-b border-slate-200 dark:border-slate-700 print:border-gray-300 pb-1">
              {t('leaves.slip.section1Title')}
            </h4>
            <div className="grid grid-cols-2 gap-3 pt-1">
              <div>
                <span className="text-slate-500 print:text-gray-600 block text-[10px]">
                  {t('leaves.slip.fullName')}
                </span>
                <span className="font-semibold">{applicantName}</span>
              </div>
              <div>
                <span className="text-slate-500 print:text-gray-600 block text-[10px]">
                  {t('leaves.slip.codeAndDesignation')}
                </span>
                <span className="font-semibold">
                  {leave.applicant?.officer?.officerCode || t('common.notAvailable')} -{' '}
                  {leave.applicant?.officer?.designation || t('leaves.common.staff')}
                </span>
              </div>
              <div>
                <span className="text-slate-500 print:text-gray-600 block text-[10px]">
                  {t('leaves.slip.administrativeBranch')}
                </span>
                <span className="font-semibold">{applicantBranch}</span>
              </div>
              <div>
                <span className="text-slate-500 print:text-gray-600 block text-[10px]">
                  {t('leaves.slip.contactAddress')}
                </span>
                <span className="font-semibold">
                  {leave.contactAddress || t('common.notAvailable')}
                </span>
              </div>
            </div>
          </div>

          {/* 2. Particulars of Leave */}
          <div className="space-y-2 text-xs">
            <h4 className="font-bold uppercase tracking-wider text-[11px] border-b border-slate-200 dark:border-slate-700 print:border-gray-300 pb-1">
              {t('leaves.slip.section2Title')}
            </h4>
            <div className="grid grid-cols-3 gap-3 pt-1">
              <div>
                <span className="text-slate-500 print:text-gray-600 block text-[10px]">
                  {t('leaves.slip.leaveClassification')}
                </span>
                <span className="font-bold uppercase">
                  {t(`leaves.typeFull.${leave.leaveType}`, undefined, leave.leaveType)}
                </span>
              </div>
              <div>
                <span className="text-slate-500 print:text-gray-600 block text-[10px]">
                  {t('leaves.slip.leaveDuration')}
                </span>
                <span className="font-semibold">
                  {t('leaves.common.dateRange', {
                    from: formatDate(leave.fromDate),
                    to: formatDate(leave.toDate),
                  })}
                </span>
              </div>
              <div>
                <span className="text-slate-500 print:text-gray-600 block text-[10px]">
                  {t('leaves.slip.totalDays')}
                </span>
                <span className="font-bold">
                  {t('leaves.common.daysCount', { count: formatNumber(leave.numberOfDays) })}
                </span>
              </div>
            </div>
            <div className="pt-1">
              <span className="text-slate-500 print:text-gray-600 block text-[10px]">
                {t('leaves.slip.reasonForLeave')}
              </span>
              <p className="p-2.5 bg-slate-50 dark:bg-slate-800 print:bg-gray-50 rounded-lg border border-slate-200 dark:border-slate-700 print:border-gray-300 italic">
                &ldquo;{leave.reason}&rdquo;
              </p>
            </div>
          </div>

          {/* 3. Duty Coverage */}
          <div className="space-y-2 text-xs">
            <h4 className="font-bold uppercase tracking-wider text-[11px] border-b border-slate-200 dark:border-slate-700 print:border-gray-300 pb-1">
              {t('leaves.slip.section3Title')}
            </h4>
            {leave.actingOfficer ? (
              <div className="p-2.5 rounded-lg bg-slate-50 dark:bg-slate-800 print:bg-gray-50 border border-slate-200 dark:border-slate-700 print:border-gray-300">
                <p>
                  {t('leaves.slip.actingCoverageSentence', {
                    officer: actingName,
                    details: actingDetails,
                  })}
                </p>
                <span className="text-[10px] text-slate-500 print:text-gray-600 mt-1 block">
                  {t('leaves.slip.statusLabel')} <strong>{actingStatusLabel}</strong> •{' '}
                  {t('leaves.slip.dutyCoverageAcknowledged')}
                </span>
              </div>
            ) : (
              <p className="text-slate-500 italic">{t('leaves.slip.noActingOfficer')}</p>
            )}
          </div>

          {/* 4. Section Head & DS Approval Blocks */}
          <div className="grid grid-cols-2 gap-6 pt-4 border-t border-slate-300 dark:border-slate-700 print:border-gray-400 text-xs">
            <div className="p-3.5 border border-slate-200 dark:border-slate-700 print:border-gray-400 rounded-xl space-y-2">
              <span className="font-bold text-[10px] uppercase text-slate-500 print:text-gray-600 block">
                {t('leaves.slip.sectionHeadReview')}
              </span>
              <div className="font-medium">
                {t('leaves.slip.statusLabel')}{' '}
                <strong className={leave.recommendedById ? 'text-emerald-600' : 'text-amber-600'}>
                  {leave.recommendedById
                    ? t('common.status.RECOMMENDED')
                    : t('common.status.PENDING')}
                </strong>
              </div>
              {leave.recommendedBy && (
                <div className="text-[11px] space-y-0.5">
                  <div>{t('leaves.slip.officerLine', { name: recommenderName })}</div>
                  <div>
                    {t('leaves.slip.dateLine', {
                      date: leave.recommendedAt
                        ? formatDateTime(leave.recommendedAt)
                        : t('common.notAvailable'),
                    })}
                  </div>
                  {leave.recommendationRemarks && (
                    <div className="italic text-slate-500 print:text-gray-600 mt-1">
                      &ldquo;{leave.recommendationRemarks}&rdquo;
                    </div>
                  )}
                </div>
              )}
              <div className="pt-8 text-center border-t border-dashed border-slate-300 dark:border-slate-600 print:border-gray-400 text-[10px] text-slate-400 print:text-gray-500">
                {t('leaves.slip.sectionHeadSignature')}
              </div>
            </div>

            <div className="p-3.5 border border-slate-200 dark:border-slate-700 print:border-gray-400 rounded-xl space-y-2">
              <span className="font-bold text-[10px] uppercase text-slate-500 print:text-gray-600 block">
                {t('leaves.slip.higherAuthorityOrder')}
              </span>
              <div className="font-medium">
                {t('leaves.slip.orderLabel')}{' '}
                <strong
                  className={
                    leave.status === 'APPROVED'
                      ? 'text-emerald-600'
                      : leave.status === 'REJECTED'
                      ? 'text-rose-600'
                      : 'text-amber-600'
                  }
                >
                  {t(`common.status.${leave.status}`, undefined, leave.status)}
                </strong>
              </div>
              {leave.approvedBy && (
                <div className="text-[11px] space-y-0.5">
                  <div>{t('leaves.slip.authorityLine', { name: approverName })}</div>
                  <div>
                    {t('leaves.slip.dateLine', {
                      date: leave.approvedAt
                        ? formatDateTime(leave.approvedAt)
                        : t('common.notAvailable'),
                    })}
                  </div>
                </div>
              )}
              {leave.rejectionReason && (
                <div className="text-[11px] text-rose-600">
                  {t('leaves.slip.rejectionReasonLine', { reason: leave.rejectionReason })}
                </div>
              )}
              <div className="pt-8 text-center border-t border-dashed border-slate-300 dark:border-slate-600 print:border-gray-400 text-[10px] text-slate-400 print:text-gray-500">
                {t('leaves.slip.dsSeal')}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

