'use client';

import React, { useEffect, useRef, useState } from 'react';
import { api } from '../../../lib/api';
import { Branch } from '../../../lib/types';
import { Building2, Plus, Users, Edit2 } from 'lucide-react';

import { Button } from '@/components/ui/Button';
import { AlertBanner } from '@/components/ui/AlertBanner';
import { Modal } from '@/components/ui/Modal';
import { Field, inputCls } from '@/components/ui/PageHelpers';
import {
  ResponsiveHeader,
  ResponsiveSection,
  ResponsiveGrid,
  ResponsiveCard,
  ResponsiveForm,
} from '@/components/responsive';
import { Pagination } from '@/components/common/Pagination';
import { LoadingButton } from '@/components/common/LoadingButton';
import { CardSkeleton } from '@/components/common/skeletons';
import { usePagination } from '@/hooks/usePagination';
import { PageScrollContainer } from '@/components/common/scroll';
import { useNotification } from '@/components/ui/NotificationProvider';
import { useLanguage } from '@/hooks/useLanguage';

/* ─── Branch form shape ──────────────────────────────────────────── */
const EMPTY_FORM = { name: '', nameSinhala: '', description: '' };

/* ─── Branch card ────────────────────────────────────────────────── */
function BranchCard({ branch, onEdit }: { branch: Branch; onEdit: (b: Branch) => void }) {
  const { language, t, formatNumber, localizeField } = useLanguage();
  const officerCount = branch._count?.officers ?? 0;
  const primaryBranchName = localizeField(branch.name, branch.nameSinhala);
  const secondaryBranchName =
    language === 'si'
      ? branch.nameSinhala && branch.name !== branch.nameSinhala
        ? branch.name
        : null
      : branch.nameSinhala && branch.nameSinhala !== primaryBranchName
        ? branch.nameSinhala
        : null;

  return (
    <ResponsiveCard
      padding="normal"
      className="flex flex-col justify-between rounded-xl shadow-none border-slate-200 dark:border-slate-800 hover:border-slate-300 dark:hover:border-slate-700 transition-colors"
      bodyClassName="flex-1 flex flex-col justify-between"
    >
      <div className="space-y-3 flex-1">
        {/* Top row: code chip + officer count */}
        <div className="flex items-center justify-between gap-2 flex-wrap">
          <span className="font-mono text-xs font-semibold text-primary-700 bg-primary-50 dark:bg-primary-950/60 dark:text-primary-300 px-2 py-0.5 rounded-md border border-primary-200 dark:border-primary-800">
            {branch.code}
          </span>
          <span className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-600 dark:text-slate-400">
            <Users className="w-3.5 h-3.5 text-slate-400 shrink-0" />
            <span className="tabular-nums">
              {t(officerCount === 1 ? 'branches.officerCountSingle' : 'branches.officerCount', {
                count: formatNumber(officerCount),
              })}
            </span>
          </span>
        </div>

        {/* Branch titles */}
        <div>
          <h3 className="text-base font-semibold text-slate-900 dark:text-white leading-snug break-words">
            {primaryBranchName}
          </h3>
          {secondaryBranchName && (
            <p className="text-xs font-medium text-slate-500 dark:text-slate-400 mt-1 leading-relaxed break-words">
              {secondaryBranchName}
            </p>
          )}
        </div>

        {/* Description */}
        {branch.description ? (
          <p className="text-xs sm:text-[13px] text-slate-600 dark:text-slate-300 leading-relaxed break-words">
            {branch.description}
          </p>
        ) : (
          <p className="text-xs italic text-slate-400 dark:text-slate-500">
            {t('branches.noDescription')}
          </p>
        )}
      </div>

      {/* Footer */}
      <div className="mt-4 pt-3 border-t border-slate-200/70 dark:border-slate-800 flex items-center justify-end">
        <button
          type="button"
          onClick={() => onEdit(branch)}
          aria-label={t('branches.editAria', { name: primaryBranchName })}
          className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-700 hover:text-primary-700 dark:text-slate-200 dark:hover:text-primary-300 transition-colors py-1.5 px-2.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 hover:bg-slate-50 dark:hover:bg-slate-800 focus:outline-none focus:ring-2 focus:ring-primary-500/30"
        >
          <Edit2 className="w-3.5 h-3.5 text-primary-600 dark:text-primary-400" />
          <span>{t('branches.editDetails')}</span>
        </button>
      </div>
    </ResponsiveCard>
  );
}

