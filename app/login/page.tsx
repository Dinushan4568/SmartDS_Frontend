'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { Mail, Lock, Eye, EyeOff, AlertCircle, ChevronDown, ChevronUp } from 'lucide-react';
import { api } from '@/lib/api';
import { AuthLayout } from '@/components/auth/AuthLayout';
import { useLanguage } from '@/hooks/useLanguage';

const DEMO_ACCOUNTS = [
  { username: 'ds@sooriyawewa.ds.gov.lk', labelKey: 'auth.demoDs', role: 'ADMIN', pass: 'Admin@123' },
  { username: 'ads@sooriyawewa.ds.gov.lk', labelKey: 'auth.demoAds', role: 'STAFF_OFFICER', pass: 'Admin@123' },
  { username: 'ao@sooriyawewa.ds.gov.lk', labelKey: 'auth.demoAo', role: 'SECTION_HEAD', pass: 'Admin@123' },
  { username: 'maintainer@sooriyawewa.ds.gov.lk', labelKey: 'auth.demoMaintainer', role: 'DEV', pass: 'Admin@123' },
  { username: 'storekeeper@sooriyawewa.ds.gov.lk', labelKey: 'auth.demoStorekeeper', role: 'PMA', pass: 'Admin@123' },
  { username: 'leaves@sooriyawewa.ds.gov.lk', labelKey: 'auth.demoLeaves', role: 'PMA', pass: 'Admin@123' },
];

