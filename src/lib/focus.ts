export const PAGE_TITLE_ID = 'page-title';

/** Point de repli quand l'élément qui avait le focus a disparu. */
export function focusPageTitle() {
  document.getElementById(PAGE_TITLE_ID)?.focus({ preventScroll: true });
}

/**
 * Safari ne donne pas le focus à un bouton cliqué : à la fermeture d'un panneau, il ne pourrait pas
 * revenir au bouton qui l'a ouvert.
 */
export function focusClickedButtons() {
  document.addEventListener(
    'click',
    ({ target }) => {
      const button = target instanceof Element ? target.closest('button') : null;
      if (button && document.activeElement !== button) button.focus({ preventScroll: true });
    },
    { capture: true },
  );
}

/** Firefox laisse sous la barre du bas un élément choisi avec Tab s'il dépasse un peu au-dessus. */
export function revealTabbedElements() {
  document.addEventListener('keyup', ({ key }) => {
    if (key === 'Tab') document.activeElement?.scrollIntoView({ block: 'nearest' });
  });
}
