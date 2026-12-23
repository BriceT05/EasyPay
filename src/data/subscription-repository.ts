import { advanceRenewal, type CivilDate } from '../domain/billing/renewal';
import {
  createSubscription,
  historyEntries,
  type SubscriptionDraft,
  updateSubscription,
} from '../domain/subscription/changes';
import type { HistoryEntry } from '../domain/subscription/history';
import { type Subscription, storedSubscriptionSchema } from '../domain/subscription/schema';
import type { AppDatabase } from './database';

export interface SubscriptionRepository {
  /** « unreadable » : identifiants des enregistrements abîmés, conservés mais inutilisables. */
  list(): Promise<{ subscriptions: Subscription[]; unreadable: string[] }>;
  history(subscriptionId: string): Promise<HistoryEntry[]>;
  add(draft: SubscriptionDraft): Promise<Subscription>;
  update(id: string, changes: Partial<SubscriptionDraft>): Promise<Subscription>;
  /** Suppression définitive, historique compris. */
  remove(id: string): Promise<void>;
  /** Avance les échéances passées des abonnements actifs (FR-22). */
  advanceRenewals(today: CivilDate): Promise<void>;
}

export function createSubscriptionRepository(
  db: AppDatabase,
  clock = () => new Date(),
): SubscriptionRepository {
  const newId = () => crypto.randomUUID();
  const now = () => clock().toISOString();

  async function list() {
    const subscriptions: Subscription[] = [];
    const unreadable: string[] = [];
    for (const row of await db.subscriptions.toArray()) {
      const { data } = storedSubscriptionSchema.safeParse(row);
      if (data) subscriptions.push(data);
      else unreadable.push(row.id);
    }
    return { subscriptions, unreadable };
  }

  return {
    list,

    history: (subscriptionId) => db.history.where({ subscriptionId }).sortBy('changedAt'),

    async add(draft) {
      const subscription = createSubscription(draft, newId(), now());
      await db.subscriptions.add(subscription);
      return subscription;
    },

    update: (id, changes) =>
      db.transaction('rw', db.subscriptions, db.history, async () => {
        const current = await db.subscriptions.get(id);
        if (!current) throw new Error('Abonnement introuvable.');
        const updated = updateSubscription(current, changes, now());
        await db.subscriptions.put(updated);
        await db.history.bulkAdd(historyEntries(current, updated, newId));
        return updated;
      }),

    remove: (id) =>
      db.transaction('rw', db.subscriptions, db.history, async () => {
        await db.subscriptions.delete(id);
        await db.history.where({ subscriptionId: id }).delete();
      }),

    advanceRenewals: (today) =>
      db.transaction('rw', db.subscriptions, async () => {
        for (const subscription of (await list()).subscriptions) {
          const nextRenewalDate = advanceRenewal(subscription, today);
          // « updatedAt » ne change pas : à l'import, seule une vraie modification doit compter (V-1).
          if (nextRenewalDate !== subscription.nextRenewalDate) {
            await db.subscriptions.update(subscription.id, { nextRenewalDate });
          }
        }
      }),
  };
}
