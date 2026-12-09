'use client';

import React, { useState, useMemo } from 'react';
import Link from 'next/link';
import { Mail, AlertCircle, CheckCircle2, ArrowRight, Zap, Check, Info } from 'lucide-react';
import { api } from '@/lib/api';
import { AuthLayout, FeatureCardItem } from '@/components/auth/AuthLayout';
import { useLanguage } from '@/hooks/useLanguage';

export default function ForgotPasswordPage() {
  const { t } = useLanguage();
  const [email, setEmail] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);

  const forgotPasswordFeatures = useMemo<FeatureCardItem[]>(
    () => [
      {
        icon: <Zap className="w-3.5 h-3.5 text-blue-200" />,
        title: t('auth.forgotFeatureSecureTitle'),
        description: t('auth.forgotFeatureSecureDesc'),
      },
      {
        icon: <Mail className="w-3.5 h-3.5 text-blue-200" />,
        title: t('auth.forgotFeatureEmailTitle'),
        description: t('auth.forgotFeatureEmailDesc'),
      },
      {
        icon: <Check className="w-3.5 h-3.5 text-blue-200" />,
        title: t('auth.forgotFeatureQuickTitle'),
        description: t('auth.forgotFeatureQuickDesc'),
      },
    ],
    [t]
  );

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);

    try {
      const response = await api.post<any>('/auth/forgot-password', { email });
      if (response && response.success) {
        setSuccessMessage(response.message || t('auth.forgotSuccessFallback'));
      } else {
        setError(response.message || t('auth.forgotErrorSubmit'));
      }
    } catch (err: any) {
      setError(err.message || t('auth.forgotErrorGeneric'));
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthLayout
      heroPillText={t('auth.forgotHeroPill')}
      heroTitle={t('auth.forgotHeroTitle')}
      heroSubtitle={t('auth.forgotHeroSubtitle')}
      features={forgotPasswordFeatures}
      portalSubtitle={t('auth.portalSubtitle')}
      cardTitle={t('auth.forgotCardTitle')}
      cardSubtitle={t('auth.forgotCardSubtitle')}
      footerNote={t('auth.forgotFooterNote')}
    >
      {/* Success Notification Card */}
      {successMessage ? (
        <div className="p-6 rounded-2xl border border-emerald-200 dark:border-emerald-900 bg-emerald-50/80 dark:bg-emerald-950/30 text-center space-y-4 shadow-sm animate-fade-in">
          <div className="w-12 h-12 rounded-full bg-emerald-100 dark:bg-emerald-900/50 text-emerald-600 dark:text-emerald-400 flex items-center justify-center mx-auto">
            <CheckCircle2 className="w-6 h-6" />
          </div>
          <div>
            <h3 className="text-base font-bold text-slate-900 dark:text-white">
              {t('auth.forgotSuccessTitle')}
            </h3>
            <p className="text-xs text-slate-600 dark:text-slate-300 mt-2 leading-relaxed">
              {successMessage}
            </p>
          </div>
          <div className="p-3.5 rounded-xl bg-white/80 dark:bg-slate-900/80 border border-emerald-100 dark:border-emerald-900/50 text-[11px] text-slate-500 text-left space-y-1">
            <div className="font-semibold text-slate-800 dark:text-slate-200">
              {t('auth.forgotNextStepsTitle')}
            </div>
            <div>
              {t('auth.forgotNextStep1', { maintainer: '__MAINTAINER__' })
                .split(/(__MAINTAINER__)/)
                .map((part, idx) =>
                  part === '__MAINTAINER__' ? (
                    <strong key={idx}>{t('auth.systemMaintainer')}</strong>
                  ) : (
                    <React.Fragment key={idx}>{part}</React.Fragment>
                  )
                )}
            </div>
            <div>{t('auth.forgotNextStep2')}</div>
            <div>{t('auth.forgotNextStep3')}</div>
          </div>
          <div className="pt-2">
            <Link
              href="/login"
              className="inline-flex items-center justify-center gap-2 w-full py-2.5 px-4 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-semibold text-xs shadow-md transition"
            >
              <span>{t('auth.backToSignIn')}</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>
        </div>
      ) : (
        <>
          {/* Error Alert */}
          {error && (
            <div className="mb-5 p-3.5 rounded-xl border border-rose-200 dark:border-rose-900 bg-rose-50 dark:bg-rose-950/40 text-rose-700 dark:text-rose-300 text-xs flex items-start gap-2.5">
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
              <div className="flex-1 leading-relaxed">{error}</div>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            {/* Official Email Address */}
            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
                {t('auth.officialEmailLabel')}
              </label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400">
                  <Mail className="w-4 h-4" />
                </div>
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder={t('auth.officialEmailPlaceholder')}
                  className="w-full pl-10 pr-3.5 py-2.5 text-xs sm:text-sm rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 placeholder:text-slate-400 focus:outline-hidden focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition shadow-2xs"
                />
              </div>
            </div>

            {/* Submit Action Button (SEND RESET LINK) */}
            <button
              type="submit"
              disabled={loading}
              className="w-full py-3 px-4 rounded-xl bg-blue-600 hover:bg-blue-700 active:bg-blue-800 text-white font-bold text-xs sm:text-sm tracking-wide uppercase shadow-md shadow-blue-500/25 transition-all disabled:opacity-60 flex items-center justify-center gap-2 mt-2 cursor-pointer"
            >
              {loading ? (
                <span className="inline-block w-4 h-4 border-2 border-white/40 border-t-white rounded-full animate-spin" />
              ) : (
                t('auth.sendResetLink')
              )}
            </button>
          </form>

          {/* Remember Password Link */}
          <div className="text-center text-xs text-slate-500 dark:text-slate-400 my-6">
            <span>{t('auth.rememberPasswordPrompt')} </span>
            <Link
              href="/login"
              className="font-bold text-blue-600 hover:text-blue-700 dark:text-blue-400 transition"
            >
              {t('auth.backToSignIn')}
            </Link>
          </div>

          {/* Callout Box: Need help accessing your account? (Matching Screenshot Page 3) */}
          <div className="p-4 rounded-2xl bg-blue-50/70 dark:bg-blue-950/30 border border-blue-100 dark:border-blue-900/50 flex items-start gap-3">
            <div className="w-6 h-6 rounded-lg bg-blue-100 dark:bg-blue-900/60 text-blue-600 dark:text-blue-400 flex items-center justify-center shrink-0 mt-0.5">
              <Info className="w-3.5 h-3.5" />
            </div>
            <div className="text-xs">
              <div className="font-bold text-slate-900 dark:text-slate-100">
                {t('auth.forgotHelpTitle')}
              </div>
              <p className="text-slate-500 dark:text-slate-400 text-[11px] mt-0.5 leading-relaxed">
                {t('auth.forgotHelpDesc')}
              </p>
            </div>
          </div>
        </>
      )}
    </AuthLayout>
  );
}
