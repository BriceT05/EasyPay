import { SegmentedControl } from '../../components/ui/SegmentedControl';
import { settingsRepository } from '../../data';
import { useI18n } from '../../i18n/I18nProvider';
import { setLanguagePreference } from '../../i18n/language-preference';

// Chaque langue porte son propre nom, pour être reconnue par ceux qui ne lisent pas l'autre.
const options = [
  { value: 'fr', label: 'Français', lang: 'fr' },
  { value: 'en', label: 'English', lang: 'en' },
] as const;

export function LanguagePicker() {
  const { language, messages } = useI18n();

  return (
    <SegmentedControl
      label={messages.settings.language}
      options={options}
      value={language}
      onChange={(next) => {
        setLanguagePreference(next);
        settingsRepository.setLanguage(next).catch((error: unknown) => {
          // Le choix reste dans la copie de localStorage ou, à défaut, vaut pour la session.
          console.warn('Enregistrement de la langue impossible.', error);
        });
      }}
    />
  );
}
