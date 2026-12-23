// @vitest-environment node
import { describe, expect, test } from 'vitest';
import { formatMoney } from './format';

/** Remplace les espaces insécables d'Intl par des espaces simples. */
const plain = (text: string | undefined) => text?.replace(/[\u00a0\u202f]/g, ' ');

describe('formatMoney', () => {
  test.each([
    [9_500n, 'XOF', 'fr-FR', '9 500 F CFA'],
    [1_299n, 'EUR', 'fr-FR', '12,99 €'],
    [1_299n, 'EUR', 'en-US', '€12.99'],
    [1_000n, 'EUR', 'fr-FR', '10,00 €'],
    [5n, 'EUR', 'fr-FR', '0,05 €'],
    [1_234_567n, 'USD', 'en-US', '$12,345.67'],
  ])('%s unités mineures en %s (%s) → %s', (amountMinor, currency, locale, expected) => {
    expect(plain(formatMoney(amountMinor, currency, locale))).toBe(expected);
  });

  test('utilise les trois décimales du dinar koweïtien (FR-23.2)', () => {
    expect(formatMoney(1_500n, 'KWD', 'en-US')).toContain('1.500');
  });

  test('les décimales viennent de notre table, même si Intl en propose d’autres', () => {
    // Pour Intl, l'ariary, la livre libanaise et le dinar irakien n'ont aucune décimale.
    expect(formatMoney(12_345n, 'LBP', 'en-US')).toContain('123.45');
    expect(formatMoney(12_345n, 'IQD', 'en-US')).toContain('12.345');
  });

  test('un grand montant n’est pas déformé par un nombre flottant', () => {
    expect(formatMoney(9_007_199_254_740_993n, 'USD', 'en-US')).toBe('$90,071,992,547,409.93');
  });

  test('une devise absente de la table n’est pas formatée (FR-23.3)', () => {
    expect(formatMoney(100n, 'ZZZ', 'fr-FR')).toBeUndefined();
  });
});
