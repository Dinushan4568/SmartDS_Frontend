'use client';

import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from 'react';
import {
  DEFAULT_LANGUAGE,
  LANGUAGE_LOCALE_MAP,
  LANGUAGE_STORAGE_KEY,
  formatCurrencyForLanguage,
  formatDateForLanguage,
  formatDateTimeForLanguage,
  formatNumberForLanguage,
  formatRelativeTimeForLanguage,
  formatTimeForLanguage,
  isValidLanguage,
  localizeFieldForLanguage,
  translateApiMessageForLanguage,
  translateKey,
  translateSystemNotification,
  getMissingTranslationKeys,
} from '@/lib/i18n';
import type {
  LanguageCode,
  LanguageContextValue,
  TranslateParams,
} from '@/lib/i18n/types';

export const LanguageContext = createContext<LanguageContextValue | null>(null);

export function LanguageProvider({ children }: { children: React.ReactNode }) {
  // Always start with DEFAULT_LANGUAGE ('en') for SSR and initial hydration pass
  // to avoid React hydration mismatches, then sync from localStorage on mount.
  const [language, setLanguageState] = useState<LanguageCode>(DEFAULT_LANGUAGE);

  useEffect(() => {
    try {
      const saved = window.localStorage.getItem(LANGUAGE_STORAGE_KEY);
      if (isValidLanguage(saved)) {
        setLanguageState(saved);
        document.documentElement.lang = saved;
      } else {
        document.documentElement.lang = DEFAULT_LANGUAGE;
      }
    } catch {
      // Ignore storage access errors in restricted browsing modes
    }

    const handleStorageChange = (event: StorageEvent) => {
      if (event.key === LANGUAGE_STORAGE_KEY && isValidLanguage(event.newValue)) {
        setLanguageState(event.newValue);
        document.documentElement.lang = event.newValue;
      }
    };

    window.addEventListener('storage', handleStorageChange);
    return () => window.removeEventListener('storage', handleStorageChange);
  }, []);

  useEffect(() => {
    if (typeof document !== 'undefined') {
      document.documentElement.lang = language;
      document.title = translateKey(language, 'nav.documentTitle');
    }
    if (
      typeof window !== 'undefined' &&
      process.env.NODE_ENV === 'development'
    ) {
      (window as unknown as Record<string, unknown>).__SMARTDS_I18N_AUDIT__ = {
        getLanguage: () => language,
        getMissingKeys: getMissingTranslationKeys,
      };
    }
  }, [language]);

  const setLanguage = useCallback((nextLang: LanguageCode) => {
    if (!isValidLanguage(nextLang)) return;
    setLanguageState(nextLang);
    try {
      window.localStorage.setItem(LANGUAGE_STORAGE_KEY, nextLang);
    } catch {
      // Ignore storage quota/access errors
    }
    if (typeof document !== 'undefined') {
      document.documentElement.lang = nextLang;
    }
  }, []);

  const locale = LANGUAGE_LOCALE_MAP[language];

  const t = useCallback(
    (key: string, params?: TranslateParams, fallback?: string) =>
      translateKey(language, key, params, fallback),
    [language]
  );

  const formatDate = useCallback(
    (
      value: string | number | Date | null | undefined,
      options?: Intl.DateTimeFormatOptions
    ) => formatDateForLanguage(value, language, options),
    [language]
  );

  const formatTime = useCallback(
    (
      value: string | number | Date | null | undefined,
      options?: Intl.DateTimeFormatOptions
    ) => formatTimeForLanguage(value, language, options),
    [language]
  );

  const formatDateTime = useCallback(
    (
      value: string | number | Date | null | undefined,
      options?: Intl.DateTimeFormatOptions
    ) => formatDateTimeForLanguage(value, language, options),
    [language]
  );

  const formatNumber = useCallback(
    (
      value: number | string | null | undefined,
      options?: Intl.NumberFormatOptions
    ) => formatNumberForLanguage(value, language, options),
    [language]
  );

  const formatCurrency = useCallback(
    (
      value: number | string | null | undefined,
      options?: Intl.NumberFormatOptions
    ) => formatCurrencyForLanguage(value, language, options),
    [language]
  );

  const formatRelativeTime = useCallback(
    (value: string | number | Date | null | undefined) =>
      formatRelativeTimeForLanguage(value, language),
    [language]
  );

  const localizeField = useCallback(
    (
      enValue?: string | null,
      siValue?: string | null,
      taValue?: string | null
    ) => localizeFieldForLanguage(enValue, siValue, taValue, language),
    [language]
  );

  const translateNotification = useCallback(
    (title: string, message: string) =>
      translateSystemNotification(title, message, language),
    [language]
  );

  const translateApiMessage = useCallback(
    (message: string) => translateApiMessageForLanguage(message, language),
    [language]
  );

  const value = useMemo<LanguageContextValue>(
    () => ({
      language,
      locale,
      setLanguage,
      t,
      formatDate,
      formatTime,
      formatDateTime,
      formatNumber,
      formatCurrency,
      formatRelativeTime,
      localizeField,
      translateNotification,
      translateApiMessage,
    }),
    [
      language,
      locale,
      setLanguage,
      t,
      formatDate,
      formatTime,
      formatDateTime,
      formatNumber,
      formatCurrency,
      formatRelativeTime,
      localizeField,
      translateNotification,
      translateApiMessage,
    ]
  );

  return (
    <LanguageContext.Provider value={value}>
      {children}
    </LanguageContext.Provider>
  );
}

export function useLanguageContext(): LanguageContextValue {
  const ctx = useContext(LanguageContext);
  if (!ctx) {
    throw new Error('useLanguage must be used within a LanguageProvider.');
  }
  return ctx;
}
