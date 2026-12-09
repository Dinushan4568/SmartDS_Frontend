'use client';

import React from 'react';
import {
  LayoutDashboard,
  FileText,
  ClipboardList,
  GitBranch,
  Users,
  CheckCircle2,
} from 'lucide-react';
import { useLanguage } from '@/hooks/useLanguage';

/* ── Sidebar nav item data ───────────────────────── */
interface SidebarItem {
  icon: React.ElementType;
  labelKey: string;
  active?: boolean;
}

const sidebarItems: SidebarItem[] = [
  { icon: LayoutDashboard, labelKey: 'welcome.mockupNavDashboard', active: true },
  { icon: FileText, labelKey: 'welcome.mockupNavDocuments' },
  { icon: ClipboardList, labelKey: 'welcome.mockupNavApplications' },
  { icon: GitBranch, labelKey: 'welcome.mockupNavWorkflows' },
  { icon: FileText, labelKey: 'welcome.mockupNavReports' },
  { icon: Users, labelKey: 'welcome.mockupNavStaff' },
];

export function DashboardMockup() {
  const { t, formatNumber } = useLanguage();

  /* ── Mini stat data ──────────────────────────────── */
  const stats = [
    {
      label: t('welcome.mockupStatAppsLabel'),
      value: formatNumber(128),
      sub: t('welcome.mockupStatAppsSub', {
        percent: `+${formatNumber(32.4, { minimumFractionDigits: 1, maximumFractionDigits: 1 })}%`,
      }),
      color: 'text-primary-600',
    },
    {
      label: t('welcome.mockupStatDocsLabel'),
      value: formatNumber(24),
      sub: t('welcome.mockupStatDocsSub', { count: formatNumber(8) }),
      color: 'text-amber-500',
    },
    {
      label: t('welcome.mockupStatComplianceLabel'),
      value: `${formatNumber(96)}%`,
      sub: t('welcome.mockupStatComplianceSub', {
        percent: `+${formatNumber(4.2, { minimumFractionDigits: 1, maximumFractionDigits: 1 })}%`,
      }),
      color: 'text-emerald-600',
    },
  ];

  return (
    <div className="relative w-full max-w-[460px] xl:max-w-[520px] select-none pointer-events-none transition-all duration-150">
      {/* glow ring */}
      <div className="absolute inset-0 rounded-[40px] bg-white/5 blur-3xl" />

      {/* ── Secure System toast (top-left) ────────── */}
      <div className="animate-float-slow animation-delay-200 absolute -top-4 sm:-top-5 left-2 sm:left-4 z-20 flex items-center gap-2.5 bg-white rounded-xl shadow-xl px-3 sm:px-4 py-2.5 sm:py-3 w-44 sm:w-52">
        <div className="flex h-7 w-7 sm:h-8 sm:w-8 shrink-0 items-center justify-center rounded-full bg-emerald-100">
          <CheckCircle2 className="h-4 w-4 text-emerald-600" />
        </div>
        <div className="min-w-0">
          <p className="text-[11px] font-bold text-slate-800 truncate">
            {t('welcome.mockupSecureTitle')}
          </p>
          <p className="text-[10px] text-emerald-500 font-medium truncate">
            {t('welcome.mockupSecureSub')}
          </p>
        </div>
      </div>

      {/* ── Main dashboard card ───────────────────── */}
      <div className="relative z-10 mt-6 sm:mt-8 rounded-2xl overflow-hidden shadow-2xl bg-white border border-slate-200">
        <div className="flex">
          {/* Sidebar strip */}
          <div className="w-28 sm:w-36 shrink-0 bg-slate-50 border-r border-slate-200 py-3 sm:py-4 px-2 sm:px-3 space-y-1">
            <p className="text-[9px] uppercase tracking-widest font-bold text-slate-400 px-1 sm:px-2 mb-2 sm:mb-3">
              {t('welcome.mockupMainMenu')}
            </p>
            {sidebarItems.map(({ icon: Icon, labelKey, active }) => (
              <div
                key={labelKey}
                className={`flex items-center gap-1.5 sm:gap-2 px-1.5 sm:px-2 py-1.5 rounded-lg text-[10px] font-medium transition-colors ${
                  active
                    ? 'bg-primary-600 text-white font-semibold shadow-xs'
                    : 'text-slate-500 hover:bg-slate-100'
                }`}
              >
                <Icon className="h-3 w-3 shrink-0" />
                <span className="truncate">{t(labelKey)}</span>
              </div>
            ))}
          </div>

          {/* Main content */}
          <div className="flex-1 p-3 sm:p-4 space-y-2.5 sm:space-y-3 min-w-0">
            {/* Greeting */}
            <div className="flex items-start justify-between gap-2">
              <div className="min-w-0">
                <p className="text-[10px] text-slate-400 leading-none">
                  {t('welcome.mockupOverviewLabel')}
                </p>
                <h3 className="text-xs sm:text-sm font-bold text-slate-800 leading-tight mt-0.5 truncate">
                  {t('welcome.officeName')}
                </h3>
                <p className="text-[10px] text-slate-400 mt-0.5 hidden sm:block">
                  {t('welcome.mockupServiceSubtitle')}
                </p>
              </div>
              <span className="shrink-0 text-[9px] font-mono text-slate-400 bg-slate-100 rounded px-1.5 py-0.5">
                {t('welcome.mockupLanActive')}
              </span>
            </div>

            {/* Stat row */}
            <div className="grid grid-cols-3 gap-1.5 sm:gap-2">
              {stats.map(({ label, value, sub, color }, idx) => (
                <div key={idx} className="bg-slate-50 rounded-xl p-2 sm:p-2.5 min-w-0">
                  <p className="text-[8px] sm:text-[9px] text-slate-500 leading-tight truncate">{label}</p>
                  <p className={`text-base sm:text-lg font-extrabold mt-0.5 ${color}`}>{value}</p>
                  <p className="text-[8px] text-slate-400 mt-0.5 truncate hidden sm:block">{sub}</p>
                </div>
              ))}
            </div>

            {/* Workflow progress bar */}
            <div>
              <div className="flex justify-between items-center mb-1 text-[9px]">
                <span className="font-semibold text-slate-600">
                  {t('welcome.mockupWorkflowTitle')}
                </span>
                <span className="text-primary-600 font-medium">
                  {t('welcome.mockupWorkflowCompliant', { percent: formatNumber(96) })}
                </span>
              </div>
              <div className="flex gap-1 h-1.5 w-full bg-slate-100 rounded-full overflow-hidden">
                <div className="h-full bg-primary-600 rounded-full" style={{ width: '55%' }} />
                <div className="h-full bg-primary-400 rounded-full" style={{ width: '25%' }} />
                <div className="h-full bg-emerald-400 rounded-full" style={{ width: '16%' }} />
              </div>
            </div>

            {/* Quick-stat pill row */}
            <div className="flex items-center gap-1.5 sm:gap-2 pt-1 border-t border-slate-100 text-[9px] text-slate-500">
              <span className="inline-flex items-center gap-1">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
                {t('welcome.mockupDbOnline')}
              </span>
              <span>•</span>
              <span className="truncate">{t('welcome.mockupPort', { port: '5001' })}</span>
              <span className="hidden sm:inline">•</span>
              <span className="font-mono text-primary-600 font-semibold hidden sm:inline">
                {t('welcome.mockupRolesCount', { count: formatNumber(10) })}
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* ── Digital documents toast (bottom-right) ── */}
      <div className="animate-float animation-delay-400 absolute -bottom-4 right-0 sm:right-2 z-20 flex items-center gap-2.5 sm:gap-3 bg-white rounded-2xl shadow-xl px-3 sm:px-4 py-2.5 sm:py-3 w-44 sm:w-48 border border-slate-100">
        <div className="flex h-7 w-7 sm:h-8 sm:w-8 shrink-0 items-center justify-center rounded-lg bg-primary-100">
          <FileText className="h-4 w-4 text-primary-600" />
        </div>
        <div className="flex-1 min-w-0">
          <p className="text-[11px] font-bold text-slate-800 truncate">
            {t('welcome.mockupDocsToastTitle')}
          </p>
          <p className="text-[10px] text-slate-400">{t('welcome.mockupDocsToastSub')}</p>
          <div className="mt-1 h-1 w-full bg-slate-100 rounded-full overflow-hidden">
            <div className="h-full bg-primary-600 rounded-full" style={{ width: '76%' }} />
          </div>
          <p className="text-[9px] text-primary-600 font-semibold mt-0.5 text-right">
            {`${formatNumber(76)}%`}
          </p>
        </div>
      </div>
    </div>
  );
}
