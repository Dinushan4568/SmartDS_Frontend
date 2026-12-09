'use client';

import React from 'react';
import { useRouter } from 'next/navigation';
import { Button } from '@/components/ui/Button';
import { ResponsivePageContainer } from '@/components/responsive';
import { useLanguage } from '@/hooks/useLanguage';

export function WelcomeHeader() {
  const router = useRouter();
  const { t } = useLanguage();

  return (
    <header className="sticky top-0 z-50 h-16 w-full bg-white/95 backdrop-blur-md border-b border-slate-200">
      <ResponsivePageContainer
        maxWidth="fluid"
        padding="none"
        className="flex h-full items-center justify-between px-4 sm:px-6 lg:px-8 xl:px-12"
      >
        {/* Logo */}
        <div className="flex items-center gap-2.5 min-w-0">
          <img
            src="/logo.png"
            alt={t('welcome.logoAlt')}
            className="h-9 w-9 shrink-0 object-contain"
          />
          <div className="min-w-0">
            <p className="text-sm font-extrabold text-slate-800 leading-none truncate">SmartDS</p>
            <p className="text-[10px] text-slate-400 tracking-widest leading-none mt-0.5 uppercase truncate">
              {t('welcome.brandSubtitle')}
            </p>
          </div>
        </div>

        {/* Right side */}
        <div className="flex items-center gap-2.5 sm:gap-3 shrink-0">
          {/* Office pill */}
          <span className="hidden md:inline-flex items-center gap-2 rounded-full bg-slate-100 border border-slate-200 px-3 py-1.5 text-[11px] font-semibold text-slate-600">
            <span className="h-1.5 w-1.5 rounded-full bg-emerald-500 animate-pulse" />
            {t('welcome.officeName')}
          </span>

          {/* Test Accounts directory */}
          <Button
            variant="ghost"
            size="sm"
            onClick={() => router.push('/test-accounts')}
            className="text-amber-700 bg-amber-50 hover:bg-amber-100 border border-amber-200 dark:border-amber-800 font-bold"
          >
            ⚡ {t('welcome.testAccountsBtn')}
          </Button>

          {/* Register & Login buttons */}
          <Button
            variant="outline"
            size="sm"
            onClick={() => router.push('/register')}
          >
            {t('welcome.registerBtn')}
          </Button>
          <Button
            variant="primary"
            size="sm"
            onClick={() => router.push('/login')}
          >
            {t('welcome.staffLoginBtn')}
          </Button>
        </div>
      </ResponsivePageContainer>
    </header>
  );
}
