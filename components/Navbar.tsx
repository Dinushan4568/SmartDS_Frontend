'use client';

import React, { useEffect, useState, useRef, useCallback } from 'react';
import { useRouter, usePathname } from 'next/navigation';
import { api } from '../lib/api';
import { SYSTEM_ROLES_META } from '../lib/constants';
import { Notification, SystemRole } from '../lib/types';
import { useLanguage } from '@/hooks/useLanguage';
import { LANGUAGE_OPTIONS } from '@/lib/i18n';
import {
  UserRound,
  LogOut,
  Building2,
  Menu,
  Bell,
  Languages,
  Check,
  CheckCircle2,
  AlertCircle,
  AlertTriangle,
  Clock,
  CheckCheck,
  Sparkles,
  Package,
} from 'lucide-react';

interface NavbarProps {
  onToggleSidebar?: () => void;
}

interface NavbarUser {
  id?: string;
  username?: string;
  role?: SystemRole | string;
  officer?: {
    officerCode?: string | null;
    fullName?: string | null;
    fullNameSinhala?: string | null;
    designation?: string | null;
    branch?: {
      id?: string;
      code?: string;
      name?: string | null;
      nameSinhala?: string | null;
    } | null;
  } | null;
}

const getUserInitial = (
  fullName?: string | null,
  username?: string | null
): string | null => {
  const rawName = fullName?.trim() || username?.trim() || '';
  if (!rawName) return null;
  const firstChar = Array.from(rawName)[0];
  if (
    !firstChar ||
    !/[A-Za-z0-9\u00C0-\u024F\u0D80-\u0DFF\u0B80-\u0BFF]/.test(firstChar)
  ) {
    return null;
  }
  return firstChar.toLocaleUpperCase();
};

