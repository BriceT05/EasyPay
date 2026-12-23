import { type Language, languageSchema } from '../domain/settings/language';
import { readLocalCopy, removeLocalCopy, writeLocalCopy } from '../lib/local-copy';

/** Langue choisie dans les Paramètres. Sans choix, celle du navigateur s'applique (D-05). */
let preference: Language | undefined = languageSchema.safeParse(readLocalCopy('language')).data;
const listeners = new Set<() => void>();

function update(next: Language | undefined) {
  preference = next;
  for (const listener of listeners) listener();
}

export const getLanguagePreference = () => preference;

export function subscribeToLanguagePreference(listener: () => void) {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

export function setLanguagePreference(next: Language) {
  writeLocalCopy('language', next);
  update(next);
}

/** Revient à la langue du navigateur et efface la copie locale (FR-62). */
export function resetLanguagePreference() {
  removeLocalCopy('language');
  update(undefined);
}
