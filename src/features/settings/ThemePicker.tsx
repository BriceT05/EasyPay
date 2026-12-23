import { useSyncExternalStore } from 'react';
import { SegmentedControl } from '../../components/ui/SegmentedControl';
import { settingsRepository } from '../../data';
import { themePreferences } from '../../domain/settings/theme';
import { useI18n } from '../../i18n/I18nProvider';
import {
  getThemePreference,
  setThemePreference,
  subscribeToThemePreference,
} from '../../lib/theme';

export function ThemePicker() {
  const { theme } = useI18n().messages.settings;
  const preference = useSyncExternalStore(subscribeToThemePreference, getThemePreference);

  return (
    <SegmentedControl
      label={theme.label}
      options={themePreferences.map((value) => ({ value, label: theme[value] }))}
      value={preference}
      onChange={(value, event) => {
        // Au clavier, « detail » vaut 0 : le changement est immédiat (DESIGN_SYSTEM §5).
        setThemePreference(
          value,
          event.detail > 0 ? { x: event.clientX, y: event.clientY } : undefined,
        );
        settingsRepository.setTheme(value).catch((error: unknown) => {
          // Le choix reste dans la copie de localStorage ou, à défaut, vaut pour la session.
          console.warn('Enregistrement du thème impossible.', error);
        });
      }}
    />
  );
}
