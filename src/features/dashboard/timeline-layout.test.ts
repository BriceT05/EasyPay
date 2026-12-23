// @vitest-environment node
import { expect, test } from 'vitest';
import { CAP_SIZE, layoutMarks, MARK_MIN_HEIGHT, PLOT_HEIGHT } from './timeline-layout';

const days = (...amounts: [daysLeft: number, amountMinor: bigint][]) =>
  amounts.map(([daysLeft, amountMinor]) => ({ daysLeft, amountMinor }));

test('le plus grand montant occupe toute la hauteur, les autres suivent leur racine carrée', () => {
  const marks = layoutMarks(days([0, 10_000n], [15, 2_500n], [29, 1n]), 900);
  expect(marks.map(({ position }) => position)).toEqual([0, 15 / 29, 1]);
  expect(marks.map(({ height }) => height)).toEqual([
    PLOT_HEIGHT,
    PLOT_HEIGHT / 2,
    MARK_MIN_HEIGHT,
  ]);
});

test.each([260, 900])('sur %i px, deux pastilles visibles ne se recouvrent jamais', (width) => {
  const everyDay = Array.from({ length: 30 }, (_, day): [number, bigint] => [day, 5_000n]);
  const marks = layoutMarks(days(...everyDay), width);
  const caps = marks.filter(({ hasCap }) => hasCap);
  expect(caps.length).toBeGreaterThan(5);
  for (const [index, a] of caps.entries()) {
    expect(a.height).toBeGreaterThanOrEqual(0);
    expect(a.height).toBeLessThanOrEqual(PLOT_HEIGHT);
    for (const b of caps.slice(index + 1)) {
      const isApart =
        Math.abs(a.position - b.position) * width >= CAP_SIZE ||
        Math.abs(a.height - b.height) >= CAP_SIZE;
      expect(isApart).toBe(true);
    }
  }
});
