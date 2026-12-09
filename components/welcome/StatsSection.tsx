'use client';

import React from 'react';
import { StatCard } from '@/components/ui/StatCard';
import { ResponsivePageContainer, ResponsiveGrid } from '@/components/responsive';
import { useLanguage } from '@/hooks/useLanguage';

export function StatsSection() {
  const { t, formatNumber } = useLanguage();

  const stats = [
    {
      key: 'roles',
      value: `${formatNumber(10)}+`,
      label: t('welcome.statRolesLabel'),
      sub: t('welcome.statRolesSub'),
      color: 'text-primary-600',
    },
    {
      key: 'onprem',
      value: `${formatNumber(100)}%`,
      label: t('welcome.statOnPremLabel'),
      sub: t('welcome.statOnPremSub'),
      color: 'text-emerald-600',
    },
    {
      key: 'uptime',
      value: `${formatNumber(99.9, { minimumFractionDigits: 1, maximumFractionDigits: 1 })}%`,
      label: t('welcome.statUptimeLabel'),
      sub: t('welcome.statUptimeSub'),
      color: 'text-amber-500',
    },
    {
      key: 'established',
      value: '2026',
      label: t('welcome.statEstablishedLabel'),
      sub: t('welcome.officeName'),
      color: 'text-violet-600',
    },
  ];

  return (
    <section className="w-full bg-white border-y border-slate-100 py-12 sm:py-16 lg:py-20">
      <ResponsivePageContainer maxWidth="fluid" padding="horizontal">
        {/* Subtitle */}
        <p className="mb-8 sm:mb-10 text-center text-[11px] font-bold uppercase tracking-widest text-slate-400">
          {t('welcome.statsSubtitle')}
        </p>

        <ResponsiveGrid
          preset="twoCol"
          className="sm:grid-cols-4 gap-4 sm:gap-6 lg:gap-8 max-w-6xl mx-auto"
        >
          {stats.map(({ key, value, label, sub, color }) => (
            <StatCard
              key={key}
              value={value}
              label={label}
              sub={sub}
              color={color}
            />
          ))}
        </ResponsiveGrid>
      </ResponsivePageContainer>
    </section>
  );
}
