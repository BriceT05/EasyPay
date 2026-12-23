// @vitest-environment node
import { describe, expect, test } from 'vitest';
import { add, compare, fraction, roundHalfEven } from './fraction';

describe('fractions exactes', () => {
  test('un tiers additionné trois fois donne exactement un', () => {
    const third = fraction(1n, 3n);

    expect(add(add(third, third), third)).toEqual(fraction(1n));
  });

  test('la fraction est simplifiée', () => {
    expect(fraction(52_000n, 12n)).toEqual({ numerator: 13_000n, denominator: 3n });
  });

  test('un dénominateur nul ou négatif est refusé', () => {
    expect(() => fraction(1n, 0n)).toThrow(RangeError);
    expect(() => fraction(1n, -2n)).toThrow(RangeError);
  });
});

describe('arrondi Half Even (D-08)', () => {
  test.each([
    [5n, 2n, 2n],
    [3n, 2n, 2n],
    [7n, 2n, 4n],
    [1n, 2n, 0n],
    [13_000n, 3n, 4_333n],
    [5_000n, 3n, 1_667n],
    [6n, 1n, 6n],
    [0n, 1n, 0n],
    [-5n, 2n, -2n],
    [-7n, 2n, -4n],
    [-5n, 3n, -2n],
  ])('%s/%s → %s', (numerator, denominator, expected) => {
    expect(roundHalfEven(fraction(numerator, denominator))).toBe(expected);
  });

  test('reste exact au-delà de la précision des nombres flottants', () => {
    expect(roundHalfEven(fraction(90_071_992_547_409_935n, 10n))).toBe(9_007_199_254_740_994n);
  });
});

test('compare deux fractions sans les arrondir', () => {
  expect(compare(fraction(1n, 3n), fraction(333n, 1000n))).toBe(1);
  expect(compare(fraction(1n, 3n), fraction(2n, 6n))).toBe(0);
  expect(compare(fraction(-1n, 3n), fraction(0n))).toBe(-1);
});
