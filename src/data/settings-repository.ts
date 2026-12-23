import { type ThemePreference, themePreferenceSchema } from '../domain/settings/theme';
import type { AppDatabase } from './database';

export interface SettingsRepository {
  getTheme(): Promise<ThemePreference | undefined>;
  setTheme(theme: ThemePreference): Promise<void>;
}

export function createSettingsRepository(db: AppDatabase): SettingsRepository {
  return {
    async getTheme() {
      const setting = await db.settings.get('theme');
      return themePreferenceSchema.safeParse(setting?.value).data;
    },
    async setTheme(theme) {
      await db.settings.put({ key: 'theme', value: theme });
    },
  };
}
