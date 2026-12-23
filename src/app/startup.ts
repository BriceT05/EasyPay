import { settingsRepository, subscriptionRepository } from '../data';
import { civilDateOf } from '../domain/billing/renewal';
import { followSystemTheme, getThemePreference, setThemePreference } from '../lib/theme';

/** La base fait foi ; localStorage n'en est que la copie lue avant le premier rendu (D-05). */
async function restoreTheme() {
  const initial = getThemePreference();
  const stored = await settingsRepository.getTheme();
  // Un choix fait pendant la lecture est plus récent que la valeur lue.
  if (stored && stored !== initial && getThemePreference() === initial) setThemePreference(stored);
}

/** N'attend rien avant l'affichage : une base lente ou indisponible ne bloque pas l'application. */
export function startApplication() {
  followSystemTheme();
  const reportFailure = (error: unknown) => {
    console.warn('Lecture des données locales impossible.', error);
  };
  restoreTheme().catch(reportFailure);
  subscriptionRepository.advanceRenewals(civilDateOf(new Date())).catch(reportFailure);
}
