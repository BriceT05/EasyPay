import { type Language, languages } from '../domain/settings/language';

export type { Language };

const defaultLocales: Record<Language, string> = { fr: 'fr-FR', en: 'en-US' };

function parseLocale(tag: string): Intl.Locale | undefined {
  try {
    return new Intl.Locale(tag);
  } catch {
    return undefined;
  }
}

/** Première langue prise en charge dans les préférences du navigateur, sinon l'anglais (D-05). */
export function detectLanguage(preferences: readonly string[]): Language {
  for (const tag of preferences) {
    const language = languages.find((candidate) => candidate === parseLocale(tag)?.language);
    if (language) return language;
  }
  return 'en';
}

/** Variante régionale déclarée par le navigateur pour cette langue, sinon fr-FR ou en-US (D-05). */
export function resolveLocale(language: Language, preferences: readonly string[]): string {
  for (const tag of preferences) {
    const locale = parseLocale(tag);
    if (locale?.language === language && locale.region) return locale.toString();
  }
  return defaultLocales[language];
}
