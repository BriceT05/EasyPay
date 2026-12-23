import Dexie, { type DexieOptions, type EntityTable } from 'dexie';
import type { HistoryEntry } from '../domain/subscription/history';
import type { Subscription } from '../domain/subscription/schema';

type Setting = { key: string; value: unknown };

/** Base IndexedDB. Seule la couche « data » l'utilise (D-02). */
export class AppDatabase extends Dexie {
  declare subscriptions: EntityTable<Subscription, 'id'>;
  declare history: EntityTable<HistoryEntry, 'id'>;
  declare settings: EntityTable<Setting, 'key'>;

  constructor(options?: DexieOptions) {
    super('subscription-tracker', options);
    // Ne jamais modifier une version publiée : ajouter la suivante, avec sa migration et son test.
    this.version(1).stores({
      subscriptions: 'id',
      history: 'id, subscriptionId',
      settings: 'key',
    });
  }
}
