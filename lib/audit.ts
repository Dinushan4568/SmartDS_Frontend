import React from 'react';
import {
  Activity,
  LogIn,
  LogOut,
  UserPlus,
  UserCog,
  Trash2,
  KeyRound,
  AlertTriangle,
  CheckCircle2,
  XCircle,
} from 'lucide-react';
import { SystemRole } from './types';

/* ─── Types ──────────────────────────────────────────────────── */
export interface AuditLog {
  id: string;
  action: string;
  details?: string | null;
  createdAt: string;
  user?: {
    id: string;
    username: string;
    role: SystemRole;
    officer?: { fullName: string; fullNameSinhala?: string | null; designation?: string } | null;
  } | null;
}

export interface ActionMeta {
  label: string;
  icon: React.ElementType;
  color: string;
  bg: string;
}

/* ─── Constants ──────────────────────────────────────────────── */
export const ACCESS_ROLES: SystemRole[] = ['ADMIN', 'DEV', 'STAFF_OFFICER'];

/** Number of audit records shown per page in the Audit Trail */
export const AUDIT_PAGE_SIZE = 8;

export const MONTH_NAMES = [
  'January', 'February', 'March', 'April', 'May', 'June',
  'July', 'August', 'September', 'October', 'November', 'December',
];
export const DAY_LABELS = ['SUN', 'MON', 'TUE', 'WED', 'THU', 'FRI', 'SAT'];
export const HIGH_RISK_ACTIONS = [
  'LOGIN_FAILED',
  'FAILED_LOGIN',
  'DELETE_USER',
  'CHANGE_ROLE',
  'ALERT',
  'ADMIN_RESET_PASSWORD',
  'PASSWORD_RESET_AUTHORIZED',
  'UPDATE_USER_STATUS',
  'CREATE_ROLE_DEFINITION',
  'UPDATE_ROLE_DEFINITION',
  'ARCHIVE_ROLE_DEFINITION',
  'RESTORE_ROLE_DEFINITION',
  'SPECIAL_DUTY_ASSIGNED',
  'SPECIAL_DUTY_REVOKED',
  'ACCOUNT_REJECTED',
];

