'use client';

import React, { useState, useEffect, useMemo, useCallback } from 'react';
import dynamic from 'next/dynamic';
import {
  ShieldCheck,
  Check,
  X,
  Plus,
  Edit2,
  Trash2,
  RotateCcw,
  Lock,
  RefreshCw,
  AlertTriangle,
} from 'lucide-react';

import { RoleBadge } from '../../../components/RoleBadge';
import { SYSTEM_ROLES_META } from '../../../lib/constants';
import { SystemRole, User, RoleDefinition, RolePermission } from '../../../lib/types';
import { api } from '../../../lib/api';

import { AlertBanner } from '@/components/ui/AlertBanner';
import { Modal } from '@/components/ui/Modal';
import { Button } from '@/components/ui/Button';
import {
  ResponsiveHeader,
  ResponsiveCard,
} from '@/components/responsive';
import { usePagination } from '@/hooks/usePagination';
import { PageScrollContainer } from '@/components/common/scroll';
import { TableSkeleton } from '@/components/common/skeletons';
import { LazyErrorBoundary } from '@/components/common/LazyErrorBoundary';
import { PERMISSIONS } from '@/components/roles/PermissionsMatrixTable';
import { useLanguage } from '@/hooks/useLanguage';

/* ─── Lazy load the heavy permission matrix ──────────────────────── */
const PermissionsMatrixTable = dynamic(
  () =>
    import('@/components/roles/PermissionsMatrixTable').then(
      (mod) => mod.PermissionsMatrixTable
    ),
  {
    loading: () => (
      <div className="p-4">
        <TableSkeleton rows={11} cols={11} />
      </div>
    ),
    ssr: false,
  }
);

/* ─── Available Colors for Badge Palette ─────────────────────────── */
const COLOR_OPTIONS = [
  { key: 'slate', label: 'Slate', bg: 'bg-slate-500' },
  { key: 'blue', label: 'Blue', bg: 'bg-blue-500' },
  { key: 'emerald', label: 'Emerald', bg: 'bg-emerald-500' },
  { key: 'indigo', label: 'Indigo', bg: 'bg-indigo-500' },
  { key: 'purple', label: 'Purple', bg: 'bg-purple-500' },
  { key: 'amber', label: 'Amber', bg: 'bg-amber-500' },
  { key: 'rose', label: 'Rose', bg: 'bg-rose-500' },
  { key: 'cyan', label: 'Cyan', bg: 'bg-cyan-500' },
  { key: 'teal', label: 'Teal', bg: 'bg-teal-500' },
  { key: 'orange', label: 'Orange', bg: 'bg-orange-500' },
];

/* ─── All Subsystem Modules Definition ───────────────────────────── */
const ALL_MODULES: { key?: string; module: string; moduleSinhala: string; action: string }[] =
  PERMISSIONS.map((p) => ({
    key: p.key,
    module: p.module,
    moduleSinhala: p.moduleSinhala,
    action: p.action,
  }));

/* ─── Role summary card ──────────────────────────────────────────── */
interface RoleCardProps {
  roleDef: RoleDefinition;
  isDev: boolean;
  onEdit: (role: RoleDefinition) => void;
  onArchive: (role: RoleDefinition) => void;
  onRestore: (role: RoleDefinition) => void;
}

