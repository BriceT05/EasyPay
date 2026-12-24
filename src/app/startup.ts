import { settingsRepository, subscriptionRepository } from '../data';
import { civilDateOf } from '../domain/billing/renewal';
import { getLanguagePreference, setLanguagePreference } from '../i18n/language-preference';
import { focusClickedButtons, revealTabbedElements } from '../lib/focus';
import { followSystemTheme, getThemePreference, setThemePreference } from '../lib/theme';

/** La base fait foi ; localStorage n'en est que la copie lue avant le premier rendu (D-05). */
async function restore<Value>(
  readStored: () => Promise<Value | undefined>,
  getCurrent: () => Value | undefined,
  setCurrent: (value: Value) => void,
) {
  const initial = getCurrent();
  const stored = await readStored();
  // Un choix fait pendant la lecture est plus récent que la valeur lue.
  if (stored && stored !== initial && getCurrent() === initial) setCurrent(stored);
}

/** N'attend rien avant l'affichage : une base lente ou indisponible ne bloque pas l'application. */
export function startApplication() {
  followSystemTheme();
  focusClickedButtons();
  revealTabbedElements();
  const reportFailure = (error: unknown) => {
    console.warn('Lecture des données locales impossible.', error);
  };
  const { getTheme, getLanguage } = settingsRepository;
  restore(getTheme, getThemePreference, setThemePreference).catch(reportFailure);
  restore(getLanguage, getLanguagePreference, setLanguagePreference).catch(reportFailure);
  subscriptionRepository.advanceRenewals(civilDateOf(new Date())).catch(reportFailure);
}
