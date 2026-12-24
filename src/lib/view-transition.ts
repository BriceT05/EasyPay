import type { MouseEvent } from 'react';
import { flushSync } from 'react-dom';
import { prefersReducedMotion } from './motion';

/**
 * Change de section avec un léger glissement (DESIGN_SYSTEM §5).
 * Renvoie « false » si le changement doit rester immédiat, par exemple au clavier.
 */
export function slideToSection(event: MouseEvent, back: boolean, navigate: () => void): boolean {
  const { button, detail, metaKey, ctrlKey, shiftKey, altKey } = event;
  // Un clic modifié ouvre un onglet : le navigateur s'en charge.
  if (button !== 0 || metaKey || ctrlKey || shiftKey || altKey) return false;
  // Firefox compte Entrée sur un lien comme un clic (detail = 1), mais sans type de pointeur.
  const isKeyboard = detail === 0 || (event.nativeEvent as PointerEvent).pointerType === '';
  if (isKeyboard || prefersReducedMotion() || !document.startViewTransition) return false;

  const root = document.documentElement;
  root.dataset.sliding = back ? 'back' : 'forward';
  const transition = document.startViewTransition(() => flushSync(navigate));
  const finish = () => {
    delete root.dataset.sliding;
  };
  // Une animation interrompue par la suivante est rejetée : la section est déjà affichée.
  transition.ready.catch(() => {});
  transition.finished.then(finish, finish);
  return true;
}
