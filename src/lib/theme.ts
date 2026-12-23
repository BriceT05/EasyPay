import { type ThemePreference, themePreferences } from '../domain/settings/theme';
import { easing, prefersReducedMotion } from './motion';

/** Position du pointeur, d'où le nouveau thème se révèle. */
type Origin = { x: number; y: number };

/* Copie lue avant le premier rendu par le script de index.html, qui doit utiliser la même clé.
   IndexedDB fait foi : src/app/startup.ts corrige cette copie en cas d'écart (D-05, point 5). */
const STORAGE_PREFIX = 'subscription-tracker:';
const STORAGE_KEY = `${STORAGE_PREFIX}theme`;

let preference = readStoredPreference();
const listeners = new Set<() => void>();

function readStoredPreference(): ThemePreference {
  try {
    const stored = localStorage.getItem(STORAGE_KEY);
    return themePreferences.find((candidate) => candidate === stored) ?? 'system';
  } catch {
    return 'system';
  }
}

const systemPrefersDark = () => matchMedia('(prefers-color-scheme: dark)');

function applyTheme(origin?: Origin) {
  const root = document.documentElement;
  const theme =
    preference === 'system' ? (systemPrefersDark().matches ? 'dark' : 'light') : preference;
  if (root.dataset.theme === theme) return;

  const update = () => {
    root.dataset.theme = theme;
  };
  if (!origin || prefersReducedMotion() || !document.startViewTransition) {
    update();
    return;
  }

  const { x, y } = origin;
  const radius = Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y));
  const at = `at ${x}px ${y}px`;
  document.startViewTransition(update).ready.then(
    () =>
      root.animate(
        { clipPath: [`circle(0 ${at})`, `circle(${radius}px ${at})`] },
        {
          duration: 560,
          easing: easing('move'),
          pseudoElement: '::view-transition-new(root)',
        },
      ),
    () => {
      // Animation interrompue par un nouveau choix : le thème est déjà appliqué.
    },
  );
}

export const getThemePreference = () => preference;

export function subscribeToThemePreference(listener: () => void) {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

/** Sans origine, par exemple au clavier, le changement est immédiat. */
export function setThemePreference(next: ThemePreference, origin?: Origin) {
  preference = next;
  try {
    localStorage.setItem(STORAGE_KEY, next);
  } catch {
    // Stockage refusé par le navigateur : le choix vaut pour la session.
  }
  applyTheme(origin);
  for (const listener of listeners) listener();
}

/** Revient au réglage par défaut et efface toutes les copies gardées dans localStorage (FR-62). */
export function resetThemePreference() {
  preference = 'system';
  try {
    for (const key of Object.keys(localStorage)) {
      if (key.startsWith(STORAGE_PREFIX)) localStorage.removeItem(key);
    }
  } catch {
    // Stockage refusé par le navigateur : il n'y a rien à effacer.
  }
  applyTheme();
  for (const listener of listeners) listener();
}

/** Suit les changements de l'appareil tant que la préférence est « system ». */
export function followSystemTheme() {
  systemPrefersDark().addEventListener('change', () => applyTheme());
}
