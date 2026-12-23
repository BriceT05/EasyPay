import { liveQuery } from 'dexie';
import { advanceRenewal, type CivilDate, civilDateOf } from '../domain/billing/renewal';
import {
  createSubscription,
  historyEntries,
  type SubscriptionDraft,
  updateSubscription,
} from '../domain/subscription/changes';
import type { HistoryEntry } from '../domain/subscription/history';
import { type Subscription, storedSubscriptionSchema } from '../domain/subscription/schema';
import type { AppDatabase } from './database';

/** « unreadable » : identifiants des enregistrements abîmés, conservés mais inutilisables. */
export type SubscriptionList = { subscriptions: Subscription[]; unreadable: string[] };

/** De quoi rétablir un abonnement supprimé, à l'identique. */
export type RemovedSubscription = { subscription: Subscription; history: HistoryEntry[] };

export interface SubscriptionRepository {
  list(): Promise<SubscriptionList>;
  /** Transmet la liste, puis à nouveau à chaque changement. Renvoie de quoi arrêter. */
  observe(onList: (list: SubscriptionList) => void, onError: (error: unknown) => void): () => void;
  history(subscriptionId: string): Promise<HistoryEntry[]>;
  add(draft: SubscriptionDraft): Promise<Subscription>;
  update(id: string, changes: Partial<SubscriptionDraft>): Promise<Subscription>;
  /**
   * Efface aussitôt l'abonnement et son historique du stockage : si l'application est fermée
   * pendant le délai d'annulation, la suppression est donc déjà terminée (V-5).
   */
  remove(id: string): Promise<RemovedSubscription>;
  restore(removed: RemovedSubscription): Promise<void>;
  /** Avance les échéances passées des abonnements actifs (FR-22). */
  advanceRenewals(today: CivilDate): Promise<void>;
}

export function createSubscriptionRepository(
  db: AppDatabase,
  clock = () => new Date(),
): SubscriptionRepository {
  const newId = () => crypto.randomUUID();
  const now = () => clock().toISOString();

  async function list(): Promise<SubscriptionList> {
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

    observe(onList, onError) {
      const subscription = liveQuery(list).subscribe(onList, onError);
      // Dexie ne transmet pas à l'observateur l'échec d'ouverture de la base.
      db.open().catch((error: unknown) => {
        if (!subscription.closed) onError(error);
      });
      return () => subscription.unsubscribe();
    },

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
        const changed = updateSubscription(current, changes, now());
        // Remis à « Actif », un abonnement reprend aussitôt son avancement (FR-22.4).
        const nextRenewalDate = advanceRenewal(changed, civilDateOf(clock()));
        const updated = { ...changed, nextRenewalDate };
        await db.subscriptions.put(updated);
        await db.history.bulkAdd(historyEntries(current, updated, newId));
        return updated;
      }),

    remove: (id) =>
      db.transaction('rw', db.subscriptions, db.history, async () => {
        const subscription = await db.subscriptions.get(id);
        if (!subscription) throw new Error('Abonnement introuvable.');
        const history = await db.history.where({ subscriptionId: id }).toArray();
        await db.subscriptions.delete(id);
        await db.history.where({ subscriptionId: id }).delete();
        return { subscription, history };
      }),

    restore: ({ subscription, history }) =>
      db.transaction('rw', db.subscriptions, db.history, async () => {
        await db.subscriptions.add(subscription);
        await db.history.bulkAdd(history);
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
