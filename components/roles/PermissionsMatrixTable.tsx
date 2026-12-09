'use client';

import React from 'react';
import { Check, X } from 'lucide-react';
import { SYSTEM_ROLES_META } from '@/lib/constants';
import { SystemRole, RoleDefinition } from '@/lib/types';
import { ResponsiveTable } from '@/components/responsive';
import { useLanguage } from '@/hooks/useLanguage';

export interface Permission {
  key?: string;
  module: string;
  moduleSinhala: string;
  action: string;
  roles: (SystemRole | string)[];
}

export const PERMISSIONS: Permission[] = [
  {
    key: 'systemAdmin',
    module: 'System Administration',
    moduleSinhala: 'පද්ධති පරිපාලනය',
    action: 'Manage user accounts, roles, and security policies',
    roles: ['ADMIN', 'DEV'],
  },
  {
    key: 'branchAdmin',
    module: 'Branch Administration',
    moduleSinhala: 'පාලන අංශ කළමනාකරණය',
    action: 'Create and configure organizational branches and departments',
    roles: ['ADMIN', 'DEV'],
  },
  {
    key: 'leaveApprovals',
    module: 'Leave Approvals (FPS)',
    moduleSinhala: 'නිවාඩු අනුමැතිය',
    action: 'Review and grant final approval for staff leave applications',
    roles: ['ADMIN', 'STAFF_OFFICER'],
  },
  {
    key: 'leaveApplications',
    module: 'Leave Applications (FPS)',
    moduleSinhala: 'නිවාඩු ඉල්ලුම් කිරීම',
    action: 'Apply for Casual, Medical, and Duty leaves with acting officer selection',
    roles: ['ADMIN', 'STAFF_OFFICER', 'PMA', 'MAIL_ENTRY', 'SECTION_HEAD', 'FRONT', 'HHL'],
  },
  {
    key: 'leaveMasterLedger',
    module: 'Leave Master Ledger (FPS)',
    moduleSinhala: 'නිවාඩු ලේඛණ වාර්තා',
    action: 'Access annual division-wide leave register (45-day balances)',
    roles: ['ADMIN', 'STAFF_OFFICER', 'SECTION_HEAD', 'PMA', 'DEV'],
  },
  {
    key: 'inwardMailIntake',
    module: 'Inward Mail Intake (FRM)',
    moduleSinhala: 'ලැබෙන ලිපි ඇතුළත් කිරීම',
    action: 'Scan and register external/internal mail with tracking barcode',
    roles: ['ADMIN', 'STAFF_OFFICER', 'MAIL_ENTRY'],
  },
  {
    key: 'mailAllocation',
    module: 'Mail Allocation to Officers (FRM)',
    moduleSinhala: 'ලිපි නිලධාරීන්ට බෙදා වෙන්කිරීම',
    action: 'Branch heads accept and allocate incoming letters to subject clerks',
    roles: ['ADMIN', 'STAFF_OFFICER', 'SECTION_HEAD'],
  },
  {
    key: 'mailActionDesk',
    module: 'Mail Action Desk & Call-up Diary',
    moduleSinhala: 'ලිපි ක්‍රියාමාර්ග සහ ඇමතුම් දිනපොත',
    action: 'Log minute sheets, decisions, and track reminder dates',
    roles: ['ADMIN', 'STAFF_OFFICER', 'SECTION_HEAD', 'PMA', 'MAIL_ENTRY'],
  },
  {
    key: 'storeRequisitionApproval',
    module: 'Store Requisition Approval (STR)',
    moduleSinhala: 'භාණ්ඩ ඉල්ලීම් අනුමත කිරීම',
    action: 'Authorize storekeeper to issue office stationery and equipment',
    roles: ['ADMIN', 'STAFF_OFFICER'],
  },
  {
    key: 'publicCitizenQueue',
    module: 'Public Citizen Queue & Desk (CRS)',
    moduleSinhala: 'මහජන සේවා කවුළුව',
    action: 'Register daily visitors and issue service tokens',
    roles: ['ADMIN', 'FRONT', 'STAFF_OFFICER'],
  },
  {
    key: 'housingLandRegistry',
    module: 'Housing & Land Registry (HHL)',
    moduleSinhala: 'නිවාස හා ඉඩම් ලේඛන',
    action: 'Maintain household socio-economic profiles and GN surveys',
    roles: ['ADMIN', 'HHL', 'STAFF_OFFICER'],
  },
];