/* ─── Page ───────────────────────────────────────────────────────── */
export default function BranchesPage() {
  const { notify } = useNotification();
  const { t, formatNumber } = useLanguage();
  const tRef = useRef(t);
  tRef.current = t;

  const [branches, setBranches] = useState<Branch[]>([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [editingBranch, setEditingBranch] = useState<Branch | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [feedback, setFeedback] = useState<{ type: 'success' | 'error'; message: string } | null>(
    null
  );
  const [formData, setFormData] = useState(EMPTY_FORM);
  const [branchCodePreview, setBranchCodePreview] = useState('');
  const [previewState, setPreviewState] = useState<'loading' | 'ready' | 'fallback'>('loading');

  /* ── Pagination ───────────────────────────────────────────────── */
  const pagination = usePagination(branches, 6);
  const { reset: resetPagination } = pagination;

  const loadBranches = async () => {
    setLoading(true);
    try {
      const res = await api.get<any>('/branches');
      setBranches(res.data || []);
      resetPagination();
    } catch (err: any) {
      setFeedback({ type: 'error', message: err.message || tRef.current('branches.loadError') });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadBranches();
  }, []);

  useEffect(() => {
    if (!modalOpen || editingBranch) return;

    let active = true;
    setBranchCodePreview('');
    setPreviewState('loading');
    api
      .get<any>('/branches/next-code-preview')
      .then((res) => {
        if (active && res.data?.code) {
          setBranchCodePreview(res.data.code);
          setPreviewState('ready');
        }
      })
      .catch((err: any) => {
        if (!active) return;
        setBranchCodePreview('');
        setPreviewState('fallback');
        notify({
          type: 'error',
          title: tRef.current('branches.codePreviewUnavailableTitle'),
          message: err.message || tRef.current('branches.codePreviewUnavailableMsg'),
        });
      });

    return () => {
      active = false;
    };
  }, [modalOpen, editingBranch, notify]);

  const openCreate = () => {
    setEditingBranch(null);
    setFormData(EMPTY_FORM);
    setModalOpen(true);
  };

  const openEdit = (b: Branch) => {
    setEditingBranch(b);
    setFormData({
      name: b.name,
      nameSinhala: b.nameSinhala || '',
      description: b.description || '',
    });
    setModalOpen(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    setFeedback(null);
    try {
      if (editingBranch) {
        await api.put(`/branches/${editingBranch.id}`, formData);
        setFeedback({ type: 'success', message: t('branches.updateSuccess') });
      } else {
        const res = await api.post<any>('/branches', formData);
        setFeedback({
          type: 'success',
          message: res.data?.code
            ? t('branches.createSuccessWithCode', { code: res.data.code })
            : t('branches.createSuccess'),
        });
      }
      setModalOpen(false);
      setEditingBranch(null);
      loadBranches();
    } catch (err: any) {
      setFeedback({ type: 'error', message: err.message || t('branches.actionFailed') });
    } finally {
      setSubmitting(false);
    }
  };

  const field = (key: keyof typeof EMPTY_FORM) => ({
    value: formData[key],
    onChange: (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) =>
    setFormData({ ...formData, [key]: e.target.value }),
  });

  const codeDisplayValue = editingBranch
    ? editingBranch.code
    : previewState === 'ready' && branchCodePreview
      ? branchCodePreview
      : previewState === 'fallback'
        ? t('branches.assignedWhenSaved')
        : t('branches.loadingPreview');

  return (
    <PageScrollContainer spacing="normal">
      {/* ── Page Header ────────────────────────────────────────────── */}
      <ResponsiveHeader
        breadcrumb={
          <>
            <span className="text-primary-600 dark:text-primary-400">
              {t('branches.breadcrumbAdmin')}
            </span>
            <span>/</span>
            <span>{t('branches.breadcrumbOrgStructure')}</span>
          </>
        }
        icon={<Building2 className="w-5 h-5 sm:w-6 sm:h-6" />}
        title={t('branches.pageTitle')}
        actions={
          <Button
            variant="primary"
            size="sm"
            icon={<Plus className="w-4 h-4" />}
            onClick={openCreate}
          >
            {t('branches.addNewBtn')}
          </Button>
        }
      />

      {/* ── Feedback Banner ────────────────────────────────────────── */}
      {feedback && (
        <AlertBanner
          type={feedback.type}
          message={feedback.message}
          onClose={() => setFeedback(null)}
        />
      )}

      {/* ── Branches Grid Section ──────────────────────────────────── */}
      <ResponsiveSection
        title={t('branches.configuredUnits', { count: formatNumber(branches.length) })}
      >
        {loading ? (
          <CardSkeleton count={6} cols={3} />
        ) : branches.length === 0 ? (
          <ResponsiveCard padding="spacious" className="text-center rounded-xl shadow-none">
            <div className="max-w-md mx-auto space-y-3 py-6">
              <Building2 className="w-10 h-10 mx-auto text-slate-300 dark:text-slate-600" />
              <h4 className="text-base font-semibold text-slate-800 dark:text-slate-200">
                {t('branches.emptyTitle')}
              </h4>
              <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 leading-relaxed">
                {t('branches.emptyDesc')}
              </p>
              <div className="pt-2">
                <Button
                  variant="primary"
                  size="sm"
                  icon={<Plus className="w-4 h-4" />}
                  onClick={openCreate}
                >
                  {t('branches.createFirstBtn')}
                </Button>
              </div>
            </div>
          </ResponsiveCard>
        ) : (
          <div className="space-y-4">
            <ResponsiveGrid preset="cards">
              {pagination.pageItems.map((b) => (
                <BranchCard key={b.id} branch={b} onEdit={openEdit} />
              ))}
            </ResponsiveGrid>

            {branches.length > 0 && (
              <div className="rounded-xl border border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900 overflow-hidden">
                <Pagination
                  currentPage={pagination.page}
                  totalItems={pagination.total}
                  pageSize={pagination.pageSize}
                  onPageChange={pagination.goTo}
                  onPageSizeChange={pagination.setPageSize}
                  pageSizeOptions={[6, 9, 12, 24]}
                  itemLabel={t('branches.itemLabel')}
                  disabled={loading}
                  className="border-t-0"
                />
              </div>
            )}
          </div>
        )}
      </ResponsiveSection>

      {/* ── Create / Edit Branch Modal ─────────────────────────────── */}
      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editingBranch ? t('branches.editModalTitle') : t('branches.createModalTitle')}
        icon={<Building2 className="w-4 h-4" />}
        maxWidth="max-w-lg"
      >
        <ResponsiveForm
          columns={1}
          onSubmit={handleSubmit}
          actions={
            <>
              <Button
                type="button"
                variant="ghost"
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
                loadingText={editingBranch ? t('common.saving') : t('branches.creating')}
              >
                {editingBranch ? t('common.saveChanges') : t('branches.createBtn')}
              </LoadingButton>
            </>
          }
        >
          <Field label={editingBranch ? t('branches.fieldCode') : t('branches.fieldCodeAuto')}>
            <input
              type="text"
              value={codeDisplayValue}
              readOnly
              aria-describedby={!editingBranch ? 'branch-code-preview-help' : undefined}
              className={`${inputCls} font-mono bg-slate-50 dark:bg-slate-800 cursor-not-allowed`}
            />
            {!editingBranch && (
              <p id="branch-code-preview-help" className="mt-1 text-[10px] text-slate-500 dark:text-slate-400">
                {t('branches.codePreviewHelp')}
              </p>
            )}
          </Field>

          <Field label={t('branches.fieldNameEn')} required>
            <input
              type="text"
              required
              placeholder={t('branches.fieldNameEnPlaceholder')}
              className={inputCls}
              {...field('name')}
            />
          </Field>

          <Field label={t('branches.fieldNameSi')}>
            <input
              type="text"
              placeholder={t('branches.fieldNameSiPlaceholder')}
              className={inputCls}
              {...field('nameSinhala')}
            />
          </Field>

          <Field label={t('common.description')}>
            <textarea
              rows={3}
              placeholder={t('branches.fieldDescriptionPlaceholder')}
              className={inputCls}
              {...field('description')}
            />
          </Field>
        </ResponsiveForm>
      </Modal>
    </PageScrollContainer>
  );
}
