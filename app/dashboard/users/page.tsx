'use client';

import React, { useEffect, useState } from 'react';
import { api } from '../../../lib/api';
import { RoleBadge } from '../../../components/RoleBadge';
import { User, Branch, SystemRole } from '../../../lib/types';
import { SYSTEM_ROLES_META } from '../../../lib/constants';
import {
  Users2,
  Search,
  UserPlus,
  Lock,
  Unlock,
  KeyRound,
  Building2,
  RotateCcw,
  X,
  ShieldCheck,
  UserCheck,
  Eye,
  Mail,
  Calendar,
  Shield,
  IdCard,
  Briefcase,
  Copy,
  Check,
  Edit2,
} from 'lucide-react';
import Link from 'next/link';

import { Button } from '@/components/ui/Button';
import { AlertBanner } from '@/components/ui/AlertBanner';
import { Modal } from '@/components/ui/Modal';
import { Field, inputCls, StatusBadge } from '@/components/ui/PageHelpers';
import {
  ResponsiveHeader,
  ResponsiveCard,
  ResponsiveTable,
  ResponsiveForm,
} from '@/components/responsive';
import { Pagination } from '@/components/common/Pagination';
import { LoadingButton } from '@/components/common/LoadingButton';
import { TableSkeleton } from '@/components/common/skeletons';
import { usePagination } from '@/hooks/usePagination';
import { PageScrollContainer } from '@/components/common/scroll';
import { useLanguage } from '@/hooks/useLanguage';

/* ─── Create-user form default ───────────────────────────────────── */
const EMPTY_FORM = {
  username: '',
  password: '',
  role: 'PMA' as SystemRole,
  officerCode: '',
  fullName: '',
  fullNameSinhala: '',
  designation: '',
  branchId: '',
  phone: '',
  email: '',
};

/* ─── Icon-button used in table actions ──────────────────────────── */
function IconBtn({
  onClick,
  title,
  className,
  children,
}: {
  onClick: () => void;
  title: string;
  className?: string;
  children: React.ReactNode;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      title={title}
      aria-label={title}
      className={`p-2 rounded-lg border text-xs transition-colors inline-flex items-center justify-center focus:outline-none focus:ring-2 focus:ring-primary-500/40 ${className}`}
    >
      {children}
    </button>
  );
}

/* ─── Known system role keys for filter ordering ─────────────────── */
const SYSTEM_ROLE_KEYS = [
  'ADMIN',
  'STAFF_OFFICER',
  'SECTION_HEAD',
  'PMA',
  'FRONT',
  'HHL',
  'MAIL_ENTRY',
  'DEV',
  'REGISTERED',
  'ANONYMOUS',
] as const;

