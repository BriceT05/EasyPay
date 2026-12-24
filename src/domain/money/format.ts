import { decimalsOf } from './currencies';

/** Créer un format coûte bien plus cher que l'utiliser : une longue liste les réutilise (NFR-02). */
const formats = new Map<string, Intl.NumberFormat>();

function currencyFormat(locale: string, currency: string, decimals: number) {
  const key = `${locale} ${currency}`;
  let format = formats.get(key);
  if (!format) {
    format = new Intl.NumberFormat(locale, {
      style: 'currency',
      currency,
      minimumFractionDigits: decimals,
      maximumFractionDigits: decimals,
    });
    formats.set(key, format);
  }
  return format;
}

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
  return currencyFormat(locale, currency, decimals).format(exact);
}
