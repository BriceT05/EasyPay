import { type RefObject, useLayoutEffect, useRef } from 'react';
import { easing, prefersReducedMotion } from '../../lib/motion';

/**
 * Les lignes glissent vers leur nouvelle place après un tri, un filtre ou un changement.
 * Rien ne bouge pendant la saisie d'une recherche (DESIGN_SYSTEM §5).
 */
export function useListMotion(listRef: RefObject<HTMLUListElement | null>, query: string) {
  const previous = useRef<{ tops: Map<string, number>; query: string }>(null);

  useLayoutEffect(() => {
    const items = [...(listRef.current?.querySelectorAll<HTMLElement>('[data-id]') ?? [])];
    const tops = new Map(items.map((item) => [item.dataset.id ?? '', item.offsetTop]));
    const before = previous.current;
    previous.current = { tops, query };
    if (!before || before.query !== query || prefersReducedMotion()) return;

    for (const item of items) {
      const id = item.dataset.id ?? '';
      const oldTop = before.tops.get(id);
      if (oldTop === undefined) {
        item.animate(
          [
            { opacity: 0, transform: 'scale(0.98)' },
            { opacity: 1, transform: 'none' },
          ],
          { duration: 260, easing: easing('out') },
        );
      } else if (oldTop !== item.offsetTop) {
        item.animate(
          [{ transform: `translateY(${oldTop - item.offsetTop}px)` }, { transform: 'none' }],
          { duration: 320, easing: easing('out') },
        );
      }
    }
  });
}
