export const PAGE_TITLE_ID = 'page-title';

/** Point de repli quand l'élément qui avait le focus a disparu. */
export function focusPageTitle() {
  document.getElementById(PAGE_TITLE_ID)?.focus({ preventScroll: true });
}
