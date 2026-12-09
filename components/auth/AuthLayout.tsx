'use client';

import React from 'react';
import Link from 'next/link';
import { Sparkles, Check, Waves } from 'lucide-react';
import { useLanguage } from '@/hooks/useLanguage';

export interface FeatureCardItem {
  icon?: React.ReactNode;
  title: string;
  description: string;
}

export interface AuthLayoutProps {
  heroPillText?: string;
  heroTitle: string;
  heroSubtitle?: string;
  features?: FeatureCardItem[];
  portalSubtitle?: string;
  cardTitle: string;
  cardSubtitle: string;
  footerNote?: string;
  children: React.ReactNode;
}

export const AuthLayout: React.FC<AuthLayoutProps> = ({
  heroPillText,
  heroTitle,
  heroSubtitle,
  features,
  portalSubtitle,
  cardTitle,
  cardSubtitle,
  footerNote,
  children,
}) => {
  const { t } = useLanguage();

  const resolvedHeroPillText = heroPillText ?? t('auth.officePill');
  const resolvedHeroSubtitle = heroSubtitle ?? t('auth.heroSubtitle');
  const resolvedPortalSubtitle = portalSubtitle ?? t('auth.portalSubtitle');
  const resolvedFooterNote = footerNote ?? t('auth.defaultFooterNote');
  const resolvedFeatures: FeatureCardItem[] = features ?? [
    {
      icon: <Sparkles className="w-3.5 h-3.5 text-blue-200" />,
      title: t('auth.featureSmartWorkflowsTitle'),
      description: t('auth.featureSmartWorkflowsDesc'),
    },
    {
      icon: <Check className="w-3.5 h-3.5 text-blue-200" />,
      title: t('auth.featureSecureRecordsTitle'),
      description: t('auth.featureSecureRecordsDesc'),
    },
    {
      icon: <Waves className="w-3.5 h-3.5 text-blue-200" />,
      title: t('auth.featureBetterServiceTitle'),
      description: t('auth.featureBetterServiceDesc'),
    },
  ];

  return (
    <div className="min-h-screen flex flex-col lg:flex-row bg-white dark:bg-slate-950 font-sans selection:bg-blue-500 selection:text-white">
      {/* ── Left Hero Panel (Visual Design matching Screenshots) ──────────────── */}
      <div className="hidden lg:flex lg:w-1/2 flex-col justify-between p-10 xl:p-14 bg-gradient-to-br from-blue-600 via-blue-700 to-indigo-900 text-white relative overflow-hidden">
        {/* Subtle decorative mesh background */}
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_right,rgba(255,255,255,0.16),transparent_50%)] pointer-events-none" />
        <div className="absolute -bottom-24 -left-24 w-96 h-96 bg-blue-500/30 rounded-full blur-3xl pointer-events-none" />

        {/* Top Brand Logo */}
        <div className="relative z-10">
          <Link href="/welcome" className="inline-flex items-center gap-3 group">
            <img
              src="/logo.png"
              alt={t('auth.logoAlt')}
              className="w-10 h-10 object-contain shrink-0 rounded-xl bg-white/95 p-1 shadow-md shadow-blue-900/30 group-hover:scale-105 transition-transform"
            />
            <div>
              <div className="text-xl font-black text-white tracking-tight leading-none">
                SmartDS
              </div>
              <div className="text-[9px] font-extrabold uppercase tracking-[0.2em] text-blue-200 mt-1 leading-none">
                {t('auth.brandSubtitle')}
              </div>
            </div>
          </Link>
        </div>

        {/* Middle Hero Showcase */}
        <div className="relative z-10 my-auto py-8">
          {/* Pill Badge */}
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/10 backdrop-blur-md border border-white/20 text-xs font-semibold text-white mb-6 shadow-xs">
            <span className="w-2 h-2 rounded-full bg-cyan-300 animate-pulse" />
            <span>{resolvedHeroPillText}</span>
          </div>

          {/* Display Headline */}
          <h1 className="text-4xl xl:text-5xl font-black text-white tracking-tight leading-[1.15] max-w-xl">
            {heroTitle}
          </h1>

          {/* Subtitle */}
          <p className="text-blue-100 text-sm xl:text-base leading-relaxed mt-5 max-w-lg font-normal">
            {resolvedHeroSubtitle}
          </p>
        </div>

        {/* Bottom Feature Cards */}
        <div className="relative z-10 pt-6">
          <div className="grid grid-cols-3 gap-3.5">
            {resolvedFeatures.map((item, idx) => (
              <div
                key={idx}
                className="bg-white/10 backdrop-blur-md border border-white/15 rounded-2xl p-3.5 text-white hover:bg-white/15 transition-all shadow-xs"
              >
                <div className="w-7 h-7 rounded-lg bg-white/15 border border-white/20 flex items-center justify-center mb-2.5">
                  {item.icon || <Sparkles className="w-3.5 h-3.5 text-blue-200" />}
                </div>
                <div className="text-xs xl:text-sm font-bold text-white tracking-tight">
                  {item.title}
                </div>
                <div className="text-[11px] text-blue-100 mt-1 leading-snug line-clamp-2">
                  {item.description}
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* ── Right Content Form Panel ────────────────────────────────────────── */}
      <div className="w-full lg:w-1/2 flex flex-col justify-between items-center p-6 sm:p-10 xl:p-12 min-h-screen relative overflow-y-auto">
        {/* Mobile Header */}
        <div className="w-full max-w-[460px] flex items-center justify-between lg:hidden mb-4">
          <Link href="/welcome" className="flex items-center gap-2.5">
            <img
              src="/logo.png"
              alt={t('auth.logoAlt')}
              className="w-8 h-8 object-contain shrink-0"
            />
            <span className="font-extrabold text-slate-900 dark:text-white text-sm">SmartDS</span>
          </Link>
          <span className="text-[10px] font-semibold px-2 py-0.5 rounded-full bg-blue-50 text-blue-700 border border-blue-200 dark:bg-blue-950 dark:text-blue-300">
            {resolvedHeroPillText}
          </span>
        </div>

        {/* Centered Auth Card Container */}
        <div className="w-full max-w-[460px] my-auto py-2">
          {/* Top Brand Logo */}
          <img
            src="/logo.png"
            alt={t('auth.logoAlt')}
            className="w-12 h-12 object-contain mx-auto mb-3"
          />

          {/* Subtitle tag */}
          <div className="text-[11px] font-extrabold tracking-widest uppercase text-blue-600 dark:text-blue-400 text-center">
            {resolvedPortalSubtitle}
          </div>

          {/* Main Title */}
          <h2 className="text-2xl sm:text-3xl font-black text-slate-900 dark:text-white text-center mt-1 tracking-tight">
            {cardTitle}
          </h2>

          {/* Subtitle */}
          <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 text-center mt-1.5 mb-6 leading-relaxed">
            {cardSubtitle}
          </p>

          {/* Main Form Slot */}
          {children}

          {/* Footer Note */}
          <div className="mt-8 text-center text-[11px] text-slate-400 dark:text-slate-500">
            {resolvedFooterNote}
          </div>
        </div>
      </div>
    </div>
  );
};
