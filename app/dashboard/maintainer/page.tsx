'use client';

import React, { useEffect, useState, useCallback } from 'react';
import {
  UserCheck,
  KeyRound,
  Users2,
  CheckCircle2,
  Clock,
  RefreshCw,
  Search,
  Building2,
  Mail,
  Copy,
  Check,
} from 'lucide-react';
import { api } from '@/lib/api';
import { Button } from '@/components/ui/Button';
import { AlertBanner } from '@/components/ui/AlertBanner';
import { LoadingButton } from '@/components/common/LoadingButton';
import { PageScrollContainer } from '@/components/common/scroll';
import { ResponsiveHeader, ResponsiveTable } from '@/components/responsive';
import { Modal } from '@/components/ui/Modal';
import { SYSTEM_ROLES_META } from '@/lib/constants';
import { useNotification } from '@/components/ui/NotificationProvider';
import { useLanguage } from '@/hooks/useLanguage';

interface PendingUser {
  id: string;
  username: string;
  role: string;
  status: string;
  approvalStatus: string;
  createdAt: string;
  officer?: {
    fullName: string;
    fullNameSinhala?: string;
    officerCode: string;
    designation: string;
    email?: string;
    branch?: {
      id: string;
      name: string;
      nameSinhala?: string;
      code: string;
    };
  };
}

interface PasswordResetItem {
  id: string;
  officialEmail: string;
  status: string;
  temporaryPassword?: string;
  createdAt: string;
  reviewedAt?: string;
  remarks?: string;
  user: {
    id: string;
    username: string;
    role: string;
    status: string;
    officer?: {
      fullName: string;
      fullNameSinhala?: string;
      officerCode: string;
      designation: string;
      email?: string;
      branch?: {
        name: string;
        nameSinhala?: string;
        code: string;
      };
    };
  };
  reviewedBy?: {
    username: string;
    officer?: { fullName: string };
  };
}

