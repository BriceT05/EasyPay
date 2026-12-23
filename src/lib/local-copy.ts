/* Copies du thème et de la langue, et d'eux seuls, lues avant le premier rendu.
   IndexedDB fait foi : src/app/startup.ts les corrige en cas d'écart (D-05, point 5). */
const PREFIX = 'subscription-tracker:';

type CopyName = 'theme' | 'language';

export function readLocalCopy(name: CopyName): string | null {
  try {
    return localStorage.getItem(PREFIX + name);
  } catch {
    return null;
  }
}

export function writeLocalCopy(name: CopyName, value: string) {
  try {
    localStorage.setItem(PREFIX + name, value);
  } catch {
    // Stockage refusé par le navigateur : le choix vaut pour la session.
  }
}

export function removeLocalCopy(name: CopyName) {
  try {
    localStorage.removeItem(PREFIX + name);
  } catch {
    // Stockage refusé par le navigateur : il n'y a rien à effacer.
  }
}
