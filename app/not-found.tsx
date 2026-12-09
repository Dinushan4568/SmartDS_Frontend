'use client';

import Link from 'next/link';
import { useLanguage } from '@/hooks/useLanguage';

export default function NotFound() {
  const { t } = useLanguage();

  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-slate-50 p-4 text-center dark:bg-slate-950">
      <div className="max-w-md rounded-2xl bg-white p-8 shadow-sm ring-1 ring-slate-200 dark:bg-slate-900 dark:ring-slate-800">
        <h1 className="text-4xl font-extrabold text-slate-900 dark:text-white">404</h1>
        <p className="mt-2 text-lg font-medium text-slate-700 dark:text-slate-300">
          {t('welcome.notFoundTitle')}
        </p>
        <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
          {t('welcome.notFoundDescription')}
        </p>
        <div className="mt-6">
          <Link
            href="/dashboard"
            className="inline-flex items-center justify-center rounded-lg bg-emerald-600 px-4 py-2 text-sm font-semibold text-white shadow-sm hover:bg-emerald-500 transition-colors"
          >
            {t('welcome.returnToDashboard')}
          </Link>
        </div>
      </div>
    </div>
  );
}
