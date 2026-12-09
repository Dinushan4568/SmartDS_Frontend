'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import {
  User,
  Mail,
  Lock,
  Eye,
  EyeOff,
  Shield,
  CheckCircle2,
  AlertCircle,
  ArrowRight,
  Building2,
  Phone,
  BadgeAlert,
  IdCard,
} from 'lucide-react';
import { api } from '@/lib/api';
import { AuthLayout } from '@/components/auth/AuthLayout';
import { useLanguage } from '@/hooks/useLanguage';

// Developer accounts cannot be self-registered. Only administrative/divisional staff.
const ROLE_OPTIONS = [
  { value: 'PMA', requiresBranch: true },
  { value: 'SECTION_HEAD', requiresBranch: true },
  { value: 'STAFF_OFFICER', requiresBranch: false },
  { value: 'FRONT', requiresBranch: true },
  { value: 'HHL', requiresBranch: true },
  { value: 'MAIL_ENTRY', requiresBranch: true },
] as const;

const FALLBACK_BRANCHES = [
  { id: 'ADM', code: 'ADM' },
  { id: 'ACC', code: 'ACC' },
  { id: 'PLN', code: 'PLN' },
  { id: 'LND', code: 'LND' },
  { id: 'SMR', code: 'SMR' },
  { id: 'REG', code: 'REG' },
  { id: 'GNO', code: 'GNO' },
];