export const ACTION_META: Record<string, ActionMeta> = {
  LOGIN:                     { label: 'Login',                 icon: LogIn,         color: 'text-emerald-600 dark:text-emerald-400', bg: 'bg-emerald-50 dark:bg-emerald-950/50' },
  USER_LOGIN:                { label: 'Login',                 icon: LogIn,         color: 'text-emerald-600 dark:text-emerald-400', bg: 'bg-emerald-50 dark:bg-emerald-950/50' },
  LOGOUT:                    { label: 'Logout',                icon: LogOut,        color: 'text-slate-500 dark:text-slate-400',     bg: 'bg-slate-100 dark:bg-slate-800' },
  LOGIN_FAILED:              { label: 'Login Failed',          icon: XCircle,       color: 'text-rose-600 dark:text-rose-400',       bg: 'bg-rose-50 dark:bg-rose-950/50' },
  FAILED_LOGIN:              { label: 'Login Failed',          icon: XCircle,       color: 'text-rose-600 dark:text-rose-400',       bg: 'bg-rose-50 dark:bg-rose-950/50' },
  PASSWORD_CHANGE:           { label: 'Password Changed',      icon: KeyRound,      color: 'text-amber-600 dark:text-amber-400',     bg: 'bg-amber-50 dark:bg-amber-950/50' },
  ADMIN_RESET_PASSWORD:      { label: 'Admin Password Reset',  icon: KeyRound,      color: 'text-rose-600 dark:text-rose-400',       bg: 'bg-rose-50 dark:bg-rose-950/50' },
  PASSWORD_RESET_AUTHORIZED: { label: 'Reset Authorized',      icon: KeyRound,      color: 'text-amber-600 dark:text-amber-400',     bg: 'bg-amber-50 dark:bg-amber-950/50' },
  PASSWORD_RESET_REJECTED:   { label: 'Reset Rejected',        icon: XCircle,       color: 'text-rose-600 dark:text-rose-400',       bg: 'bg-rose-50 dark:bg-rose-950/50' },
  CREATE_USER:               { label: 'Create User',           icon: UserPlus,      color: 'text-blue-600 dark:text-blue-400',       bg: 'bg-blue-50 dark:bg-blue-950/50' },
  UPDATE_USER:               { label: 'Update User',           icon: UserCog,       color: 'text-amber-600 dark:text-amber-400',     bg: 'bg-amber-50 dark:bg-amber-950/50' },
  UPDATE_USER_STATUS:        { label: 'User Status Changed',   icon: UserCog,       color: 'text-rose-600 dark:text-rose-400',       bg: 'bg-rose-50 dark:bg-rose-950/50' },
  DELETE_USER:               { label: 'Delete User',           icon: Trash2,        color: 'text-rose-600 dark:text-rose-400',       bg: 'bg-rose-50 dark:bg-rose-950/50' },
  ACCOUNT_APPROVED:          { label: 'Account Approved',      icon: CheckCircle2,  color: 'text-emerald-600 dark:text-emerald-400', bg: 'bg-emerald-50 dark:bg-emerald-950/50' },
  ACCOUNT_REJECTED:          { label: 'Account Rejected',      icon: XCircle,       color: 'text-rose-600 dark:text-rose-400',       bg: 'bg-rose-50 dark:bg-rose-950/50' },
  CHANGE_ROLE:               { label: 'Role Changed',          icon: KeyRound,      color: 'text-purple-600 dark:text-purple-400',   bg: 'bg-purple-50 dark:bg-purple-950/50' },
  CREATE_ROLE_DEFINITION:    { label: 'Role Created',          icon: KeyRound,      color: 'text-purple-600 dark:text-purple-400',   bg: 'bg-purple-50 dark:bg-purple-950/50' },
  UPDATE_ROLE_DEFINITION:    { label: 'Role Updated',          icon: KeyRound,      color: 'text-purple-600 dark:text-purple-400',   bg: 'bg-purple-50 dark:bg-purple-950/50' },
  ARCHIVE_ROLE_DEFINITION:   { label: 'Role Archived',         icon: Trash2,        color: 'text-rose-600 dark:text-rose-400',       bg: 'bg-rose-50 dark:bg-rose-950/50' },
  RESTORE_ROLE_DEFINITION:   { label: 'Role Restored',         icon: CheckCircle2,  color: 'text-emerald-600 dark:text-emerald-400', bg: 'bg-emerald-50 dark:bg-emerald-950/50' },
  SPECIAL_DUTY_ASSIGNED:     { label: 'Duty Assigned',         icon: UserCog,       color: 'text-amber-600 dark:text-amber-400',     bg: 'bg-amber-50 dark:bg-amber-950/50' },
  SPECIAL_DUTY_REVOKED:      { label: 'Duty Revoked',          icon: Trash2,        color: 'text-rose-600 dark:text-rose-400',       bg: 'bg-rose-50 dark:bg-rose-950/50' },
  LEAVE_APPLICATION_SUBMITTED: { label: 'Leave Submitted',     icon: Activity,      color: 'text-blue-600 dark:text-blue-400',       bg: 'bg-blue-50 dark:bg-blue-950/50' },
  LEAVE_RECOMMENDED:         { label: 'Leave Recommended',     icon: CheckCircle2,  color: 'text-amber-600 dark:text-amber-400',     bg: 'bg-amber-50 dark:bg-amber-950/50' },
  LEAVE_APPROVED:            { label: 'Leave Approved',        icon: CheckCircle2,  color: 'text-emerald-600 dark:text-emerald-400', bg: 'bg-emerald-50 dark:bg-emerald-950/50' },
  LEAVE_REJECTED:            { label: 'Leave Rejected',        icon: XCircle,       color: 'text-rose-600 dark:text-rose-400',       bg: 'bg-rose-50 dark:bg-rose-950/50' },
  LEAVE_CANCELLED:           { label: 'Leave Cancelled',       icon: XCircle,       color: 'text-slate-500 dark:text-slate-400',     bg: 'bg-slate-100 dark:bg-slate-800' },
  INVENTORY_ITEM_CREATED:    { label: 'Item Created',          icon: Activity,      color: 'text-purple-600 dark:text-purple-400',   bg: 'bg-purple-50 dark:bg-purple-950/50' },
  STOCK_INFLOW_RECORDED:     { label: 'Stock Received',        icon: CheckCircle2,  color: 'text-emerald-600 dark:text-emerald-400', bg: 'bg-emerald-50 dark:bg-emerald-950/50' },
  REQUISITION_CREATED:       { label: 'Requisition Created',   icon: Activity,      color: 'text-blue-600 dark:text-blue-400',       bg: 'bg-blue-50 dark:bg-blue-950/50' },
  REQUISITION_RECOMMENDED:   { label: 'Req Recommended',       icon: CheckCircle2,  color: 'text-amber-600 dark:text-amber-400',     bg: 'bg-amber-50 dark:bg-amber-950/50' },
  REQUISITION_APPROVED:      { label: 'Req Approved',          icon: CheckCircle2,  color: 'text-emerald-600 dark:text-emerald-400', bg: 'bg-emerald-50 dark:bg-emerald-950/50' },
  REQUISITION_ISSUED:        { label: 'Goods Issued',          icon: Activity,      color: 'text-indigo-600 dark:text-indigo-400',   bg: 'bg-indigo-50 dark:bg-indigo-950/50' },
  REQUISITION_CONFIRMED:     { label: 'Receipt Confirmed',     icon: CheckCircle2,  color: 'text-emerald-600 dark:text-emerald-400', bg: 'bg-emerald-50 dark:bg-emerald-950/50' },
  REQUISITION_REJECTED:      { label: 'Req Rejected',          icon: XCircle,       color: 'text-rose-600 dark:text-rose-400',       bg: 'bg-rose-50 dark:bg-rose-950/50' },
  APPROVED:                  { label: 'Approved',              icon: CheckCircle2,  color: 'text-emerald-600 dark:text-emerald-400', bg: 'bg-emerald-50 dark:bg-emerald-950/50' },
  REJECTED:                  { label: 'Rejected',              icon: XCircle,       color: 'text-rose-600 dark:text-rose-400',       bg: 'bg-rose-50 dark:bg-rose-950/50' },
  ALERT:                     { label: 'Alert',                 icon: AlertTriangle, color: 'text-amber-600 dark:text-amber-400',     bg: 'bg-amber-50 dark:bg-amber-950/50' },
};

