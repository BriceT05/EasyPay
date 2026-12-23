import { liveQuery } from 'dexie';
import { type Language, languageSchema } from '../domain/settings/language';
import { DEFAULT_NOTICE_DAYS, type NoticeDays, noticeDaysSchema } from '../domain/settings/notice';
import { type ThemePreference, themePreferenceSchema } from '../domain/settings/theme';
import type { AppDatabase } from './database';

export interface SettingsRepository {
  getTheme(): Promise<ThemePreference | undefined>;
  setTheme(theme: ThemePreference): Promise<void>;
  /** Sans choix de l'utilisateur, la langue suit le navigateur. */
  getLanguage(): Promise<Language | undefined>;
  setLanguage(language: Language): Promise<void>;
  getNoticeDays(): Promise<NoticeDays>;
  setNoticeDays(days: NoticeDays): Promise<void>;
  observeNoticeDays(
    onDays: (days: NoticeDays) => void,
    onError: (error: unknown) => void,
  ): () => void;
}

export function createSettingsRepository(db: AppDatabase): SettingsRepository {
  const read = async (key: string) => (await db.settings.get(key))?.value;
  const write = async (key: string, value: unknown) => {
    await db.settings.put({ key, value });
  };
  const getNoticeDays = async () =>
    noticeDaysSchema.safeParse(await read('noticeDays')).data ?? DEFAULT_NOTICE_DAYS;

  return {
    getTheme: async () => themePreferenceSchema.safeParse(await read('theme')).data,
    setTheme: (theme) => write('theme', theme),
    getLanguage: async () => languageSchema.safeParse(await read('language')).data,
    setLanguage: (language) => write('language', language),
    getNoticeDays,
    setNoticeDays: (days) => write('noticeDays', days),
    observeNoticeDays(onDays, onError) {
      const subscription = liveQuery(getNoticeDays).subscribe(onDays, onError);
      return () => subscription.unsubscribe();
    },
  };
}
