import { decimalsOf } from './currencies';

export type AmountError =
  'invalid' | 'notPositive' | 'tooLarge' | 'tooManyDecimals' | 'unknownCurrency';

/* Chiffres d'un seul tenant ou groupés par trois avec des espaces, puis une virgule ou un point.
   « 1.234,56 » est refusé plutôt que deviné : le point serait un séparateur ambigu. */
const AMOUNT = /^(\d+|\d{1,3}(?:\s\d{3})+)(?:[.,](\d+))?$/;

/** Prix prêt à être modifié dans un champ ; vide si la devise est absente de la table. */
export function amountToText(amountMinor: number, currency: string, separator: string): string {
  const decimals = decimalsOf(currency);
  if (decimals === undefined) return '';
  const digits = String(amountMinor).padStart(decimals + 1, '0');
  if (decimals === 0) return digits;
  return `${digits.slice(0, -decimals)}${separator}${digits.slice(-decimals)}`;
}

/** Lit un prix saisi, sans passer par un nombre flottant (FR-10.6, D-08). */
export function parseAmount(
  text: string,
  currency: string,
): { amountMinor: number } | { error: AmountError } {
  const decimals = decimalsOf(currency);
  if (decimals === undefined) return { error: 'unknownCurrency' };

  const match = AMOUNT.exec(text.trim());
  if (!match) return { error: 'invalid' };
  const [, whole = '', fractional = ''] = match;
  if (fractional.length > decimals) return { error: 'tooManyDecimals' };

  const amountMinor = Number(whole.replace(/\s/g, '') + fractional.padEnd(decimals, '0'));
  if (amountMinor === 0) return { error: 'notPositive' };
  if (!Number.isSafeInteger(amountMinor)) return { error: 'tooLarge' };
  return { amountMinor };
}
