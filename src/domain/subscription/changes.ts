import { anchorDayOf } from '../billing/renewal';
import type { HistoryEntry } from './history';
import {
  type BillingCycle,
  type Subscription,
  storedSubscriptionSchema,
  subscriptionSchema,
} from './schema';

/** Ce que l'utilisateur saisit ; le reste est géré par l'application. */
export type SubscriptionDraft = Omit<Subscription, 'id' | 'anchorDay' | 'createdAt' | 'updatedAt'>;

export function createSubscription(
  draft: SubscriptionDraft,
  id: string,
  now: string,
): Subscription {
  return subscriptionSchema.parse({
    ...draft,
    id,
    anchorDay: anchorDayOf(draft.nextRenewalDate),
    createdAt: now,
    updatedAt: now,
  });
}

const usesAnchorDay = ({ unit }: BillingCycle) => unit === 'month' || unit === 'year';

/** Renvoie l'abonnement d'origine, inchangé, si aucune valeur ne change (HIS.2). */
export function updateSubscription(
  current: Subscription,
  changes: Partial<SubscriptionDraft>,
  now: string,
): Subscription {
  const merged = { ...current, ...changes };
  // Une devise devenue inconnue n'empêche pas de modifier les autres champs.
  const schema =
    merged.currency === current.currency ? storedSubscriptionSchema : subscriptionSchema;
  const updated = schema.parse(merged);
  if (JSON.stringify(updated) === JSON.stringify(schema.parse(current))) return current;

  // Un cycle en jours ou semaines décale la date : le jour d'origine n'y correspond plus (FR-11.4).
  const keepsAnchorDay =
    updated.nextRenewalDate === current.nextRenewalDate &&
    (usesAnchorDay(current.billingCycle) || !usesAnchorDay(updated.billingCycle));
  return {
    ...updated,
    anchorDay: keepsAnchorDay ? current.anchorDay : anchorDayOf(updated.nextRenewalDate),
    updatedAt: now,
  };
}

export function historyEntries(
  before: Subscription,
  after: Subscription,
  newId: () => string,
): HistoryEntry[] {
  const entry = () => ({ id: newId(), subscriptionId: after.id, changedAt: after.updatedAt });
  const price = ({ amountMinor, currency }: Subscription) => ({ amountMinor, currency });
  const entries: HistoryEntry[] = [];

  if (before.amountMinor !== after.amountMinor || before.currency !== after.currency) {
    entries.push({ ...entry(), type: 'price', before: price(before), after: price(after) });
  }
  if (before.status !== after.status) {
    entries.push({ ...entry(), type: 'status', before: before.status, after: after.status });
  }
  return entries;
}
