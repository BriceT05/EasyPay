// @vitest-environment node
import { describe, expect, test } from 'vitest';
import { parseAmount } from './parse';

describe('prix saisi (FR-10.4, FR-10.6)', () => {
  test.each([
    ['5000', 'XOF', 5_000],
    ['5 000', 'XOF', 5_000],
    ['5\u202f000', 'XOF', 5_000],
    ['12,99', 'EUR', 1_299],
    ['12.99', 'EUR', 1_299],
    [' 12,5 ', 'EUR', 1_250],
    ['12', 'EUR', 1_200],
    ['0,05', 'EUR', 5],
    ['1,234', 'KWD', 1_234],
    // En flottants, 1,15 × 100 donnerait 114,99999999999999.
    ['1,15', 'EUR', 115],
  ])('« %s » en %s → %i unités mineures', (text, currency, amountMinor) => {
    expect(parseAmount(text, currency)).toEqual({ amountMinor });
  });

  test.each([
    ['', 'EUR', 'invalid'],
    ['abc', 'EUR', 'invalid'],
    ['-5', 'EUR', 'invalid'],
    ['1e3', 'EUR', 'invalid'],
    ['5,', 'EUR', 'invalid'],
    [',5', 'EUR', 'invalid'],
    ['1.234,56', 'EUR', 'invalid'],
    ['1 2', 'EUR', 'invalid'],
    ['0', 'XOF', 'notPositive'],
    ['0,00', 'EUR', 'notPositive'],
    ['12,50', 'XOF', 'tooManyDecimals'],
    ['1,234', 'EUR', 'tooManyDecimals'],
    ['99999999999999999', 'XOF', 'tooLarge'],
    ['5', 'ZZZ', 'unknownCurrency'],
  ])('« %s » en %s est refusé : %s', (text, currency, error) => {
    expect(parseAmount(text, currency)).toEqual({ error });
  });
});