function RoleCard({ roleDef, isDev, onEdit, onArchive, onRestore }: RoleCardProps) {
  const { language, t, formatNumber, localizeField } = useLanguage();
  const isArchived = !!roleDef.deletedAt;
  const isProtectedCore = roleDef.role === 'ADMIN' || roleDef.role === 'DEV';

  // Count allowed modules from live permissions
  const allowedCount = Array.isArray(roleDef.permissions)
    ? roleDef.permissions.filter((p) => p.allowed).length
    : 0;
  const totalModules = ALL_MODULES.length;
  const coveragePercent = Math.round((allowedCount / totalModules) * 100);

  const translatedSystemRole = t(`common.roles.${roleDef.role}`, undefined, '');
  const displayRoleName =
    language === 'ta' && translatedSystemRole
      ? translatedSystemRole
      : localizeField(roleDef.labelEn, roleDef.labelSinhala, translatedSystemRole || undefined) ||
        roleDef.role;
  const displayDescription = roleDef.isSystem
    ? t(`common.roleDesc.${roleDef.role}`, undefined, roleDef.description)
    : roleDef.description;

  return (
    <ResponsiveCard
      padding="normal"
      className={`h-full flex flex-col justify-between rounded-xl shadow-none transition-colors ${
        isArchived
          ? 'opacity-75 bg-slate-50 dark:bg-slate-900/40 border-dashed border-rose-300 dark:border-rose-900/60'
          : 'border-slate-200 dark:border-slate-800 hover:border-slate-300 dark:hover:border-slate-700'
      }`}
      bodyClassName="flex-1 flex flex-col justify-between"
      footerClassName="px-4 py-2.5 bg-slate-50/70 dark:bg-slate-800/30 border-t border-slate-200/70 dark:border-slate-800"
      footer={
        <div className="space-y-2 w-full">
          <div className="flex items-center justify-between text-xs w-full">
            <span className="font-semibold text-primary-700 dark:text-primary-400 tabular-nums">
              {t('roles.modulesRatio', {
                allowed: formatNumber(allowedCount),
                total: formatNumber(totalModules),
              })}
            </span>
            <span className="text-[11px] text-slate-500 dark:text-slate-400 font-mono tabular-nums">
              {t('roles.coveragePercent', { percent: formatNumber(coveragePercent) })}
            </span>
          </div>

          {/* Action buttons for DEV */}
          {isDev && (
            <div className="pt-2 border-t border-slate-200/70 dark:border-slate-800 flex items-center justify-end gap-2">
              {!isArchived ? (
                <>
                  <button
                    type="button"
                    onClick={() => onEdit(roleDef)}
                    aria-label={t('roles.editRoleAria', { name: displayRoleName })}
                    className="inline-flex items-center gap-1.5 px-2.5 py-1 text-xs font-medium text-slate-700 dark:text-slate-200 bg-white dark:bg-slate-900 hover:bg-slate-50 dark:hover:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg transition-colors focus:outline-none focus:ring-2 focus:ring-primary-500/30"
                    title={t('roles.editRoleTooltip')}
                  >
                    <Edit2 className="w-3 h-3 text-primary-600 dark:text-primary-400" />
                    {t('common.edit')}
                  </button>
                  <button
                    type="button"
                    onClick={() => onArchive(roleDef)}
                    disabled={isProtectedCore}
                    aria-label={t('roles.archiveRoleAria', { name: displayRoleName })}
                    className={`inline-flex items-center gap-1.5 px-2.5 py-1 text-xs font-medium rounded-lg border transition-colors focus:outline-none focus:ring-2 focus:ring-rose-500/30 ${
                      isProtectedCore
                        ? 'opacity-40 cursor-not-allowed text-slate-400 border-slate-200 bg-slate-50 dark:bg-slate-900 dark:border-slate-800'
                        : 'text-rose-700 dark:text-rose-300 bg-white dark:bg-slate-900 hover:bg-rose-50 dark:hover:bg-rose-950/40 border-rose-200 dark:border-rose-900/60'
                    }`}
                    title={
                      isProtectedCore
                        ? t('roles.protectedRoleTooltip')
                        : t('roles.archiveRoleTooltip')
                    }
                  >
                    <Trash2 className="w-3 h-3" />
                    {t('common.archive')}
                  </button>
                </>
              ) : (
                <button
                  type="button"
                  onClick={() => onRestore(roleDef)}
                  aria-label={t('roles.restoreRoleAria', { name: displayRoleName })}
                  className="inline-flex items-center gap-1.5 px-2.5 py-1 text-xs font-medium text-emerald-700 dark:text-emerald-300 bg-emerald-50 dark:bg-emerald-950/50 hover:bg-emerald-100 dark:hover:bg-emerald-900/60 border border-emerald-200 dark:border-emerald-800 rounded-lg transition-colors focus:outline-none focus:ring-2 focus:ring-emerald-500/30"
                  title={t('roles.restoreRoleTooltip')}
                >
                  <RotateCcw className="w-3 h-3" />
                  {t('roles.restoreRoleBtn')}
                </button>
              )}
            </div>
          )}
        </div>
      }
    >
      <div className="space-y-2.5">
        {/* Top Badges & Titles */}
        <div className="flex items-start justify-between gap-2 flex-wrap">
          <div className="flex items-center gap-1.5 flex-wrap">
            <RoleBadge
              role={roleDef.role}
              label={displayRoleName}
              badgeColor={roleDef.badgeColor}
            />
            {isArchived && (
              <span className="text-[11px] text-rose-700 dark:text-rose-300 font-semibold bg-rose-50 dark:bg-rose-950/60 px-1.5 py-0.5 rounded border border-rose-200 dark:border-rose-800 shrink-0">
                {t('roles.badgeArchived')}
              </span>
            )}
            {roleDef.isSystem ? (
              <span className="text-[11px] text-slate-600 dark:text-slate-400 font-medium bg-slate-100 dark:bg-slate-800 px-1.5 py-0.5 rounded border border-slate-200 dark:border-slate-700 shrink-0">
                {t('roles.badgeCoreSystem')}
              </span>
            ) : (
              <span className="text-[11px] text-primary-700 dark:text-primary-300 font-medium bg-primary-50 dark:bg-primary-950/60 px-1.5 py-0.5 rounded border border-primary-200 dark:border-primary-800 shrink-0">
                {t('roles.badgeCustomRole')}
              </span>
            )}
          </div>
          <span className="text-xs font-mono text-slate-500 dark:text-slate-400 font-medium leading-relaxed break-words">
            {roleDef.role}
          </span>
        </div>

        {/* Description */}
        <p className="text-xs sm:text-[13px] text-slate-600 dark:text-slate-300 leading-relaxed break-words">
          {displayDescription}
        </p>
      </div>
    </ResponsiveCard>
  );
}