const DEFAULT_ACTION: ActionMeta = {
  label: 'Event',
  icon: Activity,
  color: 'text-primary-600 dark:text-primary-400',
  bg: 'bg-primary-50 dark:bg-primary-950/50',
};

/* ─── Helpers ────────────────────────────────────────────────── */
export function getActionMeta(action: string): ActionMeta {
  const key = action?.toUpperCase() || '';
  if (ACTION_META[key]) return ACTION_META[key];
  const formattedLabel = action
    ? action.replace(/_/g, ' ').toLowerCase().replace(/\b\w/g, (c) => c.toUpperCase())
    : DEFAULT_ACTION.label;
  return { ...DEFAULT_ACTION, label: formattedLabel };
}

export function isLoginAction(action: string): boolean {
  const key = action?.toUpperCase() || '';
  return key === 'LOGIN' || key === 'USER_LOGIN';
}

export function isFailedLoginAction(action: string): boolean {
  const key = action?.toUpperCase() || '';
  return key === 'LOGIN_FAILED' || key === 'FAILED_LOGIN' || key.includes('LOGIN_FAIL');
}

export function isHighRisk(action: string): boolean {
  const key = action?.toUpperCase() || '';
  return HIGH_RISK_ACTIONS.includes(key) || isFailedLoginAction(key);
}

export function isSameDay(a: Date, b: Date): boolean {
  return (
    a.getFullYear() === b.getFullYear() &&
    a.getMonth() === b.getMonth() &&
    a.getDate() === b.getDate()
  );
}

export function dayKey(d: Date): string {
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}

export function formatTimestamp(iso: string, locale: string = 'en-LK'): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return '—';
  const options: Intl.DateTimeFormatOptions = {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    hour12: true,
  };
  try {
    return new Intl.DateTimeFormat(locale, options).format(date);
  } catch {
    return date.toLocaleString('en-LK', options);
  }
}

export function timeAgo(iso: string): string {
  const s = Math.floor((Date.now() - new Date(iso).getTime()) / 1000);
  if (s < 60) return `${s}s ago`;
  if (s < 3600) return `${Math.floor(s / 60)}m ago`;
  if (s < 86400) return `${Math.floor(s / 3600)}h ago`;
  return `${Math.floor(s / 86400)}d ago`;
}

