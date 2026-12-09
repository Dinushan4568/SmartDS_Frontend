'use client';

import React, { useEffect, useState, useMemo } from 'react';
import { api } from '../../../../lib/api';
import { AnnualRegisterRecord, Branch } from '../../../../lib/types';
import {
  FileSpreadsheet,
  Search,
  Printer,
  Download,
  Calendar,
  Users,
  CheckCircle2,
  AlertTriangle,
  RefreshCw,
  Clock,
  ArrowUpDown,
  FileText,
  BadgeAlert,
} from 'lucide-react';

import { Button } from '@/components/ui/Button';
import { LoadingButton } from '@/components/common/LoadingButton';
import {
  ResponsiveHeader,
  ResponsiveCard,
  ResponsiveTable,
} from '@/components/responsive';
import { Pagination } from '@/components/common/Pagination';
import { usePagination } from '@/hooks/usePagination';
import { PageScrollContainer } from '@/components/common/scroll';
import { useLanguage } from '@/hooks/useLanguage';

export default function AnnualLeaveRegisterPage() {
  const { t, formatDateTime, formatNumber, localizeField } = useLanguage();
  const currentYear = new Date().getFullYear();
  const [selectedYear, setSelectedYear] = useState<number>(currentYear);
  const [selectedBranch, setSelectedBranch] = useState<string>('ALL');
  const [searchQuery, setSearchQuery] = useState('');
  const [records, setRecords] = useState<AnnualRegisterRecord[]>([]);
  const [branches, setBranches] = useState<Branch[]>([]);
  const [loading, setLoading] = useState(true);
  const [sortField, setSortField] = useState<keyof AnnualRegisterRecord>('officerCode');
  const [sortAsc, setSortAsc] = useState(true);
  const [isPrinting, setIsPrinting] = useState(false);
  const [feedback, setFeedback] = useState<{ type: 'success' | 'error'; message: string } | null>(null);

  useEffect(() => {
    // Refresh cached duties if changed
    api
      .get<any>('/duties/my-duties')
      .then((res) => {
        if (res.data) {
          const user = api.getUser();
          api.setUser({
            ...user,
            dutyAssignments: res.data.dutyAssignments || [],
            primaryDuty: res.data.primaryDuty || null,
            effectiveModules: res.data.effectiveModules || [],
          });
        }
      })
      .catch(() => {});
  }, []);

  // Load branch list for dropdown
  useEffect(() => {
    const fetchBranches = async () => {
      try {
        const res = await api.get<any>('/branches');
        setBranches(res.data || []);
      } catch (err) {
        console.error('Failed to load branches', err);
      }
    };
    fetchBranches();
  }, []);

  // Fetch register records
  const fetchRegister = async () => {
    setLoading(true);
    setFeedback(null);
    try {
      const branchParam = selectedBranch !== 'ALL' ? `&branchId=${selectedBranch}` : '';
      const res = await api.get<any>(
        `/leaves/annual-register?year=${selectedYear}${branchParam}`
      );
      setRecords(res.data || []);
    } catch (err: any) {
      console.error('Failed to fetch annual leave register', err);
      setFeedback({
        type: 'error',
        message: err.message || t('leaves.register.fetchError'),
      });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchRegister();
  }, [selectedYear, selectedBranch]);

  // Sorting & Filtering
  const filteredRecords = useMemo(() => {
    return records
      .filter((rec) => {
        const query = searchQuery.toLowerCase().trim();
        if (!query) return true;
        return (
          rec.officerCode.toLowerCase().includes(query) ||
          rec.fullName.toLowerCase().includes(query) ||
          (rec.fullNameSinhala && rec.fullNameSinhala.toLowerCase().includes(query)) ||
          rec.designation.toLowerCase().includes(query) ||
          rec.branchName.toLowerCase().includes(query) ||
          (rec.branchSinhala && rec.branchSinhala.toLowerCase().includes(query))
        );
      })
      .sort((a, b) => {
        const valA = a[sortField];
        const valB = b[sortField];
        if (typeof valA === 'number' && typeof valB === 'number') {
          return sortAsc ? valA - valB : valB - valA;
        }
        return sortAsc
          ? String(valA || '').localeCompare(String(valB || ''))
          : String(valB || '').localeCompare(String(valA || ''));
      });
  }, [records, searchQuery, sortField, sortAsc]);

  // Aggregate statistics
  const metrics = useMemo(() => {
    const totalOfficers = filteredRecords.length;
    const totalCasual = filteredRecords.reduce((acc, r) => acc + r.casual, 0);
    const totalMedical = filteredRecords.reduce((acc, r) => acc + r.medical, 0);
    const totalDuty = filteredRecords.reduce((acc, r) => acc + r.duty, 0);
    const totalCombined = filteredRecords.reduce((acc, r) => acc + r.totalCombined, 0);
    const totalPotential = totalOfficers * 45;
    const utilizationRate =
      totalPotential > 0 ? ((totalCombined / totalPotential) * 100).toFixed(1) : '0';

    return {
      totalOfficers,
      totalCasual,
      totalMedical,
      totalDuty,
      totalCombined,
      utilizationRate,
    };
  }, [filteredRecords]);

  /* ── Pagination ───────────────────────────────────────────────── */
  const pagination = usePagination(filteredRecords, 10);
  const { reset: resetPagination } = pagination;

  useEffect(() => {
    resetPagination();
  }, [searchQuery, selectedYear, selectedBranch, resetPagination]);

  const handleSort = (field: keyof AnnualRegisterRecord) => {
    if (sortField === field) {
      setSortAsc(!sortAsc);
    } else {
      setSortField(field);
      setSortAsc(true);
    }
  };

  // CSV Export
  const exportToCSV = () => {
    const headers = [
      t('leaves.register.csvOfficerCode'),
      t('leaves.register.csvOfficerName'),
      t('leaves.register.csvSinhalaName'),
      t('leaves.register.csvDesignation'),
      t('leaves.register.csvBranch'),
      t('leaves.register.csvCasual'),
      t('leaves.register.csvMedical'),
      t('leaves.register.csvDuty'),
      t('leaves.register.csvTotalCombined'),
      t('leaves.register.csvRemaining'),
    ];

    const rows = filteredRecords.map((r) => [
      `"${r.officerCode}"`,
      `"${r.fullName}"`,
      `"${r.fullNameSinhala || ''}"`,
      `"${r.designation}"`,
      `"${r.branchName}"`,
      r.casual,
      r.medical,
      r.duty,
      r.totalCombined,
      r.remaining,
    ]);

    const csvContent =
      'data:text/csv;charset=utf-8,\uFEFF' +
      [headers.join(','), ...rows.map((e) => e.join(','))].join('\n');

    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute('download', `Leave_Register_${selectedYear}_DS_Office.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const printRegister = () => {
    setIsPrinting(true);
    setTimeout(() => {
      window.print();
      setIsPrinting(false);
    }, 150);
  };

  return (
    <PageScrollContainer spacing="normal">
      {/* ── Printable Header - hidden on screen, visible on print ── */}
      <div className="hidden print:block text-center mb-6">
        <h1 className="text-xl font-bold text-black uppercase">
          {t('leaves.register.printTitle')}
        </h1>
        <p className="text-xs text-gray-700 mt-1">
          {t('leaves.register.printSubtitle', { year: selectedYear })}
        </p>
        <p className="text-[10px] text-gray-500 mt-0.5" suppressHydrationWarning>
          {t('leaves.register.printedOn', { dateTime: formatDateTime(new Date()) })}
        </p>
      </div>

      {/* ── Main Screen Header ───────────────────────────────────────── */}
      <ResponsiveHeader
        className="print:hidden"
        breadcrumb={
          <>
            <span className="text-primary-600 dark:text-primary-400">
              {t('leaves.breadcrumbModule')}
            </span>
            <span>•</span>
            <span>{t('leaves.breadcrumbFps')}</span>
          </>
        }
        icon={<FileSpreadsheet className="w-5 h-5 sm:w-6 sm:h-6 text-emerald-600 dark:text-emerald-400" />}
        title={t('leaves.register.pageTitle')}
        actions={
          <>
            <LoadingButton
              variant="outline"
              size="sm"
              icon={<RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />}
              onClick={fetchRegister}
              loading={loading}
              loadingText={t('leaves.common.refreshing')}
            >
              {t('common.refresh')}
            </LoadingButton>
            <Button
              variant="outline"
              size="sm"
              icon={<Download className="w-3.5 h-3.5 text-slate-500" />}
              onClick={exportToCSV}
            >
              {t('common.exportCsv')}
            </Button>
            <LoadingButton
              variant="primary"
              size="sm"
              icon={<Printer className="w-3.5 h-3.5" />}
              onClick={printRegister}
              loading={isPrinting}
              loadingText={t('leaves.register.preparingPrint')}
            >
              {t('leaves.register.printLedger')}
            </LoadingButton>
          </>
        }
      />

      {/* ── Feedback Message ────────────────────────────────────────── */}
      {feedback && (
        <div
          className={`p-3 rounded-lg border flex items-center justify-between text-xs font-medium print:hidden ${
            feedback.type === 'success'
              ? 'bg-emerald-50 text-emerald-800 border-emerald-200 dark:bg-emerald-950/40 dark:text-emerald-300 dark:border-emerald-800'
              : 'bg-rose-50 text-rose-800 border-rose-200 dark:bg-rose-950/40 dark:text-rose-300 dark:border-rose-800'
          }`}
        >
          <div className="flex items-center gap-2">
            {feedback.type === 'success' ? (
              <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
            ) : (
              <BadgeAlert className="w-4 h-4 text-rose-600 shrink-0" />
            )}
            <span>{feedback.message}</span>
          </div>
          <button
            type="button"
            aria-label={t('common.dismissNotification')}
            onClick={() => setFeedback(null)}
            className="p-1 hover:opacity-75 cursor-pointer"
          >
            &times;
          </button>
        </div>
      )}

      {/* ── Metric Cards ────────────────────────────────────────────── */}
      <div className="grid grid-cols-2 sm:grid-cols-3 xl:grid-cols-5 gap-3 sm:gap-4 print:hidden">
        {/* Total Officers */}
        <ResponsiveCard padding="normal" className="rounded-xl shadow-none flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-2">
              <span className="text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider">
                {t('leaves.register.totalOfficers')}
              </span>
              <div className="p-1.5 rounded-lg bg-blue-50 text-blue-600 dark:bg-blue-950/50 dark:text-blue-400 shrink-0">
                <Users className="w-3.5 h-3.5" />
              </div>
            </div>
            <div className="text-2xl font-bold tabular-nums text-slate-900 dark:text-white leading-tight">
              {formatNumber(metrics.totalOfficers)}
            </div>
          </div>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-2">
            {t('leaves.register.staffOnRecord')}
          </p>
        </ResponsiveCard>

        {/* Casual Taken */}
        <ResponsiveCard padding="normal" className="rounded-xl shadow-none flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-2">
              <span className="text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider">
                {t('leaves.register.casualTaken')}
              </span>
              <div className="p-1.5 rounded-lg bg-amber-50 text-amber-600 dark:bg-amber-950/50 dark:text-amber-400 shrink-0">
                <Calendar className="w-3.5 h-3.5" />
              </div>
            </div>
            <div className="text-2xl font-bold tabular-nums text-amber-600 dark:text-amber-400 leading-tight">
              {formatNumber(metrics.totalCasual)}{' '}
              <span className="text-xs font-normal text-slate-400 dark:text-slate-500">
                {t('common.days')}
              </span>
            </div>
          </div>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-2">
            {t('leaves.register.casualCapHint')}
          </p>
        </ResponsiveCard>

        {/* Medical Taken */}
        <ResponsiveCard padding="normal" className="rounded-xl shadow-none flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-2">
              <span className="text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider">
                {t('leaves.register.medicalTaken')}
              </span>
              <div className="p-1.5 rounded-lg bg-rose-50 text-rose-600 dark:bg-rose-950/50 dark:text-rose-400 shrink-0">
                <Calendar className="w-3.5 h-3.5" />
              </div>
            </div>
            <div className="text-2xl font-bold tabular-nums text-rose-600 dark:text-rose-400 leading-tight">
              {formatNumber(metrics.totalMedical)}{' '}
              <span className="text-xs font-normal text-slate-400 dark:text-slate-500">
                {t('common.days')}
              </span>
            </div>
          </div>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-2">
            {t('leaves.register.medicalCapHint')}
          </p>
        </ResponsiveCard>

        {/* Duty Leave */}
        <ResponsiveCard padding="normal" className="rounded-xl shadow-none flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-2">
              <span className="text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider">
                {t('leaves.typeFull.DUTY')}
              </span>
              <div className="p-1.5 rounded-lg bg-indigo-50 text-indigo-600 dark:bg-indigo-950/50 dark:text-indigo-400 shrink-0">
                <Clock className="w-3.5 h-3.5" />
              </div>
            </div>
            <div className="text-2xl font-bold tabular-nums text-indigo-600 dark:text-indigo-400 leading-tight">
              {formatNumber(metrics.totalDuty)}{' '}
              <span className="text-xs font-normal text-slate-400 dark:text-slate-500">
                {t('common.days')}
              </span>
            </div>
          </div>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-2">
            {t('leaves.register.statutoryDutyHint')}
          </p>
        </ResponsiveCard>

        {/* Rate of Usage */}
        <ResponsiveCard
          padding="normal"
          className="rounded-xl shadow-none col-span-2 sm:col-span-1 xl:col-span-1 flex flex-col justify-between"
        >
          <div>
            <div className="flex items-center justify-between mb-2">
              <span className="text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider">
                {t('leaves.register.rateOfUsage')}
              </span>
              <div className="p-1.5 rounded-lg bg-emerald-50 text-emerald-600 dark:bg-emerald-950/50 dark:text-emerald-400 shrink-0">
                <CheckCircle2 className="w-3.5 h-3.5" />
              </div>
            </div>
            <div className="text-2xl font-bold tabular-nums text-slate-900 dark:text-white leading-tight">
              {formatNumber(metrics.utilizationRate)}%
            </div>
          </div>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-2">
            {t('leaves.register.of45DayEntitlement')}
          </p>
        </ResponsiveCard>
      </div>

      {/* ── Filter and Search Bar ───────────────────────────────────── */}
      <ResponsiveCard padding="normal" className="print:hidden rounded-xl shadow-none">
        <div className="flex flex-col md:flex-row items-stretch md:items-center justify-between gap-3 sm:gap-4">
          <div className="flex flex-wrap items-center gap-3 sm:gap-4">
            {/* Year selector */}
            <div className="flex items-center gap-2">
              <span className="text-xs font-semibold text-slate-500 dark:text-slate-400">
                {t('leaves.register.yearLabel')}
              </span>
              <select
                aria-label={t('leaves.register.selectYearAria')}
                value={selectedYear}
                onChange={(e) => setSelectedYear(parseInt(e.target.value, 10))}
                className="h-9 px-3 text-sm font-medium text-slate-700 bg-white border border-slate-200 rounded-lg dark:bg-slate-900 dark:border-slate-700 dark:text-slate-200 focus:outline-none focus:ring-2 focus:ring-primary-500/20 focus:border-primary-500"
              >
                {[currentYear, currentYear - 1, currentYear - 2].map((y) => (
                  <option key={y} value={y}>
                    {t('leaves.register.calendarYearOption', { year: y })}
                  </option>
                ))}
              </select>
            </div>

            {/* Branch filter */}
            <div className="flex items-center gap-2">
              <span className="text-xs font-semibold text-slate-500 dark:text-slate-400">
                {t('leaves.register.branchLabel')}
              </span>
              <select
                aria-label={t('leaves.register.filterByBranchAria')}
                value={selectedBranch}
                onChange={(e) => setSelectedBranch(e.target.value)}
                className="h-9 px-3 text-sm font-medium text-slate-700 bg-white border border-slate-200 rounded-lg dark:bg-slate-900 dark:border-slate-700 dark:text-slate-200 focus:outline-none focus:ring-2 focus:ring-primary-500/20 focus:border-primary-500"
              >
                <option value="ALL">{t('leaves.register.allBranches')}</option>
                {branches.map((b) => (
                  <option key={b.id} value={b.id}>
                    {localizeField(b.name, b.nameSinhala)} ({b.code})
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Search */}
          <div className="relative w-full md:w-72 lg:w-80">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
            <input
              type="text"
              aria-label={t('leaves.register.searchOfficersAria')}
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder={t('leaves.register.searchPlaceholder')}
              className="w-full h-9 pl-9 pr-4 text-sm bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-lg text-slate-900 dark:text-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-primary-500/20 focus:border-primary-500"
            />
          </div>
        </div>
      </ResponsiveCard>

      {/* ── Main 45-Day Annual Ledger Table ─────────────────────────── */}
      <ResponsiveCard
        padding="none"
        className="rounded-xl shadow-none print:border-black print:rounded-none"
        footerClassName="p-0 border-t-0 bg-transparent print:hidden"
        title={
          <div className="flex items-center gap-2">
            <FileSpreadsheet className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
            <span className="font-semibold text-slate-900 dark:text-white">
              {t('leaves.register.ledgerTitle', { year: selectedYear })}
            </span>
          </div>
        }
        action={
          <div className="text-xs text-slate-500 dark:text-slate-400 font-medium">
            <span>
              {t('leaves.register.staffRecordsCount', {
                filtered: formatNumber(filteredRecords.length),
                total: formatNumber(records.length),
              })}
            </span>
          </div>
        }
        footer={
          !loading && filteredRecords.length > 0 ? (
            <div className="px-4 py-3 border-t border-slate-100 dark:border-slate-800 print:hidden">
              <Pagination
                currentPage={pagination.page}
                totalItems={pagination.total}
                pageSize={pagination.pageSize}
                onPageChange={pagination.goTo}
                onPageSizeChange={pagination.setPageSize}
                pageSizeOptions={[10, 20, 50, 100]}
                itemLabel={t('leaves.register.officersItemLabel')}
                disabled={loading}
              />
            </div>
          ) : undefined
        }
      >
        <ResponsiveTable minWidthClass="min-w-[1100px]" showScrollShadows>
          <table className="w-full text-left text-xs sm:text-[13px]">
            <thead className="bg-slate-50 dark:bg-slate-800 sticky top-0 z-10 border-b border-slate-200 dark:border-slate-800 text-slate-500 dark:text-slate-400 font-semibold uppercase tracking-wider text-[11px] print:bg-gray-100 print:text-black">
              <tr>
                <th className="py-3 px-3 w-12 text-center">#</th>
                <th
                  onClick={() => handleSort('officerCode')}
                  className="py-3 px-3 cursor-pointer hover:text-slate-900 dark:hover:text-white transition"
                >
                  <div className="flex items-center gap-1">
                    <span>{t('common.code')}</span>
                    <ArrowUpDown className="w-3 h-3" />
                  </div>
                </th>
                <th
                  onClick={() => handleSort('fullName')}
                  className="py-3 px-4 cursor-pointer hover:text-slate-900 dark:hover:text-white transition"
                >
                  <div className="flex items-center gap-1">
                    <span>{t('leaves.register.colOfficerNameTitle')}</span>
                    <ArrowUpDown className="w-3 h-3" />
                  </div>
                </th>
                <th
                  onClick={() => handleSort('branchName')}
                  className="py-3 px-3 cursor-pointer hover:text-slate-900 dark:hover:text-white transition"
                >
                  <div className="flex items-center gap-1">
                    <span>{t('common.branch')}</span>
                    <ArrowUpDown className="w-3 h-3" />
                  </div>
                </th>
                <th
                  onClick={() => handleSort('casual')}
                  className="py-3 px-3 text-right cursor-pointer hover:text-slate-900 dark:hover:text-white transition"
                >
                  <div className="flex items-center justify-end gap-1">
                    <span>{t('leaves.register.colCasual21')}</span>
                    <ArrowUpDown className="w-3 h-3" />
                  </div>
                </th>
                <th
                  onClick={() => handleSort('medical')}
                  className="py-3 px-3 text-right cursor-pointer hover:text-slate-900 dark:hover:text-white transition"
                >
                  <div className="flex items-center justify-end gap-1">
                    <span>{t('leaves.register.colMedical24')}</span>
                    <ArrowUpDown className="w-3 h-3" />
                  </div>
                </th>
                <th
                  onClick={() => handleSort('duty')}
                  className="py-3 px-3 text-right cursor-pointer hover:text-slate-900 dark:hover:text-white transition"
                >
                  <div className="flex items-center justify-end gap-1">
                    <span>{t('leaves.type.DUTY')}</span>
                    <ArrowUpDown className="w-3 h-3" />
                  </div>
                </th>
                <th
                  onClick={() => handleSort('totalCombined')}
                  className="py-3 px-3 text-right cursor-pointer hover:text-slate-900 dark:hover:text-white transition bg-slate-100/80 dark:bg-slate-800/90 print:bg-gray-200"
                >
                  <div className="flex items-center justify-end gap-1 font-bold">
                    <span>{t('leaves.register.colTotal45')}</span>
                    <ArrowUpDown className="w-3 h-3" />
                  </div>
                </th>
                <th
                  onClick={() => handleSort('remaining')}
                  className="py-3 px-3 text-right cursor-pointer hover:text-slate-900 dark:hover:text-white transition"
                >
                  <div className="flex items-center justify-end gap-1">
                    <span>{t('leaves.register.colRemaining')}</span>
                    <ArrowUpDown className="w-3 h-3" />
                  </div>
                </th>
                <th className="py-3 px-3 text-center print:hidden">{t('common.status')}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800 text-slate-700 dark:text-slate-300">
              {loading ? (
                Array.from({ length: 8 }).map((_, idx) => (
                  <tr key={idx} className="animate-pulse">
                    <td className="py-3 px-3"><div className="h-3 w-4 bg-slate-200 dark:bg-slate-700 rounded mx-auto" /></td>
                    <td className="py-3 px-3"><div className="h-3 w-16 bg-slate-200 dark:bg-slate-700 rounded" /></td>
                    <td className="py-3 px-4"><div className="h-3 w-32 bg-slate-200 dark:bg-slate-700 rounded" /></td>
                    <td className="py-3 px-3"><div className="h-3 w-24 bg-slate-200 dark:bg-slate-700 rounded" /></td>
                    <td className="py-3 px-3"><div className="h-3 w-10 bg-slate-200 dark:bg-slate-700 rounded mx-auto" /></td>
                    <td className="py-3 px-3"><div className="h-3 w-10 bg-slate-200 dark:bg-slate-700 rounded mx-auto" /></td>
                    <td className="py-3 px-3"><div className="h-3 w-10 bg-slate-200 dark:bg-slate-700 rounded mx-auto" /></td>
                    <td className="py-3 px-3"><div className="h-3 w-12 bg-slate-200 dark:bg-slate-700 rounded mx-auto" /></td>
                    <td className="py-3 px-3"><div className="h-3 w-12 bg-slate-200 dark:bg-slate-700 rounded mx-auto" /></td>
                    <td className="py-3 px-3 print:hidden"><div className="h-4 w-14 bg-slate-200 dark:bg-slate-700 rounded mx-auto" /></td>
                  </tr>
                ))
              ) : filteredRecords.length === 0 ? (
                <tr>
                  <td colSpan={10} className="py-12 text-center text-slate-400">
                    <FileText className="w-6 h-6 mx-auto mb-2 text-slate-300" />
                    <span>{t('leaves.register.emptyMessage')}</span>
                  </td>
                </tr>
              ) : (
                (isPrinting ? filteredRecords : pagination.pageItems).map((r, i) => {
                  const isHighUsage = r.remaining <= 10;
                  const isCritical = r.remaining <= 5;
                  const rowNumber = isPrinting
                    ? i + 1
                    : (pagination.page - 1) * pagination.pageSize + i + 1;

                  return (
                    <tr
                      key={r.officerId}
                      className="hover:bg-slate-50/80 dark:hover:bg-slate-800/40 transition"
                    >
                      <td className="py-3 px-3 text-center text-slate-400 font-mono text-[11px]">
                        {formatNumber(rowNumber)}
                      </td>
                      <td className="py-3 px-3 font-mono font-semibold text-slate-900 dark:text-white">
                        {r.officerCode}
                      </td>
                      <td className="py-3 px-4">
                        <div className="font-semibold text-slate-900 dark:text-white">
                          {localizeField(r.fullName, r.fullNameSinhala)}
                        </div>
                        <div className="text-[10px] text-primary-600 dark:text-primary-400 mt-0.5">
                          {r.designation}
                        </div>
                      </td>
                      <td className="py-3 px-3">
                        <div className="font-medium text-slate-800 dark:text-slate-200">
                          {localizeField(r.branchName, r.branchSinhala)}
                        </div>
                      </td>
                      <td className="py-3 px-3 text-right font-mono tabular-nums">
                        <span
                          className={`font-semibold ${
                            r.casual > 18
                              ? 'text-amber-600 dark:text-amber-400'
                              : 'text-slate-700 dark:text-slate-300'
                          }`}
                        >
                          {formatNumber(r.casual)}
                        </span>
                        <span className="text-[11px] text-slate-400">/{formatNumber(21)}</span>
                      </td>
                      <td className="py-3 px-3 text-right font-mono tabular-nums">
                        <span
                          className={`font-semibold ${
                            r.medical > 20
                              ? 'text-rose-600 dark:text-rose-400'
                              : 'text-slate-700 dark:text-slate-300'
                          }`}
                        >
                          {formatNumber(r.medical)}
                        </span>
                        <span className="text-[11px] text-slate-400">/{formatNumber(24)}</span>
                      </td>
                      <td className="py-3 px-3 text-right font-mono tabular-nums font-medium text-indigo-600 dark:text-indigo-400">
                        {formatNumber(r.duty)}
                      </td>
                      <td className="py-3 px-3 text-right font-mono tabular-nums font-bold bg-slate-50/70 dark:bg-slate-800/60 print:bg-gray-100">
                        <span
                          className={
                            isCritical
                              ? 'text-red-600 dark:text-red-400'
                              : isHighUsage
                              ? 'text-amber-600 dark:text-amber-400'
                              : 'text-slate-900 dark:text-white'
                          }
                        >
                          {formatNumber(r.totalCombined)}
                        </span>
                        <span className="text-[11px] font-normal text-slate-400">
                          /{formatNumber(45)}
                        </span>
                      </td>
                      <td className="py-3 px-3 text-right font-mono tabular-nums font-semibold">
                        <span
                          className={`inline-block px-2 py-0.5 rounded-md text-xs ${
                            isCritical
                              ? 'bg-rose-100 text-rose-700 dark:bg-rose-950 dark:text-rose-300'
                              : isHighUsage
                              ? 'bg-amber-100 text-amber-700 dark:bg-amber-950 dark:text-amber-300'
                              : 'bg-emerald-100 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-300'
                          }`}
                        >
                          {t('leaves.common.daysShort', { count: formatNumber(r.remaining) })}
                        </span>
                      </td>
                      <td className="py-3 px-3 text-center print:hidden">
                        {isCritical ? (
                          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-xs font-medium bg-rose-50 text-rose-700 border border-rose-200 dark:bg-rose-950/40 dark:text-rose-300 dark:border-rose-800">
                            <BadgeAlert className="w-3 h-3 text-rose-500" />
                            {t('leaves.register.statusCritical')}
                          </span>
                        ) : isHighUsage ? (
                          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-xs font-medium bg-amber-50 text-amber-700 border border-amber-200 dark:bg-amber-950/40 dark:text-amber-300 dark:border-amber-800">
                            <AlertTriangle className="w-3 h-3 text-amber-500" />
                            {t('leaves.register.statusNearLimit')}
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-xs font-medium bg-emerald-50 text-emerald-700 border border-emerald-200 dark:bg-emerald-950/40 dark:text-emerald-300 dark:border-emerald-800">
                            <CheckCircle2 className="w-3 h-3 text-emerald-500" />
                            {t('leaves.register.statusGood')}
                          </span>
                        )}
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </ResponsiveTable>

        {/* Footer / Summary line */}
        <div className="p-3.5 bg-slate-50 dark:bg-slate-800/80 border-t border-slate-200 dark:border-slate-800 flex flex-col sm:flex-row items-center justify-between text-xs text-slate-500 dark:text-slate-400 gap-2">
          <div>
            {t('leaves.register.showingSummary', {
              filtered: formatNumber(filteredRecords.length),
              total: formatNumber(records.length),
            })}
          </div>
          <div className="flex items-center gap-4 text-[11px] flex-wrap">
            <span>
              {t('leaves.register.casualEntitlementLabel')}{' '}
              <strong className="text-slate-700 dark:text-slate-300">
                {t('leaves.common.daysValue', { count: formatNumber(21) })}
              </strong>
            </span>
            <span>
              {t('leaves.register.medicalEntitlementLabel')}{' '}
              <strong className="text-slate-700 dark:text-slate-300">
                {t('leaves.common.daysValue', { count: formatNumber(24) })}
              </strong>
            </span>
            <span>
              {t('leaves.register.combinedCapLabel')}{' '}
              <strong className="text-slate-700 dark:text-slate-300">
                {t('leaves.common.daysValue', { count: formatNumber(45) })}
              </strong>
            </span>
          </div>
        </div>
      </ResponsiveCard>

      {/* ── Official Sign-off block - printed only ── */}
      <div className="hidden print:grid grid-cols-3 gap-8 mt-12 pt-8 text-xs text-black border-t border-gray-400">
        <div className="text-center">
          <div className="border-b border-black mb-2 pb-6"></div>
          <p className="font-semibold">{t('leaves.register.preparedBy')}</p>
          <p className="text-[10px] text-gray-500">{t('leaves.register.preparedByDept')}</p>
        </div>
        <div className="text-center">
          <div className="border-b border-black mb-2 pb-6"></div>
          <p className="font-semibold">{t('leaves.register.checkedBy')}</p>
          <p className="text-[10px] text-gray-500">{t('leaves.register.checkedByDept')}</p>
        </div>
        <div className="text-center">
          <div className="border-b border-black mb-2 pb-6"></div>
          <p className="font-semibold">{t('leaves.register.approvedBy')}</p>
          <p className="text-[10px] text-gray-500">{t('leaves.register.officialStampSignature')}</p>
        </div>
      </div>
    </PageScrollContainer>
  );
}
