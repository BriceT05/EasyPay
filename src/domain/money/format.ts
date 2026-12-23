import { decimalsOf } from './currencies';

/**
 * Met en forme un montant déjà arrondi à l'unité mineure, sans nouvel arrondi (D-08).
 * Renvoie « undefined » si la devise est absente de la table : ses décimales sont inconnues.
 */
export function formatMoney(
  amountMinor: bigint,
  currency: string,
  locale: string,
): string | undefined {
  const decimals = decimalsOf(currency);
  if (decimals === undefined) return undefined;

  // Intl reçoit l'écriture décimale exacte (« 1299E-2 »), jamais un nombre flottant.
  const exact = `${amountMinor}E-${decimals}` as Intl.StringNumericLiteral;
  return new Intl.NumberFormat(locale, {
    style: 'currency',
    currency,
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  }).format(exact);
}
