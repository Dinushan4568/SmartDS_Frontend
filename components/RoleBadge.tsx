'use client';

import React from 'react';
import { SystemRole } from '../lib/types';
import { SYSTEM_ROLES_META } from '../lib/constants';
import { useLanguage } from '@/hooks/useLanguage';

const COLOR_STYLES: Record<string, { bg: string; border: string }> = {
  rose: { bg: 'bg-rose-50 text-rose-700 dark:bg-rose-950/50 dark:text-rose-300', border: 'border-rose-200 dark:border-rose-800' },
  purple: { bg: 'bg-purple-50 text-purple-700 dark:bg-purple-950/50 dark:text-purple-300', border: 'border-purple-200 dark:border-purple-800' },
  indigo: { bg: 'bg-indigo-50 text-indigo-700 dark:bg-indigo-950/50 dark:text-indigo-300', border: 'border-indigo-200 dark:border-indigo-800' },
  blue: { bg: 'bg-blue-50 text-blue-700 dark:bg-blue-950/50 dark:text-blue-300', border: 'border-blue-200 dark:border-blue-800' },
  amber: { bg: 'bg-amber-50 text-amber-700 dark:bg-amber-950/50 dark:text-amber-300', border: 'border-amber-200 dark:border-amber-800' },
  emerald: { bg: 'bg-emerald-50 text-emerald-700 dark:bg-emerald-950/50 dark:text-emerald-300', border: 'border-emerald-200 dark:border-emerald-800' },
  teal: { bg: 'bg-teal-50 text-teal-700 dark:bg-teal-950/50 dark:text-teal-300', border: 'border-teal-200 dark:border-teal-800' },
  cyan: { bg: 'bg-cyan-50 text-cyan-700 dark:bg-cyan-950/50 dark:text-cyan-300', border: 'border-cyan-200 dark:border-cyan-800' },
  orange: { bg: 'bg-orange-50 text-orange-700 dark:bg-orange-950/50 dark:text-orange-300', border: 'border-orange-200 dark:border-orange-800' },
  slate: { bg: 'bg-slate-50 text-slate-700 dark:bg-slate-900 dark:text-slate-300', border: 'border-slate-200 dark:border-slate-800' },
  gray: { bg: 'bg-gray-50 text-gray-700 dark:bg-gray-900 dark:text-gray-300', border: 'border-gray-200 dark:border-gray-800' },
};

interface RoleBadgeProps {
  role: SystemRole | string;
  showSinhala?: boolean;
  label?: string;
  labelSinhala?: string;
  badgeColor?: string;
}

export const RoleBadge: React.FC<RoleBadgeProps> = ({
  role,
  showSinhala = false,
  label,
  labelSinhala,
  badgeColor,
}) => {
  const { language, t, localizeField } = useLanguage();
  const meta = SYSTEM_ROLES_META[role as SystemRole];
  const colorStyle = badgeColor && COLOR_STYLES[badgeColor] ? COLOR_STYLES[badgeColor] : null;

  const translatedSystemRole = meta ? t(`common.roles.${role}`, undefined, meta.label) : undefined;
  const displayLabel = label
    ? localizeField(label, labelSinhala)
    : translatedSystemRole || role;
  const displaySinhala = labelSinhala || meta?.labelSinhala || role;
  const displayDescription = meta ? t(`common.roleDesc.${role}`, undefined, meta.description) : undefined;

  const badgeBg =
    colorStyle?.bg ||
    meta?.badgeBg ||
    'bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300';
  const border =
    colorStyle?.border || meta?.border || 'border-slate-300 dark:border-slate-700';

  return (
    <span
      className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-medium border ${badgeBg} ${border}`}
      title={displayDescription}
    >
      <span className="w-1.5 h-1.5 rounded-full bg-current opacity-70 shrink-0" />
      <span>{displayLabel}</span>
      {showSinhala && language === 'en' && displaySinhala && displaySinhala !== displayLabel && (
        <span className="opacity-75 text-[10px]">({displaySinhala})</span>
      )}
    </span>
  );
};
