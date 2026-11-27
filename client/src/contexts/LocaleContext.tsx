import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';
import { dictionaries, localeNames, type Locale } from '../i18n/translations';

interface LocaleContextValue {
  locale: Locale;
  setLocale: (locale: Locale) => void;
  t: (key: string, fallback?: string) => string;
  languages: { code: Locale; name: string }[];
}

const LocaleContext = createContext<LocaleContextValue | null>(null);

export function LocaleProvider({ children }: { children: ReactNode }) {
  const [locale, setLocaleState] = useState<Locale>(() => {
    const saved = localStorage.getItem('aurelia_locale');
    return saved === 'uz' || saved === 'ru' || saved === 'en' ? saved : 'en';
  });

  useEffect(() => {
    document.documentElement.lang = locale;
    localStorage.setItem('aurelia_locale', locale);
  }, [locale]);

  const setLocale = useCallback((next: Locale) => setLocaleState(next), []);
  const t = useCallback(
    (key: string, fallback?: string) => dictionaries[locale][key] || dictionaries.en[key] || fallback || key,
    [locale]
  );

  const value = useMemo<LocaleContextValue>(() => ({
    locale,
    setLocale,
    t,
    languages: (Object.keys(localeNames) as Locale[]).map((code) => ({ code, name: localeNames[code] })),
  }), [locale, setLocale, t]);

  return <LocaleContext.Provider value={value}>{children}</LocaleContext.Provider>;
}

export function useLocale() {
  const ctx = useContext(LocaleContext);
  if (!ctx) throw new Error('useLocale must be used inside LocaleProvider');
  return ctx;
}
