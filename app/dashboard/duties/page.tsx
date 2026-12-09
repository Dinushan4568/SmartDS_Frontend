'use client';

import React, { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import { api } from '@/lib/api';
import { RoleBadge } from '@/components/RoleBadge';
import { SYSTEM_MODULES, DUTY_PRESETS, SYSTEM_ROLES_META } from '@/lib/constants';
import { Button } from '@/components/ui/Button';
import { LoadingButton } from '@/components/common/LoadingButton';
import { AlertBanner } from '@/components/ui/AlertBanner';
import { Modal } from '@/components/ui/Modal';
import { Pagination } from '@/components/common/Pagination';
import { usePagination } from '@/hooks/usePagination';
import {
  ResponsiveHeader,
  ResponsiveSection,
  ResponsiveGrid,
  ResponsiveCard,
  ResponsiveTable,
} from '@/components/responsive';
import { PageScrollContainer } from '@/components/common/scroll';
import { TableSkeleton } from '@/components/common/skeletons';
import {
  UserCog,
  ShieldCheck,
  CheckCircle2,
  RefreshCw,
  Search,
  Package,
  CalendarDays,
  Mail,
  UserCheck,
  Users2,
  Briefcase,
  Trash2,
  Edit2,
  Plus,
  Layers,
  Pin,
} from 'lucide-react';
import { useNotification } from '@/components/ui/NotificationProvider';
import { useLanguage } from '@/hooks/useLanguage';

interface AssignmentRow {
  id: string;
  username: string;
  role: string;
  status: string;
  officer?: {
    officerCode: string;
    fullName: string;
    fullNameSinhala?: string;
    designation: string;
    branch?: { id: string; name: string; nameSinhala?: string | null; code: string } | null;
  } | null;
  dutyAssignments: {
    id: string;
    dutyCode: string;
    title: string;
    titleSinhala?: string;
    description?: string;
    assignedModules: string[];
    isPrimary: boolean;
  }[];
  primaryDuty?: any;
  effectiveModules: string[];
}

interface DesignatedTaskConfig {
  dutyCode: 'STOREKEEPER' | 'LEAVE_CLERK' | 'MAIL_CLERK' | 'SYSTEM_MAINTAINER';
  taskNumber: number;
  title: string;
  titleSinhala: string;
  areaLabel: string;
  icon: React.ComponentType<{ className?: string }>;
  cardClass: string;
  badgeClass: string;
  iconClass: string;
  areaClass: string;
  dividerClass: string;
  accentTextClass: string;
  pinnedBoxClass: string;
  pinnedBadgeClass: string;
  statusDotClass: string;
}

const DESIGNATED_SPECIAL_TASKS: DesignatedTaskConfig[] = [
  {
    dutyCode: 'STOREKEEPER',
    taskNumber: 1,
    title: 'Storekeeper',
    titleSinhala: 'ගබඩා භාරකරු',
    areaLabel: 'Inventory (STR)',
    icon: Package,
    cardClass: 'border-slate-200/90 border-t-2 border-t-purple-500 bg-white dark:border-slate-800 dark:border-t-purple-500 dark:bg-slate-900 hover:border-slate-300 dark:hover:border-slate-700',
    badgeClass: 'bg-purple-50 text-purple-800 border border-purple-200/80 dark:bg-purple-950/60 dark:text-purple-200 dark:border-purple-800',
    iconClass: 'text-purple-600 dark:text-purple-400',
    areaClass: 'text-purple-700 dark:text-purple-300',
    dividerClass: 'border-slate-200/80 dark:border-slate-800',
    accentTextClass: 'text-purple-700 dark:text-purple-400',
    pinnedBoxClass: 'border-slate-200/80 bg-slate-50/70 dark:border-slate-800 dark:bg-slate-800/40',
    pinnedBadgeClass: 'bg-purple-50 text-purple-800 border border-purple-200/80 dark:bg-purple-950/70 dark:text-purple-200 dark:border-purple-800',
    statusDotClass: 'bg-purple-500',
  },
  {
    dutyCode: 'LEAVE_CLERK',
    taskNumber: 2,
    title: 'Leave Clerk',
    titleSinhala: 'නිවාඩු ලිපිකරු',
    areaLabel: 'Leaves (FPS)',
    icon: CalendarDays,
    cardClass: 'border-slate-200/90 border-t-2 border-t-emerald-500 bg-white dark:border-slate-800 dark:border-t-emerald-500 dark:bg-slate-900 hover:border-slate-300 dark:hover:border-slate-700',
    badgeClass: 'bg-emerald-50 text-emerald-800 border border-emerald-200/80 dark:bg-emerald-950/60 dark:text-emerald-200 dark:border-emerald-800',
    iconClass: 'text-emerald-600 dark:text-emerald-400',
    areaClass: 'text-emerald-700 dark:text-emerald-300',
    dividerClass: 'border-slate-200/80 dark:border-slate-800',
    accentTextClass: 'text-emerald-700 dark:text-emerald-400',
    pinnedBoxClass: 'border-slate-200/80 bg-slate-50/70 dark:border-slate-800 dark:bg-slate-800/40',
    pinnedBadgeClass: 'bg-emerald-50 text-emerald-800 border border-emerald-200/80 dark:bg-emerald-950/70 dark:text-emerald-200 dark:border-emerald-800',
    statusDotClass: 'bg-emerald-500',
  },
  {
    dutyCode: 'MAIL_CLERK',
    taskNumber: 3,
    title: 'Mail Clerk',
    titleSinhala: 'තැපැල් ලිපිකරු',
    areaLabel: 'Postal (FRM)',
    icon: Mail,
    cardClass: 'border-slate-200/90 border-t-2 border-t-amber-500 bg-white dark:border-slate-800 dark:border-t-amber-500 dark:bg-slate-900 hover:border-slate-300 dark:hover:border-slate-700',
    badgeClass: 'bg-amber-50 text-amber-800 border border-amber-200/80 dark:bg-amber-950/60 dark:text-amber-200 dark:border-amber-800',
    iconClass: 'text-amber-600 dark:text-amber-400',
    areaClass: 'text-amber-700 dark:text-amber-300',
    dividerClass: 'border-slate-200/80 dark:border-slate-800',
    accentTextClass: 'text-amber-700 dark:text-amber-400',
    pinnedBoxClass: 'border-slate-200/80 bg-slate-50/70 dark:border-slate-800 dark:bg-slate-800/40',
    pinnedBadgeClass: 'bg-amber-50 text-amber-800 border border-amber-200/80 dark:bg-amber-950/70 dark:text-amber-200 dark:border-amber-800',
    statusDotClass: 'bg-amber-500',
  },
  {
    dutyCode: 'SYSTEM_MAINTAINER',
    taskNumber: 4,
    title: 'System Maintainer',
    titleSinhala: 'පද්ධති නඩත්තුකරු',
    areaLabel: 'System Admin (ADM)',
    icon: UserCheck,
    cardClass: 'border-slate-200/90 border-t-2 border-t-blue-500 bg-white dark:border-slate-800 dark:border-t-blue-500 dark:bg-slate-900 hover:border-slate-300 dark:hover:border-slate-700',
    badgeClass: 'bg-blue-50 text-blue-800 border border-blue-200/80 dark:bg-blue-950/60 dark:text-blue-200 dark:border-blue-800',
    iconClass: 'text-blue-600 dark:text-blue-400',
    areaClass: 'text-blue-700 dark:text-blue-300',
    dividerClass: 'border-slate-200/80 dark:border-slate-800',
    accentTextClass: 'text-blue-700 dark:text-blue-400',
    pinnedBoxClass: 'border-slate-200/80 bg-slate-50/70 dark:border-slate-800 dark:bg-slate-800/40',
    pinnedBadgeClass: 'bg-blue-50 text-blue-800 border border-blue-200/80 dark:bg-blue-950/70 dark:text-blue-200 dark:border-blue-800',
    statusDotClass: 'bg-blue-500',
  },
];

const DIRECTORY_PAGE_SIZE = 10;

export default function SpecialDutyAssignmentPage() {
  const { confirm } = useNotification();
  const { language, t, formatNumber, localizeField } = useLanguage();
  const [currentUser, setCurrentUser] = useState<any>(null);
  const [assignments, setAssignments] = useState<AssignmentRow[]>([]);
  const [branches, setBranches] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  // Filters
  const [search, setSearch] = useState('');
  const [selectedBranch, setSelectedBranch] = useState('');
  const [selectedRole, setSelectedRole] = useState('');
  const [selectedDuty, setSelectedDuty] = useState('');

  // Modal State
  const [modalOpen, setModalOpen] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [removingDutyId, setRemovingDutyId] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<{ type: 'success' | 'error'; message: string } | null>(
    null
  );
  const [modalFeedback, setModalFeedback] = useState<{
    type: 'success' | 'error';
    message: string;
  } | null>(null);

  // Form Fields
  const [targetUserId, setTargetUserId] = useState('');
  const [selectedPresetCode, setSelectedPresetCode] = useState('STOREKEEPER');
  const [dutyTitle, setDutyTitle] = useState('Storekeeper');
  const [dutyTitleSinhala, setDutyTitleSinhala] = useState('ගබඩා භාරකරු');
  const [dutyDescription, setDutyDescription] = useState(
    'Manages office inventory, warehouse stock ledger, stationery distribution, and reorder levels.'
  );
  const [selectedModules, setSelectedModules] = useState<string[]>([]);
  const [isPrimary, setIsPrimary] = useState(true);

  const loadData = async (): Promise<AssignmentRow[]> => {
    setLoading(true);
    try {
      const curUser = api.getUser();
      setCurrentUser(curUser);

      const [assignRes, branchesRes] = await Promise.all([
        api.get<any>('/duties/assignments').catch(() => ({ data: [] })),
        api.get<any>('/branches').catch(() => ({ data: [] })),
      ]);

      const freshAssignments: AssignmentRow[] = assignRes.data || [];
      setAssignments(freshAssignments);
      setBranches(branchesRes.data || []);
      return freshAssignments;
    } catch (err) {
      console.error('Failed to load duty assignments data', err);
      return [];
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const applyDutyToForm = (duty: AssignmentRow['dutyAssignments'][number]) => {
    setSelectedPresetCode(duty.dutyCode);
    setDutyTitle(duty.title);
    setDutyTitleSinhala(duty.titleSinhala || '');
    setDutyDescription(duty.description || '');
    setSelectedModules(Array.isArray(duty.assignedModules) ? duty.assignedModules : []);
    setIsPrimary(duty.isPrimary ?? true);
  };

  // Preset Selector handler (loads existing assignment for target user if present, otherwise no default modules)
  const handlePresetChange = (presetCode: string, userIdOverride?: string) => {
    setSelectedPresetCode(presetCode);
    const activeUserId = userIdOverride ?? targetUserId;
    const targetRow = assignments.find((a) => a.id === activeUserId);
    const existingDuty = targetRow?.dutyAssignments.find((d) => d.dutyCode === presetCode);

    if (existingDuty) {
      applyDutyToForm(existingDuty);
      return;
    }

    const preset = DUTY_PRESETS.find((p) => p.dutyCode === presetCode);
    if (preset) {
      setDutyTitle(preset.title);
      setDutyTitleSinhala(preset.titleSinhala);
      setDutyDescription(preset.description);
      setSelectedModules([]);
    }
  };

  // Switch officer in modal dropdown and load their existing assigned duty (if any)
  const handleTargetUserChange = (newUserId: string) => {
    setTargetUserId(newUserId);
    setModalFeedback(null);
    const nextRow = assignments.find((a) => a.id === newUserId);
    const existingDuty = nextRow?.primaryDuty || nextRow?.dutyAssignments[0];
    if (existingDuty) {
      applyDutyToForm(existingDuty);
    } else {
      handlePresetChange(selectedPresetCode || 'STOREKEEPER', newUserId);
      setIsPrimary(true);
    }
  };

  // Module toggle checkbox
  const toggleModule = (moduleKey: string) => {
    setSelectedModules((prev) =>
      prev.includes(moduleKey) ? prev.filter((k) => k !== moduleKey) : [...prev, moduleKey]
    );
  };

  // Open modal for a specific officer (optionally preselecting a duty preset)
  const handleOpenAssign = (row?: AssignmentRow, presetDutyCode?: string) => {
    setModalFeedback(null);
    const resolvedRow = row
      ? assignments.find((a) => a.id === row.id) || row
      : assignments[0];

    if (resolvedRow) {
      setTargetUserId(resolvedRow.id);
      const matchedDuty = presetDutyCode
        ? resolvedRow.dutyAssignments.find((d) => d.dutyCode === presetDutyCode)
        : resolvedRow.primaryDuty || resolvedRow.dutyAssignments[0];

      if (matchedDuty) {
        applyDutyToForm(matchedDuty);
      } else {
        handlePresetChange(presetDutyCode || 'STOREKEEPER', resolvedRow.id);
        setIsPrimary(true);
      }
    } else {
      setTargetUserId('');
      handlePresetChange(presetDutyCode || 'STOREKEEPER', '');
      setIsPrimary(true);
    }
    setModalOpen(true);
  };

  const getDutyDisplayName = (duty: {
    dutyCode: string;
    title: string;
    titleSinhala?: string;
  }): string => {
    const presetLabel =
      duty.dutyCode && duty.dutyCode !== 'CUSTOM'
        ? t(`common.duties.${duty.dutyCode}`, undefined, '')
        : '';
    if (language === 'ta' && presetLabel) return presetLabel;
    return (
      localizeField(duty.title, duty.titleSinhala, presetLabel || undefined) ||
      presetLabel ||
      duty.title
    );
  };

  const getModuleBadgeLabel = (modKey: string): string =>
    t(`duties.moduleBadge.${modKey}`, undefined, t(`common.modules.${modKey}`, undefined, modKey));

  // Save Assignment
  const handleSaveDuty = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!targetUserId) {
      setFeedback({ type: 'error', message: t('duties.selectEmployeeError') });
      return;
    }

    setSubmitting(true);
    setFeedback(null);

    try {
      await api.post('/duties/assignments', {
        userId: targetUserId,
        dutyCode: selectedPresetCode,
        title: dutyTitle,
        titleSinhala: dutyTitleSinhala,
        description: dutyDescription,
        assignedModules: selectedModules,
        isPrimary,
      });

      const displayDutyName = getDutyDisplayName({
        dutyCode: selectedPresetCode,
        title: dutyTitle,
        titleSinhala: dutyTitleSinhala,
      });

      setFeedback({
        type: 'success',
        message: t('duties.assignSuccess', { duty: displayDutyName }),
      });
      setModalOpen(false);
      await loadData();
    } catch (err: any) {
      setFeedback({
        type: 'error',
        message: err.message || t('duties.assignError'),
      });
    } finally {
      setSubmitting(false);
    }
  };

  // Remove Assignment from inside Assign Duty modal
  const handleRemoveDutyFromModal = async (
    assignmentId: string,
    dutyName: string,
    dutyCode: string
  ) => {
    const confirmed = await confirm({
      title: t('duties.removeConfirmTitle'),
      message: t('duties.removeConfirmMessage', { duty: dutyName }),
      confirmLabel: t('duties.removeDutyBtn'),
      cancelLabel: t('common.cancel'),
      tone: 'danger',
    });
    if (!confirmed) {
      return;
    }

    setRemovingDutyId(assignmentId);
    setModalFeedback(null);

    try {
      await api.delete(`/duties/assignments/${assignmentId}`);
      const message = t('duties.removeSuccess', { duty: dutyName });
      setFeedback({ type: 'success', message });
      setModalFeedback({ type: 'success', message });

      const freshAssignments = await loadData();
      const updatedRow = freshAssignments.find((a) => a.id === targetUserId);

      if (selectedPresetCode === dutyCode) {
        const fallbackDuty = updatedRow?.primaryDuty || updatedRow?.dutyAssignments[0];
        if (fallbackDuty) {
          applyDutyToForm(fallbackDuty);
        } else {
          const preset = DUTY_PRESETS.find((p) => p.dutyCode === dutyCode);
          if (preset) {
            setDutyTitle(preset.title);
            setDutyTitleSinhala(preset.titleSinhala);
            setDutyDescription(preset.description);
          }
          setSelectedModules([]);
          setIsPrimary(true);
        }
      }
    } catch (err: any) {
      const message = err.message || t('duties.removeError');
      setFeedback({ type: 'error', message });
      setModalFeedback({ type: 'error', message });
    } finally {
      setRemovingDutyId(null);
    }
  };

  // Revoke Assignment
  const handleRevokeDuty = async (assignmentId: string, dutyName: string) => {
    const confirmed = await confirm({
      title: t('duties.revokeConfirmTitle'),
      message: t('duties.revokeConfirmMessage', { duty: dutyName }),
      confirmLabel: t('duties.revokeDutyBtn'),
      cancelLabel: t('common.cancel'),
      tone: 'danger',
    });
    if (!confirmed) {
      return;
    }

    try {
      await api.delete(`/duties/assignments/${assignmentId}`);
      setFeedback({
        type: 'success',
        message: t('duties.revokeSuccess', { duty: dutyName }),
      });
      await loadData();
    } catch (err: any) {
      setFeedback({
        type: 'error',
        message: err.message || t('duties.revokeError'),
      });
    }
  };

  // Filtered rows for Permission Directory
  const filteredRows = useMemo(() => {
    return assignments.filter((row) => {
      if (selectedBranch && row.officer?.branch?.id !== selectedBranch) return false;
      if (selectedRole && row.role !== selectedRole) return false;
      if (selectedDuty && !row.dutyAssignments.some((d) => d.dutyCode === selectedDuty)) return false;

      if (search.trim()) {
        const q = search.toLowerCase();
        const name = (row.officer?.fullName || '').toLowerCase();
        const nameSi = (row.officer?.fullNameSinhala || '').toLowerCase();
        const code = (row.officer?.officerCode || '').toLowerCase();
        const username = (row.username || '').toLowerCase();
        const duty = row.dutyAssignments
          .map((d) => `${d.title} ${d.titleSinhala || ''}`.toLowerCase())
          .join(' ');
        if (
          !name.includes(q) &&
          !nameSi.includes(q) &&
          !code.includes(q) &&
          !username.includes(q) &&
          !duty.includes(q)
        ) {
          return false;
        }
      }

      return true;
    });
  }, [assignments, selectedBranch, selectedRole, selectedDuty, search]);

  // Pagination for Permission Directory
  const pagination = usePagination(filteredRows, DIRECTORY_PAGE_SIZE);
  const { reset: resetPagination } = pagination;

  useEffect(() => {
    resetPagination();
  }, [search, selectedBranch, selectedRole, selectedDuty, resetPagination]);

  // Deduplicated assigned personnel per designated Special Task Card
  const assignedPersonnelByDuty = useMemo(() => {
    const map: Record<string, AssignmentRow[]> = {};
    for (const task of DESIGNATED_SPECIAL_TASKS) {
      const uniqueUsers = new Map<string, AssignmentRow>();
      for (const row of assignments) {
        if (row.dutyAssignments.some((d) => d.dutyCode === task.dutyCode)) {
          if (!uniqueUsers.has(row.id)) {
            uniqueUsers.set(row.id, row);
          }
        }
      }
      map[task.dutyCode] = Array.from(uniqueUsers.values());
    }
    return map;
  }, [assignments]);

  const activeTargetRow = useMemo(
    () => assignments.find((a) => a.id === targetUserId) || null,
    [assignments, targetUserId]
  );

  const activeExistingDuty = useMemo(
    () => activeTargetRow?.dutyAssignments.find((d) => d.dutyCode === selectedPresetCode) || null,
    [activeTargetRow, selectedPresetCode]
  );

  const totalAssignedStaff = assignments.filter((a) => a.dutyAssignments.length > 0).length;

  // Access control check
  const isAdminOrDev = currentUser?.role === 'ADMIN' || currentUser?.role === 'DEV';
  if (currentUser && !isAdminOrDev) {
    return (
      <PageScrollContainer spacing="normal">
        <ResponsiveCard padding="spacious">
          <div className="text-center py-12 space-y-4">
            <div className="w-12 h-12 rounded-2xl bg-rose-50 text-rose-600 dark:bg-rose-950/50 dark:text-rose-400 flex items-center justify-center mx-auto">
              <ShieldCheck className="w-6 h-6" />
            </div>
            <h2 className="text-lg font-bold text-slate-900 dark:text-white">
              {t('duties.accessRestrictedTitle')}
            </h2>
            <p className="text-xs text-slate-500 max-w-md mx-auto">
              {t('duties.accessRestrictedDesc')}
            </p>
            <div>
              <Link href="/dashboard">
                <Button variant="primary" size="sm">
                  {t('duties.returnToDashboard')}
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
      {/* ── Header ──────────────────────────────────────────────── */}
      <ResponsiveHeader
        breadcrumb={
          <>
            <span className="text-primary-600 dark:text-primary-400">
              {t('duties.breadcrumbAdmin')}
            </span>
            <span>•</span>
            <span>{t('duties.breadcrumbOrchestration')}</span>
          </>
        }
        icon={<UserCog className="w-5 h-5 sm:w-6 sm:h-6 text-primary-600 dark:text-primary-400" />}
        title={t('duties.pageTitle')}
        actions={
          <>
            <LoadingButton
              variant="outline"
              size="sm"
              icon={<RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />}
              onClick={loadData}
              loading={loading}
              loadingText={t('duties.refreshing')}
            >
              {t('common.refresh')}
            </LoadingButton>
            <Button
              variant="primary"
              size="sm"
              icon={<Plus className="w-3.5 h-3.5" />}
              onClick={() => handleOpenAssign()}
            >
              {t('duties.assignNewDutyBtn')}
            </Button>
          </>
        }
      />

      {/* ── Feedback Notification ─────────────────────────────────── */}
      {feedback && (
        <AlertBanner
          type={feedback.type}
          message={feedback.message}
          onClose={() => setFeedback(null)}
        />
      )}

      {/* ── KPI Metrics Cards ─────────────────────────────────────── */}
      <ResponsiveSection spacing="tight">
        <ResponsiveGrid preset="kpi">
          {/* Card 1 */}
          <ResponsiveCard padding="normal" className="rounded-xl border-slate-200/90 dark:border-slate-800 shadow-xs">
            <div className="flex items-center justify-between mb-2">
              <span className="text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider">
                {t('duties.kpiTotalStaff')}
              </span>
              <div className="p-2 rounded-lg bg-blue-50 text-blue-600 dark:bg-blue-950/50 dark:text-blue-400">
                <Users2 className="w-4 h-4" />
              </div>
            </div>
            <div className="text-2xl font-bold tabular-nums text-slate-900 dark:text-white">
              {formatNumber(assignments.length)}
            </div>
            <div className="text-xs text-slate-500 dark:text-slate-400 mt-1">
              {t('duties.kpiTotalStaffSub')}
            </div>
          </ResponsiveCard>

          {/* Card 2 */}
          <ResponsiveCard padding="normal" className="rounded-xl border-slate-200/90 dark:border-slate-800 shadow-xs">
            <div className="flex items-center justify-between mb-2">
              <span className="text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider">
                {t('duties.kpiDutyHolders')}
              </span>
              <div className="p-2 rounded-lg bg-emerald-50 text-emerald-600 dark:bg-emerald-950/50 dark:text-emerald-400">
                <UserCheck className="w-4 h-4" />
              </div>
            </div>
            <div className="text-2xl font-bold tabular-nums text-emerald-600 dark:text-emerald-400">
              {t('duties.kpiDutyHoldersValue', {
                count: formatNumber(totalAssignedStaff),
                total: formatNumber(4),
              })}
            </div>
            <div className="text-xs text-slate-500 dark:text-slate-400 mt-1 leading-snug">
              {t('duties.kpiDutyHoldersSub')}
            </div>
          </ResponsiveCard>

          {/* Card 3 */}
          <ResponsiveCard padding="normal" className="rounded-xl border-slate-200/90 dark:border-slate-800 shadow-xs">
            <div className="flex items-center justify-between mb-2">
              <span className="text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider">
                {t('duties.kpiTaskAreas')}
              </span>
              <div className="p-2 rounded-lg bg-purple-50 text-purple-600 dark:bg-purple-950/50 dark:text-purple-400">
                <Layers className="w-4 h-4" />
              </div>
            </div>
            <div className="text-2xl font-bold tabular-nums text-slate-900 dark:text-white">
              {t('duties.kpiTaskAreasValue', { count: formatNumber(4) })}
            </div>
            <div className="text-xs text-slate-500 dark:text-slate-400 mt-1">
              {t('duties.kpiTaskAreasSub')}
            </div>
          </ResponsiveCard>

          {/* Card 4 */}
          <ResponsiveCard padding="normal" className="rounded-xl border-slate-200/90 dark:border-slate-800 shadow-xs">
            <div className="flex items-center justify-between mb-2">
              <span className="text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider">
                {t('duties.kpiBaseRoles')}
              </span>
              <div className="p-2 rounded-lg bg-amber-50 text-amber-600 dark:bg-amber-950/50 dark:text-amber-400">
                <ShieldCheck className="w-4 h-4" />
              </div>
            </div>
            <div className="text-2xl font-bold tabular-nums text-slate-900 dark:text-white">
              {t('duties.kpiBaseRolesValue', { count: formatNumber(10) })}
            </div>
            <div className="text-xs text-slate-500 dark:text-slate-400 mt-1">
              {t('duties.kpiBaseRolesSub')}
            </div>
          </ResponsiveCard>
        </ResponsiveGrid>
      </ResponsiveSection>

      {/* ── 4 Special Duty Task Areas Spotlight ───────────────────── */}
      <ResponsiveCard
        title={t('duties.spotlightTitle')}
        padding="normal"
        className="rounded-xl border-slate-200/90 dark:border-slate-800 shadow-xs overflow-hidden"
        headerClassName="px-5 py-4 bg-white dark:bg-slate-900 border-b border-slate-200/80 dark:border-slate-800"
      >
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-4">
          {DESIGNATED_SPECIAL_TASKS.map((task) => {
            const TaskIcon = task.icon;
            const assignedPersonnel = assignedPersonnelByDuty[task.dutyCode] || [];
            const hasAssigned = assignedPersonnel.length > 0;
            const taskTitle = t(`common.duties.${task.dutyCode}`, undefined, task.title);
            const taskArea = t(`duties.area.${task.dutyCode}`, undefined, task.areaLabel);
            const taskSubtitle = t(
              `duties.taskSubtitle.${task.dutyCode}`,
              undefined,
              task.titleSinhala
            );

            return (
              <div
                key={task.dutyCode}
                className={`p-4 rounded-xl border flex flex-col justify-between gap-3 transition-colors ${task.cardClass}`}
              >
                <div className="space-y-3">
                  {/* Card Top Badge & Area */}
                  <div className="flex items-center justify-between gap-2 flex-wrap">
                    <span
                      className={`px-2 py-0.5 text-[11px] font-semibold rounded-md inline-flex items-center gap-1.5 ${task.badgeClass}`}
                    >
                      <TaskIcon className={`w-3.5 h-3.5 ${task.iconClass}`} />
                      {t('duties.specialTaskNumber', { number: formatNumber(task.taskNumber) })}
                    </span>
                    <span className={`text-xs font-medium ${task.areaClass}`}>{taskArea}</span>
                  </div>

                  {/* Pinned Assigned Personnel Section (Top of Card) */}
                  <div className={`rounded-lg border p-2.5 space-y-2 ${task.pinnedBoxClass}`}>
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400 flex items-center gap-1">
                        <Pin className={`w-3 h-3 ${task.iconClass}`} />
                        {t('duties.assignedPersonnel')}
                      </span>
                      {hasAssigned ? (
                        <span
                          className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[11px] font-medium ${task.pinnedBadgeClass}`}
                        >
                          <span className={`w-1.5 h-1.5 rounded-full ${task.statusDotClass}`} />
                          {t('duties.pinnedCount', {
                            count: formatNumber(assignedPersonnel.length),
                          })}
                        </span>
                      ) : (
                        <span className="text-[11px] font-medium text-slate-400">
                          {t('common.unassigned')}
                        </span>
                      )}
                    </div>

                    {hasAssigned ? (
                      <div className={`space-y-1.5 pt-1.5 border-t ${task.dividerClass}`}>
                        {assignedPersonnel.map((person) => {
                          const matchedDuty = person.dutyAssignments.find(
                            (d) => d.dutyCode === task.dutyCode
                          );

                          return (
                            <div
                              key={person.id}
                              className="flex items-start justify-between gap-2 text-left"
                            >
                              <div className="min-w-0">
                                <div className="font-semibold text-xs text-slate-900 dark:text-slate-100 leading-snug break-words">
                                  {localizeField(
                                    person.officer?.fullName,
                                    person.officer?.fullNameSinhala
                                  ) || person.username}
                                </div>
                                <div className="text-[11px] text-slate-500 dark:text-slate-400 flex items-center gap-1 flex-wrap mt-0.5">
                                  <span>{person.officer?.officerCode || t('duties.noCode')}</span>
                                  <span>•</span>
                                  <span className={`font-medium ${task.accentTextClass}`}>
                                    {t('duties.baseRoleLabel', { role: person.role })}
                                  </span>
                                </div>
                              </div>
                              {matchedDuty?.isPrimary && (
                                <span
                                  className={`shrink-0 px-1.5 py-0.5 text-[10px] font-semibold rounded-md ${task.pinnedBadgeClass}`}
                                >
                                  {t('duties.primaryBadge')}
                                </span>
                              )}
                            </div>
                          );
                        })}
                      </div>
                    ) : (
                      <div className={`pt-1.5 border-t ${task.dividerClass}`}>
                        <div className="font-semibold text-xs text-slate-600 dark:text-slate-300">
                          {t('duties.notAssigned')}
                        </div>
                        <div className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">
                          {t('duties.noPersonnelAssignedTo', { duty: taskTitle })}
                        </div>
                      </div>
                    )}
                  </div>

                  {/* Duty Title & Subtitle */}
                  <div>
                    <div className="font-semibold text-slate-900 dark:text-white text-sm leading-snug">
                      {taskTitle}
                    </div>
                    <div className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                      {taskSubtitle}
                    </div>
                  </div>
                </div>

                {/* Action Button */}
                <div className={`pt-2.5 border-t ${task.dividerClass}`}>
                  <Button
                    variant="outline"
                    size="sm"
                    className="w-full h-9 justify-center font-semibold"
                    onClick={() => handleOpenAssign(assignedPersonnel[0], task.dutyCode)}
                  >
                    {hasAssigned
                      ? t('duties.reassignTask', { duty: taskTitle })
                      : t('duties.assignTask', { duty: taskTitle })}
                  </Button>
                </div>
              </div>
            );
          })}
        </div>
      </ResponsiveCard>

      {/* ── Search & Filter Panel ─────────────────────────────────── */}
      <ResponsiveCard padding="normal" className="rounded-xl border-slate-200/90 dark:border-slate-800 shadow-xs">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
          {/* Search */}
          <div>
            <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1.5">
              {t('duties.searchOfficerLabel')}
            </label>
            <div className="relative">
              <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none" />
              <input
                type="text"
                aria-label={t('duties.searchOfficerAria')}
                placeholder={t('duties.searchOfficerPlaceholder')}
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="w-full h-9 pl-9 pr-3 text-sm rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-900 dark:text-white placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-primary-500/20 focus:border-primary-500"
              />
            </div>
          </div>

          {/* Filter by Branch */}
          <div>
            <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1.5">
              {t('duties.branchDepartmentLabel')}
            </label>
            <select
              aria-label={t('duties.filterBranchAria')}
              value={selectedBranch}
              onChange={(e) => setSelectedBranch(e.target.value)}
              className="w-full h-9 px-3 text-sm rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-primary-500/20 focus:border-primary-500"
            >
              <option value="">{t('duties.allBranches')}</option>
              {branches.map((b) => (
                <option key={b.id} value={b.id}>
                  {localizeField(b.name, b.nameSinhala)}
                </option>
              ))}
            </select>
          </div>

          {/* Filter by Base Role */}
          <div>
            <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1.5">
              {t('duties.baseSystemRoleLabel')}
            </label>
            <select
              aria-label={t('duties.filterRoleAria')}
              value={selectedRole}
              onChange={(e) => setSelectedRole(e.target.value)}
              className="w-full h-9 px-3 text-sm rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-primary-500/20 focus:border-primary-500"
            >
              <option value="">{t('duties.allBaseRoles')}</option>
              {Object.keys(SYSTEM_ROLES_META).map((rk) => (
                <option key={rk} value={rk}>
                  {rk} -{' '}
                  {t(
                    `common.roles.${rk}`,
                    undefined,
                    SYSTEM_ROLES_META[rk as keyof typeof SYSTEM_ROLES_META]?.label
                  )}
                </option>
              ))}
            </select>
          </div>

          {/* Filter by Duty */}
          <div>
            <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1.5">
              {t('duties.assignedSpecialDutyLabel')}
            </label>
            <select
              aria-label={t('duties.filterDutyAria')}
              value={selectedDuty}
              onChange={(e) => setSelectedDuty(e.target.value)}
              className="w-full h-9 px-3 text-sm rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-primary-500/20 focus:border-primary-500"
            >
              <option value="">{t('duties.allDuties')}</option>
              {DUTY_PRESETS.map((p) => (
                <option key={p.dutyCode} value={p.dutyCode}>
                  {t(`common.duties.${p.dutyCode}`, undefined, localizeField(p.title, p.titleSinhala))}
                </option>
              ))}
            </select>
          </div>
        </div>
      </ResponsiveCard>

      {/* ── Officers Table ────────────────────────────────────────── */}
      <ResponsiveCard
        title={t('duties.directoryTitle')}
        padding="none"
        className="rounded-xl border-slate-200/90 dark:border-slate-800 shadow-xs overflow-hidden"
        headerClassName="px-5 py-4 bg-white dark:bg-slate-900 border-b border-slate-200/80 dark:border-slate-800"
        footerClassName="p-0 border-t-0 bg-transparent"
        footer={
          !loading && filteredRows.length > 0 ? (
            <div className="px-4 py-3 border-t border-slate-100 dark:border-slate-800">
              <Pagination
                currentPage={pagination.page}
                totalItems={pagination.total}
                pageSize={pagination.pageSize}
                onPageChange={pagination.goTo}
                onPageSizeChange={pagination.setPageSize}
                pageSizeOptions={[10, 20, 50, 100]}
                itemLabel={t('duties.itemLabelOfficers')}
                disabled={loading}
              />
            </div>
          ) : undefined
        }
      >
        {loading ? (
          <div className="p-4">
            <TableSkeleton rows={6} cols={5} />
          </div>
        ) : filteredRows.length === 0 ? (
          <div className="text-center py-12 text-xs text-slate-500 dark:text-slate-400">
            {t('duties.emptyMessage')}
          </div>
        ) : (
          <ResponsiveTable minWidthClass="min-w-[850px]">
            <table className="w-full text-left text-xs sm:text-[13px]">
              <thead className="border-b border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900 text-slate-500 dark:text-slate-400 font-semibold uppercase tracking-wider text-[11px]">
                <tr>
                  <th className="py-3.5 px-4 min-w-[200px]">{t('duties.colOfficerUser')}</th>
                  <th className="py-3.5 px-4 min-w-[140px]">{t('common.branch')}</th>
                  <th className="py-3.5 px-4 min-w-[130px]">{t('duties.colBaseRole')}</th>
                  <th className="py-3.5 px-4 min-w-[220px]">{t('duties.colDutyModules')}</th>
                  <th className="py-3.5 px-4 text-right min-w-[120px]">{t('common.actions')}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800/60">
                {pagination.pageItems.map((row) => {
                  const hasDuties = row.dutyAssignments.length > 0;
                  const selectedDutyModules = Array.from(
                    new Set(
                      row.dutyAssignments.flatMap((d) =>
                        Array.isArray(d.assignedModules) ? d.assignedModules : []
                      )
                    )
                  );
                  const primaryOfficerName =
                    localizeField(row.officer?.fullName, row.officer?.fullNameSinhala) ||
                    row.username;
                  const secondaryOfficerName =
                    language === 'si' ? row.officer?.fullName : row.officer?.fullNameSinhala;
                  const firstDutyDisplayName = hasDuties
                    ? getDutyDisplayName(row.dutyAssignments[0])
                    : '';

                  return (
                    <tr
                      key={row.id}
                      className="hover:bg-slate-50 dark:hover:bg-slate-800/40 transition-colors"
                    >
                      {/* Officer */}
                      <td className="py-3.5 px-4">
                        <div className="font-semibold text-slate-900 dark:text-white">
                          {primaryOfficerName}
                        </div>
                        <div className="text-xs text-slate-500 dark:text-slate-400">
                          {row.officer?.officerCode || t('duties.noCode')} • @{row.username}
                        </div>
                        {secondaryOfficerName && secondaryOfficerName !== primaryOfficerName && (
                          <div className="text-[11px] text-slate-500 dark:text-slate-400">
                            {secondaryOfficerName}
                          </div>
                        )}
                      </td>

                      {/* Branch */}
                      <td className="py-3.5 px-4 text-slate-600 dark:text-slate-300">
                        {localizeField(
                          row.officer?.branch?.name,
                          row.officer?.branch?.nameSinhala
                        ) || t('duties.generalAdministration')}
                      </td>

                      {/* Base Role */}
                      <td className="py-3.5 px-4">
                        <RoleBadge role={row.role as any} />
                      </td>

                      {/* Duty & Modules */}
                      <td className="py-3.5 px-4">
                        {hasDuties ? (
                          <div className="p-3 rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-800/40 space-y-2.5 max-w-md">
                            {/* Special Duty */}
                            <div>
                              <div className="text-[10px] font-semibold uppercase tracking-wider text-slate-400 dark:text-slate-500 mb-1">
                                {t('duties.labelSpecialDuty')}
                              </div>
                              <div className="flex items-center gap-1.5 flex-wrap">
                                {row.dutyAssignments.map((duty) => {
                                  const isStore = duty.dutyCode === 'STOREKEEPER';
                                  const isLeave = duty.dutyCode === 'LEAVE_CLERK';
                                  const isMail = duty.dutyCode === 'MAIL_CLERK';
                                  const isMaintainer = duty.dutyCode === 'SYSTEM_MAINTAINER';

                                  const dutyStyle = isStore
                                    ? 'bg-purple-50 text-purple-700 dark:bg-purple-950/50 dark:text-purple-300'
                                    : isLeave
                                      ? 'bg-emerald-50 text-emerald-700 dark:bg-emerald-950/50 dark:text-emerald-300'
                                      : isMail
                                        ? 'bg-amber-50 text-amber-700 dark:bg-amber-950/50 dark:text-amber-300'
                                        : isMaintainer
                                          ? 'bg-blue-50 text-blue-700 dark:bg-blue-950/50 dark:text-blue-300'
                                          : 'bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300';

                                  return (
                                    <span
                                      key={duty.id}
                                      className={`inline-flex items-center gap-1.5 px-2 py-0.5 rounded-md text-xs font-semibold ${dutyStyle}`}
                                    >
                                      <Briefcase className="w-3 h-3 text-current shrink-0" />
                                      <span>{getDutyDisplayName(duty)}</span>
                                      {duty.isPrimary && (
                                        <span className="ml-0.5 text-[10px] bg-black/10 dark:bg-white/10 px-1.5 py-0.2 rounded">
                                          {t('duties.primaryBadge')}
                                        </span>
                                      )}
                                    </span>
                                  );
                                })}
                              </div>
                            </div>

                            {/* Modules */}
                            <div>
                              <div className="text-[10px] font-semibold uppercase tracking-wider text-slate-400 dark:text-slate-500 mb-1">
                                {t('duties.labelModules')}
                              </div>
                              {selectedDutyModules.length > 0 ? (
                                <div className="flex items-center gap-1 flex-wrap">
                                  {selectedDutyModules.map((mod) => (
                                    <span
                                      key={mod}
                                      title={t(`common.modules.${mod}`, undefined, mod)}
                                      className="px-1.5 py-0.5 text-[11px] bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-700 text-slate-600 dark:text-slate-300 rounded font-medium"
                                    >
                                      {getModuleBadgeLabel(mod)}
                                    </span>
                                  ))}
                                </div>
                              ) : (
                                <span className="text-[11px] text-slate-400 italic">
                                  {t('duties.noModulesSelected')}
                                </span>
                              )}
                            </div>
                          </div>
                        ) : (
                          <span className="text-slate-400 text-xs italic">
                            {t('duties.standardRoleDefaults')}
                          </span>
                        )}
                      </td>

                      {/* Actions */}
                      <td className="py-3.5 px-4 text-right">
                        <div className="flex items-center justify-end gap-1.5">
                          <Button
                            variant="outline"
                            size="sm"
                            icon={<Edit2 className="w-3.5 h-3.5" />}
                            onClick={() => handleOpenAssign(row)}
                            title={t('duties.assignEditTooltip')}
                          >
                            {t('duties.assignDutyBtn')}
                          </Button>
                          {hasDuties && (
                            <button
                              type="button"
                              aria-label={t('duties.revokeDutyAria', {
                                duty: firstDutyDisplayName,
                              })}
                              onClick={() =>
                                handleRevokeDuty(
                                  row.dutyAssignments[0].id,
                                  firstDutyDisplayName
                                )
                              }
                              className="p-2 text-rose-600 hover:bg-rose-50 dark:text-rose-400 dark:hover:bg-rose-950/40 rounded-lg transition-colors focus:outline-none focus:ring-2 focus:ring-rose-500/30"
                              title={t('duties.revokeDutyTooltip')}
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </ResponsiveTable>
        )}
      </ResponsiveCard>

      {/* ── Assign Duty Modal ─────────────────────────────────────── */}
      <Modal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        title={t('duties.modalTitle')}
        subtitle={t('duties.modalSubtitle')}
        size="lg"
      >
        <form onSubmit={handleSaveDuty} className="space-y-4">
          {modalFeedback && (
            <AlertBanner
              type={modalFeedback.type}
              message={modalFeedback.message}
              onClose={() => setModalFeedback(null)}
            />
          )}

          {/* Target Employee */}
          <div>
            <label className="block text-xs font-semibold text-slate-700 dark:text-slate-200 mb-1.5">
              {t('duties.fieldSelectOfficer')} *
            </label>
            <select
              value={targetUserId}
              onChange={(e) => handleTargetUserChange(e.target.value)}
              className="w-full h-9 px-3 text-sm rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 focus:outline-none focus:ring-2 focus:ring-primary-500/20 focus:border-primary-500 font-medium"
              required
            >
              {assignments.map((u) => (
                <option key={u.id} value={u.id}>
                  {localizeField(u.officer?.fullName, u.officer?.fullNameSinhala) || u.username} (
                  {u.officer?.officerCode || u.username}) —{' '}
                  {t(`common.roles.${u.role}`, undefined, u.role)} —{' '}
                  {localizeField(u.officer?.branch?.name, u.officer?.branch?.nameSinhala) ||
                    t('duties.centralOffice')}
                </option>
              ))}
            </select>
          </div>

          {/* Previously Assigned Special Duties for Selected Officer */}
          {activeTargetRow && activeTargetRow.dutyAssignments.length > 0 && (
            <div className="rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-800/40 p-3 space-y-2">
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-semibold text-slate-700 dark:text-slate-200">
                  {t('duties.previouslyAssignedTitle', {
                    count: formatNumber(activeTargetRow.dutyAssignments.length),
                  })}
                </span>
                <span className="text-[11px] text-slate-500 dark:text-slate-400">
                  {t('duties.clickDutyHint')}
                </span>
              </div>

              <div className="space-y-2">
                {activeTargetRow.dutyAssignments.map((duty) => {
                  const isEditingThis = selectedPresetCode === duty.dutyCode;
                  const dutyModules = Array.isArray(duty.assignedModules)
                    ? duty.assignedModules
                    : [];
                  const dutyLabel = getDutyDisplayName(duty);

                  return (
                    <div
                      key={duty.id}
                      className={`flex items-start justify-between gap-3 rounded-lg border p-2.5 transition-colors ${
                        isEditingThis
                          ? 'border-primary-400 bg-white dark:bg-slate-900'
                          : 'border-slate-200/90 dark:border-slate-700 bg-white/70 dark:bg-slate-900/60'
                      }`}
                    >
                      <button
                        type="button"
                        onClick={() => handlePresetChange(duty.dutyCode, activeTargetRow.id)}
                        className="flex-1 min-w-0 text-left space-y-1.5"
                      >
                        <div className="flex items-center gap-1.5 flex-wrap">
                          <Briefcase className="w-3.5 h-3.5 text-primary-600 dark:text-primary-400 shrink-0" />
                          <span className="text-xs font-semibold text-slate-900 dark:text-white">
                            {dutyLabel}
                          </span>
                          {duty.isPrimary && (
                            <span className="text-[10px] font-medium px-1.5 py-0.5 rounded bg-slate-200/80 dark:bg-slate-700 text-slate-700 dark:text-slate-200">
                              {t('duties.primaryBadge')}
                            </span>
                          )}
                          {isEditingThis && (
                            <span className="text-[10px] font-semibold px-1.5 py-0.5 rounded bg-primary-50 text-primary-700 dark:bg-primary-950/60 dark:text-primary-300">
                              {t('duties.editingBadge')}
                            </span>
                          )}
                        </div>

                        {dutyModules.length > 0 ? (
                          <div className="flex items-center gap-1 flex-wrap">
                            {dutyModules.map((mod) => (
                              <span
                                key={mod}
                                title={t(`common.modules.${mod}`, undefined, mod)}
                                className="px-1.5 py-0.5 text-[11px] bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 rounded font-medium"
                              >
                                {getModuleBadgeLabel(mod)}
                              </span>
                            ))}
                          </div>
                        ) : (
                          <div className="text-[11px] text-slate-400 italic">
                            {t('duties.noModulesSelected')}
                          </div>
                        )}
                      </button>

                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        icon={<Trash2 className="w-3.5 h-3.5" />}
                        disabled={submitting || removingDutyId === duty.id}
                        onClick={() =>
                          handleRemoveDutyFromModal(duty.id, dutyLabel, duty.dutyCode)
                        }
                        className="shrink-0 text-rose-600 border-rose-200 hover:bg-rose-50 dark:text-rose-400 dark:border-rose-800 dark:hover:bg-rose-950/40"
                      >
                        {removingDutyId === duty.id ? t('duties.removing') : t('common.remove')}
                      </Button>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* Duty Presets Quick Chooser */}
          <div>
            <label className="block text-xs font-semibold text-slate-700 dark:text-slate-200 mb-1.5">
              {t('duties.presetsLabel')}
            </label>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
              {DUTY_PRESETS.map((preset) => {
                const isSelected = selectedPresetCode === preset.dutyCode;
                const existingForPreset = activeTargetRow?.dutyAssignments.find(
                  (d) => d.dutyCode === preset.dutyCode
                );
                const isStore = preset.dutyCode === 'STOREKEEPER';
                const isLeave = preset.dutyCode === 'LEAVE_CLERK';
                const isMail = preset.dutyCode === 'MAIL_CLERK';
                const isMaintainer = preset.dutyCode === 'SYSTEM_MAINTAINER';

                let buttonStyle = isSelected
                  ? 'border-slate-500 bg-slate-100/80 text-slate-900 dark:bg-slate-800 dark:text-slate-100'
                  : 'border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800/40 text-slate-700 dark:text-slate-300';

                if (isStore) {
                  buttonStyle = isSelected
                    ? 'border-purple-500 bg-purple-50/80 text-purple-900 dark:bg-purple-950/60 dark:text-purple-100'
                    : 'border-slate-200 dark:border-slate-700 hover:bg-purple-50/40 text-slate-700 dark:text-slate-300';
                } else if (isLeave) {
                  buttonStyle = isSelected
                    ? 'border-emerald-500 bg-emerald-50/80 text-emerald-900 dark:bg-emerald-950/60 dark:text-emerald-100'
                    : 'border-slate-200 dark:border-slate-700 hover:bg-emerald-50/40 text-slate-700 dark:text-slate-300';
                } else if (isMail) {
                  buttonStyle = isSelected
                    ? 'border-amber-500 bg-amber-50/80 text-amber-900 dark:bg-amber-950/60 dark:text-amber-100'
                    : 'border-slate-200 dark:border-slate-700 hover:bg-amber-50/40 text-slate-700 dark:text-slate-300';
                } else if (isMaintainer) {
                  buttonStyle = isSelected
                    ? 'border-blue-500 bg-blue-50/80 text-blue-900 dark:bg-blue-950/60 dark:text-blue-100'
                    : 'border-slate-200 dark:border-slate-700 hover:bg-blue-50/40 text-slate-700 dark:text-slate-300';
                }

                const presetDisplayTitle = existingForPreset
                  ? getDutyDisplayName(existingForPreset)
                  : t(`common.duties.${preset.dutyCode}`, undefined, preset.title);
                const presetDisplaySub = t(
                  `duties.presetSub.${preset.dutyCode}`,
                  undefined,
                  preset.titleSinhala
                );

                return (
                  <button
                    key={preset.dutyCode}
                    type="button"
                    onClick={() => handlePresetChange(preset.dutyCode)}
                    className={`p-2.5 rounded-lg border text-left transition-colors text-xs ${buttonStyle}`}
                  >
                    <div className="font-semibold flex items-center justify-between gap-1">
                      <span className="truncate">{presetDisplayTitle}</span>
                      {isSelected && <CheckCircle2 className="w-3.5 h-3.5 text-current shrink-0" />}
                    </div>
                    <div className="text-[11px] opacity-80 mt-0.5 truncate">
                      {presetDisplaySub}
                    </div>
                    {existingForPreset && (
                      <div className="mt-1 inline-flex items-center px-1.5 py-0.5 rounded text-[10px] font-medium bg-black/10 dark:bg-white/10">
                        {existingForPreset.isPrimary
                          ? t('duties.assignedPrimary')
                          : t('duties.assignedBadge')}
                      </div>
                    )}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Duty Title & Sinhala Title */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-200 mb-1.5">
                {t('duties.fieldDutyTitleEn')} *
              </label>
              <input
                type="text"
                value={dutyTitle}
                onChange={(e) => setDutyTitle(e.target.value)}
                className="w-full h-9 px-3 text-sm rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 focus:outline-none focus:ring-2 focus:ring-primary-500/20 focus:border-primary-500"
                required
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-200 mb-1.5">
                {t('duties.fieldDutyTitleSi')}
              </label>
              <input
                type="text"
                value={dutyTitleSinhala}
                onChange={(e) => setDutyTitleSinhala(e.target.value)}
                className="w-full h-9 px-3 text-sm rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 focus:outline-none focus:ring-2 focus:ring-primary-500/20 focus:border-primary-500"
              />
            </div>
          </div>

          {/* Description */}
          <div>
            <label className="block text-xs font-semibold text-slate-700 dark:text-slate-200 mb-1.5">
              {t('duties.fieldDutyDescription')}
            </label>
            <input
              type="text"
              value={dutyDescription}
              onChange={(e) => setDutyDescription(e.target.value)}
              className="w-full h-9 px-3 text-sm rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 focus:outline-none focus:ring-2 focus:ring-primary-500/20 focus:border-primary-500"
            />
          </div>

          {/* Module Permissions Checkbox Grid */}
          <div>
            <div className="flex items-center justify-between mb-1.5">
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-200">
                {t('duties.fieldAssignedModules')}
              </label>
              <span className="text-[11px] text-slate-500">
                {t('duties.modulesEnabledCount', { count: formatNumber(selectedModules.length) })}
              </span>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 p-3 rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-900/40">
              {SYSTEM_MODULES.map((mod) => {
                const checked = selectedModules.includes(mod.key);
                return (
                  <label
                    key={mod.key}
                    className={`flex items-start gap-2.5 p-2 rounded-lg border cursor-pointer transition-colors text-xs ${checked
                      ? 'border-primary-300 bg-white dark:bg-slate-800 text-slate-900 dark:text-white'
                      : 'border-transparent hover:bg-white/70 dark:hover:bg-slate-800/50 text-slate-600 dark:text-slate-400'
                      }`}
                  >
                    <input
                      type="checkbox"
                      checked={checked}
                      onChange={() => toggleModule(mod.key)}
                      className="mt-0.5 rounded text-primary-600 focus:ring-primary-500"
                    />
                    <div>
                      <div className="font-semibold">
                        {t(`common.modules.${mod.key}`, undefined, mod.name)}
                      </div>
                      <div className="text-[11px] text-slate-500 leading-snug">
                        {t(`common.moduleDesc.${mod.key}`, undefined, mod.description)}
                      </div>
                    </div>
                  </label>
                );
              })}
            </div>
          </div>

          {/* Primary duty toggle */}
          <div className="flex items-center gap-2 pt-1">
            <input
              type="checkbox"
              id="isPrimaryCheck"
              checked={isPrimary}
              onChange={(e) => setIsPrimary(e.target.checked)}
              className="rounded text-primary-600 focus:ring-primary-500"
            />
            <label
              htmlFor="isPrimaryCheck"
              className="text-xs font-medium text-slate-700 dark:text-slate-200 cursor-pointer"
            >
              {t('duties.setAsPrimaryLabel')}
            </label>
          </div>

          {/* Modal Actions */}
          <div className="flex items-center justify-between gap-2 pt-3 border-t border-slate-100 dark:border-slate-800">
            <div>
              {activeExistingDuty && (
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  icon={<Trash2 className="w-3.5 h-3.5" />}
                  disabled={submitting || removingDutyId === activeExistingDuty.id}
                  onClick={() =>
                    handleRemoveDutyFromModal(
                      activeExistingDuty.id,
                      getDutyDisplayName(activeExistingDuty),
                      activeExistingDuty.dutyCode
                    )
                  }
                  className="text-rose-600 border-rose-200 hover:bg-rose-50 dark:text-rose-400 dark:border-rose-800 dark:hover:bg-rose-950/40"
                >
                  {removingDutyId === activeExistingDuty.id
                    ? t('duties.removing')
                    : t('duties.removeDutyBtn')}
                </Button>
              )}
            </div>
            <div className="flex items-center gap-2">
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => setModalOpen(false)}
              >
                {t('common.cancel')}
              </Button>
              <LoadingButton
                type="submit"
                variant="primary"
                size="sm"
                loading={submitting}
                loadingText={t('duties.savingDuty')}
              >
                {t('duties.confirmDutyBtn')}
              </LoadingButton>
            </div>
          </div>
        </form>
      </Modal>
    </PageScrollContainer>
  );
}
