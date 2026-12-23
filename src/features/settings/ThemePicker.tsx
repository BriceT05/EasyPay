import { useState } from 'react';
import { SegmentedControl } from '../../components/ui/SegmentedControl';
import { useI18n } from '../../i18n/I18nProvider';
import { getThemePreference, setThemePreference, themePreferences } from '../../lib/theme';

export function ThemePicker() {
  const { theme } = useI18n().messages.settings;
  const [preference, setPreference] = useState(getThemePreference);

  return (
    <SegmentedControl
      label={theme.label}
      options={themePreferences.map((value) => ({ value, label: theme[value] }))}
      value={preference}
      onChange={(value, event) => {
        setPreference(value);
        // Au clavier, « detail » vaut 0 : le changement est immédiat (DESIGN_SYSTEM §5).
        setThemePreference(
          value,
          event.detail > 0 ? { x: event.clientX, y: event.clientY } : undefined,
        );
      }}
    />
  );
}
