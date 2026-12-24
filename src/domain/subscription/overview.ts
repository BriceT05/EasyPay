import { monthlyCost } from '../billing/cost';
import { advanceRenewal, type CivilDate, daysBetween, nextRenewal } from '../billing/renewal';
import { decimalsOf } from '../money/currencies';
import { add, compare, type Fraction, fraction, roundHalfEven } from '../money/fraction';
import { type Category, categories, type Status, type Subscription } from './schema';

/** Abonnements actifs et suivis : seuls à entrer dans les totaux et les échéances (REQUIREMENTS §1). */
export const countedSubscriptions = (subscriptions: readonly Subscription[]) =>
  subscriptions.filter(({ status, tracked }) => status === 'active' && tracked);

/** Compteurs par statut : tous les abonnements enregistrés, suivis ou non (FR-01). */
export function countByStatus(subscriptions: readonly Subscription[]) {
  const countOf = (status: Status) =>
    subscriptions.filter((subscription) => subscription.status === status).length;
  return {
    total: subscriptions.length,
    active: countOf('active'),
    paused: countOf('paused'),
    cancelled: countOf('cancelled'),
  };
}

const compareText = (a: string, b: string) => Number(a > b) - Number(a < b);

/** Devises connues, de la plus utilisée à la moins utilisée. */
export function currenciesByUse(subscriptions: readonly Subscription[]): string[] {
  const uses = new Map<string, number>();
  for (const { currency } of subscriptions) {
    if (decimalsOf(currency) !== undefined) uses.set(currency, (uses.get(currency) ?? 0) + 1);
  }
  return [...uses]
    .sort(([a, usesOfA], [b, usesOfB]) => usesOfB - usesOfA || compareText(a, b))
    .map(([currency]) => currency);
}

export type Renewal = { subscription: Subscription; date: CivilDate; daysLeft: number };

/** Prochaine échéance de chaque abonnement, par date puis par nom (FR-03). */
export function upcomingRenewals(
  counted: readonly Subscription[],
  today: CivilDate,
  locale: string,
  limit = 5,
): Renewal[] {
  const { compare: compareNames } = new Intl.Collator(locale);
  return counted
    .map((subscription) => {
      const date = advanceRenewal(subscription, today);
      return { subscription, date, daysLeft: daysBetween(today, date) };
    })
    .sort(
      (a, b) =>
        compareText(a.date, b.date) || compareNames(a.subscription.name, b.subscription.name),
    )
    .slice(0, limit);
}

export type RenewalDay = {
  date: CivilDate;
  daysLeft: number;
  subscriptions: Subscription[];
  /** Somme du jour. N'a de sens que si tous les abonnements ont la même devise. */
  amountMinor: bigint;
};

/** Toutes les échéances d'une période, bornes comprises, groupées par jour. */
export function renewalsByDay(
  counted: readonly Subscription[],
  from: CivilDate,
  to: CivilDate,
  locale: string,
): RenewalDay[] {
  const { compare: compareNames } = new Intl.Collator(locale);
  const days = new Map<CivilDate, Subscription[]>();
  for (const subscription of counted) {
    let date = advanceRenewal(subscription, from);
    while (date <= to) {
      const sameDay = days.get(date);
      if (sameDay) sameDay.push(subscription);
      else days.set(date, [subscription]);
      date = nextRenewal({ ...subscription, nextRenewalDate: date });
    }
  }
  return [...days]
    .sort(([a], [b]) => compareText(a, b))
    .map(([date, subscriptions]) => ({
      date,
      daysLeft: daysBetween(from, date),
      subscriptions: subscriptions.sort((a, b) => compareNames(a.name, b.name)),
      amountMinor: subscriptions.reduce((sum, { amountMinor }) => sum + BigInt(amountMinor), 0n),
    }));
}

export type CategoryShare = {
  category: Category;
  monthly: bigint;
  /** Pourcentage entier ; « below1 » pour une part non nulle inférieure à 1 %. */
  percent: number | 'below1';
  /** Longueur de la barre par rapport à la plus grande part, de 0 à 1. */
  ratio: number;
};

const divide = (a: Fraction, b: Fraction) =>
  fraction(a.numerator * b.denominator, a.denominator * b.numerator);

/** Répartition des coûts mensuels d'une devise, de la plus grande part à la plus petite (FR-04). */
export function breakdownByCategory(
  counted: readonly Subscription[],
  currency: string,
): CategoryShare[] {
  const costs = new Map<Category, Fraction>();
  let total = fraction(0n);
  for (const subscription of counted) {
    if (subscription.currency !== currency) continue;
    const { category } = subscription;
    const cost = monthlyCost(subscription);
    costs.set(category, add(costs.get(category) ?? fraction(0n), cost));
    total = add(total, cost);
  }

  const sorted = [...costs].sort(
    ([a, costOfA], [b, costOfB]) =>
      compare(costOfB, costOfA) || categories.indexOf(a) - categories.indexOf(b),
  );
  const largest = sorted[0]?.[1];
  if (!largest) return [];

  return sorted.map(([category, monthly]) => {
    const share = divide(monthly, total);
    const percent = fraction(share.numerator * 100n, share.denominator);
    const { numerator, denominator } = divide(monthly, largest);
    return {
      category,
      monthly: roundHalfEven(monthly),
      percent: compare(percent, fraction(1n)) < 0 ? 'below1' : Number(roundHalfEven(percent)),
      ratio: Number((numerator * 1_000n) / denominator) / 1_000,
    };
  });
}

/** Abonnements d'une devise, du plus cher au moins cher par mois, puis par nom (FR-51). */
export function rankByCost(counted: readonly Subscription[], currency: string, locale: string) {
  const { compare: compareNames } = new Intl.Collator(locale);
  return counted
    .filter((subscription) => subscription.currency === currency)
    .map((subscription) => ({ subscription, exact: monthlyCost(subscription) }))
    .sort(
      (a, b) => compare(b.exact, a.exact) || compareNames(a.subscription.name, b.subscription.name),
    )
    .map(({ subscription, exact }) => ({ subscription, monthly: roundHalfEven(exact) }));
}
