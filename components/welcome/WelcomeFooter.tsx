'use client';

import React from 'react';
import { ResponsivePageContainer } from '@/components/responsive';
import { useLanguage } from '@/hooks/useLanguage';

export function WelcomeFooter() {
  const { t } = useLanguage();
  const year = new Date().getFullYear();

  return (
    <footer className="w-full bg-slate-900 text-slate-400">
      <ResponsivePageContainer
        maxWidth="fluid"
        padding="horizontal"
        className="py-8 sm:py-10"
      >
        <div className="flex flex-col items-center gap-5 sm:flex-row sm:justify-between text-center sm:text-left">

          {/* Left: logo + tagline */}
          <div className="flex items-center gap-2.5">
            <img
              src="/logo.png"
              alt={t('welcome.logoAlt')}
              className="h-8 w-8 shrink-0 object-contain rounded-lg bg-white/95 p-0.5"
            />
            <div>
              <p className="text-sm font-extrabold text-white leading-none">SmartDS</p>
              <p className="text-[10px] text-slate-500 leading-none mt-0.5">
                {t('welcome.footerTagline')}
              </p>
            </div>
          </div>

          {/* Center: breadcrumb */}
          <div className="flex items-center gap-1.5 text-[11px] text-slate-500 justify-center flex-wrap">
            <span className="font-semibold text-slate-300">SmartDS</span>
            <span>›</span>
            <span>{t('welcome.footerBreadcrumbSecretariat')}</span>
            <span>›</span>
            <span>{t('welcome.officeName')}</span>
          </div>

          {/* Right: copyright */}
          <p className="text-[11px] text-slate-500">
            {t('welcome.footerCopyright', { year: String(year) })}
          </p>

        </div>
      </ResponsivePageContainer>
    </footer>
  );
}
