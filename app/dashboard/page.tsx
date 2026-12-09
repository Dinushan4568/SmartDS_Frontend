'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { api } from '../../lib/api';
import { RoleBadge } from '../../components/RoleBadge';
import { SYSTEM_ROLES_META } from '../../lib/constants';
import { Button } from '@/components/ui/Button';
import { LoadingButton } from '@/components/common/LoadingButton';
import {
  DashboardWidgetSkeleton,
  TableSkeleton,
} from '@/components/common/skeletons';
import {
  ResponsiveHeader,
  ResponsiveSection,
  ResponsiveGrid,
  ResponsiveCard,
  ResponsiveTable,
} from '@/components/responsive';
import { PageScrollContainer } from '@/components/common/scroll';
import { useLanguage } from '@/hooks/useLanguage';
import {
  Users,
  Building2,
  ShieldCheck,
  Activity,
  CheckCircle2,
  ArrowRight,
  UserPlus,
  RefreshCw,
  Clock,
  Laptop2,
  Sparkles,
  Package,
  CalendarDays,
  Mail,
  UserCog,
  AlertTriangle,
  ChevronRight,
  FileSpreadsheet,
  CheckSquare,
} from 'lucide-react';

export default function DashboardOverviewPage() {
  const { language, t, formatDateTime, formatNumber, formatRelativeTime, localizeField } =
    useLanguage();
  const [user, setUser] = useState<any>(null);
  const [stats, setStats] = useState({
    totalUsers: 0,
    totalBranches: 0,
    activeOfficers: 0,
    totalRoles: 10,
  });
  const [metrics, setMetrics] = useState<any>(null);
  const [auditLogs, setAuditLogs] = useState<any[]>([]);
  const [specialDutyHolders, setSpecialDutyHolders] = useState<{
    storekeeper?: any;
    leaveClerk?: any;
    mailClerk?: any;
  }>({});
  const [loading, setLoading] = useState(true);

  const loadDashboardData = async () => {
    setLoading(true);
    try {
      const currentUser = api.getUser();
      setUser(currentUser);

      const role = currentUser?.role;
      const canReadUsers = ['ADMIN', 'DEV', 'STAFF_OFFICER', 'SECTION_HEAD'].includes(role);
      const canReadAudit = ['ADMIN', 'DEV', 'STAFF_OFFICER'].includes(role);
      const canReadDuties = ['ADMIN', 'DEV', 'STAFF_OFFICER'].includes(role);

      const [usersRes, branchesRes, auditRes, metricsRes, dutiesRes] = await Promise.all([
        api
          .get<any>(canReadUsers ? '/users?limit=100' : '/users/directory?limit=100')
          .catch(() => ({ data: [] })),
        api.get<any>('/branches').catch(() => ({ data: [] })),
        canReadAudit
          ? api.get<any>('/audit?limit=6').catch(() => ({ data: [] }))
          : Promise.resolve({ data: [] }),
        api.get<any>('/duties/dashboard-metrics').catch(() => ({ data: null })),
        canReadDuties
          ? api.get<any>('/duties/assignments').catch(() => ({ data: [] }))
          : Promise.resolve({ data: [] }),
      ]);

      const usersList = usersRes.data || [];
      const branchesList = branchesRes.data || [];
      const dutiesList = dutiesRes.data || [];

      setStats({
        totalUsers: usersList.length,
        totalBranches: branchesList.length,
        activeOfficers: usersList.filter((u: any) => u.officer).length,
        totalRoles: 10,
      });

      setMetrics(metricsRes.data || null);
      setAuditLogs(auditRes.data || []);

      // Extract current holders of the 3 special duties
      const sk = dutiesList.find(
        (u: any) =>
          u.dutyAssignments?.some((d: any) => d.dutyCode === 'STOREKEEPER') ||
          u.primaryDuty?.dutyCode === 'STOREKEEPER'
      );
      const lc = dutiesList.find(
        (u: any) =>
          u.dutyAssignments?.some((d: any) => d.dutyCode === 'LEAVE_CLERK') ||
          u.primaryDuty?.dutyCode === 'LEAVE_CLERK'
      );
      const mc = dutiesList.find(
        (u: any) =>
          u.dutyAssignments?.some((d: any) => d.dutyCode === 'MAIL_CLERK') ||
          u.primaryDuty?.dutyCode === 'MAIL_CLERK'
      );

      setSpecialDutyHolders({
        storekeeper: sk,
        leaveClerk: lc,
        mailClerk: mc,
      });
    } catch (err) {
      console.error('Failed to load dashboard data', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadDashboardData();
  }, []);

  const isAdminOrDev = user?.role === 'ADMIN' || user?.role === 'DEV';
  const canReadAudit = ['ADMIN', 'DEV', 'STAFF_OFFICER'].includes(user?.role);
  const assignedDuty = user?.primaryDuty;
  const isSpecialDutyUser =
    !isAdminOrDev &&
    assignedDuty &&
    ['STOREKEEPER', 'LEAVE_CLERK', 'MAIL_CLERK'].includes(assignedDuty.dutyCode);

  const userDisplayName =
    localizeField(user?.officer?.fullName, user?.officer?.fullNameSinhala) ||
    user?.username ||
    t('common.officer');
  const userDesignation =
    user?.officer?.designation || t('dashboard.defaultDesignation');
  const userBranchName =
    localizeField(user?.officer?.branch?.name, user?.officer?.branch?.nameSinhala) ||
    t('dashboard.defaultBranch');
  const assignedDutyLabel = assignedDuty
    ? language === 'si'
      ? assignedDuty.titleSinhala?.trim() ||
        t(`common.duties.${assignedDuty.dutyCode}`, undefined, assignedDuty.title)
      : language === 'ta'
        ? t(`common.duties.${assignedDuty.dutyCode}`, undefined, assignedDuty.title)
        : assignedDuty.title
    : '';

  const formatInventoryHealth = (raw?: string | null) => {
    if (!raw) {
      return t('dashboard.storekeeper.optimalHealth', { percent: formatNumber(98) });
    }
    const match = raw.match(/^(\d+(?:\.\d+)?)%\s*Optimal$/i);
    if (match) {
      return t('dashboard.storekeeper.optimalHealth', { percent: match[1] });
    }
    return raw;
  };

  return (
    <PageScrollContainer spacing="normal">
      {/* ── Welcome Header ──────────────────────────────────────── */}
      <ResponsiveHeader
        breadcrumb={
          <>
            <span className="text-primary-600 dark:text-primary-400">
              {t('dashboard.breadcrumbOrg')}
            </span>
            <span>•</span>
            <span>{t('dashboard.breadcrumbDivision')}</span>
          </>
        }
        title={t('dashboard.welcomeTitle', { name: userDisplayName })}
        badge={
          <div className="flex items-center gap-1.5 flex-wrap">
            {user?.role && <RoleBadge role={user.role} showSinhala />}
            {/* Show Special Duty badge ONLY if employee has an active assigned duty */}
            {isSpecialDutyUser && (
              <span
                className={`px-2.5 py-0.5 text-xs font-semibold rounded-full border flex items-center gap-1 ${
                  assignedDuty.dutyCode === 'STOREKEEPER'
                    ? 'bg-purple-50 text-purple-700 border-purple-200 dark:bg-purple-950/50 dark:text-purple-300 dark:border-purple-800'
                    : assignedDuty.dutyCode === 'MAIL_CLERK'
                    ? 'bg-amber-50 text-amber-700 border-amber-200 dark:bg-amber-950/50 dark:text-amber-300 dark:border-amber-800'
                    : 'bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-950/50 dark:text-emerald-300 dark:border-emerald-800'
                }`}
              >
                <Sparkles className="w-3 h-3 text-current" />
                <span>{t('dashboard.dutyBadge', { title: assignedDutyLabel })}</span>
                {language === 'en' &&
                  assignedDuty.titleSinhala &&
                  assignedDuty.titleSinhala !== assignedDutyLabel && (
                    <span className="opacity-80 font-normal">({assignedDuty.titleSinhala})</span>
                  )}
              </span>
            )}
          </div>
        }
        subtitle={`${userDesignation} • ${userBranchName}`}
        actions={
          <>
            <LoadingButton
              variant="outline"
              size="sm"
              icon={<RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />}
              onClick={loadDashboardData}
              loading={loading}
              loadingText={t('dashboard.refreshing')}
            >
              {t('common.refresh')}
            </LoadingButton>

            {isAdminOrDev && (
              <>
                <Link href="/dashboard/duties">
                  <Button variant="outline" size="sm" icon={<UserCog className="w-3.5 h-3.5" />}>
                    {t('dashboard.specialDutiesBtn')}
                  </Button>
                </Link>
                <Link href="/dashboard/users">
                  <Button variant="primary" size="sm" icon={<UserPlus className="w-3.5 h-3.5" />}>
                    {t('dashboard.manageOfficersBtn')}
                  </Button>
                </Link>
              </>
            )}

            {isSpecialDutyUser && assignedDuty?.dutyCode === 'STOREKEEPER' && (
              <Link href="/dashboard/inventory">
                <Button
                  variant="outline"
                  size="sm"
                  className="bg-purple-600 text-white hover:bg-purple-500 border-purple-600"
                  icon={<Package className="w-3.5 h-3.5" />}
                >
                  {t('dashboard.storeOperationsBtn')}
                </Button>
              </Link>
            )}

            {isSpecialDutyUser && assignedDuty?.dutyCode === 'MAIL_CLERK' && (
              <Link href="/dashboard/mail">
                <Button
                  variant="outline"
                  size="sm"
                  className="bg-amber-600 text-white hover:bg-amber-500 border-amber-600"
                  icon={<Mail className="w-3.5 h-3.5" />}
                >
                  {t('dashboard.postalRegistryBtn')}
                </Button>
              </Link>
            )}

            {isSpecialDutyUser && assignedDuty?.dutyCode === 'LEAVE_CLERK' && (
              <Link href="/dashboard/leaves/register">
                <Button
                  variant="outline"
                  size="sm"
                  className="bg-emerald-600 text-white hover:bg-emerald-500 border-emerald-600"
                  icon={<FileSpreadsheet className="w-3.5 h-3.5" />}
                >
                  {t('dashboard.annualRegisterBtn')}
                </Button>
              </Link>
            )}
          </>
        }
      />

      {/* ── STOREKEEPER SPECIALIZED VIEW (LIGHT PURPLE THEME) ──── */}
      {isSpecialDutyUser && assignedDuty?.dutyCode === 'STOREKEEPER' && (
        <div className="space-y-6">
          <ResponsiveSection spacing="tight">
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              <ResponsiveCard padding="normal">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider">
                    {t('dashboard.storekeeper.catalogItems')}
                  </span>
                  <div className="p-2 rounded-xl bg-purple-50 text-purple-600 dark:bg-purple-950/50 dark:text-purple-400">
                    <Package className="w-4 h-4" />
                  </div>
                </div>
                <div className="text-2xl font-extrabold text-slate-900 dark:text-white">
                  {formatNumber(metrics?.inventory?.totalCatalogItems ?? 142)}
                </div>
                <div className="mt-1 text-[11px] text-purple-600 dark:text-purple-400 font-medium">
                  {t('dashboard.storekeeper.catalogItemsSub')}
                </div>
              </ResponsiveCard>

              <ResponsiveCard padding="normal">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider">
                    {t('dashboard.storekeeper.lowStockAlerts')}
                  </span>
                  <div className="p-2 rounded-xl bg-amber-50 text-amber-600 dark:bg-amber-950/50 dark:text-amber-400">
                    <AlertTriangle className="w-4 h-4" />
                  </div>
                </div>
                <div className="text-2xl font-extrabold text-amber-600 dark:text-amber-400">
                  {formatNumber(metrics?.inventory?.lowStockAlerts ?? 4)}
                </div>
                <div className="mt-1 text-[11px] text-amber-600 font-medium">
                  {t('dashboard.storekeeper.lowStockAlertsSub')}
                </div>
              </ResponsiveCard>

              <ResponsiveCard padding="normal">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider">
                    {t('dashboard.storekeeper.pendingRequisitions')}
                  </span>
                  <div className="p-2 rounded-xl bg-purple-50 text-purple-600 dark:bg-purple-950/50 dark:text-purple-400">
                    <FileSpreadsheet className="w-4 h-4" />
                  </div>
                </div>
                <div className="text-2xl font-extrabold text-slate-900 dark:text-white">
                  {formatNumber(metrics?.inventory?.pendingRequisitions ?? 7)}
                </div>
                <div className="mt-1 text-[11px] text-purple-600 font-medium">
                  {t('dashboard.storekeeper.pendingRequisitionsSub')}
                </div>
              </ResponsiveCard>

              <ResponsiveCard padding="normal">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider">
                    {t('dashboard.storekeeper.storeHealth')}
                  </span>
                  <div className="p-2 rounded-xl bg-purple-50 text-purple-600 dark:bg-purple-950/50 dark:text-purple-400">
                    <CheckCircle2 className="w-4 h-4" />
                  </div>
                </div>
                <div className="text-2xl font-extrabold text-purple-600 dark:text-purple-400">
                  {formatInventoryHealth(metrics?.inventory?.inventoryHealth)}
                </div>
                <div className="mt-1 text-[11px] text-slate-500">
                  {t('dashboard.storekeeper.storeHealthSub')}
                </div>
              </ResponsiveCard>
            </div>
          </ResponsiveSection>

          {/* Quick Hub */}
          <ResponsiveCard
            title={t('dashboard.storekeeper.hubTitle')}
            subtitle={t('dashboard.storekeeper.hubSubtitle')}
            icon={<Package className="w-4 h-4 text-purple-600" />}
          >
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <Link
                href="/dashboard/inventory"
                className="p-4 rounded-xl border border-purple-200 dark:border-purple-850 hover:border-purple-500 transition-all group flex items-start gap-3.5 bg-purple-50/20"
              >
                <div className="p-2.5 rounded-lg bg-purple-50 text-purple-600 dark:bg-purple-950 dark:text-purple-400 shrink-0">
                  <Package className="w-5 h-5" />
                </div>
                <div>
                  <h4 className="text-sm font-bold text-slate-900 dark:text-white group-hover:text-purple-600 transition">
                    {t('dashboard.storekeeper.inventoryCardTitle')}
                  </h4>
                  <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                    {t('dashboard.storekeeper.inventoryCardDesc')}
                  </p>
                  <span className="mt-2.5 inline-flex items-center gap-1 text-xs font-semibold text-purple-600">
                    {t('dashboard.storekeeper.inventoryCardCta')} <ChevronRight className="w-3.5 h-3.5" />
                  </span>
                </div>
              </Link>

              <Link
                href="/dashboard/leaves"
                className="p-4 rounded-xl border border-emerald-200 dark:border-emerald-850 hover:border-emerald-500 transition-all group flex items-start gap-3.5 bg-emerald-50/20"
              >
                <div className="p-2.5 rounded-lg bg-emerald-50 text-emerald-600 dark:bg-emerald-950 dark:text-emerald-400 shrink-0">
                  <CalendarDays className="w-5 h-5" />
                </div>
                <div>
                  <h4 className="text-sm font-bold text-slate-900 dark:text-white group-hover:text-emerald-600 transition">
                    {t('dashboard.myLeaveBalanceTitle')}
                  </h4>
                  <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                    {t('dashboard.storekeeper.leaveCardDesc')}
                  </p>
                  <span className="mt-2.5 inline-flex items-center gap-1 text-xs font-semibold text-emerald-600">
                    {t('dashboard.viewLeaveStatusCta')} <ChevronRight className="w-3.5 h-3.5" />
                  </span>
                </div>
              </Link>
            </div>
          </ResponsiveCard>
        </div>
      )}

      {/* ── LEAVE CLERK SPECIALIZED VIEW (LIGHT GREEN THEME) ────── */}
      {isSpecialDutyUser && assignedDuty?.dutyCode === 'LEAVE_CLERK' && (
        <div className="space-y-6">
          <ResponsiveSection spacing="tight">
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              <ResponsiveCard padding="normal">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider">
                    {t('dashboard.leaveClerk.quotaStandard')}
                  </span>
                  <div className="p-2 rounded-xl bg-emerald-50 text-emerald-600 dark:bg-emerald-950/50 dark:text-emerald-400">
                    <CalendarDays className="w-4 h-4" />
                  </div>
                </div>
                <div className="text-2xl font-extrabold text-slate-900 dark:text-white">
                  {t('dashboard.leaveClerk.quotaStandardValue', { days: formatNumber(45) })}
                </div>
                <div className="mt-1 text-[11px] text-emerald-600 font-medium">
                  {t('dashboard.leaveClerk.quotaStandardSub', {
                    casual: formatNumber(21),
                    medical: formatNumber(24),
                  })}
                </div>
              </ResponsiveCard>

              <ResponsiveCard padding="normal">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider">
                    {t('dashboard.leaveClerk.staffAccounts')}
                  </span>
                  <div className="p-2 rounded-xl bg-emerald-50 text-emerald-600 dark:bg-emerald-950/50 dark:text-emerald-400">
                    <Users className="w-4 h-4" />
                  </div>
                </div>
                <div className="text-2xl font-extrabold text-slate-900 dark:text-white">
                  {formatNumber(stats.activeOfficers)}
                </div>
                <div className="mt-1 text-[11px] text-emerald-600 font-medium">
                  {t('dashboard.leaveClerk.staffAccountsSub')}
                </div>
              </ResponsiveCard>

              <ResponsiveCard padding="normal">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider">
                    {t('dashboard.leaveClerk.ledgerYear')}
                  </span>
                  <div className="p-2 rounded-xl bg-emerald-50 text-emerald-600 dark:bg-emerald-950/50 dark:text-emerald-400">
                    <Clock className="w-4 h-4" />
                  </div>
                </div>
                <div className="text-2xl font-extrabold text-slate-900 dark:text-white">
                  {new Date().getFullYear()}
                </div>
                <div className="mt-1 text-[11px] text-emerald-600 font-medium">
                  {t('dashboard.leaveClerk.ledgerYearSub')}
                </div>
              </ResponsiveCard>

              <ResponsiveCard padding="normal">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider">
                    {t('dashboard.leaveClerk.compliance')}
                  </span>
                  <div className="p-2 rounded-xl bg-emerald-50 text-emerald-600 dark:bg-emerald-950/50 dark:text-emerald-400">
                    <CheckCircle2 className="w-4 h-4" />
                  </div>
                </div>
                <div className="text-2xl font-extrabold text-emerald-600">
                  {t('common.status.ACTIVE')}
                </div>
                <div className="mt-1 text-[11px] text-slate-500">
                  {t('dashboard.leaveClerk.complianceSub')}
                </div>
              </ResponsiveCard>
            </div>
          </ResponsiveSection>

          <ResponsiveCard
            title={t('dashboard.leaveClerk.hubTitle')}
            subtitle={t('dashboard.leaveClerk.hubSubtitle')}
            icon={<CalendarDays className="w-4 h-4 text-emerald-600" />}
          >
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <Link
                href="/dashboard/leaves/register"
                className="p-4 rounded-xl border border-emerald-200 dark:border-emerald-850 hover:border-emerald-500 transition-all group flex flex-col justify-between bg-emerald-50/20"
              >
                <div>
                  <div className="p-2.5 w-fit rounded-lg bg-emerald-50 text-emerald-600 dark:bg-emerald-950 dark:text-emerald-400 mb-3">
                    <FileSpreadsheet className="w-5 h-5" />
                  </div>
                  <h4 className="text-sm font-bold text-slate-900 dark:text-white group-hover:text-emerald-600 transition">
                    {t('dashboard.leaveClerk.registerCardTitle')}
                  </h4>
                  <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                    {t('dashboard.leaveClerk.registerCardDesc')}
                  </p>
                </div>
                <span className="mt-3 inline-flex items-center gap-1 text-xs font-semibold text-emerald-600">
                  {t('dashboard.leaveClerk.registerCardCta')} <ChevronRight className="w-3.5 h-3.5" />
                </span>
              </Link>

              <Link
                href="/dashboard/leaves/approvals"
                className="p-4 rounded-xl border border-emerald-200 dark:border-emerald-850 hover:border-emerald-500 transition-all group flex flex-col justify-between bg-emerald-50/20"
              >
                <div>
                  <div className="p-2.5 w-fit rounded-lg bg-emerald-50 text-emerald-600 dark:bg-emerald-950 dark:text-emerald-400 mb-3">
                    <CheckSquare className="w-5 h-5" />
                  </div>
                  <h4 className="text-sm font-bold text-slate-900 dark:text-white group-hover:text-emerald-600 transition">
                    {t('dashboard.leaveClerk.queueCardTitle')}
                  </h4>
                  <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                    {t('dashboard.leaveClerk.queueCardDesc')}
                  </p>
                </div>
                <span className="mt-3 inline-flex items-center gap-1 text-xs font-semibold text-emerald-600">
                  {t('dashboard.leaveClerk.queueCardCta')} <ChevronRight className="w-3.5 h-3.5" />
                </span>
              </Link>

              <Link
                href="/dashboard/leaves"
                className="p-4 rounded-xl border border-emerald-200 dark:border-emerald-850 hover:border-emerald-500 transition-all group flex flex-col justify-between bg-emerald-50/20"
              >
                <div>
                  <div className="p-2.5 w-fit rounded-lg bg-emerald-50 text-emerald-600 dark:bg-emerald-950 dark:text-emerald-400 mb-3">
                    <CalendarDays className="w-5 h-5" />
                  </div>
                  <h4 className="text-sm font-bold text-slate-900 dark:text-white group-hover:text-emerald-600 transition">
                    {t('dashboard.leaveClerk.myLeavesCardTitle')}
                  </h4>
                  <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                    {t('dashboard.leaveClerk.myLeavesCardDesc')}
                  </p>
                </div>
                <span className="mt-3 inline-flex items-center gap-1 text-xs font-semibold text-emerald-600">
                  {t('dashboard.leaveClerk.myLeavesCardCta')} <ChevronRight className="w-3.5 h-3.5" />
                </span>
              </Link>
            </div>
          </ResponsiveCard>
        </div>
      )}

      {/* ── MAIL CLERK SPECIALIZED VIEW (LIGHT ORANGE THEME) ───── */}
      {isSpecialDutyUser && assignedDuty?.dutyCode === 'MAIL_CLERK' && (
        <div className="space-y-6">
          <ResponsiveSection spacing="tight">
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              <ResponsiveCard padding="normal">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider">
                    {t('dashboard.mailClerk.inwardToday')}
                  </span>
                  <div className="p-2 rounded-xl bg-amber-50 text-amber-600 dark:bg-amber-950/50 dark:text-amber-400">
                    <Mail className="w-4 h-4" />
                  </div>
                </div>
                <div className="text-2xl font-extrabold text-slate-900 dark:text-white">
                  {formatNumber(metrics?.mail?.receivedToday ?? 38)}
                </div>
                <div className="mt-1 text-[11px] text-amber-600 font-medium">
                  {t('dashboard.mailClerk.inwardTodaySub')}
                </div>
              </ResponsiveCard>

              <ResponsiveCard padding="normal">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider">
                    {t('dashboard.mailClerk.branchRouting')}
                  </span>
                  <div className="p-2 rounded-xl bg-amber-50 text-amber-600 dark:bg-amber-950/50 dark:text-amber-400">
                    <Building2 className="w-4 h-4" />
                  </div>
                </div>
                <div className="text-2xl font-extrabold text-slate-900 dark:text-white">
                  {formatNumber(metrics?.mail?.pendingBranchAllocation ?? 12)}
                </div>
                <div className="mt-1 text-[11px] text-amber-600 font-medium">
                  {t('dashboard.mailClerk.branchRoutingSub')}
                </div>
              </ResponsiveCard>

              <ResponsiveCard padding="normal">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider">
                    {t('dashboard.mailClerk.callUpReminders')}
                  </span>
                  <div className="p-2 rounded-xl bg-rose-50 text-rose-600 dark:bg-rose-950/50 dark:text-rose-400">
                    <AlertTriangle className="w-4 h-4" />
                  </div>
                </div>
                <div className="text-2xl font-extrabold text-rose-600">
                  {formatNumber(metrics?.mail?.activeCallUpReminders ?? 5)}
                </div>
                <div className="mt-1 text-[11px] text-rose-600 font-medium">
                  {t('dashboard.mailClerk.callUpRemindersSub')}
                </div>
              </ResponsiveCard>

              <ResponsiveCard padding="normal">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider">
                    {t('dashboard.mailClerk.slaCompliance')}
                  </span>
                  <div className="p-2 rounded-xl bg-amber-50 text-amber-600 dark:bg-amber-950/50 dark:text-amber-400">
                    <CheckCircle2 className="w-4 h-4" />
                  </div>
                </div>
                <div className="text-2xl font-extrabold text-amber-600">
                  {metrics?.mail?.slaCompliance ?? '94.2%'}
                </div>
                <div className="mt-1 text-[11px] text-slate-500">
                  {t('dashboard.mailClerk.slaComplianceSub')}
                </div>
              </ResponsiveCard>
            </div>
          </ResponsiveSection>

          <ResponsiveCard
            title={t('dashboard.mailClerk.hubTitle')}
            subtitle={t('dashboard.mailClerk.hubSubtitle')}
            icon={<Mail className="w-4 h-4 text-amber-600" />}
          >
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <Link
                href="/dashboard/mail"
                className="p-4 rounded-xl border border-amber-200 dark:border-amber-850 hover:border-amber-500 transition-all group flex items-start gap-3.5 bg-amber-50/20"
              >
                <div className="p-2.5 rounded-lg bg-amber-50 text-amber-600 dark:bg-amber-950 dark:text-amber-400 shrink-0">
                  <Mail className="w-5 h-5" />
                </div>
                <div>
                  <h4 className="text-sm font-bold text-slate-900 dark:text-white group-hover:text-amber-600 transition">
                    {t('dashboard.mailClerk.registryCardTitle')}
                  </h4>
                  <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                    {t('dashboard.mailClerk.registryCardDesc')}
                  </p>
                  <span className="mt-2.5 inline-flex items-center gap-1 text-xs font-semibold text-amber-600">
                    {t('dashboard.mailClerk.registryCardCta')} <ChevronRight className="w-3.5 h-3.5" />
                  </span>
                </div>
              </Link>

              <Link
                href="/dashboard/leaves"
                className="p-4 rounded-xl border border-emerald-200 dark:border-emerald-850 hover:border-emerald-500 transition-all group flex items-start gap-3.5 bg-emerald-50/20"
              >
                <div className="p-2.5 rounded-lg bg-emerald-50 text-emerald-600 dark:bg-emerald-950 dark:text-emerald-400 shrink-0">
                  <CalendarDays className="w-5 h-5" />
                </div>
                <div>
                  <h4 className="text-sm font-bold text-slate-900 dark:text-white group-hover:text-emerald-600 transition">
                    {t('dashboard.myLeaveBalanceTitle')}
                  </h4>
                  <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                    {t('dashboard.mailClerk.leaveCardDesc')}
                  </p>
                  <span className="mt-2.5 inline-flex items-center gap-1 text-xs font-semibold text-emerald-600">
                    {t('dashboard.viewLeaveStatusCta')} <ChevronRight className="w-3.5 h-3.5" />
                  </span>
                </div>
              </Link>
            </div>
          </ResponsiveCard>
        </div>
      )}

      {/* ── STANDARD / ADMIN / GENERAL STAFF DASHBOARD (DEFAULT LIGHT BLUE) ── */}
      {(!isSpecialDutyUser || isAdminOrDev) && (
        <div className="space-y-6">
          {/* Metric Cards (Default Blue) */}
          <ResponsiveSection spacing="tight">
            {loading ? (
              <DashboardWidgetSkeleton count={4} />
            ) : (
              <ResponsiveGrid preset="kpi">
                {/* Card 1: Total Accounts */}
                <ResponsiveCard padding="normal">
                  <div className="flex items-center justify-between mb-3">
                    <span className="text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider">
                      {t('dashboard.kpi.totalAccounts')}
                    </span>
                    <div className="p-2 rounded-xl bg-blue-50 text-blue-600 dark:bg-blue-950/50 dark:text-blue-400 shrink-0">
                      <Users className="w-4 h-4" />
                    </div>
                  </div>
                  <div className="text-2xl lg:text-3xl font-extrabold text-slate-900 dark:text-white">
                    {formatNumber(stats.totalUsers)}
                  </div>
                  <div className="mt-1.5 flex items-center gap-1.5 text-[11px] text-emerald-600 dark:text-emerald-400 font-medium truncate">
                    <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
                    <span className="truncate">{t('dashboard.kpi.totalAccountsSub')}</span>
                  </div>
                </ResponsiveCard>

                {/* Card 2: Assigned Officers */}
                <ResponsiveCard padding="normal">
                  <div className="flex items-center justify-between mb-3">
                    <span className="text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider">
                      {t('dashboard.kpi.assignedOfficers')}
                    </span>
                    <div className="p-2 rounded-xl bg-blue-50 text-blue-600 dark:bg-blue-950/50 dark:text-blue-400 shrink-0">
                      <ShieldCheck className="w-4 h-4" />
                    </div>
                  </div>
                  <div className="text-2xl lg:text-3xl font-extrabold text-slate-900 dark:text-white">
                    {formatNumber(stats.activeOfficers)}
                  </div>
                  <div className="mt-1.5 text-[11px] text-slate-500 truncate">
                    {t('dashboard.kpi.assignedOfficersSub')}
                  </div>
                </ResponsiveCard>

                {/* Card 3: Divisional Branches */}
                <ResponsiveCard padding="normal">
                  <div className="flex items-center justify-between mb-3">
                    <span className="text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider">
                      {t('dashboard.kpi.divisionalBranches')}
                    </span>
                    <div className="p-2 rounded-xl bg-blue-50 text-blue-600 dark:bg-blue-950/50 dark:text-blue-400 shrink-0">
                      <Building2 className="w-4 h-4" />
                    </div>
                  </div>
                  <div className="text-2xl lg:text-3xl font-extrabold text-slate-900 dark:text-white">
                    {formatNumber(stats.totalBranches)}
                  </div>
                  <div className="mt-1.5 text-[11px] text-slate-500 truncate">
                    {t('dashboard.kpi.divisionalBranchesSub')}
                  </div>
                </ResponsiveCard>

                {/* Card 4: Host Environment */}
                <ResponsiveCard padding="normal">
                  <div className="flex items-center justify-between mb-3">
                    <span className="text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider">
                      {t('dashboard.kpi.hostEnvironment')}
                    </span>
                    <div className="p-2 rounded-xl bg-blue-50 text-blue-600 dark:bg-blue-950/50 dark:text-blue-400 shrink-0">
                      <Laptop2 className="w-4 h-4" />
                    </div>
                  </div>
                  <div className="text-lg lg:text-xl font-bold text-slate-900 dark:text-white font-mono truncate">
                    localhost:5001
                  </div>
                  <div className="mt-1.5 flex items-center gap-1.5 text-[11px] text-emerald-600 dark:text-emerald-400 font-medium truncate">
                    <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse shrink-0" />
                    <span className="truncate">
                      {t('dashboard.kpi.dbOnline', { db: 'PostgreSQL (omp_db)' })}
                    </span>
                  </div>
                </ResponsiveCard>
              </ResponsiveGrid>
            )}
          </ResponsiveSection>

          {/* Special Duty Holders Spotlight (Admin Only - Themed by duty) */}
          {isAdminOrDev && (
            <ResponsiveCard
              title={t('dashboard.dutyHolders.title')}
              subtitle={t('dashboard.dutyHolders.subtitle')}
              icon={<UserCog className="w-4 h-4" />}
              action={
                <Link
                  href="/dashboard/duties"
                  className="text-xs font-semibold text-primary-600 hover:text-primary-700 dark:text-primary-400 inline-flex items-center gap-1 transition"
                >
                  <span>{t('dashboard.dutyHolders.manageLink')}</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </Link>
              }
            >
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                {/* Storekeeper Card (Light Purple) */}
                <div className="p-4 rounded-xl border-2 border-purple-200 dark:border-purple-800 bg-purple-50/40 dark:bg-purple-950/20 space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="px-2 py-0.5 text-[10px] font-bold rounded bg-purple-100 text-purple-800 dark:bg-purple-900 dark:text-purple-200 flex items-center gap-1">
                      <Package className="w-3 h-3 text-purple-600" />
                      {t('dashboard.dutyHolders.storekeeperBadge')}
                    </span>
                    <span className="text-[10px] font-semibold text-purple-700 dark:text-purple-300">
                      {t('dashboard.dutyHolders.inventoryTag')}
                    </span>
                  </div>
                  <div className="text-sm font-bold text-slate-900 dark:text-white mt-1">
                    {localizeField(
                      specialDutyHolders.storekeeper?.officer?.fullName,
                      specialDutyHolders.storekeeper?.officer?.fullNameSinhala
                    ) ||
                      specialDutyHolders.storekeeper?.username ||
                      t('dashboard.dutyHolders.defaultStorekeeper')}
                  </div>
                  <div className="text-xs text-slate-500">
                    {t('dashboard.dutyHolders.storekeeperDesc')}
                  </div>
                  <div className="mt-3 pt-2.5 border-t border-purple-100 dark:border-purple-800/60 flex items-center justify-between text-xs">
                    <span className="text-slate-400">
                      {t('dashboard.dutyHolders.baseRole', { role: 'PMA' })}
                    </span>
                    <Link
                      href="/dashboard/inventory"
                      className="text-purple-600 hover:text-purple-700 font-semibold inline-flex items-center gap-1"
                    >
                      {t('dashboard.dutyHolders.storeDeskLink')} &rarr;
                    </Link>
                  </div>
                </div>

                {/* Leave Clerk Card (Light Green) */}
                <div className="p-4 rounded-xl border-2 border-emerald-200 dark:border-emerald-800 bg-emerald-50/40 dark:bg-emerald-950/20 space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="px-2 py-0.5 text-[10px] font-bold rounded bg-emerald-100 text-emerald-800 dark:bg-emerald-900 dark:text-emerald-200 flex items-center gap-1">
                      <CalendarDays className="w-3 h-3 text-emerald-600" />
                      {t('dashboard.dutyHolders.leaveClerkBadge')}
                    </span>
                    <span className="text-[10px] font-semibold text-emerald-700 dark:text-emerald-300">
                      {t('dashboard.dutyHolders.leavesTag')}
                    </span>
                  </div>
                  <div className="text-sm font-bold text-slate-900 dark:text-white mt-1">
                    {localizeField(
                      specialDutyHolders.leaveClerk?.officer?.fullName,
                      specialDutyHolders.leaveClerk?.officer?.fullNameSinhala
                    ) ||
                      specialDutyHolders.leaveClerk?.username ||
                      t('dashboard.dutyHolders.defaultLeaveClerk')}
                  </div>
                  <div className="text-xs text-slate-500">
                    {t('dashboard.dutyHolders.leaveClerkDesc')}
                  </div>
                  <div className="mt-3 pt-2.5 border-t border-emerald-100 dark:border-emerald-800/60 flex items-center justify-between text-xs">
                    <span className="text-slate-400">
                      {t('dashboard.dutyHolders.baseRole', { role: 'PMA' })}
                    </span>
                    <Link
                      href="/dashboard/leaves/register"
                      className="text-emerald-600 hover:text-emerald-700 font-semibold inline-flex items-center gap-1"
                    >
                      {t('dashboard.dutyHolders.leaveRegisterLink')} &rarr;
                    </Link>
                  </div>
                </div>

                {/* Mail Clerk Card (Light Orange) */}
                <div className="p-4 rounded-xl border-2 border-amber-200 dark:border-amber-800 bg-amber-50/40 dark:bg-amber-950/20 space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="px-2 py-0.5 text-[10px] font-bold rounded bg-amber-100 text-amber-800 dark:bg-amber-900 dark:text-amber-200 flex items-center gap-1">
                      <Mail className="w-3 h-3 text-amber-600" />
                      {t('dashboard.dutyHolders.mailClerkBadge')}
                    </span>
                    <span className="text-[10px] font-semibold text-amber-700 dark:text-amber-300">
                      {t('dashboard.dutyHolders.postalTag')}
                    </span>
                  </div>
                  <div className="text-sm font-bold text-slate-900 dark:text-white mt-1">
                    {localizeField(
                      specialDutyHolders.mailClerk?.officer?.fullName,
                      specialDutyHolders.mailClerk?.officer?.fullNameSinhala
                    ) ||
                      specialDutyHolders.mailClerk?.username ||
                      t('dashboard.dutyHolders.defaultMailClerk')}
                  </div>
                  <div className="text-xs text-slate-500">
                    {t('dashboard.dutyHolders.mailClerkDesc')}
                  </div>
                  <div className="mt-3 pt-2.5 border-t border-amber-100 dark:border-amber-800/60 flex items-center justify-between text-xs">
                    <span className="text-slate-400">
                      {t('dashboard.dutyHolders.baseRole', { role: 'MAIL_ENTRY' })}
                    </span>
                    <Link
                      href="/dashboard/mail"
                      className="text-amber-600 hover:text-amber-700 font-semibold inline-flex items-center gap-1"
                    >
                      {t('dashboard.postalRegistryBtn')} &rarr;
                    </Link>
                  </div>
                </div>
              </div>
            </ResponsiveCard>
          )}

          {/* 10 SystemRoles Summary Matrix */}
          <ResponsiveCard
            title={t('dashboard.rolesMatrix.title')}
            icon={<ShieldCheck className="w-4 h-4 text-blue-600" />}
            subtitle={t('dashboard.rolesMatrix.subtitle')}
            action={
              <Link
                href="/dashboard/roles"
                className="text-xs font-semibold text-primary-600 hover:text-primary-700 dark:text-primary-400 inline-flex items-center gap-1 transition"
              >
                <span>{t('dashboard.rolesMatrix.link')}</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            }
          >
            <ResponsiveGrid preset="twoCol">
              {Object.entries(SYSTEM_ROLES_META).map(([key, meta]) => (
                <div
                  key={key}
                  className="p-3.5 sm:p-4 rounded-xl border border-slate-100 bg-slate-50/70 dark:bg-slate-800/40 dark:border-slate-800 space-y-1.5 transition-all duration-150 hover:border-slate-200 dark:hover:border-slate-700"
                >
                  <div className="flex items-center justify-between gap-2 flex-wrap">
                    <RoleBadge role={meta.role} />
                    <span className="text-[11px] text-slate-400 font-medium truncate">
                      {language === 'en' ? meta.labelSinhala : meta.role}
                    </span>
                  </div>
                  <p className="text-[11px] text-slate-600 dark:text-slate-300 leading-relaxed">
                    {t(`common.roleDesc.${meta.role}`, undefined, meta.description)}
                  </p>
                </div>
              ))}
            </ResponsiveGrid>
          </ResponsiveCard>

          {/* Recent Security Audit Logs */}
          {canReadAudit && (
            <ResponsiveCard
              title={t('dashboard.audit.title')}
              icon={<Activity className="w-4 h-4" />}
              action={
                <div className="flex items-center gap-3">
                  <span className="text-xs text-slate-400 font-medium flex items-center gap-1.5">
                    <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
                    {t('dashboard.audit.liveActivity')}
                  </span>
                  <Link
                    href="/dashboard/audit"
                    className="text-xs font-semibold text-primary-600 hover:text-primary-700 dark:text-primary-400 hidden sm:inline-flex items-center gap-1 transition"
                  >
                    <span>{t('dashboard.audit.fullTrail')}</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </Link>
                </div>
              }
              padding="none"
              footer={
                <div className="p-3 text-right border-t border-slate-100 dark:border-slate-800">
                  <Link
                    href="/dashboard/audit"
                    className="text-xs font-semibold text-primary-600 hover:text-primary-700 dark:text-primary-400 inline-flex items-center gap-1 transition"
                  >
                    <span>{t('dashboard.audit.exploreAll')}</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </Link>
                </div>
              }
            >
              {loading ? (
                <div className="p-4">
                  <TableSkeleton rows={4} cols={4} />
                </div>
              ) : auditLogs.length === 0 ? (
                <div className="text-center py-10 text-xs text-slate-400">
                  {t('dashboard.audit.empty')}
                </div>
              ) : (
                <ResponsiveTable minWidthClass="min-w-[620px]">
                  <table className="w-full text-left text-xs">
                    <thead className="border-b border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-800/40 text-slate-400 font-semibold uppercase tracking-wider text-[10px]">
                      <tr>
                        <th className="py-2.5 sm:py-3 px-3 sm:px-4 min-w-[140px]">
                          {t('dashboard.audit.colAction')}
                        </th>
                        <th className="py-2.5 sm:py-3 px-3 sm:px-4 min-w-[160px]">
                          {t('dashboard.audit.colOfficerUser')}
                        </th>
                        <th className="py-2.5 sm:py-3 px-3 sm:px-4 min-w-[180px]">
                          {t('common.details')}
                        </th>
                        <th className="py-2.5 sm:py-3 px-3 sm:px-4 min-w-[140px]">
                          {t('dashboard.audit.colTimestamp')}
                        </th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100 dark:divide-slate-800/60">
                      {auditLogs.map((log: any) => (
                        <tr key={log.id} className="hover:bg-slate-50/60 dark:hover:bg-slate-800/40 transition-colors">
                          <td className="py-2.5 sm:py-3 px-3 sm:px-4 font-mono font-medium text-primary-600 dark:text-primary-400">
                            {log.action}
                          </td>
                          <td className="py-2.5 sm:py-3 px-3 sm:px-4 font-medium text-slate-800 dark:text-slate-200">
                            {localizeField(
                              log.user?.officer?.fullName,
                              log.user?.officer?.fullNameSinhala
                            ) ||
                              log.user?.username ||
                              t('dashboard.audit.systemActor')}
                            {log.user?.role && (
                              <span className="ml-1.5 opacity-80 text-[10px]">
                                ({t(`common.roles.${log.user.role}`, undefined, log.user.role)})
                              </span>
                            )}
                          </td>
                          <td className="py-2.5 sm:py-3 px-3 sm:px-4 text-slate-500 max-w-xs truncate">
                            {log.details || '-'}
                          </td>
                          <td className="py-2.5 sm:py-3 px-3 sm:px-4 text-slate-400 text-[11px] whitespace-nowrap">
                            <div
                              className="flex items-center gap-1.5"
                              title={formatRelativeTime(log.createdAt)}
                            >
                              <Clock className="w-3 h-3 shrink-0" />
                              <span>{formatDateTime(log.createdAt)}</span>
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
        </div>
      )}
    </PageScrollContainer>
  );
}