interface PermissionsMatrixTableProps {
  allRoles?: (SystemRole | string)[];
  roleDefinitions?: RoleDefinition[];
}

export function PermissionsMatrixTable({
  allRoles,
  roleDefinitions,
}: PermissionsMatrixTableProps) {
  const { language, t, formatNumber, localizeField } = useLanguage();

  // If roleDefinitions is passed, use active roles from definitions, otherwise fallback to allRoles or SYSTEM_ROLES_META
  const rolesList: { role: string; labelEn: string; labelSinhala: string }[] = React.useMemo(() => {
    if (roleDefinitions && roleDefinitions.length > 0) {
      return roleDefinitions
        .filter((d) => !d.deletedAt)
        .map((d) => ({
          role: d.role,
          labelEn: d.labelEn || SYSTEM_ROLES_META[d.role as SystemRole]?.label || d.role,
          labelSinhala:
            d.labelSinhala || SYSTEM_ROLES_META[d.role as SystemRole]?.labelSinhala || '',
        }));
    }
    if (allRoles && allRoles.length > 0) {
      return allRoles.map((r) => ({
        role: r,
        labelEn: SYSTEM_ROLES_META[r as SystemRole]?.label || r,
        labelSinhala: SYSTEM_ROLES_META[r as SystemRole]?.labelSinhala || '',
      }));
    }
    return Object.keys(SYSTEM_ROLES_META).map((r) => ({
      role: r,
      labelEn: SYSTEM_ROLES_META[r as SystemRole]?.label || r,
      labelSinhala: SYSTEM_ROLES_META[r as SystemRole]?.labelSinhala || '',
    }));
  }, [roleDefinitions, allRoles]);

  const getLocalizedRoleHeader = (role: string, labelEn: string, labelSinhala: string): string => {
    const translatedSystemRole = t(`common.roles.${role}`, undefined, '');
    if (language === 'ta' && translatedSystemRole) {
      return translatedSystemRole;
    }
    return localizeField(labelEn, labelSinhala, translatedSystemRole || undefined) || role;
  };

  // Check whether a role has permission for a given module
  const hasPermission = (roleKey: string, moduleName: string): boolean => {
    if (roleDefinitions && roleDefinitions.length > 0) {
      const def = roleDefinitions.find((d) => d.role === roleKey);
      if (def && Array.isArray(def.permissions)) {
        const p = def.permissions.find((perm) => perm.module === moduleName);
        if (p) return !!p.allowed;
      }
    }
    const staticPerm = PERMISSIONS.find((p) => p.module === moduleName);
    return staticPerm ? staticPerm.roles.includes(roleKey) : false;
  };

  return (
    <ResponsiveTable
      minWidthClass="min-w-[1180px]"
      maxHeightClass="max-h-[640px]"
      showScrollShadows
      className="border-t-0"
    >
      <table className="w-full text-left text-xs border-separate border-spacing-0">
        <thead>
          <tr>
            {/* Sticky top-left corner */}
            <th className="sticky top-0 left-0 z-30 bg-slate-50 dark:bg-slate-900 border-b border-r border-slate-200 dark:border-slate-800 py-3.5 px-5 min-w-[300px]">
              <div className="flex items-center justify-between gap-2 text-[11px] font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider">
                <span>{t('roles.matrixSubsystemCapability')}</span>
                <span className="px-2 py-0.5 rounded-md bg-white dark:bg-slate-800 border border-slate-200/80 dark:border-slate-700 text-[11px] font-medium normal-case tracking-normal text-slate-600 dark:text-slate-300 tabular-nums">
                  {t('roles.matrixModulesCount', { count: formatNumber(PERMISSIONS.length) })}
                </span>
              </div>
            </th>

            {/* Sticky top headers for each role */}
            {rolesList.map(({ role, labelEn, labelSinhala }) => (
              <th
                key={role}
                className="sticky top-0 z-20 bg-slate-50 dark:bg-slate-900 border-b border-r last:border-r-0 border-slate-200 dark:border-slate-800 py-3.5 px-3 text-center align-top min-w-[108px]"
              >
                <span className="inline-block px-2 py-0.5 rounded-md bg-white dark:bg-slate-800 border border-slate-200/90 dark:border-slate-700 font-mono font-semibold text-[11px] text-slate-800 dark:text-slate-100">
                  {role}
                </span>
                <div className="text-[11px] text-slate-500 dark:text-slate-400 font-normal mt-1.5 leading-snug break-words max-w-[116px] mx-auto">
                  {getLocalizedRoleHeader(role, labelEn, labelSinhala)}
                </div>
              </th>
            ))}
          </tr>
        </thead>

        <tbody className="divide-y divide-slate-200/70 dark:divide-slate-800">
          {PERMISSIONS.map((perm, idx) => {
            const moduleTitle = perm.key
              ? t(`roles.perm.${perm.key}.module`, undefined, perm.module)
              : localizeField(perm.module, perm.moduleSinhala);
            const actionDesc = perm.key
              ? t(`roles.perm.${perm.key}.action`, undefined, perm.action)
              : perm.action;

            return (
              <tr
                key={idx}
                className="hover:bg-slate-50/90 dark:hover:bg-slate-800/40 transition-colors group"
              >
                {/* Sticky left module details */}
                <td className="sticky left-0 z-10 bg-white dark:bg-slate-900 border-b border-r border-slate-200/80 dark:border-slate-800 py-3.5 px-5 min-w-[300px] group-hover:bg-slate-50 dark:group-hover:bg-slate-800/90 transition-colors">
                  <div className="font-semibold text-slate-900 dark:text-white text-xs sm:text-[13px] leading-snug">
                    {moduleTitle}
                  </div>
                  <div className="text-xs text-slate-500 dark:text-slate-400 mt-1 leading-relaxed max-w-[280px]">
                    {actionDesc}
                  </div>
                </td>

                {/* Access check / cross cells */}
                {rolesList.map(({ role }) => {
                  const has = hasPermission(role, perm.module);
                  const authLabel = t('roles.matrixAuthorizedAria', {
                    role,
                    module: moduleTitle,
                  });
                  const noAccessLabel = t('roles.matrixNoAccessAria', { role });

                  return (
                    <td
                      key={role}
                      className="border-b border-r last:border-r-0 border-slate-200/70 dark:border-slate-800/70 py-3.5 px-3 text-center align-middle group-hover:bg-slate-50/70 dark:group-hover:bg-slate-800/30 transition-colors"
                    >
                      {has ? (
                        <span
                          className="inline-flex items-center justify-center w-7 h-7 rounded-lg bg-emerald-50 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-400 border border-emerald-200/90 dark:border-emerald-800/80"
                          title={authLabel}
                          aria-label={authLabel}
                        >
                          <Check className="w-4 h-4 stroke-[2.25]" />
                        </span>
                      ) : (
                        <span
                          className="inline-flex items-center justify-center w-7 h-7 rounded-lg bg-slate-50/80 text-slate-300 dark:bg-slate-800/40 dark:text-slate-600 border border-slate-200/50 dark:border-slate-800"
                          title={noAccessLabel}
                          aria-label={noAccessLabel}
                        >
                          <X className="w-3.5 h-3.5" />
                        </span>
                      )}
                    </td>
                  );
                })}
              </tr>
            );
          })}
        </tbody>
      </table>
    </ResponsiveTable>
  );
}

