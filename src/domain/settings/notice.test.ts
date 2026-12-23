// @vitest-environment node
import { expect, test } from 'vitest';
import { isDueSoon } from './notice';

test.each([
  [0, true],
  [1, true],
  [2, true],
  [3, true],
  [4, false],
])(
  'avec un délai de 3 jours, une échéance dans %i jour(s) : signalée = %s (FR-40.2)',
  (days, expected) => {
    expect(isDueSoon(days, 3)).toBe(expected);
  },
);
