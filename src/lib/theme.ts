import { type ThemePreference, themePreferences } from '../domain/settings/theme';
import { readLocalCopy, removeLocalCopy, writeLocalCopy } from './local-copy';
import { easing, prefersReducedMotion } from './motion';

/** Position du pointeur, d'où le nouveau thème se révèle. */
type Origin = { x: number; y: number };

let preference = readStoredPreference();
const listeners = new Set<() => void>();

function readStoredPreference(): ThemePreference {
  // Même clé que le script de index.html, qui applique le thème avant le premier rendu.
  const stored = readLocalCopy('theme');
  return themePreferences.find((candidate) => candidate === stored) ?? 'system';
}

const systemPrefersDark = () => matchMedia('(prefers-color-scheme: dark)');

function applyTheme(origin?: Origin) {
  const root = document.documentElement;
  const theme =
    preference === 'system' ? (systemPrefersDark().matches ? 'dark' : 'light') : preference;
  if (root.dataset.theme === theme) return;

  const update = () => {
    root.dataset.theme = theme;
    // Barre du système autour de l'application, surtout une fois installée.
    document
      .querySelector('meta[name="theme-color"]')
      ?.setAttribute('content', getComputedStyle(root).getPropertyValue('--color-bg').trim());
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
  writeLocalCopy('theme', next);
  applyTheme(origin);
  for (const listener of listeners) listener();
}

/** Revient au réglage par défaut et efface la copie locale (FR-62). */
export function resetThemePreference() {
  preference = 'system';
  removeLocalCopy('theme');
  applyTheme();
  for (const listener of listeners) listener();
}

/** Suit les changements de l'appareil tant que la préférence est « system ». */
export function followSystemTheme() {
  systemPrefersDark().addEventListener('change', () => applyTheme());
}
