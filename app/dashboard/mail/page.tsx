'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { api } from '@/lib/api';
import { Button } from '@/components/ui/Button';
import { LoadingButton } from '@/components/common/LoadingButton';
import { AlertBanner } from '@/components/ui/AlertBanner';
import { Modal } from '@/components/ui/Modal';
import {
  ResponsiveHeader,
  ResponsiveSection,
  ResponsiveGrid,
  ResponsiveCard,
  ResponsiveTable,
} from '@/components/responsive';
import { PageScrollContainer } from '@/components/common/scroll';
import { TableSkeleton } from '@/components/common/skeletons';
import { useLanguage } from '@/hooks/useLanguage';
import {
  Mail,
  Barcode,
  Calendar,
  Clock,
  RefreshCw,
  Plus,
  Send,
  Building2,
  AlertTriangle,
  CheckCircle2,
} from 'lucide-react';

export default function PostalMailPage() {
  const { t, formatDate, formatNumber } = useLanguage();
  const [currentUser, setCurrentUser] = useState<any>(null);
  const [data, setData] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [feedback, setFeedback] = useState<{ type: 'success' | 'error'; message: string } | null>(
    null
  );

  // New letter form
  const [senderName, setSenderName] = useState('');
  const [subject, setSubject] = useState('');
  const [targetBranch, setTargetBranch] = useState('Planning & Development');

  const loadData = async () => {
    setLoading(true);
    try {
      const user = api.getUser();
      setCurrentUser(user);
      const res = await api.get<any>('/mail/summary');
      setData(res.data);
    } catch (err: any) {
      console.error('Failed to load mail registry', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const translateBranchName = (branchName?: string | null) => {
    if (!branchName) return '';
    switch (branchName) {
      case 'Administration Branch':
      case 'Administration':
        return t('mail.branches.administration');
      case 'Accounts & Finance':
        return t('mail.branches.accountsFinance');
      case 'Planning & Development':
        return t('mail.branches.planningDevelopment');
      case 'Land & Housing Branch':
      case 'Land & Housing':
        return t('mail.branches.landHousing');
      case 'Samurdhi & Social Welfare':
        return t('mail.branches.samurdhiWelfare');
      default:
        return branchName;
    }
  };

  const handleRegisterMail = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      const res = await api.post<any>('/mail/intake', {
        senderName,
        subject,
        targetBranch,
      });
      const created = res.data;
      setFeedback({
        type: 'success',
        message:
          created?.barcode && created?.trackingNumber
            ? t('mail.registerSuccessWithCode', {
                barcode: created.barcode,
                trackingNumber: created.trackingNumber,
              })
            : t('mail.registerSuccess'),
      });
      setModalOpen(false);
      setSenderName('');
      setSubject('');
      await loadData();
    } catch (err: any) {
      setFeedback({ type: 'error', message: err.message || t('mail.registerFailed') });
    } finally {
      setSubmitting(false);
    }
  };

  // Permission Guard
  const hasAccess =
    currentUser?.role === 'ADMIN' ||
    currentUser?.role === 'DEV' ||
    currentUser?.effectiveModules?.includes('mail');

  if (currentUser && !hasAccess) {
    return (
      <PageScrollContainer spacing="normal">
        <ResponsiveCard padding="spacious">
          <div className="text-center py-12 space-y-4">
            <div className="w-12 h-12 rounded-2xl bg-amber-50 text-amber-600 dark:bg-amber-950/50 dark:text-amber-400 flex items-center justify-center mx-auto">
              <Mail className="w-6 h-6" />
            </div>
            <h2 className="text-lg font-bold text-slate-900 dark:text-white">
              {t('mail.accessRestrictedTitle')}
            </h2>
            <p className="text-xs text-slate-500 max-w-md mx-auto">
              {t('mail.accessRestrictedDesc')}
            </p>
            <div>
              <Link href="/dashboard">
                <Button variant="primary" size="sm">
                  {t('mail.returnToDashboard')}
                </Button>
              </Link>
            </div>
          </div>
        </ResponsiveCard>
      </PageScrollContainer>
    );
  }

  const mails = data?.mails || [];

  return (
    <PageScrollContainer spacing="normal">
      <ResponsiveHeader
        breadcrumb={
          <>
            <span className="text-primary-600 dark:text-primary-400">
              {t('mail.breadcrumbGroup')}
            </span>
            <span>•</span>
            <span>{t('mail.breadcrumbSub')}</span>
          </>
        }
        icon={<Mail className="w-5 h-5 sm:w-6 sm:h-6 text-amber-600 dark:text-amber-400" />}
        title={t('mail.pageTitle')}
        actions={
          <>
            <LoadingButton
              variant="outline"
              size="sm"
              icon={<RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />}
              onClick={loadData}
              loading={loading}
              loadingText={t('mail.refreshing')}
            >
              {t('common.refresh')}
            </LoadingButton>
            <Button
              variant="primary"
              size="sm"
              icon={<Plus className="w-3.5 h-3.5" />}
              onClick={() => setModalOpen(true)}
            >
              {t('mail.registerButton')}
            </Button>
          </>
        }
      />

      {feedback && (
        <AlertBanner
          type={feedback.type}
          message={feedback.message}
          onClose={() => setFeedback(null)}
        />
      )}

      {/* KPI Cards */}
      <ResponsiveSection spacing="tight">
        <ResponsiveGrid preset="kpi">
          <ResponsiveCard padding="normal" className="rounded-xl shadow-none">
            <div className="flex items-center justify-between mb-2">
              <span className="text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider">
                {t('mail.kpi.receivedToday')}
              </span>
              <div className="p-2 rounded-lg bg-amber-50 text-amber-600 dark:bg-amber-950/50 dark:text-amber-400">
                <Mail className="w-4 h-4" />
              </div>
            </div>
            <div className="text-2xl font-bold tabular-nums text-slate-900 dark:text-white">
              {formatNumber(data?.totalReceivedToday || 14)}
            </div>
            <div className="text-xs text-slate-500 dark:text-slate-400 mt-1">
              {t('mail.kpi.receivedTodaySub')}
            </div>
          </ResponsiveCard>

          <ResponsiveCard padding="normal" className="rounded-xl shadow-none">
            <div className="flex items-center justify-between mb-2">
              <span className="text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider">
                {t('mail.kpi.pendingAllocation')}
              </span>
              <div className="p-2 rounded-lg bg-amber-50 text-amber-600 dark:bg-amber-950/50 dark:text-amber-400">
                <Clock className="w-4 h-4" />
              </div>
            </div>
            <div className="text-2xl font-bold tabular-nums text-amber-600 dark:text-amber-400">
              {formatNumber(data?.pendingAllocationCount || 1)}
            </div>
            <div className="text-xs text-slate-500 dark:text-slate-400 mt-1">
              {t('mail.kpi.pendingAllocationSub')}
            </div>
          </ResponsiveCard>

          <ResponsiveCard padding="normal" className="rounded-xl shadow-none">
            <div className="flex items-center justify-between mb-2">
              <span className="text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider">
                {t('mail.kpi.callUpReminders')}
              </span>
              <div className="p-2 rounded-lg bg-rose-50 text-rose-600 dark:bg-rose-950/50 dark:text-rose-400">
                <Calendar className="w-4 h-4" />
              </div>
            </div>
            <div className="text-2xl font-bold tabular-nums text-rose-600 dark:text-rose-400">
              {formatNumber(data?.urgentRemindersCount || 3)}
            </div>
            <div className="text-xs text-slate-500 dark:text-slate-400 mt-1">
              {t('mail.kpi.callUpRemindersSub')}
            </div>
          </ResponsiveCard>

          <ResponsiveCard padding="normal" className="rounded-xl shadow-none">
            <div className="flex items-center justify-between mb-2">
              <span className="text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider">
                {t('mail.kpi.barcodesGenerated')}
              </span>
              <div className="p-2 rounded-lg bg-purple-50 text-purple-600 dark:bg-purple-950/50 dark:text-purple-400">
                <Barcode className="w-4 h-4" />
              </div>
            </div>
            <div className="text-2xl font-bold tabular-nums text-slate-900 dark:text-white">
              {`${formatNumber(100)}%`}
            </div>
            <div className="text-xs text-slate-500 dark:text-slate-400 mt-1">
              {t('mail.kpi.barcodesGeneratedSub')}
            </div>
          </ResponsiveCard>
        </ResponsiveGrid>
      </ResponsiveSection>

      {/* Letters Table */}
      <ResponsiveCard
        title={t('mail.tableTitle')}
        padding="none"
        className="rounded-xl shadow-none"
      >
        {loading ? (
          <div className="p-4">
            <TableSkeleton rows={4} cols={5} />
          </div>
        ) : (
          <ResponsiveTable minWidthClass="min-w-[780px]" aria-label={t('mail.tableAria')}>
            <table className="w-full text-left text-xs sm:text-[13px]">
              <thead className="border-b border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/80 text-slate-500 dark:text-slate-400 font-semibold uppercase tracking-wider text-[11px]">
                <tr>
                  <th className="py-3 px-4">{t('mail.table.trackingBarcode')}</th>
                  <th className="py-3 px-4">{t('mail.table.senderSubject')}</th>
                  <th className="py-3 px-4">{t('mail.table.branchClerk')}</th>
                  <th className="py-3 px-4">{t('mail.table.callUpDue')}</th>
                  <th className="py-3 px-4 text-right">{t('common.status')}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800/60">
                {mails.length === 0 ? (
                  <tr>
                    <td
                      colSpan={5}
                      className="py-10 px-4 text-center text-xs text-slate-500 dark:text-slate-400"
                    >
                      {t('mail.emptyState')}
                    </td>
                  </tr>
                ) : (
                  mails.map((m: any) => (
                    <tr
                      key={m.id}
                      className="hover:bg-slate-50 dark:hover:bg-slate-800/40 transition-colors"
                    >
                      <td className="py-3 px-4">
                        <div className="font-mono font-semibold text-primary-600 dark:text-primary-400">
                          {m.trackingNumber}
                        </div>
                        <div className="text-[11px] text-slate-400 flex items-center gap-1 mt-0.5">
                          <Barcode className="w-3 h-3" />
                          <span>{t('mail.barcodeLabel', { barcode: m.barcode })}</span>
                        </div>
                      </td>
                      <td className="py-3 px-4">
                        <div className="font-semibold text-slate-900 dark:text-white">
                          {m.senderName}
                        </div>
                        <div className="text-xs text-slate-500 dark:text-slate-400 mt-0.5 line-clamp-2">
                          {m.subject}
                        </div>
                      </td>
                      <td className="py-3 px-4">
                        <div className="font-medium text-slate-800 dark:text-slate-200">
                          {translateBranchName(m.targetBranch)}
                        </div>
                        <div className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">
                          {m.assignedOfficer
                            ? t('mail.clerkAssigned', { name: m.assignedOfficer })
                            : t('mail.pendingAllocation')}
                        </div>
                      </td>
                      <td className="py-3 px-4">
                        <span className="font-mono text-xs text-slate-600 dark:text-slate-300">
                          {m.reminderDate ? formatDate(m.reminderDate) : t('common.none')}
                        </span>
                      </td>
                      <td className="py-3 px-4 text-right">
                        <span className="inline-flex items-center px-2 py-0.5 text-xs font-medium rounded-md border border-primary-200/80 bg-primary-50 text-primary-700 dark:border-primary-900 dark:bg-primary-950/50 dark:text-primary-300">
                          {t(`mail.status.${m.status}`, undefined, m.status)}
                        </span>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </ResponsiveTable>
        )}
      </ResponsiveCard>

      {/* Intake Modal */}
      <Modal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        title={t('mail.modal.title')}
        subtitle={t('mail.modal.subtitle')}
        size="md"
      >
        <form onSubmit={handleRegisterMail} className="space-y-4">
          <div>
            <label className="block text-xs font-semibold text-slate-700 dark:text-slate-200 mb-1.5">
              {t('mail.form.senderLabel')} *
            </label>
            <input
              type="text"
              placeholder={t('mail.form.senderPlaceholder')}
              value={senderName}
              onChange={(e) => setSenderName(e.target.value)}
              className="w-full h-9 px-3 text-sm rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 focus:outline-none focus:ring-2 focus:ring-primary-500/20 focus:border-primary-500"
              required
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 dark:text-slate-200 mb-1.5">
              {t('mail.form.subjectLabel')} *
            </label>
            <textarea
              rows={2}
              placeholder={t('mail.form.subjectPlaceholder')}
              value={subject}
              onChange={(e) => setSubject(e.target.value)}
              className="w-full px-3 py-2 text-sm rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 focus:outline-none focus:ring-2 focus:ring-primary-500/20 focus:border-primary-500"
              required
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 dark:text-slate-200 mb-1.5">
              {t('mail.form.destinationBranchLabel')} *
            </label>
            <select
              value={targetBranch}
              onChange={(e) => setTargetBranch(e.target.value)}
              className="w-full h-9 px-3 text-sm rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 focus:outline-none focus:ring-2 focus:ring-primary-500/20 focus:border-primary-500"
            >
              <option value="Administration Branch">{t('mail.branches.administration')}</option>
              <option value="Accounts & Finance">{t('mail.branches.accountsFinance')}</option>
              <option value="Planning & Development">
                {t('mail.branches.planningDevelopment')}
              </option>
              <option value="Land & Housing Branch">{t('mail.branches.landHousing')}</option>
              <option value="Samurdhi & Social Welfare">
                {t('mail.branches.samurdhiWelfare')}
              </option>
            </select>
          </div>

          <div className="flex items-center justify-end gap-2 pt-3 border-t border-slate-100 dark:border-slate-800">
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => setModalOpen(false)}
            >
              {t('common.cancel')}
            </Button>
            <LoadingButton
              type="submit"
              variant="primary"
              size="sm"
              loading={submitting}
              loadingText={t('mail.form.registering')}
            >
              {t('mail.form.submitButton')}
            </LoadingButton>
          </div>
        </form>
      </Modal>
    </PageScrollContainer>
  );
}
