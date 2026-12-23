import type { RenewalDay } from '../../domain/subscription/overview';

/** La ligne de temps montre aujourd'hui et les 29 jours suivants. */
export const LAST_DAY = 29;
export const CAP_SIZE = 34;
export const PLOT_HEIGHT = 108;
export const MARK_MIN_HEIGHT = 12;
const LEVEL = CAP_SIZE + 2;

export type Mark = {
  /** De 0 (aujourd'hui) à 1 (dernier jour). */
  position: number;
  height: number;
  /** Sans place libre, la pastille n'apparaît que si le jour est choisi. */
  hasCap: boolean;
};

/**
 * Hauteur selon la racine carrée du montant, pour qu'un petit prix reste visible.
 * Deux pastilles voisines sont décalées en hauteur pour ne pas se recouvrir.
 */
export function layoutMarks(
  days: readonly Pick<RenewalDay, 'daysLeft' | 'amountMinor'>[],
  width: number,
): Mark[] {
  const largest = Math.max(...days.map(({ amountMinor }) => Number(amountMinor)));
  const marks: Mark[] = [];
  for (const { daysLeft, amountMinor } of days) {
    const position = daysLeft / LAST_DAY;
    const ideal = Math.max(MARK_MIN_HEIGHT, PLOT_HEIGHT * Math.sqrt(Number(amountMinor) / largest));
    const neighbours = marks.filter(
      (mark) => mark.hasCap && (position - mark.position) * width < CAP_SIZE,
    );
    const height = [
      ideal,
      ...neighbours.flatMap((mark) => [mark.height + LEVEL, mark.height - LEVEL]),
    ]
      .filter((level) => level >= 0 && level <= PLOT_HEIGHT)
      .sort((a, b) => Math.abs(a - ideal) - Math.abs(b - ideal))
      .find((level) => neighbours.every((mark) => Math.abs(mark.height - level) >= CAP_SIZE));
    marks.push({ position, height: height ?? ideal, hasCap: height !== undefined });
  }
  return marks;
}