export const Navbar: React.FC<NavbarProps> = ({ onToggleSidebar }) => {
  const router = useRouter();
  const pathname = usePathname();
  const {
    language,
    setLanguage,
    t,
    formatRelativeTime,
    localizeField,
    translateNotification,
  } = useLanguage();

  const [currentUser, setCurrentUser] = useState<NavbarUser | null>(null);
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [unreadCount, setUnreadCount] = useState<number>(0);
  const [isProfileOpen, setIsProfileOpen] = useState<boolean>(false);
  const [isNotifOpen, setIsNotifOpen] = useState<boolean>(false);
  const [isLangOpen, setIsLangOpen] = useState<boolean>(false);
  const [loadingNotifs, setLoadingNotifs] = useState<boolean>(false);

  const profileContainerRef = useRef<HTMLDivElement>(null);
  const profileTriggerRef = useRef<HTMLButtonElement>(null);
  const notifContainerRef = useRef<HTMLDivElement>(null);
  const notifTriggerRef = useRef<HTMLButtonElement>(null);
  const langContainerRef = useRef<HTMLDivElement>(null);
  const langTriggerRef = useRef<HTMLButtonElement>(null);

  const fetchNotifications = useCallback(async () => {
    try {
      const res = await api.get<{ data?: Notification[]; unreadCount?: number }>(
        '/notifications?limit=25'
      );
      if (res && res.data) {
        setNotifications(res.data);
        setUnreadCount(typeof res.unreadCount === 'number' ? res.unreadCount : 0);
      }
    } catch {
      // Silently fail if not logged in or during initial connection
    }
  }, []);

  useEffect(() => {
    const user: NavbarUser | null = api.getUser();
    setCurrentUser(user);

    const onStorage = (event: StorageEvent) => {
      if (event.key === 'omp_auth_user') {
        setCurrentUser(api.getUser());
      }
    };
    window.addEventListener('storage', onStorage);

    if (user) {
      fetchNotifications();
      const interval = setInterval(fetchNotifications, 10000); // 10s auto-polling

      // Also refresh on window focus and custom system event
      const onFocus = () => {
        setCurrentUser(api.getUser());
        fetchNotifications();
      };
      const onCustomRefresh = () => fetchNotifications();
      window.addEventListener('focus', onFocus);
      window.addEventListener('notifications:refresh', onCustomRefresh);

      return () => {
        clearInterval(interval);
        window.removeEventListener('focus', onFocus);
        window.removeEventListener('notifications:refresh', onCustomRefresh);
        window.removeEventListener('storage', onStorage);
      };
    }

    return () => {
      window.removeEventListener('storage', onStorage);
    };
  }, [fetchNotifications]);

  // Sync user state, close open dropdowns, and refresh notifications on route change
  useEffect(() => {
    setIsProfileOpen(false);
    setIsNotifOpen(false);
    setIsLangOpen(false);
    const user: NavbarUser | null = api.getUser();
    setCurrentUser(user);
    if (user) {
      fetchNotifications();
    }
  }, [pathname, fetchNotifications]);

  // Close dropdowns on outside click or Escape key
  useEffect(() => {
    if (!isProfileOpen && !isNotifOpen && !isLangOpen) return;

    const handleClickOutside = (event: MouseEvent) => {
      const target = event.target as Node;
      if (
        isProfileOpen &&
        profileContainerRef.current &&
        !profileContainerRef.current.contains(target)
      ) {
        setIsProfileOpen(false);
      }
      if (
        isNotifOpen &&
        notifContainerRef.current &&
        !notifContainerRef.current.contains(target)
      ) {
        setIsNotifOpen(false);
      }
      if (
        isLangOpen &&
        langContainerRef.current &&
        !langContainerRef.current.contains(target)
      ) {
        setIsLangOpen(false);
      }
    };

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        if (isProfileOpen) {
          setIsProfileOpen(false);
          profileTriggerRef.current?.focus();
        }
        if (isNotifOpen) {
          setIsNotifOpen(false);
          notifTriggerRef.current?.focus();
        }
        if (isLangOpen) {
          setIsLangOpen(false);
          langTriggerRef.current?.focus();
        }
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [isProfileOpen, isNotifOpen, isLangOpen]);

  const handleToggleProfile = () => {
    setIsNotifOpen(false);
    setIsLangOpen(false);
    setIsProfileOpen((prev) => !prev);
  };

  const handleToggleNotifications = () => {
    setIsProfileOpen(false);
    setIsLangOpen(false);
    setIsNotifOpen((prev) => {
      const next = !prev;
      if (next) {
        fetchNotifications();
      }
      return next;
    });
  };

  const handleToggleLanguage = () => {
    setIsProfileOpen(false);
    setIsNotifOpen(false);
    setIsLangOpen((prev) => !prev);
  };

  const handleLogout = () => {
    setIsProfileOpen(false);
    setIsNotifOpen(false);
    setIsLangOpen(false);
    api.clearToken();
    router.push('/login');
  };

  const handleMarkAsRead = async (id: string, link?: string | null) => {
    const targetNotif = notifications.find((n) => n.id === id);
    const wasUnread = targetNotif ? !targetNotif.isRead : false;

    setNotifications((prev) =>
      prev.map((n) => (n.id === id ? { ...n, isRead: true } : n))
    );
    if (wasUnread) {
      setUnreadCount((prev) => Math.max(0, prev - 1));
    }

    if (link) {
      setIsNotifOpen(false);
      router.push(link);
    }

    try {
      await api.patch(`/notifications/${id}/read`);
    } catch (err) {
      console.error('Failed to mark notification as read on server', err);
    }
  };

  const handleMarkAllAsRead = async () => {
    try {
      setLoadingNotifs(true);
      setNotifications((prev) => prev.map((n) => ({ ...n, isRead: true })));
      setUnreadCount(0);
      await api.post('/notifications/read-all');
    } catch (err) {
      console.error('Failed to mark all notifications as read', err);
    } finally {
      setLoadingNotifs(false);
    }
  };

  const getNotifIcon = (type: string) => {
    switch (type) {
      case 'LEAVE_APPROVED':
      case 'REQ_APPROVED':
      case 'REQ_CONFIRMED':
        return <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0" />;
      case 'LEAVE_REJECTED':
      case 'REQ_REJECTED':
        return <AlertCircle className="w-4 h-4 text-rose-500 shrink-0" />;
      case 'STOCK_LOW':
        return <AlertTriangle className="w-4 h-4 text-amber-500 shrink-0" />;
      case 'REQ_ISSUED':
      case 'REQ_PENDING_REVIEW':
      case 'REQ_PENDING_APPROVAL':
        return <Package className="w-4 h-4 text-purple-500 shrink-0" />;
      case 'DUTY_ASSIGNMENT':
        return <Sparkles className="w-4 h-4 text-indigo-500 shrink-0" />;
      case 'LEAVE_PENDING_REVIEW':
      case 'LEAVE_PENDING_FINAL':
        return <Clock className="w-4 h-4 text-amber-500 shrink-0" />;
      default:
        return <Bell className="w-4 h-4 text-primary-500 shrink-0" />;
    }
  };

  const getLocalizedRoleLabel = (role?: SystemRole | string): string => {
    if (!role) return t('nav.authenticatedOfficer');
    const roleKey = `common.roles.${role}`;
    const meta = SYSTEM_ROLES_META[role as SystemRole];
    if (meta) {
      return t(roleKey, undefined, meta.label);
    }
    const formatted = role
      .replace(/_/g, ' ')
      .toLowerCase()
      .replace(/\b\w/g, (ch) => ch.toUpperCase());
    return t(roleKey, undefined, formatted);
  };

  const roleLabel = getLocalizedRoleLabel(currentUser?.role);
  const displayFullName =
    localizeField(
      currentUser?.officer?.fullName,
      currentUser?.officer?.fullNameSinhala
    ) ||
    currentUser?.username?.trim() ||
    t('nav.defaultOfficer');

  // Extract initial from the officer's canonical name (or username) for consistent badge display
  const userInitial = getUserInitial(
    currentUser?.officer?.fullName,
    currentUser?.username
  );
  const employeeId = currentUser?.officer?.officerCode?.trim() || null;
  const branchName =
    localizeField(
      currentUser?.officer?.branch?.name,
      currentUser?.officer?.branch?.nameSinhala
    ) || null;

  return (
    <header className="sticky top-0 z-30 flex items-center justify-between gap-3 h-16 px-3 sm:px-5 lg:px-6 bg-white/95 backdrop-blur-sm border-b border-slate-200/90 dark:bg-slate-900/95 dark:border-slate-800 shadow-[0_1px_2px_rgba(15,23,42,0.03)]">
      {/* Left: Mobile Sidebar Toggle & Organization Identity */}
      <div className="flex items-center gap-2.5 sm:gap-3.5 min-w-0">
        {onToggleSidebar && (
          <button
            type="button"
            onClick={onToggleSidebar}
            aria-label={t('nav.toggleNavigation')}
            className="inline-flex items-center justify-center w-9 h-9 rounded-lg text-slate-600 hover:text-slate-900 hover:bg-slate-100 active:bg-slate-200/70 lg:hidden dark:text-slate-300 dark:hover:text-white dark:hover:bg-slate-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-500 transition-colors shrink-0"
          >
            <Menu className="w-5 h-5" />
          </button>
        )}
        <div className="flex items-center gap-2.5 sm:gap-3 min-w-0">
          <img
            src="/logo.png"
            alt={t('nav.orgLogoAlt')}
            className="w-8 h-8 sm:w-9 sm:h-9 object-contain shrink-0"
          />
          <div className="min-w-0">
            <h1 className="text-[13px] sm:text-sm font-semibold tracking-tight text-slate-900 dark:text-white truncate leading-tight">
              {t('nav.orgTitle')}
            </h1>
            <p className="text-[11px] sm:text-xs text-slate-500 dark:text-slate-400 font-medium truncate leading-tight mt-0.5">
              {t('nav.orgSubtitle')}
            </p>
          </div>
        </div>
      </div>

      {/* Right: Profile Avatar -> Notification Bell -> Language Selector */}
      <div className="flex items-center gap-2 sm:gap-2.5 shrink-0">
        {currentUser && (
          <>
            {/* A. Dynamic User Initial Avatar & Profile Dropdown Menu */}
            <div className="relative" ref={profileContainerRef}>
              <button
                ref={profileTriggerRef}
                type="button"
                onClick={handleToggleProfile}
                aria-label={t('nav.profileMenuAria', { name: displayFullName })}
                aria-haspopup="menu"
                aria-expanded={isProfileOpen}
                title={displayFullName}
                className={`inline-flex items-center justify-center w-10 h-10 rounded-full border transition-all duration-150 select-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-500 focus-visible:ring-offset-2 dark:focus-visible:ring-offset-slate-900 active:scale-[0.97] ${
                  isProfileOpen
                    ? 'bg-primary-700 text-white border-primary-800/30 ring-2 ring-primary-500/30 dark:bg-primary-500 dark:text-white dark:border-primary-300/40 dark:ring-primary-400/35'
                    : 'bg-primary-600 text-white border-primary-700/25 shadow-sm hover:bg-primary-700 hover:border-primary-800/30 dark:bg-primary-600 dark:text-white dark:border-primary-400/30 dark:hover:bg-primary-500 dark:hover:border-primary-300/40'
                }`}
              >
                {userInitial ? (
                  <span
                    aria-hidden="true"
                    className="text-sm font-bold leading-none tracking-tight"
                  >
                    {userInitial}
                  </span>
                ) : (
                  <UserRound className="w-[18px] h-[18px]" strokeWidth={1.9} />
                )}
              </button>

              {isProfileOpen && (
                <div
                  role="menu"
                  aria-label={t('nav.profileMenuLabel')}
                  className="absolute -right-24 sm:right-0 mt-2.5 w-72 max-w-[calc(100vw-1.5rem)] sm:w-80 bg-white dark:bg-slate-900 border border-slate-200/90 dark:border-slate-800 rounded-xl shadow-lg shadow-slate-900/10 dark:shadow-black/30 ring-1 ring-slate-950/[0.03] dark:ring-white/[0.04] overflow-hidden z-50 animate-dropdown-enter"
                >
                  {/* Authenticated Officer Identity */}
                  <div className="px-4 py-3.5">
                    {/* 1. User Role (Secondary Label) */}
                    <p className="text-[11px] font-medium tracking-wide text-slate-500 dark:text-slate-400 leading-snug">
                      {roleLabel}
                    </p>

                    {/* 2. Full Name with Employee ID */}
                    <div className="mt-1 flex items-center flex-wrap gap-x-2 gap-y-1">
                      <p className="text-sm font-semibold text-slate-900 dark:text-white leading-snug break-words">
                        {displayFullName}
                      </p>
                      {employeeId && (
                        <span className="inline-flex items-center px-1.5 py-0.5 rounded-md text-[11px] font-mono font-medium bg-slate-100 text-slate-600 border border-slate-200/80 dark:bg-slate-800 dark:text-slate-300 dark:border-slate-700 shrink-0">
                          {employeeId}
                        </span>
                      )}
                    </div>

                    {/* 3. Assigned Administrative Branch */}
                    {branchName && (
                      <div className="mt-2 flex items-center gap-1.5 text-xs text-slate-600 dark:text-slate-400">
                        <Building2
                          className="w-3.5 h-3.5 text-slate-400 dark:text-slate-500 shrink-0"
                          strokeWidth={1.9}
                        />
                        <span className="truncate" title={branchName}>
                          {branchName}
                        </span>
                      </div>
                    )}
                  </div>

                  {/* 4. Subtle Divider */}
                  <div
                    className="border-t border-slate-100 dark:border-slate-800"
                    role="separator"
                  />

                  {/* 5. Sign Out Action */}
                  <div className="p-1.5">
                    <button
                      type="button"
                      role="menuitem"
                      onClick={handleLogout}
                      className="w-full flex items-center gap-2.5 px-3 py-2 rounded-lg text-xs sm:text-[13px] font-medium text-rose-600 dark:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/40 active:bg-rose-100/80 dark:active:bg-rose-950/60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-rose-500/30 transition-colors"
                    >
                      <LogOut className="w-4 h-4 shrink-0" strokeWidth={1.9} />
                      <span>{t('nav.signOut')}</span>
                    </button>
                  </div>
                </div>
              )}
            </div>

            {/* B. Notification Bell Icon & Dropdown */}
            <div className="relative" ref={notifContainerRef}>
              <button
                ref={notifTriggerRef}
                type="button"
                onClick={handleToggleNotifications}
                aria-label={
                  unreadCount > 0
                    ? t('nav.notificationsUnreadAria', { count: unreadCount })
                    : t('nav.notificationsAria')
                }
                aria-haspopup="true"
                aria-expanded={isNotifOpen}
                title={t('nav.notificationsTitle')}
                className={`relative inline-flex items-center justify-center w-10 h-10 rounded-full border transition-all duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-500 focus-visible:ring-offset-2 dark:focus-visible:ring-offset-slate-900 active:scale-[0.97] ${
                  isNotifOpen
                    ? 'bg-primary-50 text-primary-700 border-primary-300 ring-2 ring-primary-500/20 dark:bg-primary-950/70 dark:text-primary-300 dark:border-primary-700 dark:ring-primary-500/25'
                    : 'bg-transparent text-slate-600 border-transparent hover:bg-slate-100 hover:text-slate-900 hover:border-slate-200/80 dark:text-slate-300 dark:hover:bg-slate-800 dark:hover:text-white dark:hover:border-slate-700/80'
                }`}
              >
                <Bell className="w-[18px] h-[18px]" strokeWidth={1.9} />
                {unreadCount > 0 && (
                  <span className="absolute -top-0.5 -right-0.5 flex items-center justify-center min-w-[18px] h-[18px] px-1 text-[10px] font-bold leading-none text-white bg-rose-600 rounded-full ring-2 ring-white dark:ring-slate-900">
                    {unreadCount > 99 ? '99+' : unreadCount}
                  </span>
                )}
              </button>

              {isNotifOpen && (
                <div
                  role="region"
                  aria-label={t('nav.notificationsAria')}
                  className="absolute -right-12 sm:right-0 mt-2.5 w-[calc(100vw-1.5rem)] max-w-[384px] sm:w-96 bg-white dark:bg-slate-900 border border-slate-200/90 dark:border-slate-800 rounded-xl shadow-lg shadow-slate-900/10 dark:shadow-black/30 ring-1 ring-slate-950/[0.03] dark:ring-white/[0.04] overflow-hidden z-50 animate-dropdown-enter"
                >
                  <div className="px-4 py-3 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between gap-2 bg-slate-50/70 dark:bg-slate-800/40">
                    <div className="flex items-center gap-2 min-w-0">
                      <span className="text-xs font-semibold text-slate-900 dark:text-white truncate">
                        {t('nav.notificationsTitle')}
                      </span>
                      {unreadCount > 0 && (
                        <span className="text-[10px] font-semibold px-2 py-0.5 bg-primary-100 text-primary-700 dark:bg-primary-950 dark:text-primary-300 rounded-full shrink-0">
                          {t('nav.newCount', { count: unreadCount })}
                        </span>
                      )}
                    </div>
                    {unreadCount > 0 && (
                      <button
                        type="button"
                        onClick={handleMarkAllAsRead}
                        disabled={loadingNotifs}
                        className="text-[11px] font-medium text-primary-600 hover:text-primary-700 dark:text-primary-400 dark:hover:text-primary-300 disabled:opacity-50 flex items-center gap-1 rounded px-1.5 py-0.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-500 transition-colors shrink-0"
                      >
                        <CheckCheck className="w-3.5 h-3.5 shrink-0" />
                        <span>{t('nav.markAllRead')}</span>
                      </button>
                    )}
                  </div>

                  <div className="max-h-[min(380px,70vh)] overflow-y-auto scrollbar-thin overscroll-contain divide-y divide-slate-100 dark:divide-slate-800/60">
                    {notifications.length === 0 ? (
                      <div className="px-6 py-9 text-center">
                        <div className="mx-auto mb-2.5 w-9 h-9 rounded-full bg-slate-100 dark:bg-slate-800 flex items-center justify-center text-slate-400 dark:text-slate-500">
                          <Bell className="w-4 h-4" />
                        </div>
                        <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
                          {t('nav.noNotifications')}
                        </p>
                      </div>
                    ) : (
                      notifications.map((n) => {
                        const localized = translateNotification(n.title, n.message);
                        return (
                          <button
                            key={n.id}
                            type="button"
                            onClick={() => handleMarkAsRead(n.id, n.link)}
                            className={`w-full text-left px-4 py-3 flex items-start gap-3 hover:bg-slate-50 dark:hover:bg-slate-800/50 focus-visible:outline-none focus-visible:bg-slate-50 dark:focus-visible:bg-slate-800/60 transition-colors ${
                              !n.isRead ? 'bg-primary-50/35 dark:bg-primary-950/20' : ''
                            }`}
                          >
                            <div className="mt-0.5">{getNotifIcon(n.type)}</div>
                            <div className="flex-1 min-w-0">
                              <div className="flex items-center justify-between gap-2">
                                <span
                                  className={`text-xs font-semibold truncate ${
                                    !n.isRead
                                      ? 'text-slate-900 dark:text-white'
                                      : 'text-slate-600 dark:text-slate-300'
                                  }`}
                                >
                                  {localized.title}
                                </span>
                                <span className="text-[10px] text-slate-400 shrink-0">
                                  {formatRelativeTime(n.createdAt)}
                                </span>
                              </div>
                              <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5 leading-relaxed">
                                {localized.message}
                              </p>
                            </div>
                            {!n.isRead && (
                              <span className="w-2 h-2 rounded-full bg-primary-600 shrink-0 mt-1.5" />
                            )}
                          </button>
                        );
                      })
                    )}
                  </div>
                </div>
              )}
            </div>
          </>
        )}

        {/* C. Global Language Selector (Profile -> Notification -> Language) */}
        <div className="relative" ref={langContainerRef}>
          <button
            ref={langTriggerRef}
            type="button"
            onClick={handleToggleLanguage}
            aria-label={t('nav.languageSelectorAria')}
            aria-haspopup="menu"
            aria-expanded={isLangOpen}
            title={t('nav.languageSelectorTitle')}
            className={`relative inline-flex items-center justify-center w-10 h-10 rounded-full border transition-all duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-500 focus-visible:ring-offset-2 dark:focus-visible:ring-offset-slate-900 active:scale-[0.97] ${
              isLangOpen
                ? 'bg-primary-50 text-primary-700 border-primary-300 ring-2 ring-primary-500/20 dark:bg-primary-950/70 dark:text-primary-300 dark:border-primary-700 dark:ring-primary-500/25'
                : 'bg-transparent text-slate-600 border-transparent hover:bg-slate-100 hover:text-slate-900 hover:border-slate-200/80 dark:text-slate-300 dark:hover:bg-slate-800 dark:hover:text-white dark:hover:border-slate-700/80'
            }`}
          >
            <Languages className="w-[18px] h-[18px]" strokeWidth={1.9} />
            <span
              aria-hidden="true"
              className="absolute -bottom-0.5 -right-0.5 px-1 py-px text-[9px] font-bold uppercase leading-none rounded bg-slate-100 text-slate-700 border border-slate-200/90 dark:bg-slate-800 dark:text-slate-200 dark:border-slate-700"
            >
              {language.toUpperCase()}
            </span>
          </button>

          {isLangOpen && (
            <div
              role="menu"
              aria-label={t('nav.languageMenuLabel')}
              className="absolute right-0 mt-2.5 w-60 max-w-[calc(100vw-1.5rem)] bg-white dark:bg-slate-900 border border-slate-200/90 dark:border-slate-800 rounded-xl shadow-lg shadow-slate-900/10 dark:shadow-black/30 ring-1 ring-slate-950/[0.03] dark:ring-white/[0.04] overflow-hidden z-50 animate-dropdown-enter"
            >
              <div className="px-3.5 py-2.5 border-b border-slate-100 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-800/40">
                <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                  {t('nav.languageMenuHeader')}
                </p>
              </div>
              <div className="p-1.5 space-y-0.5">
                {LANGUAGE_OPTIONS.map((option) => {
                  const isActive = language === option.code;
                  return (
                    <button
                      key={option.code}
                      type="button"
                      role="menuitemradio"
                      aria-checked={isActive}
                      onClick={() => {
                        setLanguage(option.code);
                        setIsLangOpen(false);
                      }}
                      className={`w-full flex items-center justify-between gap-2.5 px-3 py-2 rounded-lg text-left transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-500 ${
                        isActive
                          ? 'bg-primary-50 text-primary-700 dark:bg-primary-950/60 dark:text-primary-300 font-semibold'
                          : 'text-slate-700 dark:text-slate-200 hover:bg-slate-100/80 dark:hover:bg-slate-800/70'
                      }`}
                    >
                      <div className="flex items-center gap-2.5 min-w-0">
                        <span
                          className={`inline-flex items-center justify-center w-7 h-6 rounded-md text-[10px] font-bold shrink-0 border ${
                            isActive
                              ? 'bg-primary-100 text-primary-700 border-primary-200 dark:bg-primary-900/60 dark:text-primary-200 dark:border-primary-800'
                              : 'bg-slate-100 text-slate-600 border-slate-200/80 dark:bg-slate-800 dark:text-slate-300 dark:border-slate-700'
                          }`}
                        >
                          {option.shortBadge}
                        </span>
                        <div className="min-w-0">
                          <div className="text-xs font-semibold leading-snug truncate">
                            {option.nativeName}
                          </div>
                          {option.code !== 'en' && (
                            <div className="text-[10px] text-slate-500 dark:text-slate-400 leading-tight truncate">
                              {option.englishName}
                            </div>
                          )}
                        </div>
                      </div>
                      {isActive && (
                        <Check
                          className="w-4 h-4 text-primary-600 dark:text-primary-400 shrink-0"
                          strokeWidth={2.4}
                        />
                      )}
                    </button>
                  );
                })}
              </div>
            </div>
          )}
        </div>
      </div>
    </header>
  );
};