export default function SystemMaintainerPage() {
  const { notify } = useNotification();
  const { t, formatDateTime, formatNumber, localizeField } = useLanguage();
  const [activeTab, setActiveTab] = useState<'accounts' | 'resets'>('accounts');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  // Data states
  const [summary, setSummary] = useState<{
    pendingAccountsCount: number;
    pendingResetsCount: number;
    totalUsersCount: number;
  }>({ pendingAccountsCount: 0, pendingResetsCount: 0, totalUsersCount: 0 });

  const [pendingAccounts, setPendingAccounts] = useState<PendingUser[]>([]);
  const [passwordResets, setPasswordResets] = useState<PasswordResetItem[]>([]);
  const [branches, setBranches] = useState<any[]>([]);

  // Search filter
  const [searchQuery, setSearchQuery] = useState('');

  // Modals state
  const [selectedAccount, setSelectedAccount] = useState<PendingUser | null>(null);
  const [approveAccountModal, setApproveAccountModal] = useState(false);
  const [selectedBranchId, setSelectedBranchId] = useState('');
  const [selectedRole, setSelectedRole] = useState('');
  const [rejectAccountModal, setRejectAccountModal] = useState(false);
  const [rejectionReason, setRejectionReason] = useState('');

  // Reset modal state
  const [selectedReset, setSelectedReset] = useState<PasswordResetItem | null>(null);
  const [approveResetModal, setApproveResetModal] = useState(false);
  const [generatedTempPass, setGeneratedTempPass] = useState('');
  const [copiedPass, setCopiedPass] = useState(false);
  const [actionLoading, setActionLoading] = useState(false);

  // Load data
  const loadData = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const [sumRes, accRes, resRes, branchRes] = await Promise.all([
        api.get<any>('/maintainer/summary').catch(() => ({ data: {} })),
        api.get<any>('/maintainer/pending-accounts').catch(() => ({ data: [] })),
        api.get<any>('/maintainer/password-resets').catch(() => ({ data: [] })),
        api.get<any>('/branches').catch(() => ({ data: [] })),
      ]);

      if (sumRes.data) setSummary(sumRes.data);
      if (accRes.data) setPendingAccounts(accRes.data);
      if (resRes.data) setPasswordResets(resRes.data);
      if (branchRes.data) setBranches(branchRes.data);
    } catch (err: any) {
      setError(err.message || t('maintainer.loadError'));
    } finally {
      setLoading(false);
    }
  }, [t]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  // Account actions
  const handleOpenApproveAccount = (acc: PendingUser) => {
    setSelectedAccount(acc);
    setSelectedRole(acc.role);
    setSelectedBranchId(acc.officer?.branch?.id || branches[0]?.id || '');
    setApproveAccountModal(true);
  };

  const handleApproveAccount = async () => {
    if (!selectedAccount) return;
    setActionLoading(true);
    try {
      await api.post<any>(`/maintainer/accounts/${selectedAccount.id}/approve`, {
        branchId: selectedBranchId || undefined,
        role: selectedRole || undefined,
      });
      const officerName =
        localizeField(
          selectedAccount.officer?.fullName,
          selectedAccount.officer?.fullNameSinhala
        ) || selectedAccount.username;
      setSuccessMsg(t('maintainer.messages.accountApproved', { name: officerName }));
      setApproveAccountModal(false);
      loadData();
    } catch (err: any) {
      notify({
        type: 'error',
        title: t('maintainer.errors.approveAccountTitle'),
        message: err.message || t('maintainer.errors.approveAccountMsg'),
      });
    } finally {
      setActionLoading(false);
    }
  };

  const handleRejectAccount = async () => {
    if (!selectedAccount) return;
    setActionLoading(true);
    try {
      await api.post<any>(`/maintainer/accounts/${selectedAccount.id}/reject`, {
        reason: rejectionReason || 'Registration not verified by administrator.',
      });
      const officerName =
        localizeField(
          selectedAccount.officer?.fullName,
          selectedAccount.officer?.fullNameSinhala
        ) || selectedAccount.username;
      setSuccessMsg(t('maintainer.messages.accountRejected', { name: officerName }));
      setRejectAccountModal(false);
      setRejectionReason('');
      loadData();
    } catch (err: any) {
      notify({
        type: 'error',
        title: t('maintainer.errors.rejectAccountTitle'),
        message: err.message || t('maintainer.errors.rejectAccountMsg'),
      });
    } finally {
      setActionLoading(false);
    }
  };

  // Password reset actions
  const handleOpenApproveReset = (req: PasswordResetItem) => {
    setSelectedReset(req);
    const randomCode = Math.floor(1000 + Math.random() * 9000);
    setGeneratedTempPass(`SmartDS@${randomCode}`);
    setCopiedPass(false);
    setApproveResetModal(true);
  };

  const handleApproveReset = async () => {
    if (!selectedReset) return;
    setActionLoading(true);
    try {
      await api.post<any>(`/maintainer/password-resets/${selectedReset.id}/approve`, {
        temporaryPassword: generatedTempPass,
      });
      setSuccessMsg(
        t('maintainer.messages.resetApproved', {
          username: selectedReset.user.username,
          password: generatedTempPass,
        })
      );
      setApproveResetModal(false);
      loadData();
    } catch (err: any) {
      notify({
        type: 'error',
        title: t('maintainer.errors.approveResetTitle'),
        message: err.message || t('maintainer.errors.approveResetMsg'),
      });
    } finally {
      setActionLoading(false);
    }
  };

  // Filtered views
  const filteredAccounts = pendingAccounts.filter((a) => {
    if (!searchQuery) return true;
    const q = searchQuery.toLowerCase();
    return (
      a.username.toLowerCase().includes(q) ||
      (a.officer?.fullName && a.officer.fullName.toLowerCase().includes(q)) ||
      (a.officer?.fullNameSinhala && a.officer.fullNameSinhala.toLowerCase().includes(q)) ||
      (a.officer?.officerCode && a.officer.officerCode.toLowerCase().includes(q))
    );
  });

  const filteredResets = passwordResets.filter((r) => {
    if (!searchQuery) return true;
    const q = searchQuery.toLowerCase();
    return (
      r.officialEmail.toLowerCase().includes(q) ||
      r.user.username.toLowerCase().includes(q) ||
      (r.user.officer?.fullName && r.user.officer.fullName.toLowerCase().includes(q)) ||
      (r.user.officer?.fullNameSinhala && r.user.officer.fullNameSinhala.toLowerCase().includes(q))
    );
  });

  const selectedAccountDisplayName = selectedAccount
    ? localizeField(
        selectedAccount.officer?.fullName,
        selectedAccount.officer?.fullNameSinhala
      ) || selectedAccount.username
    : '';

  const selectedResetDisplayName = selectedReset
    ? localizeField(
        selectedReset.user.officer?.fullName,
        selectedReset.user.officer?.fullNameSinhala
      ) || selectedReset.user.username
    : '';

  return (
    <PageScrollContainer spacing="normal">
      {/* ── Page Header ─────────────────────────────────────────────── */}
      <ResponsiveHeader
        breadcrumb={
          <>
            <span className="text-primary-600 dark:text-primary-400">
              {t('maintainer.breadcrumbGroup')}
            </span>
            <span>/</span>
            <span>{t('maintainer.breadcrumbSub')}</span>
          </>
        }
        icon={<UserCheck className="w-5 h-5 sm:w-6 sm:h-6 text-primary-600 dark:text-primary-400" />}
        title={t('maintainer.pageTitle')}
        actions={
          <LoadingButton
            variant="outline"
            size="sm"
            icon={<RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />}
            onClick={loadData}
            loading={loading}
            loadingText={t('maintainer.refreshing')}
          >
            {t('maintainer.refreshDesk')}
          </LoadingButton>
        }
      />

      {/* Feedback banners */}
      {successMsg && (
        <AlertBanner type="success" message={successMsg} onClose={() => setSuccessMsg(null)} />
      )}
      {error && <AlertBanner type="error" message={error} onClose={() => setError(null)} />}

      {/* ── Summary Metrics ─────────────────────────────────────────── */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <button
          type="button"
          onClick={() => setActiveTab('accounts')}
          className={`text-left p-4 rounded-xl border bg-white dark:bg-slate-900 transition-colors h-full flex flex-col justify-between focus:outline-none focus:ring-2 focus:ring-primary-500/30 ${
            activeTab === 'accounts'
              ? 'border-primary-500 dark:border-primary-500 ring-1 ring-primary-500/20'
              : 'border-slate-200 dark:border-slate-800 hover:border-slate-300 dark:hover:border-slate-700'
          }`}
        >
          <div className="flex items-center justify-between gap-2 w-full">
            <span className="text-xs font-semibold text-slate-600 dark:text-slate-300">
              {t('maintainer.kpi.pendingRegistrations')}
            </span>
            <UserCheck className="w-4 h-4 text-primary-600 dark:text-primary-400 shrink-0" />
          </div>
          <div className="mt-2 text-2xl font-bold text-slate-900 dark:text-white tabular-nums">
            {formatNumber(summary.pendingAccountsCount)}
          </div>
          <div className="mt-1 text-xs text-slate-500 dark:text-slate-400">
            {t('maintainer.kpi.pendingRegistrationsSub')}
          </div>
        </button>

        <button
          type="button"
          onClick={() => setActiveTab('resets')}
          className={`text-left p-4 rounded-xl border bg-white dark:bg-slate-900 transition-colors h-full flex flex-col justify-between focus:outline-none focus:ring-2 focus:ring-primary-500/30 ${
            activeTab === 'resets'
              ? 'border-primary-500 dark:border-primary-500 ring-1 ring-primary-500/20'
              : 'border-slate-200 dark:border-slate-800 hover:border-slate-300 dark:hover:border-slate-700'
          }`}
        >
          <div className="flex items-center justify-between gap-2 w-full">
            <span className="text-xs font-semibold text-slate-600 dark:text-slate-300">
              {t('maintainer.kpi.passwordResets')}
            </span>
            <KeyRound className="w-4 h-4 text-primary-600 dark:text-primary-400 shrink-0" />
          </div>
          <div className="mt-2 text-2xl font-bold text-slate-900 dark:text-white tabular-nums">
            {formatNumber(summary.pendingResetsCount)}
          </div>
          <div className="mt-1 text-xs text-slate-500 dark:text-slate-400">
            {t('maintainer.kpi.passwordResetsSub')}
          </div>
        </button>

        <div className="p-4 rounded-xl border bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800 h-full flex flex-col justify-between">
          <div className="flex items-center justify-between gap-2 w-full">
            <span className="text-xs font-semibold text-slate-600 dark:text-slate-300">
              {t('maintainer.kpi.activeUsers')}
            </span>
            <Users2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0" />
          </div>
          <div className="mt-2 text-2xl font-bold text-slate-900 dark:text-white tabular-nums">
            {formatNumber(summary.totalUsersCount)}
          </div>
          <div className="mt-1 text-xs text-slate-500 dark:text-slate-400">
            {t('maintainer.kpi.activeUsersSub')}
          </div>
        </div>
      </div>

      {/* ── Main Queue Navigation & Table Container ──────────────────── */}
      <div className="bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 overflow-hidden">
        {/* Tab Bar & Search */}
        <div className="px-4 sm:px-6 pt-3 border-b border-slate-200 dark:border-slate-800 flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-slate-50/60 dark:bg-slate-900/40">
          {/* Two-Tab Navigation Anchor */}
          <div className="flex items-center gap-6 text-sm font-semibold overflow-x-auto">
            <button
              type="button"
              onClick={() => setActiveTab('accounts')}
              className={`pb-3 border-b-2 flex items-center gap-2 transition-colors whitespace-nowrap -mb-px focus:outline-none ${
                activeTab === 'accounts'
                  ? 'border-primary-600 text-primary-700 dark:text-primary-400'
                  : 'border-transparent text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-slate-200'
              }`}
            >
              <UserCheck className="w-4 h-4 shrink-0" />
              <span>{t('maintainer.tabs.pendingAccounts')}</span>
              {summary.pendingAccountsCount > 0 && (
                <span className="px-1.5 py-0.5 rounded bg-primary-50 dark:bg-primary-950/60 text-primary-700 dark:text-primary-300 border border-primary-200 dark:border-primary-800 text-[11px] font-semibold tabular-nums">
                  {formatNumber(summary.pendingAccountsCount)}
                </span>
              )}
            </button>

            <button
              type="button"
              onClick={() => setActiveTab('resets')}
              className={`pb-3 border-b-2 flex items-center gap-2 transition-colors whitespace-nowrap -mb-px focus:outline-none ${
                activeTab === 'resets'
                  ? 'border-primary-600 text-primary-700 dark:text-primary-400'
                  : 'border-transparent text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-slate-200'
              }`}
            >
              <KeyRound className="w-4 h-4 shrink-0" />
              <span>{t('maintainer.tabs.passwordResets')}</span>
              {summary.pendingResetsCount > 0 && (
                <span className="px-1.5 py-0.5 rounded bg-primary-50 dark:bg-primary-950/60 text-primary-700 dark:text-primary-300 border border-primary-200 dark:border-primary-800 text-[11px] font-semibold tabular-nums">
                  {formatNumber(summary.pendingResetsCount)}
                </span>
              )}
            </button>
          </div>

          {/* Search box */}
          <div className="relative w-full sm:w-72 pb-3 sm:pb-2.5">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
            <input
              type="text"
              aria-label={t('maintainer.searchAria')}
              placeholder={t('maintainer.searchPlaceholder')}
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full h-9 pl-9 pr-3 text-sm rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-primary-500/30 focus:border-primary-500 transition-colors"
            />
          </div>
        </div>

        {/* ── Tab 1: Pending Accounts List ──────────────────────────── */}
        {activeTab === 'accounts' && (
          <div>
            {filteredAccounts.length === 0 ? (
              <div className="py-12 px-4 text-center text-slate-500 dark:text-slate-400">
                <CheckCircle2 className="w-7 h-7 mx-auto mb-2 text-slate-300 dark:text-slate-600" />
                <p className="font-semibold text-slate-700 dark:text-slate-300 text-sm">
                  {t('maintainer.accounts.emptyTitle')}
                </p>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                  {t('maintainer.accounts.emptySubtitle')}
                </p>
              </div>
            ) : (
              <ResponsiveTable
                minWidthClass="min-w-[780px]"
                showScrollShadows
                aria-label={t('maintainer.accounts.tableAria')}
              >
                <table className="w-full text-left text-sm">
                  <thead>
                    <tr className="bg-slate-50 dark:bg-slate-800/70 border-b border-slate-200 dark:border-slate-800 text-xs text-slate-500 dark:text-slate-400 uppercase tracking-wider font-semibold">
                      <th className="py-3 px-4 sm:px-5">{t('maintainer.accounts.colOfficer')}</th>
                      <th className="py-3 px-4 sm:px-5">{t('maintainer.accounts.colEmail')}</th>
                      <th className="py-3 px-4 sm:px-5">{t('maintainer.accounts.colRole')}</th>
                      <th className="py-3 px-4 sm:px-5">{t('maintainer.accounts.colDate')}</th>
                      <th className="py-3 px-4 sm:px-5">{t('common.status')}</th>
                      <th className="py-3 px-4 sm:px-5 text-right">{t('maintainer.colActions')}</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-200/70 dark:divide-slate-800">
                    {filteredAccounts.map((acc) => {
                      const roleMeta = SYSTEM_ROLES_META[acc.role as keyof typeof SYSTEM_ROLES_META];
                      const displayName =
                        localizeField(acc.officer?.fullName, acc.officer?.fullNameSinhala) ||
                        acc.username;
                      return (
                        <tr key={acc.id} className="hover:bg-slate-50 dark:hover:bg-slate-800/40 transition-colors">
                          <td className="py-3.5 px-4 sm:px-5 align-top">
                            <div className="font-semibold text-slate-900 dark:text-white leading-snug break-words">
                              {displayName}
                            </div>
                            <div className="text-xs text-slate-500 dark:text-slate-400 font-mono mt-0.5">
                              {acc.officer?.officerCode || acc.username}
                            </div>
                          </td>

                          <td className="py-3.5 px-4 sm:px-5 text-slate-600 dark:text-slate-300 align-middle">
                            <div className="flex items-center gap-1.5 text-xs sm:text-sm">
                              <Mail className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                              <span className="break-all">{acc.officer?.email || acc.username}</span>
                            </div>
                          </td>

                          <td className="py-3.5 px-4 sm:px-5 align-middle">
                            <span className="inline-block px-2 py-0.5 rounded-md text-xs font-medium bg-slate-100 text-slate-700 border border-slate-200 dark:bg-slate-800 dark:text-slate-300 dark:border-slate-700">
                              {t(`common.roles.${acc.role}`, undefined, roleMeta?.label || acc.role)}
                            </span>
                          </td>

                          <td className="py-3.5 px-4 sm:px-5 text-slate-500 dark:text-slate-400 text-xs whitespace-nowrap align-middle">
                            {formatDateTime(acc.createdAt, {
                              day: '2-digit',
                              month: 'short',
                              year: 'numeric',
                              hour: '2-digit',
                              minute: '2-digit',
                            })}
                          </td>

                          <td className="py-3.5 px-4 sm:px-5 align-middle">
                            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-xs font-medium bg-amber-50 text-amber-700 border border-amber-200 dark:bg-amber-950/40 dark:text-amber-300 dark:border-amber-800 w-fit">
                              <Clock className="w-3 h-3 shrink-0" />
                              <span>{t('maintainer.status.pendingReview')}</span>
                            </span>
                          </td>

                          <td className="py-3.5 px-4 sm:px-5 text-right align-middle">
                            <div className="flex items-center justify-end gap-2">
                              <Button
                                variant="outline"
                                size="sm"
                                onClick={() => {
                                  setSelectedAccount(acc);
                                  setRejectAccountModal(true);
                                }}
                                className="text-rose-700 dark:text-rose-300 hover:bg-rose-50 dark:hover:bg-rose-950/40 border-rose-200 dark:border-rose-900 text-xs"
                              >
                                {t('common.reject')}
                              </Button>

                              <Button
                                variant="primary"
                                size="sm"
                                onClick={() => handleOpenApproveAccount(acc)}
                                className="text-xs"
                              >
                                {t('maintainer.accounts.approveActivate')}
                              </Button>
                            </div>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </ResponsiveTable>
            )}
          </div>
        )}

        {/* ── Tab 2: Password Reset Authorizations ──────────────────── */}
        {activeTab === 'resets' && (
          <div>
            {filteredResets.length === 0 ? (
              <div className="py-12 px-4 text-center text-slate-500 dark:text-slate-400">
                <CheckCircle2 className="w-7 h-7 mx-auto mb-2 text-slate-300 dark:text-slate-600" />
                <p className="font-semibold text-slate-700 dark:text-slate-300 text-sm">
                  {t('maintainer.resets.emptyTitle')}
                </p>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                  {t('maintainer.resets.emptySubtitle')}
                </p>
              </div>
            ) : (
              <ResponsiveTable
                minWidthClass="min-w-[800px]"
                showScrollShadows
                aria-label={t('maintainer.resets.tableAria')}
              >
                <table className="w-full text-left text-sm">
                  <thead>
                    <tr className="bg-slate-50 dark:bg-slate-800/70 border-b border-slate-200 dark:border-slate-800 text-xs text-slate-500 dark:text-slate-400 uppercase tracking-wider font-semibold">
                      <th className="py-3 px-4 sm:px-5">
                        {t('maintainer.resets.colOfficerBranch')}
                      </th>
                      <th className="py-3 px-4 sm:px-5">{t('maintainer.accounts.colEmail')}</th>
                      <th className="py-3 px-4 sm:px-5">{t('maintainer.resets.colRequestDate')}</th>
                      <th className="py-3 px-4 sm:px-5">{t('common.status')}</th>
                      <th className="py-3 px-4 sm:px-5">{t('maintainer.resets.colTempPass')}</th>
                      <th className="py-3 px-4 sm:px-5 text-right">{t('maintainer.colActions')}</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-200/70 dark:divide-slate-800">
                    {filteredResets.map((req) => {
                      const officerName =
                        localizeField(
                          req.user.officer?.fullName,
                          req.user.officer?.fullNameSinhala
                        ) || req.user.username;
                      const branchName =
                        localizeField(
                          req.user.officer?.branch?.name,
                          req.user.officer?.branch?.nameSinhala
                        ) || t('maintainer.generalBranch');
                      return (
                        <tr key={req.id} className="hover:bg-slate-50 dark:hover:bg-slate-800/40 transition-colors">
                          <td className="py-3.5 px-4 sm:px-5 align-top">
                            <div className="font-semibold text-slate-900 dark:text-white leading-snug break-words">
                              {officerName}
                            </div>
                            <div className="text-xs text-slate-500 dark:text-slate-400 flex items-center gap-1.5 mt-0.5">
                              <Building2 className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                              <span className="break-words">{branchName}</span>
                            </div>
                          </td>

                          <td className="py-3.5 px-4 sm:px-5 text-slate-600 dark:text-slate-300 align-middle">
                            <div className="flex items-center gap-1.5 font-mono text-xs">
                              <Mail className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                              <span className="break-all">{req.officialEmail}</span>
                            </div>
                          </td>

                          <td className="py-3.5 px-4 sm:px-5 text-slate-500 dark:text-slate-400 text-xs whitespace-nowrap align-middle">
                            {formatDateTime(req.createdAt, {
                              day: '2-digit',
                              month: 'short',
                              year: 'numeric',
                              hour: '2-digit',
                              minute: '2-digit',
                            })}
                          </td>

                          <td className="py-3.5 px-4 sm:px-5 align-middle">
                            {req.status === 'PENDING' ? (
                              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-xs font-medium bg-amber-50 text-amber-700 border border-amber-200 dark:bg-amber-950/40 dark:text-amber-300 dark:border-amber-800 w-fit">
                                <Clock className="w-3 h-3 shrink-0" />
                                <span>{t('maintainer.status.authRequired')}</span>
                              </span>
                            ) : req.status === 'APPROVED' ? (
                              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-xs font-medium bg-emerald-50 text-emerald-700 border border-emerald-200 dark:bg-emerald-950/40 dark:text-emerald-300 dark:border-emerald-800 w-fit">
                                <CheckCircle2 className="w-3 h-3 shrink-0" />
                                <span>{t('maintainer.status.resetAuthorized')}</span>
                              </span>
                            ) : (
                              <span className="inline-block px-2 py-0.5 rounded-md text-xs font-medium bg-rose-50 text-rose-700 border border-rose-200 dark:bg-rose-950/40 dark:text-rose-300 dark:border-rose-800">
                                {t('common.status.REJECTED')}
                              </span>
                            )}
                          </td>

                          <td className="py-3.5 px-4 sm:px-5 font-mono text-xs align-middle">
                            {req.temporaryPassword ? (
                              <span className="px-2 py-0.5 rounded bg-slate-100 dark:bg-slate-800 text-slate-800 dark:text-slate-200 border border-slate-200 dark:border-slate-700 font-semibold">
                                {req.temporaryPassword}
                              </span>
                            ) : (
                              <span className="text-slate-400 italic">{t('common.none')}</span>
                            )}
                          </td>

                          <td className="py-3.5 px-4 sm:px-5 text-right align-middle">
                            {req.status === 'PENDING' ? (
                              <Button
                                variant="primary"
                                size="sm"
                                onClick={() => handleOpenApproveReset(req)}
                                className="text-xs"
                              >
                                {t('maintainer.resets.authorizeReset')}
                              </Button>
                            ) : (
                              <span className="text-xs text-slate-400">
                                {t('common.status.COMPLETED')}
                              </span>
                            )}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </ResponsiveTable>
            )}
          </div>
        )}
      </div>

      {/* ── Modal: Approve & Activate Account ────────────────────────── */}
      {approveAccountModal && selectedAccount && (
        <Modal
          isOpen={approveAccountModal}
          onClose={() => setApproveAccountModal(false)}
          title={t('maintainer.approveModal.title')}
        >
          <div className="space-y-4">
            <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
              {t('maintainer.approveModal.description')}
            </p>

            <div className="p-3.5 rounded-lg bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 space-y-1 text-xs">
              <div className="font-semibold text-sm text-slate-900 dark:text-white">
                {selectedAccountDisplayName}
              </div>
              <div className="text-slate-600 dark:text-slate-300">
                {t('maintainer.approveModal.emailLine', {
                  email: selectedAccount.officer?.email || selectedAccount.username,
                })}
              </div>
              <div className="text-slate-600 dark:text-slate-300 font-mono">
                {t('maintainer.approveModal.officerCodeLine', {
                  code: selectedAccount.officer?.officerCode || t('common.notAvailable'),
                })}
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
                {t('maintainer.approveModal.assignBranchLabel')}
              </label>
              <select
                value={selectedBranchId}
                onChange={(e) => setSelectedBranchId(e.target.value)}
                className="w-full h-9 px-3 text-sm rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-800 dark:text-slate-200 focus:outline-none focus:ring-2 focus:ring-primary-500/30 focus:border-primary-500"
              >
                <option value="">{t('maintainer.approveModal.selectBranchOptional')}</option>
                {branches.map((b) => (
                  <option key={b.id} value={b.id}>
                    {localizeField(b.name, b.nameSinhala)} ({b.code})
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
                {t('maintainer.approveModal.roleConfirmLabel')}
              </label>
              <input
                type="text"
                disabled
                value={t(`common.roles.${selectedRole}`, undefined, selectedRole)}
                className="w-full h-9 px-3 text-sm rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400"
              />
            </div>

            <div className="flex items-center justify-end gap-2 pt-3 border-t border-slate-200 dark:border-slate-800">
              <Button
                variant="outline"
                size="sm"
                onClick={() => setApproveAccountModal(false)}
                disabled={actionLoading}
              >
                {t('common.cancel')}
              </Button>
              <Button
                variant="primary"
                size="sm"
                onClick={handleApproveAccount}
                disabled={actionLoading}
              >
                {actionLoading
                  ? t('maintainer.approveModal.activating')
                  : t('maintainer.approveModal.confirmButton')}
              </Button>
            </div>
          </div>
        </Modal>
      )}

      {/* ── Modal: Reject Account Registration ───────────────────────── */}
      {rejectAccountModal && selectedAccount && (
        <Modal
          isOpen={rejectAccountModal}
          onClose={() => setRejectAccountModal(false)}
          title={t('maintainer.rejectModal.title')}
        >
          <div className="space-y-4">
            <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
              {t('maintainer.rejectModal.descPrefix')}
              {t('maintainer.rejectModal.descPrefix') ? ' ' : ''}
              <strong className="text-slate-900 dark:text-white">
                {selectedAccountDisplayName}
              </strong>
              {t('maintainer.rejectModal.descSuffix')}
            </p>

            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
                {t('maintainer.rejectModal.reasonLabel')} <span className="text-rose-500">*</span>
              </label>
              <textarea
                rows={3}
                required
                value={rejectionReason}
                onChange={(e) => setRejectionReason(e.target.value)}
                placeholder={t('maintainer.rejectModal.reasonPlaceholder')}
                className="w-full px-3 py-2 text-sm rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-800 dark:text-slate-200 focus:outline-none focus:ring-2 focus:ring-primary-500/30 focus:border-primary-500"
              />
              {!rejectionReason.trim() && (
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                  {t('maintainer.rejectModal.reasonHint')}
                </p>
              )}
            </div>

            <div className="flex items-center justify-end gap-2 pt-3 border-t border-slate-200 dark:border-slate-800">
              <Button
                variant="outline"
                size="sm"
                onClick={() => setRejectAccountModal(false)}
                disabled={actionLoading}
              >
                {t('common.cancel')}
              </Button>
              <Button
                variant="primary"
                size="sm"
                onClick={handleRejectAccount}
                disabled={actionLoading || !rejectionReason.trim()}
                className="bg-rose-600 hover:bg-rose-700 text-white"
              >
                {actionLoading
                  ? t('maintainer.rejectModal.rejecting')
                  : t('maintainer.rejectModal.confirmButton')}
              </Button>
            </div>
          </div>
        </Modal>
      )}

      {/* ── Modal: Authorize Password Reset ─────────────────────────── */}
      {approveResetModal && selectedReset && (
        <Modal
          isOpen={approveResetModal}
          onClose={() => setApproveResetModal(false)}
          title={t('maintainer.resetModal.title')}
        >
          <div className="space-y-4">
            <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
              {t('maintainer.resetModal.descPrefix')}
              {t('maintainer.resetModal.descPrefix') ? ' ' : ''}
              <strong className="text-slate-900 dark:text-white">
                {selectedResetDisplayName}
              </strong>
              {t('maintainer.resetModal.descSuffix')}
            </p>

            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
                {t('maintainer.resetModal.tempPassLabel')}
              </label>
              <div className="flex items-center gap-2">
                <input
                  type="text"
                  value={generatedTempPass}
                  onChange={(e) => setGeneratedTempPass(e.target.value)}
                  className="w-full h-9 px-3 text-sm font-mono font-semibold rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-primary-500/30 focus:border-primary-500"
                />
                <button
                  type="button"
                  aria-label={t('maintainer.resetModal.copyAria')}
                  onClick={() => {
                    navigator.clipboard.writeText(generatedTempPass);
                    setCopiedPass(true);
                    setTimeout(() => setCopiedPass(false), 2000);
                  }}
                  className="h-9 px-3 text-xs rounded-lg border border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-200 flex items-center gap-1.5 shrink-0 focus:outline-none focus:ring-2 focus:ring-primary-500/30"
                >
                  {copiedPass ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5" />}
                  <span>
                    {copiedPass
                      ? t('maintainer.resetModal.copied')
                      : t('maintainer.resetModal.copy')}
                  </span>
                </button>
              </div>
            </div>

            <div className="p-3 rounded-lg bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700 text-xs text-slate-600 dark:text-slate-300 space-y-1">
              <div>• {t('maintainer.resetModal.noticeHash')}</div>
              <div>• {t('maintainer.resetModal.noticeUnlock')}</div>
              <div>• {t('maintainer.resetModal.noticeInbox')}</div>
            </div>

            <div className="flex items-center justify-end gap-2 pt-3 border-t border-slate-200 dark:border-slate-800">
              <Button
                variant="outline"
                size="sm"
                onClick={() => setApproveResetModal(false)}
                disabled={actionLoading}
              >
                {t('common.cancel')}
              </Button>
              <Button
                variant="primary"
                size="sm"
                onClick={handleApproveReset}
                disabled={actionLoading}
              >
                {actionLoading
                  ? t('maintainer.resetModal.authorizing')
                  : t('maintainer.resetModal.confirmButton')}
              </Button>
            </div>
          </div>
        </Modal>
      )}
    </PageScrollContainer>
  );
}