export default function RegisterPage() {
  const { language, t, formatNumber, localizeField } = useLanguage();
  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [email, setEmail] = useState('');
  const [role, setRole] = useState('PMA');
  const [designation, setDesignation] = useState(() => t('auth.designation.PMA'));
  const [designationTouched, setDesignationTouched] = useState(false);
  const [branchId, setBranchId] = useState('');
  const [branches, setBranches] = useState<any[]>(FALLBACK_BRANCHES);
  const [officerCode, setOfficerCode] = useState('');
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [agreeTerms, setAgreeTerms] = useState(true);

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [successData, setSuccessData] = useState<{ fullName: string; email: string } | null>(null);

  // Sync default designation with active language when user hasn't customized it
  useEffect(() => {
    if (!designationTouched) {
      setDesignation(t(`auth.designation.${role}`));
    }
  }, [language, role, designationTouched, t]);

  // Load branches from API
  useEffect(() => {
    async function fetchBranches() {
      try {
        const res = await api.get<any>('/branches');
        const list = res?.data || res;
        if (Array.isArray(list) && list.length > 0) {
          setBranches(list);
          setBranchId(list[0].id);
        } else {
          setBranchId(FALLBACK_BRANCHES[0].id);
        }
      } catch {
        setBranchId(FALLBACK_BRANCHES[0].id);
      }
    }
    fetchBranches();
  }, []);

  // Update default designation when role changes
  const handleRoleChange = (newRole: string) => {
    setRole(newRole);
    setDesignationTouched(false);
    setDesignation(t(`auth.designation.${newRole}`));
  };

  const selectedRoleConfig = ROLE_OPTIONS.find((r) => r.value === role);

  const getBranchDisplayName = (b: {
    code: string;
    name?: string;
    nameSinhala?: string;
    nameTamil?: string;
  }) => {
    const translated = t(`auth.branch.${b.code}`, undefined, '');
    return (
      localizeField(
        b.name || translated,
        b.nameSinhala || (language === 'si' ? translated : undefined),
        b.nameTamil || (language === 'ta' ? translated : undefined)
      ) || b.code
    );
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!agreeTerms) {
      setError(t('auth.errorAgreeTerms'));
      return;
    }

    if (password !== confirmPassword) {
      setError(t('auth.errorPasswordMismatch'));
      return;
    }

    if (password.length < 6) {
      setError(t('auth.errorPasswordMinLength'));
      return;
    }

    setLoading(true);

    try {
      const response = await api.post<any>('/auth/register', {
        firstName,
        lastName,
        email,
        role,
        password,
        designation,
        branchId: selectedRoleConfig?.requiresBranch ? branchId : undefined,
        officerCode: officerCode.trim() || undefined,
        phone: phone.trim() || undefined,
      });

      if (response && response.success) {
        setSuccessData({
          fullName: `${firstName} ${lastName}`,
          email,
        });
      } else {
        setError(response.message || t('auth.errorRegisterSubmit'));
      }
    } catch (err: any) {
      setError(err.message || t('auth.errorRegisterGeneric'));
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthLayout
      heroPillText={t('auth.officePill')}
      heroTitle={t('auth.registerHeroTitle')}
      heroSubtitle={t('auth.heroSubtitle')}
      portalSubtitle={t('auth.portalSubtitle')}
      cardTitle={t('auth.registerCardTitle')}
      cardSubtitle={t('auth.registerCardSubtitle')}
      footerNote={t('auth.registerFooterNote', { year: '2026' })}
    >
      {/* Success State Screen */}
      {successData ? (
        <div className="p-6 rounded-2xl border border-emerald-200 dark:border-emerald-900 bg-emerald-50/70 dark:bg-emerald-950/30 text-center space-y-4 shadow-sm animate-fade-in">
          <div className="w-12 h-12 rounded-full bg-emerald-100 dark:bg-emerald-900/50 text-emerald-600 dark:text-emerald-400 flex items-center justify-center mx-auto">
            <CheckCircle2 className="w-6 h-6" />
          </div>
          <div>
            <h3 className="text-lg font-bold text-slate-900 dark:text-white">
              {t('auth.registerSuccessTitle')}
            </h3>
            <p className="text-xs text-slate-600 dark:text-slate-300 mt-2 leading-relaxed">
              {t('auth.registerSuccessSummary', {
                name: '__NAME__',
                email: successData.email,
                status: '__STATUS__',
              })
                .split(/(__NAME__|__STATUS__)/)
                .map((part, idx) =>
                  part === '__NAME__' ? (
                    <strong key={idx}>{successData.fullName}</strong>
                  ) : part === '__STATUS__' ? (
                    <span
                      key={idx}
                      className="font-semibold text-amber-600 dark:text-amber-400"
                    >
                      {t('auth.pendingApprovalStatus')}
                    </span>
                  ) : (
                    <React.Fragment key={idx}>{part}</React.Fragment>
                  )
                )}
            </p>
          </div>
          <div className="p-3.5 rounded-xl bg-white/90 dark:bg-slate-900/90 border border-emerald-100 dark:border-emerald-900/50 text-[11px] text-slate-600 dark:text-slate-300 text-left space-y-1.5">
            <div className="font-bold text-slate-800 dark:text-slate-200 flex items-center gap-1.5">
              <BadgeAlert className="w-4 h-4 text-blue-600" />
              <span>{t('auth.registerNextStepTitle')}</span>
            </div>
            <div>
              {t('auth.registerNextStep1', { desk: '__DESK__' })
                .split(/(__DESK__)/)
                .map((part, idx) =>
                  part === '__DESK__' ? (
                    <strong key={idx}>{t('auth.systemMaintainerDesk')}</strong>
                  ) : (
                    <React.Fragment key={idx}>{part}</React.Fragment>
                  )
                )}
            </div>
            <div>{t('auth.registerNextStep2')}</div>
            <div>{t('auth.registerNextStep3')}</div>
          </div>
          <div className="pt-2">
            <Link
              href="/login"
              className="inline-flex items-center justify-center gap-2 w-full py-2.5 px-4 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-semibold text-xs shadow-md transition"
            >
              <span>{t('auth.returnToSignIn')}</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>
        </div>
      ) : (
        <>
          {/* Error Alert */}
          {error && (
            <div className="mb-4 p-3.5 rounded-xl border border-rose-200 dark:border-rose-900 bg-rose-50 dark:bg-rose-950/40 text-rose-700 dark:text-rose-300 text-xs flex items-start gap-2.5">
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
              <div className="flex-1 leading-relaxed">{error}</div>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-3.5">
            {/* First Name & Last Name in 2 columns */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  {t('auth.firstNameLabel')} <span className="text-rose-500">*</span>
                </label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-400">
                    <User className="w-3.5 h-3.5" />
                  </div>
                  <input
                    type="text"
                    required
                    value={firstName}
                    onChange={(e) => setFirstName(e.target.value)}
                    placeholder={t('auth.firstNamePlaceholder')}
                    className="w-full pl-9 pr-3 py-2 text-xs sm:text-sm rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 placeholder:text-slate-400 focus:outline-hidden focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition shadow-2xs"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  {t('auth.lastNameLabel')} <span className="text-rose-500">*</span>
                </label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-400">
                    <User className="w-3.5 h-3.5" />
                  </div>
                  <input
                    type="text"
                    required
                    value={lastName}
                    onChange={(e) => setLastName(e.target.value)}
                    placeholder={t('auth.lastNamePlaceholder')}
                    className="w-full pl-9 pr-3 py-2 text-xs sm:text-sm rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 placeholder:text-slate-400 focus:outline-hidden focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition shadow-2xs"
                  />
                </div>
              </div>
            </div>

            {/* Official Email */}
            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                {t('auth.officialEmailLabel')} <span className="text-rose-500">*</span>
              </label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-400">
                  <Mail className="w-3.5 h-3.5" />
                </div>
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder={t('auth.registerEmailPlaceholder')}
                  className="w-full pl-9 pr-3 py-2 text-xs sm:text-sm rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 placeholder:text-slate-400 focus:outline-hidden focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition shadow-2xs"
                />
              </div>
            </div>

            {/* Role Selector & Dynamic Branch */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {/* User Role */}
              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  {t('auth.systemRoleLabel')} <span className="text-rose-500">*</span>
                </label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-400">
                    <Shield className="w-3.5 h-3.5" />
                  </div>
                  <select
                    value={role}
                    onChange={(e) => handleRoleChange(e.target.value)}
                    className="w-full pl-9 pr-3 py-2 text-xs sm:text-sm rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 focus:outline-hidden focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition shadow-2xs"
                  >
                    {ROLE_OPTIONS.map((opt) => (
                      <option key={opt.value} value={opt.value}>
                        {t(`auth.roleOption.${opt.value}`)}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              {/* Assigned Branch / Section (Shown for branch roles) */}
              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  {t('auth.assignedBranchLabel')}{' '}
                  {selectedRoleConfig?.requiresBranch && <span className="text-rose-500">*</span>}
                </label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-400">
                    <Building2 className="w-3.5 h-3.5" />
                  </div>
                  <select
                    value={branchId}
                    disabled={!selectedRoleConfig?.requiresBranch}
                    onChange={(e) => setBranchId(e.target.value)}
                    className="w-full pl-9 pr-3 py-2 text-xs sm:text-sm rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 focus:outline-hidden focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition shadow-2xs disabled:opacity-50"
                  >
                    {selectedRoleConfig?.requiresBranch ? (
                      branches.map((b) => (
                        <option key={b.id} value={b.id}>
                          {b.code} - {getBranchDisplayName(b)}
                        </option>
                      ))
                    ) : (
                      <option value="">{t('auth.executiveSecretariatGeneral')}</option>
                    )}
                  </select>
                </div>
              </div>
            </div>

            {/* Designation & Staff ID */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  {t('auth.designationLabel')}
                </label>
                <input
                  type="text"
                  value={designation}
                  onChange={(e) => {
                    setDesignationTouched(true);
                    setDesignation(e.target.value);
                  }}
                  placeholder={t('auth.designationPlaceholder')}
                  className="w-full px-3 py-2 text-xs sm:text-sm rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 placeholder:text-slate-400 focus:outline-hidden focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition shadow-2xs"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  {t('auth.officerCodeLabel')}
                </label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-400">
                    <IdCard className="w-3.5 h-3.5" />
                  </div>
                  <input
                    type="text"
                    value={officerCode}
                    onChange={(e) => setOfficerCode(e.target.value)}
                    placeholder={t('auth.officerCodePlaceholder')}
                    className="w-full pl-9 pr-3 py-2 text-xs sm:text-sm rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 placeholder:text-slate-400 focus:outline-hidden focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition shadow-2xs"
                  />
                </div>
              </div>
            </div>

            {/* Contact Telephone */}
            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                {t('auth.phoneLabel')}
              </label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-400">
                  <Phone className="w-3.5 h-3.5" />
                </div>
                <input
                  type="tel"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder={t('auth.phonePlaceholder')}
                  className="w-full pl-9 pr-3 py-2 text-xs sm:text-sm rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 placeholder:text-slate-400 focus:outline-hidden focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition shadow-2xs"
                />
              </div>
            </div>

            {/* Password & Confirm Password in 2 columns */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  {t('auth.passwordLabel')} <span className="text-rose-500">*</span>
                </label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-400">
                    <Lock className="w-3.5 h-3.5" />
                  </div>
                  <input
                    type={showPassword ? 'text' : 'password'}
                    required
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder={t('auth.createPasswordPlaceholder')}
                    className="w-full pl-9 pr-8 py-2 text-xs sm:text-sm rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 placeholder:text-slate-400 focus:outline-hidden focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition shadow-2xs"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    aria-label={showPassword ? t('auth.hidePassword') : t('auth.showPassword')}
                    title={showPassword ? t('auth.hidePassword') : t('auth.showPassword')}
                    className="absolute inset-y-0 right-0 pr-2.5 flex items-center text-slate-400 hover:text-slate-600"
                    tabIndex={-1}
                  >
                    {showPassword ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                  </button>
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  {t('auth.confirmPasswordLabel')} <span className="text-rose-500">*</span>
                </label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-400">
                    <Lock className="w-3.5 h-3.5" />
                  </div>
                  <input
                    type={showConfirmPassword ? 'text' : 'password'}
                    required
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    placeholder={t('auth.confirmPasswordPlaceholder')}
                    className="w-full pl-9 pr-8 py-2 text-xs sm:text-sm rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 placeholder:text-slate-400 focus:outline-hidden focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition shadow-2xs"
                  />
                  <button
                    type="button"
                    onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                    aria-label={
                      showConfirmPassword
                        ? t('auth.hideConfirmPassword')
                        : t('auth.showConfirmPassword')
                    }
                    title={
                      showConfirmPassword
                        ? t('auth.hideConfirmPassword')
                        : t('auth.showConfirmPassword')
                    }
                    className="absolute inset-y-0 right-0 pr-2.5 flex items-center text-slate-400 hover:text-slate-600"
                    tabIndex={-1}
                  >
                    {showConfirmPassword ? (
                      <EyeOff className="w-3.5 h-3.5" />
                    ) : (
                      <Eye className="w-3.5 h-3.5" />
                    )}
                  </button>
                </div>
              </div>
            </div>

            {/* Terms Checkbox */}
            <div className="flex items-start gap-2.5 pt-1">
              <input
                id="agreeTerms"
                type="checkbox"
                checked={agreeTerms}
                onChange={(e) => setAgreeTerms(e.target.checked)}
                className="mt-0.5 h-4 w-4 rounded-md border-slate-300 text-blue-600 focus:ring-blue-500/20"
              />
              <label
                htmlFor="agreeTerms"
                className="text-xs text-slate-500 dark:text-slate-400 select-none leading-relaxed"
              >
                {t('auth.termsAgreement', {
                  terms: '__TERMS__',
                  policy: '__POLICY__',
                })
                  .split(/(__TERMS__|__POLICY__)/)
                  .map((part, idx) =>
                    part === '__TERMS__' ? (
                      <a
                        key={idx}
                        href="#"
                        className="font-semibold text-blue-600 dark:text-blue-400 hover:underline"
                      >
                        {t('auth.termsOfService')}
                      </a>
                    ) : part === '__POLICY__' ? (
                      <a
                        key={idx}
                        href="#"
                        className="font-semibold text-blue-600 dark:text-blue-400 hover:underline"
                      >
                        {t('auth.itSecurityPolicy')}
                      </a>
                    ) : (
                      <React.Fragment key={idx}>{part}</React.Fragment>
                    )
                  )}
              </label>
            </div>

            {/* Submit Button */}
            <button
              type="submit"
              disabled={loading}
              className={`w-full py-2.5 px-4 rounded-xl text-white font-semibold text-xs sm:text-sm transition shadow-md shadow-blue-500/20 flex items-center justify-center gap-2 ${
                loading
                  ? 'bg-blue-400 cursor-not-allowed'
                  : 'bg-blue-600 hover:bg-blue-700 active:bg-blue-800'
              }`}
            >
              {loading ? (
                <>
                  <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                  <span>{t('auth.submittingRegistration')}</span>
                </>
              ) : (
                <>
                  <span>{t('auth.createAccountButton')}</span>
                  <ArrowRight className="w-4 h-4" />
                </>
              )}
            </button>
          </form>

          {/* Sign In Link & Test Accounts directory link */}
          <div className="text-center text-xs text-slate-500 dark:text-slate-400 pt-3 space-y-2">
            <div>
              {t('auth.alreadyHaveAccount')}{' '}
              <Link
                href="/login"
                className="font-bold text-blue-600 dark:text-blue-400 hover:underline"
              >
                {t('auth.signInLink')}
              </Link>
            </div>
            <div>
              {t('auth.lookingToTest')}{' '}
              <Link
                href="/test-accounts"
                className="font-bold text-amber-600 dark:text-amber-400 hover:underline inline-flex items-center gap-1"
              >
                <span>{t('auth.browseTestAccounts', { count: formatNumber(35) })}</span>
                <ArrowRight className="w-3 h-3" />
              </Link>
            </div>
          </div>
        </>
      )}
    </AuthLayout>
  );
}