export default function LoginPage() {
  const router = useRouter();
  const { t, formatNumber } = useLanguage();
  const [emailOrUsername, setEmailOrUsername] = useState('ds@sooriyawewa.ds.gov.lk');
  const [password, setPassword] = useState('Admin@123');
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(true);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [showDemoSelector, setShowDemoSelector] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);

    try {
      const response = await api.post<{
        success: boolean;
        message: string;
        data: { token: string; user: any };
      }>('/auth/login', { username: emailOrUsername, password });

      if (response.success && response.data.token) {
        api.setToken(response.data.token);
        api.setUser(response.data.user);
        router.push('/dashboard');
      } else {
        setError(response.message || t('auth.loginFailed'));
      }
    } catch (err: any) {
      setError(err.message || t('auth.authFailed'));
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthLayout
      heroPillText={t('auth.officePill')}
      heroTitle={t('auth.loginHeroTitle')}
      heroSubtitle={t('auth.heroSubtitle')}
      portalSubtitle={t('auth.portalSubtitle')}
      cardTitle={t('auth.loginCardTitle')}
      cardSubtitle={t('auth.loginCardSubtitle')}
      footerNote={t('auth.loginFooterNote')}
    >
      {/* Error Alert */}
      {error && (
        <div className="mb-5 p-3.5 rounded-xl border border-rose-200 dark:border-rose-900 bg-rose-50 dark:bg-rose-950/40 text-rose-700 dark:text-rose-300 text-xs flex items-start gap-2.5">
          <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
          <div className="flex-1 leading-relaxed">{error}</div>
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-4">
        {/* Official Email / Username */}
        <div>
          <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
            {t('auth.officialEmailLabel')}
          </label>
          <div className="relative">
            <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400">
              <Mail className="w-4 h-4" />
            </div>
            <input
              type="text"
              required
              value={emailOrUsername}
              onChange={(e) => setEmailOrUsername(e.target.value)}
              placeholder={t('auth.officialEmailPlaceholder')}
              className="w-full pl-10 pr-3.5 py-2.5 text-xs sm:text-sm rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 placeholder:text-slate-400 focus:outline-hidden focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition shadow-2xs"
            />
          </div>
        </div>

        {/* Password */}
        <div>
          <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
            {t('auth.passwordLabel')}
          </label>
          <div className="relative">
            <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400">
              <Lock className="w-4 h-4" />
            </div>
            <input
              type={showPassword ? 'text' : 'password'}
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder={t('auth.passwordPlaceholder')}
              className="w-full pl-10 pr-10 py-2.5 text-xs sm:text-sm rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 placeholder:text-slate-400 focus:outline-hidden focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition shadow-2xs"
            />
            <button
              type="button"
              onClick={() => setShowPassword(!showPassword)}
              aria-label={showPassword ? t('auth.hidePassword') : t('auth.showPassword')}
              title={showPassword ? t('auth.hidePassword') : t('auth.showPassword')}
              className="absolute inset-y-0 right-0 pr-3.5 flex items-center text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 transition"
              tabIndex={-1}
            >
              {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
            </button>
          </div>
        </div>

        {/* Remember me & Forgot Password */}
        <div className="flex items-center justify-between text-xs pt-0.5">
          <label className="flex items-center gap-2 cursor-pointer select-none text-slate-600 dark:text-slate-400">
            <input
              type="checkbox"
              checked={rememberMe}
              onChange={(e) => setRememberMe(e.target.checked)}
              className="w-4 h-4 rounded-md border-slate-300 dark:border-slate-700 text-blue-600 focus:ring-blue-500"
            />
            <span>{t('auth.rememberMe')}</span>
          </label>

          <Link
            href="/forgot-password"
            className="font-semibold text-blue-600 hover:text-blue-700 dark:text-blue-400 transition"
          >
            {t('auth.forgotPasswordLink')}
          </Link>
        </div>

        {/* Submit Button */}
        <button
          type="submit"
          disabled={loading}
          className="w-full py-3 px-4 rounded-xl bg-blue-600 hover:bg-blue-700 active:bg-blue-800 text-white font-bold text-sm shadow-md shadow-blue-500/25 transition-all disabled:opacity-60 flex items-center justify-center gap-2 mt-2 cursor-pointer"
        >
          {loading ? (
            <span className="inline-block w-4 h-4 border-2 border-white/40 border-t-white rounded-full animate-spin" />
          ) : (
            t('auth.loginButton')
          )}
        </button>
      </form>

      {/* Switch to Register */}
      <div className="text-center text-xs text-slate-500 dark:text-slate-400 mt-4">
        <span>{t('auth.noAccountPrompt')} </span>
        <Link
          href="/register"
          className="font-bold text-blue-600 hover:text-blue-700 dark:text-blue-400 transition"
        >
          {t('auth.registerLink')}
        </Link>
      </div>

      {/* Quick Demo Accounts Drawer */}
      <div className="mt-6 pt-4 border-t border-slate-100 dark:border-slate-800/80">
        <button
          type="button"
          onClick={() => setShowDemoSelector(!showDemoSelector)}
          className="w-full flex items-center justify-between text-[11px] font-semibold text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-slate-200 transition py-1"
        >
          <span>⚡ {t('auth.quickDemoCredentials')}</span>
          {showDemoSelector ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
        </button>

        {showDemoSelector && (
          <div className="space-y-2 mt-2.5">
            <div className="grid grid-cols-2 gap-1.5">
              {DEMO_ACCOUNTS.map((acc) => (
                <button
                  key={acc.username}
                  type="button"
                  onClick={() => {
                    setEmailOrUsername(acc.username);
                    setPassword(acc.pass);
                    setError(null);
                  }}
                  className="text-left p-2 rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/40 hover:bg-blue-50 dark:hover:bg-blue-950/40 hover:border-blue-200 text-[11px] transition"
                >
                  <div className="font-bold text-slate-800 dark:text-slate-200">{t(acc.labelKey)}</div>
                  <div className="text-[10px] text-slate-500 font-mono truncate">{acc.username}</div>
                </button>
              ))}
            </div>
            <Link
              href="/test-accounts"
              className="block text-center py-2 px-3 rounded-lg border border-dashed border-blue-300 dark:border-blue-800 bg-blue-50/60 dark:bg-blue-950/40 text-[11px] font-semibold text-blue-600 dark:text-blue-400 hover:bg-blue-100 dark:hover:bg-blue-900/60 transition"
            >
              🚀 {t('auth.viewTestAccountsLink', { count: formatNumber(35) })} →
            </Link>
          </div>
        )}
      </div>
    </AuthLayout>
  );
}
