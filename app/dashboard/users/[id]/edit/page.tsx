'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { useParams, useRouter } from 'next/navigation';
import {
  ArrowLeft,
  Edit2,
  Save,
  ShieldCheck,
  UserCog,
} from 'lucide-react';
import { api } from '@/lib/api';
import { SYSTEM_ROLES_META } from '@/lib/constants';
import { Branch, SystemRole, User, UserStatus } from '@/lib/types';
import { RoleBadge } from '@/components/RoleBadge';
import { Button } from '@/components/ui/Button';
import { AlertBanner } from '@/components/ui/AlertBanner';
import { Field, LoadingSpinner, StatusBadge, inputCls } from '@/components/ui/PageHelpers';
import {
  ResponsiveCard,
  ResponsiveForm,
  ResponsiveHeader,
} from '@/components/responsive';
import { LoadingButton } from '@/components/common/LoadingButton';
import { PageScrollContainer } from '@/components/common/scroll';
import { useLanguage } from '@/hooks/useLanguage';

interface EditOfficerFormState {
  role: SystemRole;
  status: UserStatus;
  officerCode: string;
  fullName: string;
  fullNameSinhala: string;
  designation: string;
  branchId: string;
  phone: string;
  email: string;
}

export default function EditUserPage() {
  const { t, localizeField } = useLanguage();
  const params = useParams<{ id: string }>();
  const router = useRouter();
  const userId = Array.isArray(params?.id) ? params.id[0] : params?.id;

  const [currentUser, setCurrentUser] = useState<any>(null);
  const [userRecord, setUserRecord] = useState<User | null>(null);
  const [branches, setBranches] = useState<Branch[]>([]);
  const [availableRoles, setAvailableRoles] = useState<
    { role: string; labelEn: string; labelSinhala: string }[]
  >([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<{ key?: string; raw?: string } | null>(null);

  const [formData, setFormData] = useState<EditOfficerFormState>({
    role: 'PMA',
    status: 'ACTIVE',
    officerCode: '',
    fullName: '',
    fullNameSinhala: '',
    designation: '',
    branchId: '',
    phone: '',
    email: '',
  });

  const getShortRole = (role: string): string => {
    const translated = t(`users.shortRole.${role}`, undefined, '');
    if (translated) return translated;
    const found = availableRoles.find((r) => r.role === role);
    if (found) return localizeField(found.labelEn, found.labelSinhala) || role;
    return role;
  };

  const getFullRoleOptionLabel = (roleItem: {
    role: string;
    labelEn?: string;
    labelSinhala?: string;
  }): string => {
    const translated = t(`common.roles.${roleItem.role}`, undefined, '');
    const label =
      translated || localizeField(roleItem.labelEn, roleItem.labelSinhala) || roleItem.role;
    return `${roleItem.role} — ${label}`;
  };

  useEffect(() => {
    const curUser = api.getUser();
    setCurrentUser(curUser);

    if (!userId) {
      setError({ key: 'users.invalidUserId' });
      setLoading(false);
      return;
    }

    const loadUserDetails = async () => {
      setLoading(true);
      setError(null);
      try {
        const [userRes, branchesRes, rolesRes] = await Promise.all([
          api.get<{ success: boolean; data: User }>(`/users/${userId}`),
          api.get<{ success: boolean; data: Branch[] }>('/branches').catch(() => ({ data: [] })),
          api.get<any>('/roles').catch(() => null),
        ]);

        const fetchedUser = userRes.data;
        setUserRecord(fetchedUser);
        setBranches(branchesRes.data || []);
        if (rolesRes?.data) {
          setAvailableRoles(rolesRes.data);
        }

        setFormData({
          role: fetchedUser.role || 'PMA',
          status: fetchedUser.status || 'ACTIVE',
          officerCode: fetchedUser.officer?.officerCode || '',
          fullName: fetchedUser.officer?.fullName || '',
          fullNameSinhala: fetchedUser.officer?.fullNameSinhala || '',
          designation: fetchedUser.officer?.designation || '',
          branchId: fetchedUser.officer?.branchId || fetchedUser.officer?.branch?.id || '',
          phone: fetchedUser.officer?.phone || '',
          email: fetchedUser.officer?.email || '',
        });
      } catch (err: any) {
        setError(err.message ? { raw: err.message } : { key: 'users.failedToLoadProfile' });
      } finally {
        setLoading(false);
      }
    };

    loadUserDetails();
  }, [userId]);

  const isAdminOrDev = !currentUser || currentUser.role === 'ADMIN' || currentUser.role === 'DEV';

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!userId || !userRecord) return;

    setSubmitting(true);
    setError(null);

    try {
      const payload: Record<string, any> = {
        role: formData.role,
        status: formData.status,
      };

      if (userRecord.officer) {
        payload.officerCode = formData.officerCode.trim();
        payload.fullName = formData.fullName.trim();
        payload.fullNameSinhala = formData.fullNameSinhala.trim() || null;
        payload.designation = formData.designation.trim();
        payload.branchId = formData.branchId || null;
        payload.phone = formData.phone.trim() || null;
        payload.email = formData.email.trim() || null;
      }

      await api.put(`/users/${userId}`, payload);
      const displayName =
        localizeField(formData.fullName.trim(), formData.fullNameSinhala.trim()) ||
        userRecord.username;
      router.push(`/dashboard/users?updated=${encodeURIComponent(displayName)}`);
    } catch (err: any) {
      setError(err.message ? { raw: err.message } : { key: 'users.failedToUpdateProfile' });
      setSubmitting(false);
    }
  };

  if (currentUser && !isAdminOrDev) {
    return (
      <PageScrollContainer spacing="normal">
        <ResponsiveCard padding="spacious">
          <div className="text-center py-12 space-y-4">
            <div className="w-12 h-12 rounded-2xl bg-rose-50 text-rose-600 dark:bg-rose-950/50 dark:text-rose-400 flex items-center justify-center mx-auto">
              <ShieldCheck className="w-6 h-6" />
            </div>
            <h2 className="text-lg font-bold text-slate-900 dark:text-white">
              {t('users.editRestrictedTitle')}
            </h2>
            <p className="text-xs text-slate-500 max-w-md mx-auto">
              {t('users.editRestrictedDesc')}
            </p>
            <div>
              <Link href="/dashboard/users">
                <Button variant="primary" size="sm" icon={<ArrowLeft className="w-4 h-4" />}>
                  {t('users.backToFullDirectory')}
                </Button>
              </Link>
            </div>
          </div>
        </ResponsiveCard>
      </PageScrollContainer>
    );
  }

  return (
    <PageScrollContainer spacing="normal">
      <ResponsiveHeader
        breadcrumb={
          <>
            <span className="text-primary-600 dark:text-primary-400">
              {t('users.breadcrumbAdmin')}
            </span>
            <span>/</span>
            <Link
              href="/dashboard/users"
              className="hover:text-primary-600 dark:hover:text-primary-400 transition-colors"
            >
              {t('users.breadcrumbOfficers')}
            </Link>
            <span>/</span>
            <span>{t('users.breadcrumbEditOfficer')}</span>
          </>
        }
        icon={<Edit2 className="w-5 h-5 sm:w-6 sm:h-6" />}
        title={t('users.editPageTitle')}
        actions={
          <Link href="/dashboard/users">
            <Button variant="outline" size="sm" icon={<ArrowLeft className="w-4 h-4" />}>
              {t('users.backToDirectory')}
            </Button>
          </Link>
        }
      />

      {error && (
        <AlertBanner
          type="error"
          message={error.raw ?? (error.key ? t(error.key) : t('common.unexpectedError'))}
          onClose={() => setError(null)}
        />
      )}

      {loading ? (
        <ResponsiveCard padding="spacious" className="rounded-xl shadow-none">
          <LoadingSpinner label={t('users.loadingProfile')} />
        </ResponsiveCard>
      ) : !userRecord ? (
        <ResponsiveCard padding="spacious" className="rounded-xl shadow-none">
          <div className="text-center py-10 space-y-3">
            <p className="text-sm font-semibold text-slate-800 dark:text-slate-200">
              {t('users.accountNotFound')}
            </p>
            <Link href="/dashboard/users">
              <Button variant="primary" size="sm" icon={<ArrowLeft className="w-4 h-4" />}>
                {t('users.returnToDirectory')}
              </Button>
            </Link>
          </div>
        </ResponsiveCard>
      ) : (
        <ResponsiveCard
          padding="normal"
          className="rounded-xl shadow-none"
          title={
            <div className="flex items-center justify-between gap-3 flex-wrap w-full">
              <div className="flex items-center gap-2.5 flex-wrap">
                <UserCog className="w-4 h-4 text-primary-600 dark:text-primary-400 shrink-0" />
                <span className="text-base sm:text-[17px] font-semibold text-slate-900 dark:text-white">
                  {localizeField(userRecord.officer?.fullName, userRecord.officer?.fullNameSinhala) ||
                    userRecord.username}
                </span>
                <span className="text-xs font-mono px-2 py-0.5 rounded bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 border border-slate-200 dark:border-slate-700">
                  @{userRecord.username}
                </span>
              </div>
              <div className="flex items-center gap-2">
                <RoleBadge
                  role={formData.role}
                  showSinhala={false}
                  label={getShortRole(formData.role)}
                />
                <StatusBadge status={formData.status} />
              </div>
            </div>
          }
        >
          <ResponsiveForm
            columns={2}
            onSubmit={handleSubmit}
            actions={
              <>
                <Link href="/dashboard/users">
                  <Button type="button" variant="ghost" size="sm">
                    {t('common.cancel')}
                  </Button>
                </Link>
                <LoadingButton
                  type="submit"
                  variant="primary"
                  size="sm"
                  loading={submitting}
                  loadingText={t('users.savingChanges')}
                  icon={<Save className="w-4 h-4" />}
                >
                  {t('common.saveChanges')}
                </LoadingButton>
              </>
            }
          >
            <div className="col-span-full pb-1.5 border-b border-slate-200 dark:border-slate-800">
              <h4 className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                {t('users.sectionAccountRoleStatus')}
              </h4>
            </div>

            <Field label={t('users.colSystemRole')} required>
              <select
                className={inputCls}
                value={formData.role}
                onChange={(e) =>
                  setFormData({ ...formData, role: e.target.value as SystemRole })
                }
              >
                {(availableRoles.length > 0
                  ? availableRoles
                  : Object.keys(SYSTEM_ROLES_META).map((r) => ({
                      role: r,
                      labelEn: SYSTEM_ROLES_META[r as SystemRole].label,
                      labelSinhala: SYSTEM_ROLES_META[r as SystemRole].labelSinhala,
                    }))
                ).map((r) => (
                  <option key={r.role} value={r.role}>
                    {getFullRoleOptionLabel(r)}
                  </option>
                ))}
              </select>
            </Field>

            <Field label={t('users.fieldAccountStatus')} required>
              <select
                className={inputCls}
                value={formData.status}
                onChange={(e) =>
                  setFormData({ ...formData, status: e.target.value as UserStatus })
                }
              >
                <option value="ACTIVE">{t('common.status.ACTIVE')}</option>
                <option value="LOCKED">{t('common.status.LOCKED')}</option>
                <option value="BANNED">{t('common.status.BANNED')}</option>
                <option value="INACTIVE">{t('common.status.INACTIVE')}</option>
              </select>
            </Field>

            {userRecord.officer && (
              <>
                <div className="col-span-full pt-2 pb-1.5 border-b border-slate-200 dark:border-slate-800">
                  <h4 className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                    {t('users.sectionIdentityBranch')}
                  </h4>
                </div>

                <Field label={t('users.fieldOfficerCode')} required>
                  <input
                    type="text"
                    required
                    placeholder={t('users.placeholderOfficerCode')}
                    className={`${inputCls} font-mono`}
                    value={formData.officerCode}
                    onChange={(e) =>
                      setFormData({ ...formData, officerCode: e.target.value.toUpperCase() })
                    }
                  />
                </Field>

                <Field label={t('users.assignedBranch')}>
                  <select
                    className={inputCls}
                    value={formData.branchId}
                    onChange={(e) => setFormData({ ...formData, branchId: e.target.value })}
                  >
                    <option value="">{t('users.noSpecificBranch')}</option>
                    {branches.map((b) => (
                      <option key={b.id} value={b.id}>
                        {localizeField(b.name, b.nameSinhala)}
                      </option>
                    ))}
                  </select>
                </Field>

                <Field label={t('users.fieldFullNameEn')} required>
                  <input
                    type="text"
                    required
                    placeholder={t('users.placeholderFullNameEn')}
                    className={inputCls}
                    value={formData.fullName}
                    onChange={(e) => setFormData({ ...formData, fullName: e.target.value })}
                  />
                </Field>

                <Field label={t('users.fieldFullNameSi')}>
                  <input
                    type="text"
                    placeholder={t('users.placeholderFullNameSi')}
                    className={inputCls}
                    value={formData.fullNameSinhala}
                    onChange={(e) =>
                      setFormData({ ...formData, fullNameSinhala: e.target.value })
                    }
                  />
                </Field>

                <Field label={t('common.designation')} required className="sm:col-span-2">
                  <input
                    type="text"
                    required
                    placeholder={t('users.placeholderDesignation')}
                    className={inputCls}
                    value={formData.designation}
                    onChange={(e) => setFormData({ ...formData, designation: e.target.value })}
                  />
                </Field>

                <div className="col-span-full pt-2 pb-1.5 border-b border-slate-200 dark:border-slate-800">
                  <h4 className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                    {t('users.sectionContactInfo')}
                  </h4>
                </div>

                <Field label={t('users.officialPhone')}>
                  <input
                    type="text"
                    placeholder={t('users.placeholderPhone')}
                    className={inputCls}
                    value={formData.phone}
                    onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                  />
                </Field>

                <Field label={t('users.officialEmail')}>
                  <input
                    type="email"
                    placeholder={t('users.placeholderEmail')}
                    className={inputCls}
                    value={formData.email}
                    onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                  />
                </Field>
              </>
            )}
          </ResponsiveForm>
        </ResponsiveCard>
      )}
    </PageScrollContainer>
  );
}