/* ─── Main RBAC Matrix Page ──────────────────────────────────────── */
export default function RolesMatrixPage() {
  const { language, t, formatNumber, localizeField } = useLanguage();
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [roles, setRoles] = useState<RoleDefinition[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [showArchived, setShowArchived] = useState(false);
  const [feedback, setFeedback] = useState<{ type: 'success' | 'error' | 'info'; message: string } | null>(null);

  // Modals state
  const [createModalOpen, setCreateModalOpen] = useState(false);
  const [editModalOpen, setEditModalOpen] = useState(false);
  const [archiveModalOpen, setArchiveModalOpen] = useState(false);
  const [restoreModalOpen, setRestoreModalOpen] = useState(false);
  const [selectedRole, setSelectedRole] = useState<RoleDefinition | null>(null);

  // Form states for Create/Edit
  const [formRoleKey, setFormRoleKey] = useState('');
  const [formLabelEn, setFormLabelEn] = useState('');
  const [formLabelSinhala, setFormLabelSinhala] = useState('');
  const [formDescription, setFormDescription] = useState('');
  const [formBadgeColor, setFormBadgeColor] = useState('slate');
  const [formPermissions, setFormPermissions] = useState<Record<string, boolean>>({});
  const [devPassword, setDevPassword] = useState('');
  const [modalLoading, setModalLoading] = useState(false);
  const [modalError, setModalError] = useState<string | null>(null);

  const isDev = currentUser?.role === 'DEV';

  /* ── Load user on mount ── */
  useEffect(() => {
    const user = api.getUser();
    setCurrentUser(user);
  }, []);

  /* ── Load roles from backend ── */
  const loadRoles = useCallback(async () => {
    setLoading(true);
    try {
      const res = await api.get<{ success: boolean; data: RoleDefinition[] }>(
        `/roles?includeArchived=${showArchived}`
      );
      if (res.data) {
        setRoles(res.data);
      }
    } catch (err: any) {
      console.error('Failed to load roles:', err);
      // Fallback: build default array from SYSTEM_ROLES_META if API fails
      const fallbackRoles: RoleDefinition[] = Object.keys(SYSTEM_ROLES_META).map((k) => {
        const meta = SYSTEM_ROLES_META[k as SystemRole];
        const perms: RolePermission[] = ALL_MODULES.map((m) => {
          const defaultPerm = PERMISSIONS.find((p) => p.module === m.module);
          return {
            module: m.module,
            moduleSinhala: m.moduleSinhala,
            action: m.action,
            allowed: defaultPerm ? defaultPerm.roles.includes(k) : false,
          };
        });
        return {
          id: k,
          role: k,
          labelEn: meta.label,
          labelSinhala: meta.labelSinhala,
          description: meta.description,
          badgeColor: 'slate',
          permissions: perms,
          isSystem: true,
          isActive: true,
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString(),
        };
      });
      setRoles(fallbackRoles);
    } finally {
      setLoading(false);
    }
  }, [showArchived]);

  useEffect(() => {
    loadRoles();
  }, [loadRoles]);

  /* ── Filter roles ── */
  const filteredRoles = useMemo(() => {
    let result = [...roles];
    if (!showArchived) {
      result = result.filter((r) => !r.deletedAt);
    }
    if (search.trim()) {
      const q = search.toLowerCase();
      result = result.filter(
        (r) =>
          r.role.toLowerCase().includes(q) ||
          r.labelEn.toLowerCase().includes(q) ||
          r.labelSinhala.toLowerCase().includes(q) ||
          r.description.toLowerCase().includes(q)
      );
    }
    return result;
  }, [roles, showArchived, search]);

  const pagination = usePagination(filteredRoles, 6);

  /* ── Modal handlers ── */
  const handleOpenCreateModal = () => {
    setFormRoleKey('');
    setFormLabelEn('');
    setFormLabelSinhala('');
    setFormDescription('');
    setFormBadgeColor('slate');
    // Default all permissions unchecked
    const initialPerms: Record<string, boolean> = {};
    ALL_MODULES.forEach((m) => {
      initialPerms[m.module] = false;
    });
    setFormPermissions(initialPerms);
    setDevPassword('');
    setModalError(null);
    setCreateModalOpen(true);
  };

  const handleOpenEditModal = (roleDef: RoleDefinition) => {
    setSelectedRole(roleDef);
    setFormRoleKey(roleDef.role);
    setFormLabelEn(roleDef.labelEn);
    setFormLabelSinhala(roleDef.labelSinhala);
    setFormDescription(roleDef.description);
    setFormBadgeColor(roleDef.badgeColor || 'slate');

    // Populate permission map
    const permsMap: Record<string, boolean> = {};
    ALL_MODULES.forEach((m) => {
      const found = Array.isArray(roleDef.permissions)
        ? roleDef.permissions.find((p) => p.module === m.module)
        : null;
      permsMap[m.module] = found ? !!found.allowed : false;
    });
    setFormPermissions(permsMap);
    setDevPassword('');
    setModalError(null);
    setEditModalOpen(true);
  };

  const handleOpenArchiveModal = (roleDef: RoleDefinition) => {
    setSelectedRole(roleDef);
    setDevPassword('');
    setModalError(null);
    setArchiveModalOpen(true);
  };

  const handleOpenRestoreModal = (roleDef: RoleDefinition) => {
    setSelectedRole(roleDef);
    setDevPassword('');
    setModalError(null);
    setRestoreModalOpen(true);
  };

  /* ── Toggle Permission helper ── */
  const togglePermission = (moduleName: string) => {
    setFormPermissions((prev) => ({
      ...prev,
      [moduleName]: !prev[moduleName],
    }));
  };

  const setAllPermissions = (allowed: boolean) => {
    const updated: Record<string, boolean> = {};
    ALL_MODULES.forEach((m) => {
      updated[m.module] = allowed;
    });
    setFormPermissions(updated);
  };

  /* ── Submit Create Role ── */
  const handleCreateSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!devPassword) {
      setModalError(t('roles.validationDevPasswordRequired'));
      return;
    }
    const cleanKey = formRoleKey.trim().toUpperCase().replace(/\s+/g, '_');
    if (!cleanKey) {
      setModalError(t('roles.validationRoleKeyRequired'));
      return;
    }
    if (!formLabelEn.trim()) {
      setModalError(t('roles.validationLabelEnRequired'));
      return;
    }
    if (!formLabelSinhala.trim()) {
      setModalError(t('roles.validationLabelSiRequired'));
      return;
    }

    setModalLoading(true);
    setModalError(null);

    const permissionsPayload: RolePermission[] = ALL_MODULES.map((m) => ({
      module: m.module,
      moduleSinhala: m.moduleSinhala,
      action: m.action,
      allowed: !!formPermissions[m.module],
    }));

    try {
      await api.post('/roles', {
        password: devPassword,
        role: cleanKey,
        labelEn: formLabelEn.trim(),
        labelSinhala: formLabelSinhala.trim(),
        description: formDescription.trim(),
        badgeColor: formBadgeColor,
        permissions: permissionsPayload,
      });

      setFeedback({
        type: 'success',
        message: t('roles.createSuccess', { role: cleanKey }),
      });
      setCreateModalOpen(false);
      await loadRoles();
    } catch (err: any) {
      setModalError(err.message || t('roles.createError'));
    } finally {
      setModalLoading(false);
    }
  };

  /* ── Submit Edit Role ── */
  const handleEditSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedRole) return;
    if (!devPassword) {
      setModalError(t('roles.validationDevPasswordRequired'));
      return;
    }

    setModalLoading(true);
    setModalError(null);

    const permissionsPayload: RolePermission[] = ALL_MODULES.map((m) => ({
      module: m.module,
      moduleSinhala: m.moduleSinhala,
      action: m.action,
      allowed: !!formPermissions[m.module],
    }));

    try {
      await api.put(`/roles/${selectedRole.role}`, {
        password: devPassword,
        labelEn: formLabelEn.trim(),
        labelSinhala: formLabelSinhala.trim(),
        description: formDescription.trim(),
        badgeColor: formBadgeColor,
        permissions: permissionsPayload,
      });

      setFeedback({
        type: 'success',
        message: t('roles.updateSuccess', { role: selectedRole.role }),
      });
      setEditModalOpen(false);
      await loadRoles();
    } catch (err: any) {
      setModalError(err.message || t('roles.updateError'));
    } finally {
      setModalLoading(false);
    }
  };

  /* ── Submit Archive Role ── */
  const handleArchiveSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedRole) return;
    if (!devPassword) {
      setModalError(t('roles.validationDevPasswordRequired'));
      return;
    }

    setModalLoading(true);
    setModalError(null);

    try {
      await api.delete(`/roles/${selectedRole.role}`, { password: devPassword });

      setFeedback({
        type: 'success',
        message: t('roles.archiveSuccess', { role: selectedRole.role }),
      });
      setArchiveModalOpen(false);
      await loadRoles();
    } catch (err: any) {
      setModalError(err.message || t('roles.archiveError'));
    } finally {
      setModalLoading(false);
    }
  };

  /* ── Submit Restore Role ── */
  const handleRestoreSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedRole) return;
    if (!devPassword) {
      setModalError(t('roles.validationDevPasswordRequired'));
      return;
    }

    setModalLoading(true);
    setModalError(null);

    try {
      await api.patch(`/roles/${selectedRole.role}/restore`, { password: devPassword });

      setFeedback({
        type: 'success',
        message: t('roles.restoreSuccess', { role: selectedRole.role }),
      });
      setRestoreModalOpen(false);
      await loadRoles();
    } catch (err: any) {
      setModalError(err.message || t('roles.restoreError'));
    } finally {
      setModalLoading(false);
    }
  };

  const getLocalizedRoleLabel = (roleDef: RoleDefinition | null): string => {
    if (!roleDef) return '';
    const translatedSystem = t(`common.roles.${roleDef.role}`, undefined, '');
    if (language === 'ta' && translatedSystem) return translatedSystem;
    return (
      localizeField(roleDef.labelEn, roleDef.labelSinhala, translatedSystem || undefined) ||
      roleDef.role
    );
  };

  const archivedCount = roles.filter((r) => r.deletedAt).length;

  return (
    <PageScrollContainer spacing="normal">
      {/* ── Page Header ────────────────────────────────────────────── */}
      <ResponsiveHeader
        breadcrumb={
          <>
            <span className="text-primary-600 dark:text-primary-400">
              {t('roles.breadcrumbAdmin')}
            </span>
            <span>/</span>
            <span>{t('roles.breadcrumbRbac')}</span>
          </>
        }
        icon={<ShieldCheck className="w-5 h-5 sm:w-6 sm:h-6 text-primary-600 dark:text-primary-400" />}
        title={t('roles.pageTitle')}
        actions={
          <div className="flex items-center gap-2 flex-wrap">
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => loadRoles()}
              icon={<RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />}
              aria-label={t('roles.refreshRolesAria')}
            >
              {t('common.refresh')}
            </Button>
            {isDev && (
              <Button
                variant="primary"
                size="sm"
                icon={<Plus className="w-4 h-4" />}
                onClick={handleOpenCreateModal}
              >
                {t('roles.addNewRoleBtn')}
              </Button>
            )}
          </div>
        }
      />

      {/* ── User Feedback Banner ───────────────────────────────────── */}
      {feedback && (
        <AlertBanner
          type={feedback.type}
          message={feedback.message}
          onClose={() => setFeedback(null)}
        />
      )}

      {/* ── Developer Mode Banner ──────────────────────────────────── */}
      {isDev && (
        <AlertBanner type="info" message={t('roles.devModeBanner')} />
      )}

      {/* ── Subsystem Permissions Matrix Table ─────────────────────── */}
      <ResponsiveCard
        padding="none"
        className="rounded-xl border-slate-200/90 dark:border-slate-800 shadow-xs overflow-hidden"
        headerClassName="px-5 py-4 bg-white dark:bg-slate-900 border-b border-slate-200/80 dark:border-slate-800"
        title={
          <div className="flex items-center gap-2.5">
            <div className="p-2 rounded-lg bg-primary-50 dark:bg-primary-950/50 border border-primary-100 dark:border-primary-900/60 shrink-0">
              <ShieldCheck className="w-4 h-4 text-primary-600 dark:text-primary-400" />
            </div>
            <span className="text-base sm:text-[17px] font-semibold tracking-tight text-slate-900 dark:text-white">
              {t('roles.matrixCardTitle')}
            </span>
          </div>
        }
        action={
          <div className="flex items-center gap-3 text-xs flex-wrap">
            <span className="inline-flex items-center px-2.5 py-1 rounded-md bg-slate-50 dark:bg-slate-800 border border-slate-200/80 dark:border-slate-700 font-medium text-slate-600 dark:text-slate-300 tabular-nums">
              {t('roles.activeRolesCount', {
                count: formatNumber(roles.filter((r) => !r.deletedAt).length),
              })}
            </span>
            <span className="hidden sm:block h-4 w-px bg-slate-200 dark:bg-slate-700" aria-hidden="true" />
            <span className="inline-flex items-center gap-1.5 font-medium text-slate-700 dark:text-slate-300">
              <span className="inline-flex items-center justify-center w-5 h-5 rounded-md bg-emerald-50 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-400 border border-emerald-200 dark:border-emerald-800">
                <Check className="w-3 h-3 stroke-[2.25]" />
              </span>
              {t('roles.legendAuthorized')}
            </span>
            <span className="inline-flex items-center gap-1.5 font-medium text-slate-500 dark:text-slate-400">
              <span className="inline-flex items-center justify-center w-5 h-5 rounded-md bg-slate-50 text-slate-400 dark:bg-slate-800 dark:text-slate-500 border border-slate-200/80 dark:border-slate-700">
                <X className="w-3 h-3" />
              </span>
              {t('common.noAccess')}
            </span>
          </div>
        }
      >
        <LazyErrorBoundary>
          <PermissionsMatrixTable
            roleDefinitions={roles}
            allRoles={roles.map((r) => r.role)}
          />
        </LazyErrorBoundary>
      </ResponsiveCard>

      {/* ── CREATE ROLE MODAL ──────────────────────────────────────── */}
      <Modal
        open={createModalOpen}
        onClose={() => setCreateModalOpen(false)}
        title={t('roles.createModalTitle')}
        icon={<Plus className="w-4 h-4 text-primary-600" />}
        maxWidth="max-w-2xl"
      >
        <form onSubmit={handleCreateSubmit} className="space-y-4">
          {modalError && (
            <AlertBanner
              type="error"
              message={modalError}
              onClose={() => setModalError(null)}
            />
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-200 mb-1.5">
                {t('roles.fieldRoleKey')} *
              </label>
              <input
                type="text"
                required
                value={formRoleKey}
                onChange={(e) => setFormRoleKey(e.target.value.toUpperCase())}
                placeholder={t('roles.placeholderRoleKey')}
                className="w-full h-9 px-3 text-sm font-mono bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500/20 focus:border-primary-500"
              />
              <span className="text-[11px] text-slate-500 dark:text-slate-400 mt-1 block">
                {t('roles.roleKeyHint')}
              </span>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-200 mb-1.5">
                {t('roles.fieldBadgeColor')}
              </label>
              <div className="flex items-center gap-2 flex-wrap pt-1.5">
                {COLOR_OPTIONS.map((c) => {
                  const colorLabel = t(`roles.color.${c.key}`, undefined, c.label);
                  return (
                    <button
                      key={c.key}
                      type="button"
                      aria-label={colorLabel}
                      onClick={() => setFormBadgeColor(c.key)}
                      className={`w-6 h-6 rounded-full ${c.bg} transition-opacity ${
                        formBadgeColor === c.key
                          ? 'ring-2 ring-offset-2 ring-primary-600 dark:ring-offset-slate-900 opacity-100'
                          : 'opacity-65 hover:opacity-100'
                      }`}
                      title={colorLabel}
                    />
                  );
                })}
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-200 mb-1.5">
                {t('roles.fieldLabelEn')} *
              </label>
              <input
                type="text"
                required
                value={formLabelEn}
                onChange={(e) => setFormLabelEn(e.target.value)}
                placeholder={t('roles.placeholderLabelEn')}
                className="w-full h-9 px-3 text-sm bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500/20 focus:border-primary-500"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-200 mb-1.5">
                {t('roles.fieldLabelSi')} *
              </label>
              <input
                type="text"
                required
                value={formLabelSinhala}
                onChange={(e) => setFormLabelSinhala(e.target.value)}
                placeholder={t('roles.placeholderLabelSi')}
                className="w-full h-9 px-3 text-sm bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500/20 focus:border-primary-500"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 dark:text-slate-200 mb-1.5">
              {t('roles.fieldDescription')}
            </label>
            <textarea
              rows={2}
              value={formDescription}
              onChange={(e) => setFormDescription(e.target.value)}
              placeholder={t('roles.placeholderDescription')}
              className="w-full px-3 py-2 text-sm bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500/20 focus:border-primary-500"
            />
          </div>

          {/* Subsystem Capabilities Checkboxes */}
          <div>
            <div className="flex items-center justify-between mb-2">
              <label className="block text-xs font-semibold text-slate-800 dark:text-slate-100">
                {t('roles.fieldCapabilities')}
              </label>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setAllPermissions(true)}
                  className="text-xs text-primary-600 dark:text-primary-400 hover:underline font-medium"
                >
                  {t('roles.grantAll')}
                </button>
                <span className="text-slate-300 dark:text-slate-700">•</span>
                <button
                  type="button"
                  onClick={() => setAllPermissions(false)}
                  className="text-xs text-slate-500 hover:underline font-medium"
                >
                  {t('roles.revokeAll')}
                </button>
              </div>
            </div>

            <div className="max-h-56 overflow-y-auto rounded-lg border border-slate-200 dark:border-slate-700 divide-y divide-slate-100 dark:divide-slate-800 p-1 bg-slate-50/50 dark:bg-slate-800/30">
              {ALL_MODULES.map((m) => {
                const checked = !!formPermissions[m.module];
                const moduleTitle = m.key
                  ? t(`roles.perm.${m.key}.module`, undefined, m.module)
                  : localizeField(m.module, m.moduleSinhala);
                const actionDesc = m.key
                  ? t(`roles.perm.${m.key}.action`, undefined, m.action)
                  : m.action;
                return (
                  <label
                    key={m.module}
                    className="flex items-start gap-2.5 p-2 hover:bg-white dark:hover:bg-slate-800/80 rounded-md cursor-pointer transition-colors"
                  >
                    <input
                      type="checkbox"
                      checked={checked}
                      onChange={() => togglePermission(m.module)}
                      className="mt-0.5 rounded text-primary-600 focus:ring-primary-500"
                    />
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-xs font-semibold text-slate-800 dark:text-slate-200">
                          {moduleTitle}
                        </span>
                      </div>
                      <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5 leading-snug">
                        {actionDesc}
                      </p>
                    </div>
                  </label>
                );
              })}
            </div>
          </div>

          {/* Password Authorization Box */}
          <div className="p-3 bg-amber-50 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-900/50 rounded-lg space-y-2">
            <div className="flex items-center gap-1.5 text-xs font-semibold text-amber-900 dark:text-amber-200">
              <Lock className="w-3.5 h-3.5 text-amber-600" />
              <span>{t('roles.devPasswordTitle')}</span>
            </div>
            <p className="text-xs text-amber-800/85 dark:text-amber-300/85 leading-relaxed">
              {t('roles.devPasswordCreateNote')}
            </p>
            <input
              type="password"
              required
              value={devPassword}
              onChange={(e) => setDevPassword(e.target.value)}
              placeholder={t('roles.placeholderDevPassword')}
              className="w-full h-9 px-3 text-sm bg-white dark:bg-slate-900 border border-amber-300 dark:border-amber-800 rounded-lg focus:outline-none focus:ring-2 focus:ring-amber-500/20 focus:border-amber-500"
            />
          </div>

          <div className="flex items-center justify-end gap-2 pt-2 border-t border-slate-100 dark:border-slate-800">
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => setCreateModalOpen(false)}
            >
              {t('common.cancel')}
            </Button>
            <Button
              type="submit"
              variant="primary"
              size="sm"
              loading={modalLoading}
              icon={<ShieldCheck className="w-4 h-4" />}
            >
              {t('roles.createRoleBtn')}
            </Button>
          </div>
        </form>
      </Modal>

      {/* ── EDIT ROLE MODAL ────────────────────────────────────────── */}
      <Modal
        open={editModalOpen}
        onClose={() => setEditModalOpen(false)}
        title={t('roles.editModalTitle', { role: formRoleKey })}
        icon={<Edit2 className="w-4 h-4 text-primary-600" />}
        maxWidth="max-w-2xl"
      >
        <form onSubmit={handleEditSubmit} className="space-y-4">
          {modalError && (
            <AlertBanner
              type="error"
              message={modalError}
              onClose={() => setModalError(null)}
            />
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-200 mb-1.5">
                {t('roles.fieldLabelEn')} *
              </label>
              <input
                type="text"
                required
                value={formLabelEn}
                onChange={(e) => setFormLabelEn(e.target.value)}
                className="w-full h-9 px-3 text-sm bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500/20 focus:border-primary-500"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-200 mb-1.5">
                {t('roles.fieldLabelSi')} *
              </label>
              <input
                type="text"
                required
                value={formLabelSinhala}
                onChange={(e) => setFormLabelSinhala(e.target.value)}
                className="w-full h-9 px-3 text-sm bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500/20 focus:border-primary-500"
              />
            </div>

            <div className="sm:col-span-2">
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-200 mb-1.5">
                {t('roles.fieldBadgeColor')}
              </label>
              <div className="flex items-center gap-2 flex-wrap pt-1.5">
                {COLOR_OPTIONS.map((c) => {
                  const colorLabel = t(`roles.color.${c.key}`, undefined, c.label);
                  return (
                    <button
                      key={c.key}
                      type="button"
                      aria-label={colorLabel}
                      onClick={() => setFormBadgeColor(c.key)}
                      className={`w-6 h-6 rounded-full ${c.bg} transition-opacity ${
                        formBadgeColor === c.key
                          ? 'ring-2 ring-offset-2 ring-primary-600 dark:ring-offset-slate-900 opacity-100'
                          : 'opacity-65 hover:opacity-100'
                      }`}
                      title={colorLabel}
                    />
                  );
                })}
              </div>
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 dark:text-slate-200 mb-1.5">
              {t('roles.fieldDescription')}
            </label>
            <textarea
              rows={2}
              value={formDescription}
              onChange={(e) => setFormDescription(e.target.value)}
              className="w-full px-3 py-2 text-sm bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500/20 focus:border-primary-500"
            />
          </div>

          {/* Subsystem Capabilities Checkboxes */}
          <div>
            <div className="flex items-center justify-between mb-2">
              <label className="block text-xs font-semibold text-slate-800 dark:text-slate-100">
                {t('roles.fieldCapabilities')}
              </label>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setAllPermissions(true)}
                  className="text-xs text-primary-600 dark:text-primary-400 hover:underline font-medium"
                >
                  {t('roles.grantAll')}
                </button>
                <span className="text-slate-300 dark:text-slate-700">•</span>
                <button
                  type="button"
                  onClick={() => setAllPermissions(false)}
                  className="text-xs text-slate-500 hover:underline font-medium"
                >
                  {t('roles.revokeAll')}
                </button>
              </div>
            </div>

            <div className="max-h-56 overflow-y-auto rounded-lg border border-slate-200 dark:border-slate-700 divide-y divide-slate-100 dark:divide-slate-800 p-1 bg-slate-50/50 dark:bg-slate-800/30">
              {ALL_MODULES.map((m) => {
                const checked = !!formPermissions[m.module];
                const moduleTitle = m.key
                  ? t(`roles.perm.${m.key}.module`, undefined, m.module)
                  : localizeField(m.module, m.moduleSinhala);
                const actionDesc = m.key
                  ? t(`roles.perm.${m.key}.action`, undefined, m.action)
                  : m.action;
                return (
                  <label
                    key={m.module}
                    className="flex items-start gap-2.5 p-2 hover:bg-white dark:hover:bg-slate-800/80 rounded-md cursor-pointer transition-colors"
                  >
                    <input
                      type="checkbox"
                      checked={checked}
                      onChange={() => togglePermission(m.module)}
                      className="mt-0.5 rounded text-primary-600 focus:ring-primary-500"
                    />
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-xs font-semibold text-slate-800 dark:text-slate-200">
                          {moduleTitle}
                        </span>
                      </div>
                      <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5 leading-snug">
                        {actionDesc}
                      </p>
                    </div>
                  </label>
                );
              })}
            </div>
          </div>

          {/* Password Authorization Box */}
          <div className="p-3 bg-amber-50 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-900/50 rounded-lg space-y-2">
            <div className="flex items-center gap-1.5 text-xs font-semibold text-amber-900 dark:text-amber-200">
              <Lock className="w-3.5 h-3.5 text-amber-600" />
              <span>{t('roles.devPasswordTitle')}</span>
            </div>
            <p className="text-xs text-amber-800/85 dark:text-amber-300/85 leading-relaxed">
              {t('roles.devPasswordEditNote', { role: formRoleKey })}
            </p>
            <input
              type="password"
              required
              value={devPassword}
              onChange={(e) => setDevPassword(e.target.value)}
              placeholder={t('roles.placeholderDevPassword')}
              className="w-full h-9 px-3 text-sm bg-white dark:bg-slate-900 border border-amber-300 dark:border-amber-800 rounded-lg focus:outline-none focus:ring-2 focus:ring-amber-500/20 focus:border-amber-500"
            />
          </div>

          <div className="flex items-center justify-end gap-2 pt-2 border-t border-slate-100 dark:border-slate-800">
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => setEditModalOpen(false)}
            >
              {t('common.cancel')}
            </Button>
            <Button
              type="submit"
              variant="primary"
              size="sm"
              loading={modalLoading}
              icon={<ShieldCheck className="w-4 h-4" />}
            >
              {t('common.saveChanges')}
            </Button>
          </div>
        </form>
      </Modal>

      {/* ── ARCHIVE ROLE MODAL ──────────────────────────────────────── */}
      <Modal
        open={archiveModalOpen}
        onClose={() => setArchiveModalOpen(false)}
        title={t('roles.archiveModalTitle', { role: selectedRole?.role || '' })}
        icon={<AlertTriangle className="w-4 h-4 text-rose-600" />}
        maxWidth="max-w-md"
      >
        <form onSubmit={handleArchiveSubmit} className="space-y-4">
          {modalError && (
            <AlertBanner
              type="error"
              message={modalError}
              onClose={() => setModalError(null)}
            />
          )}

          <div className="p-3 bg-rose-50 dark:bg-rose-950/30 border border-rose-200 dark:border-rose-900/50 rounded-lg space-y-1.5">
            <div className="text-xs font-semibold text-rose-800 dark:text-rose-200">
              {t('roles.softDeletionNotice')}
            </div>
            <p className="text-xs text-rose-700/85 dark:text-rose-300/85 leading-relaxed">
              {t('roles.archiveModalDesc', {
                role: selectedRole?.role || '',
                label: getLocalizedRoleLabel(selectedRole),
              })}
            </p>
          </div>

          {/* Password Authorization Box */}
          <div className="p-3 bg-amber-50 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-900/50 rounded-lg space-y-2">
            <div className="flex items-center gap-1.5 text-xs font-semibold text-amber-900 dark:text-amber-200">
              <Lock className="w-3.5 h-3.5 text-amber-600" />
              <span>{t('roles.devPasswordTitle')}</span>
            </div>
            <input
              type="password"
              required
              value={devPassword}
              onChange={(e) => setDevPassword(e.target.value)}
              placeholder={t('roles.placeholderDevPasswordConfirm')}
              className="w-full h-9 px-3 text-sm bg-white dark:bg-slate-900 border border-amber-300 dark:border-amber-800 rounded-lg focus:outline-none focus:ring-2 focus:ring-amber-500/20 focus:border-amber-500"
            />
          </div>

          <div className="flex items-center justify-end gap-2 pt-2 border-t border-slate-100 dark:border-slate-800">
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => setArchiveModalOpen(false)}
            >
              {t('common.cancel')}
            </Button>
            <button
              type="submit"
              disabled={modalLoading}
              className="inline-flex items-center justify-center px-4 py-2 text-xs font-semibold rounded-lg text-white bg-rose-600 hover:bg-rose-700 transition-colors disabled:opacity-60"
            >
              {modalLoading ? t('roles.archiving') : t('roles.archiveRoleBtn')}
            </button>
          </div>
        </form>
      </Modal>

      {/* ── RESTORE ROLE MODAL ──────────────────────────────────────── */}
      <Modal
        open={restoreModalOpen}
        onClose={() => setRestoreModalOpen(false)}
        title={t('roles.restoreModalTitle', { role: selectedRole?.role || '' })}
        icon={<RotateCcw className="w-4 h-4 text-emerald-600" />}
        maxWidth="max-w-md"
      >
        <form onSubmit={handleRestoreSubmit} className="space-y-4">
          {modalError && (
            <AlertBanner
              type="error"
              message={modalError}
              onClose={() => setModalError(null)}
            />
          )}

          <div className="p-3 bg-emerald-50 dark:bg-emerald-950/30 border border-emerald-200 dark:border-emerald-900/50 rounded-lg space-y-1.5">
            <div className="text-xs font-semibold text-emerald-800 dark:text-emerald-200">
              {t('roles.restoreConfirmTitle')}
            </div>
            <p className="text-xs text-emerald-700/85 dark:text-emerald-300/85 leading-relaxed">
              {t('roles.restoreModalDesc', {
                role: selectedRole?.role || '',
                label: getLocalizedRoleLabel(selectedRole),
              })}
            </p>
          </div>

          {/* Password Authorization Box */}
          <div className="p-3 bg-amber-50 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-900/50 rounded-lg space-y-2">
            <div className="flex items-center gap-1.5 text-xs font-semibold text-amber-900 dark:text-amber-200">
              <Lock className="w-3.5 h-3.5 text-amber-600" />
              <span>{t('roles.devPasswordTitle')}</span>
            </div>
            <input
              type="password"
              required
              value={devPassword}
              onChange={(e) => setDevPassword(e.target.value)}
              placeholder={t('roles.placeholderDevPasswordConfirm')}
              className="w-full h-9 px-3 text-sm bg-white dark:bg-slate-900 border border-amber-300 dark:border-amber-800 rounded-lg focus:outline-none focus:ring-2 focus:ring-amber-500/20 focus:border-amber-500"
            />
          </div>

          <div className="flex items-center justify-end gap-2 pt-2 border-t border-slate-100 dark:border-slate-800">
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => setRestoreModalOpen(false)}
            >
              {t('common.cancel')}
            </Button>
            <button
              type="submit"
              disabled={modalLoading}
              className="inline-flex items-center justify-center px-4 py-2 text-xs font-semibold rounded-lg text-white bg-emerald-600 hover:bg-emerald-700 transition-colors disabled:opacity-60"
            >
              {modalLoading ? t('roles.restoring') : t('roles.restoreRoleBtn')}
            </button>
          </div>
        </form>
      </Modal>
    </PageScrollContainer>
  );
}
