'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { api } from '@/lib/api';
import { useLanguage } from '@/hooks/useLanguage';
import {
  LayoutDashboard,
  Users2,
  Building2,
  ShieldCheck,
  ClipboardList,
  CalendarDays,
  CheckSquare,
  FileSpreadsheet,
  Mail,
  Package,
  UserCog,
  LucideIcon,
  Sparkles,
  ClipboardCheck,
  UserCheck,
} from 'lucide-react';

interface SidebarProps {
  isOpen?: boolean;
  onClose?: () => void;
}

interface NavItem {
  key: string;
  labelKey: string;
  sublabelKey: string;
  href: string;
  icon: LucideIcon;
  activeColor?: string;
  disabled?: boolean;
  /** Specific module required to view this item */
  requiredModule?: string;
  /** Explicit roles that can see this item */
  allowedRoles?: string[];
  /** Allowed special duty codes that can see this item */
  allowedDutyCodes?: string[];
}

interface NavGroup {
  groupKey: string;
  groupColor?: string;
  items: NavItem[];
}

export const Sidebar: React.FC<SidebarProps> = ({ isOpen, onClose }) => {
  const pathname = usePathname();
  const { t, localizeField } = useLanguage();
  const [currentUser, setCurrentUser] = useState<any>(null);

  useEffect(() => {
    const user = api.getUser();
    setCurrentUser(user);

    // Refresh my duties and effective modules from API to keep sidebar updated
    api
      .get<any>('/duties/my-duties')
      .then((res) => {
        if (res.data) {
          const updatedUser = {
            ...user,
            dutyAssignments: res.data.dutyAssignments || [],
            primaryDuty: res.data.primaryDuty || null,
            effectiveModules: res.data.effectiveModules || [],
          };
          api.setUser(updatedUser);
          setCurrentUser(updatedUser);
        }
      })
      .catch(() => {
        // Fallback to cached user
      });
  }, [pathname]);

  const userRole = currentUser?.role ?? '';
  const effectiveModules: string[] = currentUser?.effectiveModules || [];
  const isAdminOrDev = userRole === 'ADMIN' || userRole === 'DEV';

  // Helper to determine if an item is permitted
  const isItemPermitted = (item: NavItem): boolean => {
    if (item.requiredModule) {
      if (isAdminOrDev) return true;
      return effectiveModules.includes(item.requiredModule);
    }

    if (item.allowedRoles || item.allowedDutyCodes) {
      const roleAllowed = item.allowedRoles ? item.allowedRoles.includes(userRole) : false;
      const userDutyCodes = [
        currentUser?.primaryDuty?.dutyCode,
        ...(currentUser?.dutyAssignments || []).map((d: any) => d.dutyCode),
      ].filter(Boolean);
      const dutyAllowed = item.allowedDutyCodes
        ? item.allowedDutyCodes.some((code) => userDutyCodes.includes(code))
        : false;
      return roleAllowed || dutyAllowed;
    }

    return true;
  };

  const navGroups: NavGroup[] = [
    {
      groupKey: 'nav.group.coreAdmin',
      items: [
        {
          key: 'dashboard',
          labelKey: 'nav.item.dashboard',
          sublabelKey: 'nav.item.dashboardSub',
          href: '/dashboard',
          icon: LayoutDashboard,
        },
        {
          key: 'duties',
          labelKey: 'nav.item.duties',
          sublabelKey: 'nav.item.dutiesSub',
          href: '/dashboard/duties',
          icon: UserCog,
          allowedRoles: ['ADMIN', 'DEV'],
        },
        {
          key: 'maintainer',
          labelKey: 'nav.item.maintainer',
          sublabelKey: 'nav.item.maintainerSub',
          href: '/dashboard/maintainer',
          icon: UserCheck,
          allowedRoles: ['ADMIN', 'DEV'],
          allowedDutyCodes: ['SYSTEM_MAINTAINER'],
        },
        {
          key: 'users',
          labelKey: 'nav.item.users',
          sublabelKey: 'nav.item.usersSub',
          href: '/dashboard/users',
          icon: Users2,
          allowedRoles: ['ADMIN', 'DEV', 'STAFF_OFFICER'],
          allowedDutyCodes: ['SYSTEM_MAINTAINER'],
        },
        {
          key: 'branches',
          labelKey: 'nav.item.branches',
          sublabelKey: 'nav.item.branchesSub',
          href: '/dashboard/branches',
          icon: Building2,
          allowedRoles: ['ADMIN', 'DEV', 'SECTION_HEAD'],
        },
        {
          key: 'roles',
          labelKey: 'nav.item.roles',
          sublabelKey: 'nav.item.rolesSub',
          href: '/dashboard/roles',
          icon: ShieldCheck,
          allowedRoles: ['ADMIN', 'DEV'],
        },
        {
          key: 'audit',
          labelKey: 'nav.item.audit',
          sublabelKey: 'nav.item.auditSub',
          href: '/dashboard/audit',
          icon: ClipboardList,
          allowedRoles: ['ADMIN', 'DEV', 'STAFF_OFFICER'],
        },
      ],
    },
    {
      groupKey: 'nav.group.leaveManagement',
      groupColor: 'text-emerald-700 dark:text-emerald-400',
      items: [
        {
          key: 'myLeaves',
          labelKey: 'nav.item.myLeaves',
          sublabelKey: 'nav.item.myLeavesSub',
          href: '/dashboard/leaves',
          icon: CalendarDays,
          activeColor:
            'bg-emerald-50 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300',
        },
        {
          key: 'leaveApprovals',
          labelKey: 'nav.item.leaveApprovals',
          sublabelKey: 'nav.item.leaveApprovalsSub',
          href: '/dashboard/leaves/approvals',
          activeColor:
            'bg-emerald-50 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300',
          icon: CheckSquare,
          allowedRoles: ['ADMIN', 'STAFF_OFFICER', 'SECTION_HEAD', 'DEV'],
          allowedDutyCodes: ['LEAVE_CLERK'],
        },
        {
          key: 'leaveRegister',
          labelKey: 'nav.item.leaveRegister',
          sublabelKey: 'nav.item.leaveRegisterSub',
          href: '/dashboard/leaves/register',
          activeColor:
            'bg-emerald-50 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300',
          icon: FileSpreadsheet,
          allowedRoles: ['ADMIN', 'DEV', 'STAFF_OFFICER', 'SECTION_HEAD', 'PMA'],
          allowedDutyCodes: ['LEAVE_CLERK'],
        },
      ],
    },
    {
      groupKey: 'nav.group.storeInventory',
      groupColor: 'text-purple-700 dark:text-purple-400',
      items: [
        {
          key: 'requisitions',
          labelKey: 'nav.item.requisitions',
          sublabelKey: 'nav.item.requisitionsSub',
          href: '/dashboard/inventory/requisitions',
          icon: ClipboardCheck,
          activeColor:
            'bg-purple-50 text-purple-700 dark:bg-purple-950/60 dark:text-purple-300',
        },
        {
          key: 'stockManagement',
          labelKey: 'nav.item.stockManagement',
          sublabelKey: 'nav.item.stockManagementSub',
          href: '/dashboard/inventory',
          icon: Package,
          activeColor:
            'bg-purple-50 text-purple-700 dark:bg-purple-950/60 dark:text-purple-300',
        },
        {
          key: 'inventoryReports',
          labelKey: 'nav.item.inventoryReports',
          sublabelKey: 'nav.item.inventoryReportsSub',
          href: '/dashboard/inventory/reports',
          icon: FileSpreadsheet,
          activeColor:
            'bg-purple-50 text-purple-700 dark:bg-purple-950/60 dark:text-purple-300',
          allowedRoles: ['ADMIN', 'DEV', 'STAFF_OFFICER'],
          allowedDutyCodes: ['STOREKEEPER'],
        },
      ],
    },
    {
      groupKey: 'nav.group.specialDuties',
      groupColor: 'text-amber-700 dark:text-amber-400',
      items: [
        {
          key: 'postalRegistry',
          labelKey: 'nav.item.postalRegistry',
          sublabelKey: 'nav.item.postalRegistrySub',
          href: '/dashboard/mail',
          icon: Mail,
          activeColor:
            'bg-amber-50 text-amber-700 dark:bg-amber-950/60 dark:text-amber-300',
          requiredModule: 'mail',
        },
      ],
    },
  ];

  const hasSpecialDuty =
    currentUser?.primaryDuty &&
    ['STOREKEEPER', 'LEAVE_CLERK', 'MAIL_CLERK', 'SYSTEM_MAINTAINER', 'CUSTOM'].includes(
      currentUser.primaryDuty.dutyCode
    );

  let dutyThemeStyle = {
    card: 'bg-blue-50/70 border-blue-100 dark:bg-blue-950/40 dark:border-blue-900/60',
    header: 'text-blue-700 dark:text-blue-300',
    icon: 'text-blue-600 dark:text-blue-400',
  };

  if (currentUser?.primaryDuty?.dutyCode === 'STOREKEEPER') {
    dutyThemeStyle = {
      card: 'bg-purple-50/70 border-purple-200 dark:bg-purple-950/40 dark:border-purple-800',
      header: 'text-purple-700 dark:text-purple-300',
      icon: 'text-purple-600 dark:text-purple-400',
    };
  } else if (currentUser?.primaryDuty?.dutyCode === 'LEAVE_CLERK') {
    dutyThemeStyle = {
      card: 'bg-emerald-50/70 border-emerald-200 dark:bg-emerald-950/40 dark:border-emerald-800',
      header: 'text-emerald-700 dark:text-emerald-300',
      icon: 'text-emerald-600 dark:text-emerald-400',
    };
  } else if (currentUser?.primaryDuty?.dutyCode === 'MAIL_CLERK') {
    dutyThemeStyle = {
      card: 'bg-amber-50/70 border-amber-200 dark:bg-amber-950/40 dark:border-amber-800',
      header: 'text-amber-700 dark:text-amber-300',
      icon: 'text-amber-600 dark:text-amber-400',
    };
  } else if (currentUser?.primaryDuty?.dutyCode === 'SYSTEM_MAINTAINER') {
    dutyThemeStyle = {
      card: 'bg-blue-50/70 border-blue-200 dark:bg-blue-950/40 dark:border-blue-800',
      header: 'text-blue-700 dark:text-blue-300',
      icon: 'text-blue-600 dark:text-blue-400',
    };
  }

  const getPrimaryDutyDisplayTitle = () => {
    const duty = currentUser?.primaryDuty;
    if (!duty) return '';
    if (duty.dutyCode && duty.dutyCode !== 'CUSTOM') {
      const translated = t(`common.duties.${duty.dutyCode}`, undefined, '');
      if (translated) return translated;
    }
    return localizeField(duty.title, duty.titleSinhala);
  };

  return (
    <>
      {/* Mobile overlay */}
      {isOpen && (
        <div
          onClick={onClose}
          className="fixed inset-0 z-40 bg-slate-900/50 backdrop-blur-sm lg:hidden"
        />
      )}

      <aside
        className={`fixed top-16 bottom-0 left-0 z-40 w-64 bg-white dark:bg-slate-900 border-r border-slate-200 dark:border-slate-800 transition-transform duration-200 ease-in-out lg:translate-x-0 overflow-y-auto ${
          isOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        <div className="p-4 space-y-6">
          {/* Duty indicator badge ONLY if employee has an assigned special duty */}
          {hasSpecialDuty && (
            <div className={`p-2.5 rounded-lg border ${dutyThemeStyle.card}`}>
              <div
                className={`flex items-center gap-1.5 text-[10px] font-semibold uppercase tracking-wider ${dutyThemeStyle.header}`}
              >
                <Sparkles className={`w-3 h-3 shrink-0 ${dutyThemeStyle.icon}`} />
                <span>{t('nav.specialDutyBadge')}</span>
              </div>
              <div className="text-xs font-bold text-slate-800 dark:text-slate-100 mt-0.5 truncate">
                {getPrimaryDutyDisplayTitle()}
              </div>
            </div>
          )}

          {navGroups.map((group) => {
            const visibleItems = group.items.filter((item) => isItemPermitted(item));
            if (visibleItems.length === 0) return null;

            return (
              <div key={group.groupKey}>
                <h3
                  className={`px-3 mb-2 text-[11px] font-semibold tracking-wider uppercase ${
                    group.groupColor || 'text-slate-400 dark:text-slate-500'
                  }`}
                >
                  {t(group.groupKey)}
                </h3>
                <nav className="space-y-1">
                  {visibleItems.map((item) => {
                    const Icon = item.icon;
                    const isActive = pathname === item.href;
                    const label = t(item.labelKey);
                    const sublabel = t(item.sublabelKey);

                    if (item.disabled) {
                      return (
                        <div
                          key={item.key}
                          className="flex items-center justify-between px-3 py-2 text-xs font-medium text-slate-400 rounded-lg cursor-not-allowed dark:text-slate-600 hover:bg-slate-50/50 dark:hover:bg-slate-800/30"
                        >
                          <div className="flex items-center gap-3 min-w-0">
                            <Icon className="w-4 h-4 text-slate-400 shrink-0" />
                            <div className="min-w-0">
                              <div className="truncate">{label}</div>
                              <div className="text-[10px] text-slate-400 opacity-80 truncate">
                                {sublabel}
                              </div>
                            </div>
                          </div>
                        </div>
                      );
                    }

                    const activeClass =
                      item.activeColor ||
                      'bg-primary-50 text-primary-700 dark:bg-primary-950/60 dark:text-primary-300';

                    return (
                      <Link
                        key={item.key}
                        href={item.href}
                        onClick={onClose}
                        className={`flex items-center justify-between px-3 py-2 text-xs font-medium rounded-lg transition-all ${
                          isActive
                            ? `${activeClass} font-semibold shadow-sm`
                            : 'text-slate-700 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800/70'
                        }`}
                      >
                        <div className="flex items-center gap-3 min-w-0">
                          <Icon
                            className={`w-4 h-4 shrink-0 ${
                              isActive
                                ? 'text-current'
                                : 'text-slate-500 dark:text-slate-400'
                            }`}
                          />
                          <div className="min-w-0">
                            <div className="leading-snug break-words">{label}</div>
                            <div
                              className={`text-[10px] leading-tight mt-0.5 truncate ${
                                isActive
                                  ? 'opacity-80'
                                  : 'text-slate-400 dark:text-slate-500'
                              }`}
                            >
                              {sublabel}
                            </div>
                          </div>
                        </div>
                      </Link>
                    );
                  })}
                </nav>
              </div>
            );
          })}
        </div>

        <div className="p-4 mx-4 mb-4 rounded-xl bg-slate-50 border border-slate-200/80 dark:bg-slate-800/50 dark:border-slate-800">
          <div className="flex items-center gap-2 mb-1">
            <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse shrink-0" />
            <span className="text-xs font-semibold text-slate-800 dark:text-slate-200">
              {t('nav.lanModeActive')}
            </span>
          </div>
          <p className="text-[11px] text-slate-500 dark:text-slate-400 leading-relaxed">
            {t('nav.lanModeDesc')}
          </p>
        </div>
      </aside>
    </>
  );
};
