import { LanguageCode, TranslateParams } from '../types';
import { en } from './en';
import { si } from './si';
import { ta } from './ta';

type DictionaryTree = Record<string, Record<string, unknown>>;

export const translations: Record<LanguageCode, DictionaryTree> = {
  en: en as unknown as DictionaryTree,
  si: si as unknown as DictionaryTree,
  ta: ta as unknown as DictionaryTree,
};

/**
 * Runtime missing-key detection registry for development & QA audits.
 */
const missingKeysRegistry = new Set<string>();

function recordMissingKey(language: LanguageCode, key: string) {
  const entry = `${language}:${key}`;
  if (missingKeysRegistry.has(entry)) return;
  missingKeysRegistry.add(entry);
  if (process.env.NODE_ENV === 'development') {
    console.warn(`[SmartDS i18n] Missing translation key "${key}" for language "${language}".`);
  }
}

export function getMissingTranslationKeys(): string[] {
  return Array.from(missingKeysRegistry).sort();
}

export function clearMissingTranslationKeys(): void {
  missingKeysRegistry.clear();
}

function resolveKey(dict: DictionaryTree, key: string): string | undefined {
  const firstDot = key.indexOf('.');
  if (firstDot === -1) {
    return undefined;
  }

  const namespace = key.slice(0, firstDot);
  const rest = key.slice(firstDot + 1);
  const nsDict = dict[namespace];
  if (!nsDict) {
    return undefined;
  }

  // Direct match for flat keys such as 'status.ACTIVE' or 'group.coreAdmin'
  const direct = nsDict[rest];
  if (typeof direct === 'string') {
    return direct;
  }

  // Nested traversal fallback
  const parts = rest.split('.');
  let current: unknown = nsDict;
  for (const part of parts) {
    if (current && typeof current === 'object' && part in (current as Record<string, unknown>)) {
      current = (current as Record<string, unknown>)[part];
    } else {
      return undefined;
    }
  }

  return typeof current === 'string' ? current : undefined;
}

function interpolate(template: string, params?: TranslateParams): string {
  if (!params) return template;
  return template.replace(/\{\{?(\w+)\}?\}/g, (match, token: string) => {
    const value = params[token];
    if (value === undefined || value === null) return match;
    return String(value);
  });
}

export function translateKey(
  language: LanguageCode,
  key: string,
  params?: TranslateParams,
  fallback?: string
): string {
  const activeDict = translations[language] ?? translations.en;
  const activeValue = resolveKey(activeDict, key);

  if (activeValue !== undefined) {
    return interpolate(activeValue, params);
  }

  // Only flag as missing if no explicit dynamic fallback was supplied
  if (fallback === undefined) {
    recordMissingKey(language, key);
  }

  const englishFallback =
    language !== 'en' ? resolveKey(translations.en, key) : undefined;
  const resolved = englishFallback ?? fallback ?? key;

  return interpolate(resolved, params);
}

export { en, si, ta };
