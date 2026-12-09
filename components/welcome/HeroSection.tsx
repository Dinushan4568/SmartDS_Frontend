'use client';

import React from 'react';
import Link from 'next/link';
import { Sparkles, ArrowRight, CheckCircle2, Shield, Zap, Globe } from 'lucide-react';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { DashboardMockup } from '@/components/welcome/DashboardMockup';
import { ResponsivePageContainer } from '@/components/responsive';
import { useLanguage } from '@/hooks/useLanguage';

export function HeroSection() {
  const { t, formatNumber } = useLanguage();

  const featurePills = [
    {
      icon: Shield,
      label: t('welcome.pillSecureLabel'),
      sub: t('welcome.pillSecureSub'),
    },
    {
      icon: Zap,
      label: t('welcome.pillEfficientLabel'),
      sub: t('welcome.pillEfficientSub'),
    },
    {
      icon: Globe,
      label: t('welcome.pillConnectedLabel'),
      sub: t('welcome.pillConnectedSub'),
    },
  ];

  const heroStats = [
    {
      value: `${formatNumber(128)}+`,
      label: t('welcome.heroStatApplications'),
      color: 'text-primary-600',
    },
    {
      value: `${formatNumber(96)}%`,
      label: t('welcome.heroStatCompliance'),
      color: 'text-emerald-600',
    },
    {
      value: `${formatNumber(10)}+`,
      label: t('welcome.heroStatRoles'),
      color: 'text-amber-500',
    },
  ];

  return (
    <section className="relative w-full overflow-hidden bg-white">
      <ResponsivePageContainer
        maxWidth="fluid"
        padding="none"
        className="w-full"
      >
        <div className="flex flex-col lg:flex-row min-h-[calc(100vh-4rem)]">

          {/* ══ LEFT: content panel ══════════════════════════════════ */}
          <div className="flex w-full lg:w-1/2 flex-col justify-center px-4 sm:px-8 md:px-12 lg:px-8 xl:px-14 2xl:px-20 py-10 sm:py-14 md:py-16 lg:py-16 2xl:py-24">

            {/* Badge */}
            <div className="animate-fade-in-up">
              <Badge variant="primary" icon={<Sparkles className="h-3 w-3" />}>
                {t('welcome.heroBadge')}
              </Badge>
            </div>

            {/* Headline with fluid scaling */}
            <h1 className="animate-fade-in-up animation-delay-100 mt-4 sm:mt-6 text-3xl sm:text-4xl md:text-5xl lg:text-4xl xl:text-5xl 2xl:text-6xl font-extrabold leading-tight tracking-tight text-slate-900 max-w-2xl">
              {t('welcome.heroTitleTemplate', { highlight: '__HIGHLIGHT__' })
                .split(/(__HIGHLIGHT__)/)
                .map((part, idx) =>
                  part === '__HIGHLIGHT__' ? (
                    <span key={idx} className="text-primary-600">
                      {t('welcome.heroTitleHighlight')}
                    </span>
                  ) : (
                    <React.Fragment key={idx}>{part}</React.Fragment>
                  )
                )}
            </h1>

            {/* Description */}
            <p className="animate-fade-in-up animation-delay-200 mt-4 sm:mt-5 max-w-xl text-sm sm:text-base lg:text-base xl:text-lg leading-relaxed text-slate-600">
              {t('welcome.heroDescriptionTemplate', { office: '__OFFICE__' })
                .split(/(__OFFICE__)/)
                .map((part, idx) =>
                  part === '__OFFICE__' ? (
                    <strong key={idx} className="font-semibold text-slate-800">
                      {t('welcome.heroDescriptionOffice')}
                    </strong>
                  ) : (
                    <React.Fragment key={idx}>{part}</React.Fragment>
                  )
                )}
            </p>

            {/* CTA row */}
            <div className="animate-fade-in-up animation-delay-300 mt-6 sm:mt-8 flex flex-wrap items-center gap-2.5 sm:gap-3">
              <Link href="/login">
                <Button
                  variant="primary"
                  size="md"
                  iconRight={<ArrowRight className="h-4 w-4" />}
                >
                  {t('welcome.ctaStaffSignIn')}
                </Button>
              </Link>
              <Link href="/test-accounts">
                <Button
                  variant="outline"
                  size="md"
                  className="border-amber-300 bg-amber-50/70 hover:bg-amber-100 text-amber-800 font-bold"
                >
                  ⚡ {t('welcome.ctaTestAccounts')}
                </Button>
              </Link>
              <Link href="/register">
                <Button
                  variant="ghost"
                  size="md"
                  className="text-slate-600 hover:text-slate-900"
                >
                  {t('welcome.ctaCreateAccount')}
                </Button>
              </Link>
            </div>

            {/* Feature pills */}
            <div className="animate-fade-in-up animation-delay-400 mt-6 sm:mt-8 flex flex-wrap gap-4 sm:gap-6">
              {featurePills.map(({ label, sub }, idx) => (
                <div key={idx} className="flex items-center gap-2">
                  <CheckCircle2 className="h-4 w-4 shrink-0 text-primary-600" />
                  <div>
                    <p className="text-xs font-bold text-slate-800">{label}</p>
                    <p className="text-[10px] text-slate-400">{sub}</p>
                  </div>
                </div>
              ))}
            </div>

            {/* Hero stats */}
            <div className="animate-fade-in-up animation-delay-500 mt-6 sm:mt-8 flex flex-wrap gap-6 sm:gap-8 border-t border-slate-100 pt-5 sm:pt-6">
              {heroStats.map(({ value, label, color }, idx) => (
                <div key={idx} className="flex flex-col">
                  <span className={`text-xl sm:text-2xl font-extrabold ${color}`}>{value}</span>
                  <span className="text-[11px] sm:text-xs text-slate-500">{label}</span>
                </div>
              ))}
            </div>
          </div>

          {/* ══ RIGHT: dashboard mockup panel ════════════════════════ */}
          <div
            className="hidden lg:flex lg:w-1/2 relative items-center justify-center overflow-hidden
                       bg-gradient-to-br from-primary-600 via-primary-700 to-primary-900 p-6 xl:p-10 2xl:p-16"
          >
            {/* Decorative blur circles */}
            <div className="absolute -top-24 -right-24 h-96 w-96 rounded-full bg-white/5 blur-3xl pointer-events-none" />
            <div className="absolute -bottom-24 -left-24 h-96 w-96 rounded-full bg-primary-950/40 blur-3xl pointer-events-none" />
            <div className="absolute top-1/3 left-1/3 h-64 w-64 rounded-full bg-primary-500/20 blur-2xl pointer-events-none" />

            {/* Floating dashboard */}
            <div className="animate-slide-in-right relative z-10 w-full flex items-center justify-center px-4">
              <DashboardMockup />
            </div>
          </div>

        </div>
      </ResponsivePageContainer>
    </section>
  );
}
