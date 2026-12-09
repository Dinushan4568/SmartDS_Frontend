'use client';

import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import { AlertTriangle, CheckCircle2, Info, X, XCircle } from 'lucide-react';
import { useLanguage } from '@/hooks/useLanguage';

export type NotificationType = 'success' | 'error' | 'warning' | 'info';

export interface NotificationOptions {
  type: NotificationType;
  title: string;
  message: string;
  duration?: number;
}

export interface ConfirmationOptions {
  title: string;
  message: string;
  confirmLabel?: string;
  cancelLabel?: string;
  tone?: 'primary' | 'danger';
}

interface ToastItem extends NotificationOptions {
  id: number;
  duration: number;
}

interface NotificationContextValue {
  notify: (options: NotificationOptions) => void;
  confirm: (options: ConfirmationOptions) => Promise<boolean>;
}

const NotificationContext = createContext<NotificationContextValue | null>(null);

const toastStyles: Record<NotificationType, { border: string; icon: React.ReactNode }> = {
  success: {
    border: 'border-emerald-200 dark:border-emerald-800',
    icon: <CheckCircle2 className="h-5 w-5 text-emerald-600 dark:text-emerald-400" />,
  },
  error: {
    border: 'border-rose-200 dark:border-rose-800',
    icon: <XCircle className="h-5 w-5 text-rose-600 dark:text-rose-400" />,
  },
  warning: {
    border: 'border-amber-200 dark:border-amber-800',
    icon: <AlertTriangle className="h-5 w-5 text-amber-600 dark:text-amber-400" />,
  },
  info: {
    border: 'border-blue-200 dark:border-blue-800',
    icon: <Info className="h-5 w-5 text-blue-600 dark:text-blue-400" />,
  },
};

const toastBackgrounds: Record<NotificationType, string> = {
  success: 'bg-emerald-50 dark:bg-emerald-950/70',
  error: 'bg-rose-50 dark:bg-rose-950/70',
  warning: 'bg-amber-50 dark:bg-amber-950/70',
  info: 'bg-blue-50 dark:bg-blue-950/70',
};

function NotificationToast({
  toast,
  onDismiss,
}: {
  toast: ToastItem;
  onDismiss: (id: number) => void;
}) {
  const { t, translateApiMessage } = useLanguage();
  useEffect(() => {
    if (toast.duration <= 0) return;
    const timer = window.setTimeout(() => onDismiss(toast.id), toast.duration);
    return () => window.clearTimeout(timer);
  }, [onDismiss, toast.duration, toast.id]);

  return (
    <div
      role={toast.type === 'error' ? 'alert' : 'status'}
      className={`flex w-full items-start gap-3 rounded-xl border ${toastStyles[toast.type].border} ${toastBackgrounds[toast.type]} p-4 shadow-lg backdrop-blur`}
    >
      <span className="mt-0.5 shrink-0">{toastStyles[toast.type].icon}</span>
      <div className="min-w-0 flex-1">
        <p className="text-sm font-semibold text-slate-900 dark:text-slate-100">{toast.title}</p>
        <p className="mt-1 whitespace-pre-line text-sm leading-relaxed text-slate-600 dark:text-slate-300">
          {translateApiMessage(toast.message)}
        </p>
      </div>
      <button
        type="button"
        onClick={() => onDismiss(toast.id)}
        aria-label={t('common.dismissNotification')}
        className="shrink-0 rounded-md p-1 text-slate-400 transition hover:bg-black/5 hover:text-slate-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-500 dark:hover:bg-white/10 dark:hover:text-slate-200"
      >
        <X className="h-4 w-4" />
      </button>
    </div>
  );
}

