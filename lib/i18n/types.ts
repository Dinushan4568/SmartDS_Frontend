export type LanguageCode = 'en' | 'si' | 'ta';

export type LocaleCode = 'en-LK' | 'si-LK' | 'ta-LK';

export interface LanguageOption {
  code: LanguageCode;
  locale: LocaleCode;
  nativeName: string;
  englishName: string;
  shortBadge: string;
}

export type TranslateParams = Record<string, string | number | null | undefined>;

export interface LocalizedNotification {
  title: string;
  message: string;
}

export interface LanguageContextValue {
  language: LanguageCode;
  locale: LocaleCode;
  setLanguage: (lang: LanguageCode) => void;
  t: (key: string, params?: TranslateParams, fallback?: string) => string;
  formatDate: (
    value: string | number | Date | null | undefined,
    options?: Intl.DateTimeFormatOptions
  ) => string;
  formatTime: (
    value: string | number | Date | null | undefined,
    options?: Intl.DateTimeFormatOptions
  ) => string;
  formatDateTime: (
    value: string | number | Date | null | undefined,
    options?: Intl.DateTimeFormatOptions
  ) => string;
  formatNumber: (
    value: number | string | null | undefined,
    options?: Intl.NumberFormatOptions
  ) => string;
  formatCurrency: (
    value: number | string | null | undefined,
    options?: Intl.NumberFormatOptions
  ) => string;
  formatRelativeTime: (
    value: string | number | Date | null | undefined
  ) => string;
  localizeField: (
    enValue?: string | null,
    siValue?: string | null,
    taValue?: string | null
  ) => string;
  translateNotification: (title: string, message: string) => LocalizedNotification;
  translateApiMessage: (message: string) => string;
}
