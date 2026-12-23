import { decimalsOf } from '../money/currencies';
import { add, type Fraction, fraction, roundHalfEven } from '../money/fraction';

export type BillingUnit = 'day' | 'week' | 'month' | 'year';
export type BillingCycle = { unit: BillingUnit; interval: number };
export type Charge = { amountMinor: number; currency: string; billingCycle: BillingCycle };
export type CurrencyTotal = { currency: string; monthly: bigint; annual: bigint };

/** Facturations par an pour un intervalle de 1 : convention de REQUIREMENTS.md §3.1. */
const billingsPerYear: Record<BillingUnit, bigint> = { day: 365n, week: 52n, month: 12n, year: 1n };

const perMonth = ({ numerator, denominator }: Fraction) => fraction(numerator, denominator * 12n);

export function annualCost({ amountMinor, billingCycle }: Charge): Fraction {
  return fraction(
    BigInt(amountMinor) * billingsPerYear[billingCycle.unit],
    BigInt(billingCycle.interval),
  );
}

export function monthlyCost(charge: Charge): Fraction {
  return perMonth(annualCost(charge));
}

/**
 * Un total par devise, sur les valeurs exactes, arrondi une seule fois (D-08).
 * L'appelant choisit les abonnements à compter. Une devise absente de la table est ignorée.
 */
export function totalsByCurrency(charges: readonly Charge[]): CurrencyTotal[] {
  const annualTotals = new Map<string, Fraction>();
  for (const charge of charges) {
    const { currency } = charge;
    if (decimalsOf(currency) === undefined) continue;
    annualTotals.set(currency, add(annualTotals.get(currency) ?? fraction(0n), annualCost(charge)));
  }
  return [...annualTotals].map(([currency, annual]) => ({
    currency,
    monthly: roundHalfEven(perMonth(annual)),
    annual: roundHalfEven(annual),
  }));
}