/* ─── Page ───────────────────────────────────────────────────────── */
export default function UsersManagementPage() {
  const { language, t, formatDate, formatNumber, localizeField } = useLanguage();
  const [users, setUsers] = useState<User[]>([]);
  const [totalAccounts, setTotalAccounts] = useState<number | null>(null);
  const [branches, setBranches] = useState<Branch[]>([]);
  const [loading, setLoading] = useState(true);

  const [search, setSearch] = useState('');
  const [selectedRole, setSelectedRole] = useState('');
  const [selectedBranch, setSelectedBranch] = useState('');
  const [selectedStatus, setSelectedStatus] = useState('');

  const [createOpen, setCreateOpen] = useState(false);
  const [resetUser, setResetUser] = useState<User | null>(null);
  const [viewUser, setViewUser] = useState<User | any | null>(null);
  const [copiedField, setCopiedField] = useState<string | null>(null);
  const [updatedNoticeName, setUpdatedNoticeName] = useState<string | null>(null);

  const copyToClipboard = (text: string, fieldName: string) => {
    navigator.clipboard.writeText(text);
    setCopiedField(fieldName);
    setTimeout(() => setCopiedField(null), 2000);
  };
  const [submitting, setSubmitting] = useState(false);
  const [feedback, setFeedback] = useState<{ type: 'success' | 'error'; message: string } | null>(
    null
  );

  const [formData, setFormData] = useState(EMPTY_FORM);
  const [newPassword, setNewPassword] = useState('');
  const [availableRoles, setAvailableRoles] = useState<{ role: string; labelEn: string; labelSinhala: string }[]>([]);

  const getShortRole = (role: string): string => {
    const translated = t(`users.shortRole.${role}`, undefined, '');
    if (translated) return translated;
    const found = availableRoles.find((r) => r.role === role);
    if (found) return localizeField(found.labelEn, found.labelSinhala) || role;
    return role;
  };

  const getFullRoleOptionLabel = (roleItem: {
    role: string;
    labelEn?: string;
    labelSinhala?: string;
  }): string => {
    const translated = t(`common.roles.${roleItem.role}`, undefined, '');
    const label =
      translated || localizeField(roleItem.labelEn, roleItem.labelSinhala) || roleItem.role;
    return `${roleItem.role} — ${label}`;
  };

  const getLocalizedDesignation = (des?: string): string => {
    if (!des) return t('common.unassigned');
    if (language === 'si') return des;
    const cleaned = des
      .replace(/\s*\([^)]*[\u0D80-\u0DFF][^)]*\)/g, '')
      .replace(/[\u0D80-\u0DFF]/g, '')
      .trim();
    return cleaned || des;
  };

  const getLocalizedBranch = (
    branch?: Branch | { name: string; nameSinhala?: string | null } | null
  ): string => {
    if (!branch) return t('users.generalAdministration');
    return localizeField(branch.name, branch.nameSinhala) || t('users.generalAdministration');
  };

  const getLocalizedDutyLabel = (d: {
    dutyCode: string;
    title?: string;
    titleSinhala?: string;
  }): string => {
    const presetLabel =
      d.dutyCode && d.dutyCode !== 'CUSTOM' ? t(`common.duties.${d.dutyCode}`, undefined, '') : '';
    if (language === 'ta' && presetLabel) return presetLabel;
    return (
      localizeField(d.title, d.titleSinhala, presetLabel || undefined) ||
      presetLabel ||
      d.dutyCode
    );
  };

  /* ── Pagination ───────────────────────────────────────────────── */
  const pagination = usePagination(users, 8);
  const { reset: resetPagination } = pagination;

  /* ── Data loading ─────────────────────────────────────────────── */
  const loadData = async (overrideSearch?: string, forceRefreshTotal = false) => {
    setLoading(true);
    try {
      const q = overrideSearch !== undefined ? overrideSearch : search;
      const params = new URLSearchParams();
      if (q) params.append('search', q);
      if (selectedRole) params.append('role', selectedRole);
      if (selectedBranch) params.append('branchId', selectedBranch);
      if (selectedStatus) params.append('status', selectedStatus);
      const isUnfiltered = !q && !selectedRole && !selectedBranch && !selectedStatus;
      const shouldFetchUnfilteredTotal = !isUnfiltered && (totalAccounts === null || forceRefreshTotal);

      const [usersRes, branchesRes, rolesRes, totalRes] = await Promise.all([
        api.get<any>(`/users?${params}`),
        api.get<any>('/branches'),
        api.get<any>('/roles').catch(() => null),
        shouldFetchUnfilteredTotal ? api.get<any>('/users?limit=1').catch(() => null) : Promise.resolve(null),
      ]);
      setUsers(usersRes.data || []);
      if (isUnfiltered) {
        setTotalAccounts(
          typeof usersRes.pagination?.total === 'number'
            ? usersRes.pagination.total
            : (usersRes.data || []).length
        );
      } else if (typeof totalRes?.pagination?.total === 'number') {
        setTotalAccounts(totalRes.pagination.total);
      }
      setBranches(branchesRes.data || []);
      if (rolesRes?.data) {
        setAvailableRoles(rolesRes.data);
      }
      resetPagination();
    } catch (err: any) {
      setUpdatedNoticeName(null);
      setFeedback({ type: 'error', message: err.message || t('users.failedToFetchUsers') });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (typeof window !== 'undefined') {
      const params = new URLSearchParams(window.location.search);
      const updatedOfficer = params.get('updated');
      if (updatedOfficer) {
        setUpdatedNoticeName(updatedOfficer);
        window.history.replaceState({}, '', '/dashboard/users');
      }
    }
  }, []);

  useEffect(() => {
    loadData();
  }, [selectedRole, selectedBranch, selectedStatus]);

  /* ── Handlers ─────────────────────────────────────────────────── */
  const handleCreateSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    setFeedback(null);
    setUpdatedNoticeName(null);
    try {
      await api.post('/users', { ...formData, branchId: formData.branchId || null });
      setFeedback({ type: 'success', message: t('users.officerCreatedSuccess') });
      setCreateOpen(false);
      setFormData(EMPTY_FORM);
      loadData(undefined, true);
    } catch (err: any) {
      setFeedback({ type: 'error', message: err.message || t('users.failedToCreateUser') });
    } finally {
      setSubmitting(false);
    }
  };

  const handleToggleStatus = async (user: User) => {
    const next = user.status === 'ACTIVE' ? 'LOCKED' : 'ACTIVE';
    setUpdatedNoticeName(null);
    try {
      await api.patch(`/users/${user.id}/status`, { status: next });
      setFeedback({
        type: 'success',
        message: t('users.accountStatusUpdated', {
          username: user.username,
          status: t(`common.status.${next}`, undefined, next),
        }),
      });
      loadData();
    } catch (err: any) {
      setFeedback({ type: 'error', message: err.message || t('users.failedToUpdateStatus') });
    }
  };

  const handleResetPassword = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!resetUser) return;
    setSubmitting(true);
    setUpdatedNoticeName(null);
    try {
      await api.patch(`/users/${resetUser.id}/reset-password`, { newPassword });
      setFeedback({
        type: 'success',
        message: t('users.passwordResetSuccess', { username: resetUser.username }),
      });
      setResetUser(null);
      setNewPassword('');
    } catch (err: any) {
      setFeedback({ type: 'error', message: err.message || t('users.failedToResetPassword') });
    } finally {
      setSubmitting(false);
    }
  };

  const hasFilters = !!(search || selectedRole || selectedBranch || selectedStatus);
  const resetFilters = () => {
    setSearch('');
    setSelectedRole('');
    setSelectedBranch('');
    setSelectedStatus('');
    resetPagination();
    if (!selectedRole && !selectedBranch && !selectedStatus) {
      loadData('');
    }
  };

  /* ── Render ───────────────────────────────────────────────────── */
  return (
    <PageScrollContainer spacing="normal">
      {/* ── Page Header ────────────────────────────────────────────── */}
      <ResponsiveHeader
        breadcrumb={
          <>
            <span className="text-primary-600 dark:text-primary-400">
              {t('users.breadcrumbAdmin')}
            </span>
            <span>/</span>
            <span>{t('users.breadcrumbOfficers')}</span>
          </>
        }
        icon={<Users2 className="w-5 h-5 sm:w-6 sm:h-6" />}
        title={t('users.pageTitle')}
        actions={
          <div className="flex items-center gap-2 flex-wrap">
            <Link href="/dashboard/maintainer">
              <Button
                variant="outline"
                size="sm"
                icon={<UserCheck className="w-4 h-4 text-primary-600 dark:text-primary-400" />}
              >
                {t('users.maintainerDesk')}
              </Button>
            </Link>
            <Button
              variant="primary"
              size="sm"
              icon={<UserPlus className="w-4 h-4" />}
              onClick={() => {
                setFeedback(null);
                setUpdatedNoticeName(null);
                setCreateOpen(true);
              }}
            >
              {t('users.registerNewOfficer')}
            </Button>
          </div>
        }
      />

      {/* ── Feedback Message ───────────────────────────────────────── */}
      {(feedback || updatedNoticeName) && (
        <AlertBanner
          type={feedback ? feedback.type : 'success'}
          message={
            feedback
              ? feedback.message
              : t('users.officerUpdatedSuccess', { name: updatedNoticeName || '' })
          }
          onClose={() => {
            setFeedback(null);
            setUpdatedNoticeName(null);
          }}
        />
      )}

      {/* ── Officers Directory Card (Toolbar + Table + Pagination) ─── */}
      <ResponsiveCard
        padding="none"
        className="rounded-xl shadow-none"
        title={
          <div className="flex items-center gap-2.5 flex-wrap">
            <Users2 className="w-4 h-4 text-primary-600 dark:text-primary-400 shrink-0" />
            <span className="text-base sm:text-[17px] font-semibold text-slate-900 dark:text-white">
              {t('users.directoryTitle')}
            </span>
            <span className="text-slate-300 dark:text-slate-600 font-normal" aria-hidden="true">
              |
            </span>
            <span className="text-xs font-semibold px-2.5 py-0.5 rounded-md bg-primary-50 dark:bg-primary-950/60 text-primary-700 dark:text-primary-300 border border-primary-200 dark:border-primary-800 tabular-nums">
              {t('users.totalAccounts', {
                count:
                  totalAccounts !== null
                    ? formatNumber(totalAccounts)
                    : loading
                      ? '…'
                      : formatNumber(users.length),
              })}
            </span>
          </div>
        }
        action={
          hasFilters ? (
            <span className="text-xs text-primary-700 dark:text-primary-300 font-medium bg-primary-50 dark:bg-primary-950/60 px-2.5 py-1 rounded-md border border-primary-200 dark:border-primary-800">
              {t('users.filteredRecords')}
            </span>
          ) : null
        }
        footerClassName="p-0 border-t-0 bg-transparent"
        footer={
          !loading && users.length > 0 ? (
            <Pagination
              currentPage={pagination.page}
              totalItems={pagination.total}
              pageSize={pagination.pageSize}
              onPageChange={pagination.goTo}
              onPageSizeChange={pagination.setPageSize}
              pageSizeOptions={[5, 8, 15, 25, 50]}
              itemLabel={t('users.itemLabelOfficers')}
              disabled={loading}
            />
          ) : undefined
        }
      >
        {/* ── Search & Filter Toolbar ────────────────────────────────── */}
        <div className="px-4 sm:px-6 py-3 border-b border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-900/40">
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
            {/* Search Bar */}
            <form
              onSubmit={(e) => {
                e.preventDefault();
                loadData();
              }}
              className="flex-1 max-w-md flex items-center gap-2"
            >
              <div className="relative w-full">
                <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                <input
                  type="text"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  aria-label={t('users.searchAriaLabel')}
                  placeholder={t('users.searchPlaceholder')}
                  className="w-full h-9 pl-9 pr-8 text-sm rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-primary-500/30 focus:border-primary-500 transition-colors"
                />
                {search && (
                  <button
                    type="button"
                    aria-label={t('common.clearSearch')}
                    onClick={() => {
                      setSearch('');
                      loadData('');
                    }}
                    className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 focus:outline-none focus:ring-2 focus:ring-primary-500/40 rounded"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>
              <Button
                type="submit"
                variant="primary"
                size="sm"
                className="h-9 px-3.5 text-xs shrink-0"
              >
                {t('common.search')}
              </Button>
            </form>

            {/* Filter Controls */}
            <div className="flex items-center gap-2 flex-wrap">
              {/* Role Filter */}
              <select
                aria-label={t('users.filterByRole')}
                value={selectedRole}
                onChange={(e) => setSelectedRole(e.target.value)}
                className="h-9 text-xs sm:text-[13px] px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-800 dark:text-slate-200 focus:outline-none focus:ring-2 focus:ring-primary-500/30 focus:border-primary-500 font-medium"
              >
                <option value="">{t('users.allRoles')}</option>
                {SYSTEM_ROLE_KEYS.filter((r) => r !== 'ANONYMOUS').map((r) => (
                  <option key={r} value={r}>
                    {getShortRole(r)}
                  </option>
                ))}
              </select>

              {/* Branch Filter */}
              <select
                aria-label={t('users.filterByBranch')}
                value={selectedBranch}
                onChange={(e) => setSelectedBranch(e.target.value)}
                className="h-9 text-xs sm:text-[13px] px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-800 dark:text-slate-200 focus:outline-none focus:ring-2 focus:ring-primary-500/30 focus:border-primary-500 font-medium max-w-[210px] truncate"
              >
                <option value="">{t('users.allBranches')}</option>
                {branches.map((b) => (
                  <option key={b.id} value={b.id}>
                    {localizeField(b.name, b.nameSinhala)}
                  </option>
                ))}
              </select>

              {/* Status Filter */}
              <select
                aria-label={t('users.filterByStatus')}
                value={selectedStatus}
                onChange={(e) => setSelectedStatus(e.target.value)}
                className="h-9 text-xs sm:text-[13px] px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-800 dark:text-slate-200 focus:outline-none focus:ring-2 focus:ring-primary-500/30 focus:border-primary-500 font-medium"
              >
                <option value="">{t('users.allStatuses')}</option>
                <option value="ACTIVE">{t('common.status.ACTIVE')}</option>
                <option value="LOCKED">{t('common.status.LOCKED')}</option>
                <option value="BANNED">{t('common.status.BANNED')}</option>
              </select>

              {/* Reset Filters Button */}
              {hasFilters && (
                <button
                  type="button"
                  onClick={resetFilters}
                  className="h-9 px-3 inline-flex items-center gap-1.5 text-xs font-medium text-rose-700 dark:text-rose-300 bg-white dark:bg-slate-900 border border-rose-200 dark:border-rose-900/60 hover:bg-rose-50 dark:hover:bg-rose-950/40 rounded-lg transition-colors focus:outline-none focus:ring-2 focus:ring-rose-500/30"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  <span>{t('common.reset')}</span>
                </button>
              )}
            </div>
          </div>
        </div>

        {loading ? (
          <div className="p-4 sm:p-6">
            <TableSkeleton rows={8} cols={5} />
          </div>
        ) : (
          <ResponsiveTable
            minWidthClass="min-w-[760px]"
            showScrollShadows
            empty={users.length === 0}
            emptyMessage={t('users.emptyMessage')}
          >
            <table className="w-full text-left text-sm">
              <thead className="sticky top-0 bg-slate-50 dark:bg-slate-800/80 z-10 border-b border-slate-200 dark:border-slate-800">
                <tr>
                  <th className="py-3 px-4 sm:px-5 text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                    {t('users.colOfficerCode')}
                  </th>
                  <th className="py-3 px-4 sm:px-5 text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                    {t('users.colDesignationBranch')}
                  </th>
                  <th className="py-3 px-4 sm:px-5 text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                    {t('users.colSystemRole')}
                  </th>
                  <th className="py-3 px-4 sm:px-5 text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                    {t('common.status')}
                  </th>
                  <th className="py-3 px-4 sm:px-5 text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400 text-right">
                    {t('common.actions')}
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200/70 dark:divide-slate-800">
                {pagination.pageItems.map((u) => {
                  const displayName =
                    localizeField(u.officer?.fullName, u.officer?.fullNameSinhala) || u.username;
                  return (
                    <tr
                      key={u.id}
                      className="hover:bg-slate-50 dark:hover:bg-slate-800/40 transition-colors"
                    >
                      {/* Officer name + code */}
                      <td className="py-3.5 px-4 sm:px-5 align-top">
                        <div className="flex items-center gap-2 flex-wrap">
                          <span className="font-semibold text-slate-900 dark:text-white leading-snug break-words">
                            {displayName}
                          </span>
                          {u.officer?.officerCode && (
                            <span className="text-[11px] font-mono font-medium px-1.5 py-0.5 rounded bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 border border-slate-200 dark:border-slate-700 shrink-0">
                              {u.officer.officerCode}
                            </span>
                          )}
                        </div>
                      </td>

                      {/* Designation + branch */}
                      <td className="py-3.5 px-4 sm:px-5 align-top">
                        <div className="text-slate-800 dark:text-slate-200 font-medium leading-snug break-words">
                          {getLocalizedDesignation(u.officer?.designation)}
                        </div>
                        <div className="text-xs text-slate-500 dark:text-slate-400 flex items-center gap-1.5 mt-0.5">
                          <Building2 className="w-3.5 h-3.5 shrink-0 text-slate-400" />
                          <span className="break-words">
                            {getLocalizedBranch(u.officer?.branch)}
                          </span>
                        </div>
                      </td>

                      {/* Role */}
                      <td className="py-3.5 px-4 sm:px-5 align-middle">
                        <RoleBadge role={u.role} showSinhala={false} label={getShortRole(u.role)} />
                      </td>

                      {/* Status */}
                      <td className="py-3.5 px-4 sm:px-5 align-middle">
                        <StatusBadge status={u.status} />
                      </td>

                      {/* Actions */}
                      <td className="py-3.5 px-4 sm:px-5 align-middle">
                        <div className="flex items-center justify-end gap-1.5">
                          {/* View Officer CV / Profile */}
                          <IconBtn
                            onClick={() => setViewUser(u)}
                            title={t('users.viewProfileTooltip')}
                            className="text-primary-600 dark:text-primary-400 border-slate-200 dark:border-slate-700 hover:bg-primary-50 dark:hover:bg-primary-950/40 hover:border-primary-200 dark:hover:border-primary-800"
                          >
                            <Eye className="w-3.5 h-3.5" />
                          </IconBtn>

                          {/* Edit Officer Profile Page */}
                          <Link
                            href={`/dashboard/users/${u.id}/edit`}
                            title={t('users.editProfileTooltip')}
                            aria-label={t('users.editOfficerAria', { name: displayName })}
                            className="p-2 rounded-lg border text-xs transition-colors inline-flex items-center justify-center focus:outline-none focus:ring-2 focus:ring-primary-500/40 text-indigo-600 dark:text-indigo-400 border-slate-200 dark:border-slate-700 hover:bg-indigo-50 dark:hover:bg-indigo-950/40 hover:border-indigo-200 dark:hover:border-indigo-800"
                          >
                            <Edit2 className="w-3.5 h-3.5" />
                          </Link>

                          <IconBtn
                            onClick={() => handleToggleStatus(u)}
                            title={
                              u.status === 'ACTIVE'
                                ? t('users.lockAccount')
                                : t('users.unlockAccount')
                            }
                            className={
                              u.status === 'ACTIVE'
                                ? 'text-amber-600 dark:text-amber-400 border-slate-200 dark:border-slate-700 hover:bg-amber-50 dark:hover:bg-amber-950/40 hover:border-amber-200 dark:hover:border-amber-800'
                                : 'text-emerald-600 dark:text-emerald-400 border-slate-200 dark:border-slate-700 hover:bg-emerald-50 dark:hover:bg-emerald-950/40 hover:border-emerald-200 dark:hover:border-emerald-800'
                            }
                          >
                            {u.status === 'ACTIVE' ? (
                              <Lock className="w-3.5 h-3.5" />
                            ) : (
                              <Unlock className="w-3.5 h-3.5" />
                            )}
                          </IconBtn>

                          <IconBtn
                            onClick={() => {
                              setResetUser(u);
                              setNewPassword('');
                            }}
                            title={t('users.resetPassword')}
                            className="text-slate-600 dark:text-slate-300 border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800"
                          >
                            <KeyRound className="w-3.5 h-3.5" />
                          </IconBtn>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </ResponsiveTable>
        )}
      </ResponsiveCard>

      {/* ── Officer Personnel Dossier / CV Modal ─────────────────── */}
      <Modal
        open={!!viewUser}
        onClose={() => setViewUser(null)}
        title={t('users.dossierModalTitle')}
        icon={<IdCard className="w-4 h-4 text-primary-600 dark:text-primary-400" />}
        maxWidth="max-w-2xl"
      >
        {viewUser && (() => {
          const primaryName =
            localizeField(viewUser.officer?.fullName, viewUser.officer?.fullNameSinhala) ||
            viewUser.username;
          const secondaryName =
            language === 'si'
              ? viewUser.officer?.fullName
              : viewUser.officer?.fullNameSinhala;
          const primaryBranch = getLocalizedBranch(viewUser.officer?.branch);
          const secondaryBranch =
            language === 'si'
              ? viewUser.officer?.branch?.name
              : viewUser.officer?.branch?.nameSinhala;
          const approvalCode = viewUser.approvalStatus || 'APPROVED';

          return (
            <div className="space-y-4">
              {/* ── Officer Identity Summary ─────────────────────────── */}
              <div className="p-4 rounded-lg bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-800 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3.5">
                <div className="flex items-start gap-3.5 min-w-0">
                  <div className="w-11 h-11 rounded-lg bg-primary-600 text-white font-semibold text-sm flex items-center justify-center shrink-0">
                    {(viewUser.officer?.fullName || viewUser.username)
                      .split(' ')
                      .map((n: string) => n[0])
                      .filter(Boolean)
                      .slice(0, 2)
                      .join('')
                      .toUpperCase()}
                  </div>
                  <div className="min-w-0">
                    <div className="flex items-center gap-2 flex-wrap">
                      <h3 className="text-base font-semibold text-slate-900 dark:text-white leading-snug break-words">
                        {primaryName}
                      </h3>
                      {viewUser.officer?.officerCode && (
                        <span className="text-xs font-mono font-medium px-2 py-0.5 rounded bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-300 border border-slate-200 dark:border-slate-700">
                          {viewUser.officer.officerCode}
                        </span>
                      )}
                    </div>

                    {secondaryName && secondaryName !== primaryName && (
                      <div className="text-xs text-slate-500 dark:text-slate-400 mt-0.5 leading-relaxed break-words">
                        {secondaryName}
                      </div>
                    )}

                    <div className="text-xs text-slate-600 dark:text-slate-300 font-medium mt-1">
                      {getLocalizedDesignation(viewUser.officer?.designation)}
                    </div>
                  </div>
                </div>

                {/* Status and Role badges */}
                <div className="flex sm:flex-col items-start sm:items-end gap-1.5 shrink-0">
                  <RoleBadge
                    role={viewUser.role}
                    showSinhala={false}
                    label={getShortRole(viewUser.role)}
                  />
                  <StatusBadge status={viewUser.status} />
                </div>
              </div>

              {/* ── Operational Duties Notice if assigned ────────────── */}
              {viewUser.dutyAssignments && viewUser.dutyAssignments.length > 0 && (
                <div className="p-3 rounded-lg bg-amber-50/70 border border-amber-200 dark:bg-amber-950/30 dark:border-amber-800/70 flex items-start gap-2.5">
                  <ShieldCheck className="w-4 h-4 text-amber-600 dark:text-amber-400 shrink-0 mt-0.5" />
                  <div className="text-xs space-y-1.5">
                    <div className="font-semibold text-amber-900 dark:text-amber-200">
                      {t('users.specialDutyAssigned')}
                    </div>
                    <div className="flex items-center gap-1.5 flex-wrap">
                      {viewUser.dutyAssignments.map((d: any) => (
                        <span
                          key={d.dutyCode}
                          className="px-2 py-0.5 rounded-md text-xs font-medium bg-white dark:bg-slate-900 text-amber-800 dark:text-amber-200 border border-amber-200 dark:border-amber-800"
                        >
                          {getLocalizedDutyLabel(d)}
                        </span>
                      ))}
                    </div>
                  </div>
                </div>
              )}

              {/* ── Details Grid ─────────────────────────────────────── */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                {/* Deployment & Designation */}
                <div className="p-3.5 rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 space-y-2.5">
                  <div className="text-xs font-semibold text-slate-700 dark:text-slate-300 flex items-center gap-1.5 pb-2 border-b border-slate-100 dark:border-slate-800">
                    <Briefcase className="w-3.5 h-3.5 text-primary-600 dark:text-primary-400" />
                    <span>{t('users.deploymentSection')}</span>
                  </div>
                  <div className="space-y-2 text-xs">
                    <div>
                      <span className="text-slate-500 dark:text-slate-400 block">
                        {t('users.assignedBranch')}
                      </span>
                      <span className="font-medium text-slate-900 dark:text-slate-100 leading-relaxed">
                        {primaryBranch}
                      </span>
                      {secondaryBranch && secondaryBranch !== primaryBranch && (
                        <span className="text-[11px] text-slate-500 dark:text-slate-400 block leading-relaxed">
                          {secondaryBranch}
                        </span>
                      )}
                    </div>
                    <div>
                      <span className="text-slate-500 dark:text-slate-400 block">
                        {t('users.officialTitle')}
                      </span>
                      <span className="font-medium text-slate-900 dark:text-slate-100 leading-relaxed">
                        {viewUser.officer?.designation || t('common.unassigned')}
                      </span>
                    </div>
                    <div>
                      <span className="text-slate-500 dark:text-slate-400 block">
                        {t('users.systemRoleLevel')}
                      </span>
                      <span className="font-medium text-slate-900 dark:text-slate-100">
                        {getShortRole(viewUser.role)} ({viewUser.role})
                      </span>
                    </div>
                  </div>
                </div>

                {/* Contact & Identifiers */}
                <div className="p-3.5 rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 space-y-2.5">
                  <div className="text-xs font-semibold text-slate-700 dark:text-slate-300 flex items-center gap-1.5 pb-2 border-b border-slate-100 dark:border-slate-800">
                    <Mail className="w-3.5 h-3.5 text-primary-600 dark:text-primary-400" />
                    <span>{t('users.contactIdentifiersSection')}</span>
                  </div>
                  <div className="space-y-2 text-xs">
                    <div>
                      <span className="text-slate-500 dark:text-slate-400 block">
                        {t('users.officialEmail')}
                      </span>
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-medium text-slate-900 dark:text-slate-100 break-all">
                          {viewUser.officer?.email || viewUser.username}
                        </span>
                        <button
                          type="button"
                          aria-label={t('users.copyEmail')}
                          onClick={() =>
                            copyToClipboard(viewUser.officer?.email || viewUser.username, 'email')
                          }
                          className="p-1 text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 rounded focus:outline-none focus:ring-2 focus:ring-primary-500/40 shrink-0"
                          title={t('users.copyEmail')}
                        >
                          {copiedField === 'email' ? (
                            <Check className="w-3.5 h-3.5 text-emerald-600" />
                          ) : (
                            <Copy className="w-3.5 h-3.5" />
                          )}
                        </button>
                      </div>
                    </div>

                    <div>
                      <span className="text-slate-500 dark:text-slate-400 block">
                        {t('users.officialPhone')}
                      </span>
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-medium text-slate-900 dark:text-slate-100">
                          {viewUser.officer?.phone || t('users.notRecorded')}
                        </span>
                        {viewUser.officer?.phone && (
                          <button
                            type="button"
                            aria-label={t('users.copyPhone')}
                            onClick={() => copyToClipboard(viewUser.officer.phone, 'phone')}
                            className="p-1 text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 rounded focus:outline-none focus:ring-2 focus:ring-primary-500/40 shrink-0"
                            title={t('users.copyPhone')}
                          >
                            {copiedField === 'phone' ? (
                              <Check className="w-3.5 h-3.5 text-emerald-600" />
                            ) : (
                              <Copy className="w-3.5 h-3.5" />
                            )}
                          </button>
                        )}
                      </div>
                    </div>

                    <div>
                      <span className="text-slate-500 dark:text-slate-400 block">
                        {t('users.systemUsername')}
                      </span>
                      <span className="font-mono text-slate-700 dark:text-slate-300 text-xs">
                        @{viewUser.username}
                      </span>
                    </div>
                  </div>
                </div>
              </div>

              {/* Governance & Audit Record */}
              <div className="px-3.5 py-2.5 rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900/50 text-xs flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-2">
                  <Calendar className="w-3.5 h-3.5 text-slate-400" />
                  <span className="text-slate-500 dark:text-slate-400">
                    {t('users.registeredLabel')}{' '}
                    <strong className="font-semibold text-slate-800 dark:text-slate-200">
                      {formatDate(viewUser.createdAt)}
                    </strong>
                  </span>
                </div>

                <div className="flex items-center gap-2">
                  <Shield className="w-3.5 h-3.5 text-slate-400" />
                  <span className="text-slate-500 dark:text-slate-400">
                    {t('users.maintainerApprovalLabel')}{' '}
                    <strong className="font-semibold text-emerald-700 dark:text-emerald-400">
                      {t(`common.status.${approvalCode}`, undefined, approvalCode)}
                    </strong>
                  </span>
                </div>
              </div>

              {/* Modal Actions */}
              <div className="pt-3 border-t border-slate-200 dark:border-slate-800 flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2 flex-wrap">
                  <Link href={`/dashboard/users/${viewUser.id}/edit`}>
                    <Button
                      variant="outline"
                      size="sm"
                      icon={<Edit2 className="w-3.5 h-3.5 text-indigo-600 dark:text-indigo-400" />}
                    >
                      {t('users.editOfficerBtn')}
                    </Button>
                  </Link>

                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => {
                      handleToggleStatus(viewUser);
                      setViewUser((prev: any) =>
                        prev
                          ? { ...prev, status: prev.status === 'ACTIVE' ? 'LOCKED' : 'ACTIVE' }
                          : null
                      );
                    }}
                    icon={
                      viewUser.status === 'ACTIVE' ? (
                        <Lock className="w-3.5 h-3.5 text-amber-600" />
                      ) : (
                        <Unlock className="w-3.5 h-3.5 text-emerald-600" />
                      )
                    }
                  >
                    {viewUser.status === 'ACTIVE'
                      ? t('users.lockAccount')
                      : t('users.unlockAccount')}
                  </Button>

                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => {
                      const target = viewUser;
                      setViewUser(null);
                      setResetUser(target);
                      setNewPassword('');
                    }}
                    icon={<KeyRound className="w-3.5 h-3.5" />}
                  >
                    {t('users.resetPassword')}
                  </Button>
                </div>

                <Button variant="primary" size="sm" onClick={() => setViewUser(null)}>
                  {t('users.closeDossier')}
                </Button>
              </div>
            </div>
          );
        })()}
      </Modal>

      {/* ── Register New Officer Modal ─────────────────────────────── */}
      <Modal
        open={createOpen}
        onClose={() => setCreateOpen(false)}
        title={t('users.createModalTitle')}
        icon={<UserPlus className="w-4 h-4" />}
        maxWidth="max-w-2xl"
      >
        <ResponsiveForm
          columns={2}
          onSubmit={handleCreateSubmit}
          actions={
            <>
              <Button
                type="button"
                variant="ghost"
                size="sm"
                onClick={() => setCreateOpen(false)}
              >
                {t('common.cancel')}
              </Button>
              <LoadingButton
                type="submit"
                variant="primary"
                size="sm"
                loading={submitting}
                loadingText={t('users.registering')}
                icon={<UserPlus className="w-4 h-4" />}
              >
                {t('users.registerOfficerBtn')}
              </LoadingButton>
            </>
          }
        >
          <div className="col-span-full pb-1.5 border-b border-slate-200 dark:border-slate-800">
            <h4 className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
              {t('users.sectionCredentialsRole')}
            </h4>
          </div>
          <Field label={t('users.fieldUsername')} required>
            <input
              type="text"
              required
              placeholder={t('users.placeholderUsername')}
              className={inputCls}
              value={formData.username}
              onChange={(e) => setFormData({ ...formData, username: e.target.value })}
            />
          </Field>
          <Field label={t('users.fieldInitialPassword')} required>
            <input
              type="password"
              required
              placeholder={t('users.placeholderMinPassword')}
              className={inputCls}
              value={formData.password}
              onChange={(e) => setFormData({ ...formData, password: e.target.value })}
            />
          </Field>

          <Field label={t('users.colSystemRole')} required>
            <select
              className={inputCls}
              value={formData.role}
              onChange={(e) =>
                setFormData({ ...formData, role: e.target.value as SystemRole })
              }
            >
              {(availableRoles.length > 0
                ? availableRoles
                : Object.keys(SYSTEM_ROLES_META).map((r) => ({
                    role: r,
                    labelEn: SYSTEM_ROLES_META[r as SystemRole].label,
                    labelSinhala: SYSTEM_ROLES_META[r as SystemRole].labelSinhala,
                  }))
              ).map((r) => (
                <option key={r.role} value={r.role}>
                  {getFullRoleOptionLabel(r)}
                </option>
              ))}
            </select>
          </Field>
          <Field label={t('users.fieldOfficerCode')} required>
            <input
              type="text"
              required
              placeholder={t('users.placeholderOfficerCode')}
              className={`${inputCls} font-mono`}
              value={formData.officerCode}
              onChange={(e) =>
                setFormData({ ...formData, officerCode: e.target.value.toUpperCase() })
              }
            />
          </Field>

          <div className="col-span-full pt-2 pb-1.5 border-b border-slate-200 dark:border-slate-800">
            <h4 className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
              {t('users.sectionIdentityBranch')}
            </h4>
          </div>
          <Field label={t('users.fieldFullNameEn')} required>
            <input
              type="text"
              required
              placeholder={t('users.placeholderFullNameEn')}
              className={inputCls}
              value={formData.fullName}
              onChange={(e) => setFormData({ ...formData, fullName: e.target.value })}
            />
          </Field>
          <Field label={t('users.fieldFullNameSi')}>
            <input
              type="text"
              placeholder={t('users.placeholderFullNameSi')}
              className={inputCls}
              value={formData.fullNameSinhala}
              onChange={(e) =>
                setFormData({ ...formData, fullNameSinhala: e.target.value })
              }
            />
          </Field>

          <Field label={t('common.designation')} required>
            <input
              type="text"
              required
              placeholder={t('users.placeholderDesignation')}
              className={inputCls}
              value={formData.designation}
              onChange={(e) => setFormData({ ...formData, designation: e.target.value })}
            />
          </Field>
          <Field label={t('users.assignedBranch')}>
            <select
              className={inputCls}
              value={formData.branchId}
              onChange={(e) => setFormData({ ...formData, branchId: e.target.value })}
            >
              <option value="">{t('users.noSpecificBranch')}</option>
              {branches.map((b) => (
                <option key={b.id} value={b.id}>
                  {localizeField(b.name, b.nameSinhala)}
                </option>
              ))}
            </select>
          </Field>

          <div className="col-span-full pt-2 pb-1.5 border-b border-slate-200 dark:border-slate-800">
            <h4 className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
              {t('users.sectionContactInfo')}
            </h4>
          </div>
          <Field label={t('users.officialPhone')}>
            <input
              type="text"
              placeholder={t('users.placeholderPhone')}
              className={inputCls}
              value={formData.phone}
              onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
            />
          </Field>
          <Field label={t('users.officialEmail')}>
            <input
              type="email"
              placeholder={t('users.placeholderEmail')}
              className={inputCls}
              value={formData.email}
              onChange={(e) => setFormData({ ...formData, email: e.target.value })}
            />
          </Field>
        </ResponsiveForm>
      </Modal>

      {/* ── Reset Password Modal ───────────────────────────────────── */}
      <Modal
        open={!!resetUser}
        onClose={() => setResetUser(null)}
        title={t('users.resetModalTitle')}
        icon={<KeyRound className="w-4 h-4" />}
        maxWidth="max-w-md"
      >
        {resetUser && (() => {
          const resetOfficerName = localizeField(
            resetUser.officer?.fullName,
            resetUser.officer?.fullNameSinhala
          );
          const accountDisplay = `@${resetUser.username}${
            resetOfficerName ? ` (${resetOfficerName})` : ''
          }`;

          return (
            <ResponsiveForm
              columns={1}
              onSubmit={handleResetPassword}
              actions={
                <>
                  <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    onClick={() => setResetUser(null)}
                  >
                    {t('common.cancel')}
                  </Button>
                  <LoadingButton
                    type="submit"
                    size="sm"
                    loading={submitting}
                    loadingText={t('users.resetting')}
                    className="bg-amber-600 hover:bg-amber-700 text-white border-transparent"
                  >
                    {t('users.confirmResetBtn')}
                  </LoadingButton>
                </>
              }
            >
              <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
                {t('users.resetModalPrompt', { account: accountDisplay })}
              </p>

              <Field label={t('users.fieldNewPassword')} required>
                <input
                  type="password"
                  required
                  placeholder={t('users.placeholderMinPassword')}
                  className={inputCls}
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                />
              </Field>
            </ResponsiveForm>
          );
        })()}
      </Modal>
    </PageScrollContainer>
  );
}