function ConfirmationDialog({
  options,
  onResolve,
}: {
  options: ConfirmationOptions | null;
  onResolve: (confirmed: boolean) => void;
}) {
  const { t } = useLanguage();
  const dialogRef = useRef<HTMLDivElement>(null);
  const cancelButtonRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!options) return;
    const previousFocus = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    const focusTimer = window.setTimeout(() => cancelButtonRef.current?.focus(), 0);
    return () => {
      window.clearTimeout(focusTimer);
      previousFocus?.focus();
    };
  }, [options]);

  if (!options) return null;

  const handleKeyDown = (event: React.KeyboardEvent<HTMLDivElement>) => {
    if (event.key === 'Escape') {
      event.preventDefault();
      onResolve(false);
      return;
    }

    if (event.key !== 'Tab') return;
    const focusable = Array.from(
      event.currentTarget.querySelectorAll<HTMLElement>(
        'button:not(:disabled), [href], input:not(:disabled), select:not(:disabled), textarea:not(:disabled), [tabindex]:not([tabindex="-1"])'
      )
    );
    if (focusable.length === 0) {
      event.preventDefault();
      dialogRef.current?.focus();
      return;
    }

    const first = focusable[0];
    const last = focusable[focusable.length - 1];
    if (event.shiftKey && document.activeElement === first) {
      event.preventDefault();
      last.focus();
    } else if (!event.shiftKey && document.activeElement === last) {
      event.preventDefault();
      first.focus();
    }
  };

  const confirmButtonClass =
    options.tone === 'danger'
      ? 'bg-rose-600 text-white hover:bg-rose-700 focus-visible:ring-rose-500'
      : 'bg-primary-600 text-white hover:bg-primary-700 focus-visible:ring-primary-500';

  return (
    <div className="fixed inset-0 z-[80] flex items-center justify-center bg-slate-950/60 p-4 backdrop-blur-sm animate-in fade-in duration-150">
      <div
        ref={dialogRef}
        role="alertdialog"
        aria-modal="true"
        aria-labelledby="confirmation-title"
        aria-describedby="confirmation-message"
        tabIndex={-1}
        onKeyDown={handleKeyDown}
        className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-5 shadow-2xl dark:border-slate-800 dark:bg-slate-900 sm:p-6"
      >
        <h2 id="confirmation-title" className="text-base font-bold text-slate-900 dark:text-white">
          {options.title}
        </h2>
        <p id="confirmation-message" className="mt-2 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
          {options.message}
        </p>
        <div className="mt-6 flex justify-end gap-2">
          <button
            ref={cancelButtonRef}
            type="button"
            onClick={() => onResolve(false)}
            className="rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 transition hover:bg-slate-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-500 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800"
          >
            {options.cancelLabel || t('common.cancel')}
          </button>
          <button
            type="button"
            onClick={() => onResolve(true)}
            className={`rounded-xl px-4 py-2.5 text-sm font-semibold transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 dark:focus-visible:ring-offset-slate-900 ${confirmButtonClass}`}
          >
            {options.confirmLabel || t('common.confirm')}
          </button>
        </div>
      </div>
    </div>
  );
}

export function NotificationProvider({ children }: { children: React.ReactNode }) {
  const { t } = useLanguage();
  const [toasts, setToasts] = useState<ToastItem[]>([]);
  const [confirmation, setConfirmation] = useState<ConfirmationOptions | null>(null);
  const toastId = useRef(0);
  const confirmationResolver = useRef<((confirmed: boolean) => void) | null>(null);

  const notify = useCallback((options: NotificationOptions) => {
    const id = ++toastId.current;
    setToasts((current) => [
      ...current,
      { ...options, id, duration: options.duration ?? 5000 },
    ]);
  }, []);

  const dismissToast = useCallback((id: number) => {
    setToasts((current) => current.filter((toast) => toast.id !== id));
  }, []);

  const confirm = useCallback((options: ConfirmationOptions) => {
    return new Promise<boolean>((resolve) => {
      confirmationResolver.current?.(false);
      confirmationResolver.current = resolve;
      setConfirmation(options);
    });
  }, []);

  const resolveConfirmation = useCallback((confirmed: boolean) => {
    const resolve = confirmationResolver.current;
    confirmationResolver.current = null;
    setConfirmation(null);
    resolve?.(confirmed);
  }, []);

  const contextValue = useMemo(() => ({ notify, confirm }), [notify, confirm]);

  return (
    <NotificationContext.Provider value={contextValue}>
      {children}
      <div
        aria-label={t('common.notificationsLabel')}
        aria-live="polite"
        className="pointer-events-none fixed right-3 top-3 z-[70] flex w-[calc(100%-1.5rem)] max-w-sm flex-col gap-2 sm:right-5 sm:top-5"
      >
        {toasts.map((toast) => (
          <div key={toast.id} className="pointer-events-auto animate-in slide-in-from-top-2 fade-in duration-200">
            <NotificationToast toast={toast} onDismiss={dismissToast} />
          </div>
        ))}
      </div>
      <ConfirmationDialog options={confirmation} onResolve={resolveConfirmation} />
    </NotificationContext.Provider>
  );
}

export function useNotification() {
  const context = useContext(NotificationContext);
  if (!context) {
    throw new Error('useNotification must be used within a NotificationProvider.');
  }
  return context;
}
