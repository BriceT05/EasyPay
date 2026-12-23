// @vitest-environment node
import { describe, expect, test } from 'vitest';
import { currencies, decimalsOf, selectableCurrencies } from './currencies';

describe('table ISO 4217', () => {
  test.each([
    ['XOF', 0],
    ['XAF', 0],
    ['JPY', 0],
    ['EUR', 2],
    ['USD', 2],
    ['MRU', 2],
    ['KWD', 3],
    ['TND', 3],
  ])('%s a %i décimale(s) (FR-23.2)', (code, decimals) => {
    expect(decimalsOf(code)).toBe(decimals);
  });

  test.each(['ZZZ', '', 'eur', 'toString', '__proto__'])(
    'aucune décimale n’est supposée pour « %s »',
    (code) => {
      expect(decimalsOf(code)).toBeUndefined();
    },
  );

  test.each([
    ['métal précieux', 'XAU'],
    ['unité de compte', 'XDR'],
    ['unité de compte', 'XAD'],
    ['unité de fonds', 'CHE'],
    ['code de test', 'XTS'],
    ['ancienne monnaie', 'FRF'],
    ['ancienne monnaie', 'HRK'],
  ])('exclut : %s (%s)', (_, code) => {
    expect(currencies).not.toHaveProperty(code);
  });

  test('une devise retirée reste lisible mais n’est plus proposée (FR-10.7, FR-23.4)', () => {
    const table = { AAA: { decimals: 2 }, BBB: { decimals: 0, retired: true } } as const;

    expect(selectableCurrencies(table)).toEqual(['AAA']);
    expect(decimalsOf('BBB', table)).toBe(0);
  });
});
