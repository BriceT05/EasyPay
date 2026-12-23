import {
  createContext,
  type ReactNode,
  useContext,
  useLayoutEffect,
  useMemo,
  useSyncExternalStore,
} from 'react';
import { en } from './en';
import { fr, type Messages } from './fr';
import { getLanguagePreference, subscribeToLanguagePreference } from './language-preference';
import { detectLanguage, type Language, resolveLocale } from './locale';

type I18n = {
  language: Language;
  /** Format régional des dates, nombres et montants, par exemple « fr-SN ». */
  locale: string;
  messages: Messages;
};

const catalogs: Record<Language, Messages> = { fr, en };
const I18nContext = createContext<I18n | null>(null);

type I18nProviderProps = {
  /** Langues préférées du navigateur, par ordre de préférence. */
  preferences: readonly string[];
  children: ReactNode;
};

export function I18nProvider({ preferences, children }: I18nProviderProps) {
  const chosen = useSyncExternalStore(subscribeToLanguagePreference, getLanguagePreference);
  const language = chosen ?? detectLanguage(preferences);
  const locale = resolveLocale(language, preferences);
  const value = useMemo(
    () => ({ language, locale, messages: catalogs[language] }),
    [language, locale],
  );

  useLayoutEffect(() => {
    document.documentElement.lang = language;
  }, [language]);

  return <I18nContext value={value}>{children}</I18nContext>;
}

export function useI18n(): I18n {
  const value = useContext(I18nContext);
  if (!value) throw new Error('useI18n doit être utilisé dans I18nProvider.');
  return value;
}
