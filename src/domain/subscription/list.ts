import { monthlyCost } from '../billing/cost';
import { compare } from '../money/fraction';
import type { Category, Status, Subscription } from './schema';

export const trackingFilters = ['tracked', 'untracked', 'all'] as const;
export const sortOrders = ['date', 'name', 'amount'] as const;

export type ListCriteria = {
  query: string;
  tracking: (typeof trackingFilters)[number];
  status: Status | '';
  category: Category | '';
  sort: (typeof sortOrders)[number];
};

/** Tous les abonnements suivis, quel que soit leur statut (FR-15.1). */
export const defaultCriteria: ListCriteria = {
  query: '',
  tracking: 'tracked',
  status: '',
  category: '',
  sort: 'date',
};

const compareText = (a: string, b: string) => Number(a > b) - Number(a < b);

/** Recherche, filtres et tri de la liste (FR-15). À égalité, l'ordre est alphabétique. */
export function selectSubscriptions(
  subscriptions: readonly Subscription[],
  { query, tracking, status, category, sort }: ListCriteria,
  locale: string,
): Subscription[] {
  const search = query.trim().toLowerCase();
  const { compare: compareNames } = new Intl.Collator(locale);
  const orders: Record<ListCriteria['sort'], (a: Subscription, b: Subscription) => number> = {
    date: (a, b) => compareText(a.nextRenewalDate, b.nextRenewalDate),
    name: () => 0,
    // Deux devises ne se comparent pas : elles sont seulement regroupées (FR-15.4).
    amount: (a, b) =>
      compareText(a.currency, b.currency) || compare(monthlyCost(b), monthlyCost(a)),
  };

  return subscriptions
    .filter(
      (subscription) =>
        (tracking === 'all' || subscription.tracked === (tracking === 'tracked')) &&
        (!status || subscription.status === status) &&
        (!category || subscription.category === category) &&
        subscription.name.toLowerCase().includes(search),
    )
    .sort((a, b) => orders[sort](a, b) || compareNames(a.name, b.name));
}
