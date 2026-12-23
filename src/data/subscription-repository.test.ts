// @vitest-environment node
// Dexie n'observe les changements que si IndexedDB existe globalement, comme dans un navigateur.
import 'fake-indexeddb/auto';
import { IDBFactory, IDBKeyRange } from 'fake-indexeddb';
import { beforeEach, describe, expect, test, vi } from 'vitest';
import { AppDatabase } from './database';
import { createSettingsRepository } from './settings-repository';
import { createSubscriptionRepository } from './subscription-repository';

const draft = {
  name: 'Netflix',
  amountMinor: 5_000,
  currency: 'XOF',
  billingCycle: { unit: 'month', interval: 1 },
  nextRenewalDate: '2026-12-28',
  category: 'streaming',
  status: 'active',
  tracked: true,
} as const;

let indexedDB: IDBFactory;
let db: AppDatabase;
let now: Date;
let repository: ReturnType<typeof createSubscriptionRepository>;

const open = () => new AppDatabase({ indexedDB, IDBKeyRange });

beforeEach(() => {
  indexedDB = new IDBFactory();
  db = open();
  now = new Date('2026-12-23T10:00:00.000Z');
  repository = createSubscriptionRepository(db, () => now);
});

test('schéma de la version 1 : toute évolution demande une nouvelle version et sa migration', async () => {
  await db.open();

  expect(db.verno).toBe(1);
  expect(
    Object.fromEntries(
      db.tables.map(({ name, schema }) => [
        name,
        [schema.primKey.src, ...schema.indexes.map((index) => index.src)],
      ]),
    ),
  ).toEqual({ subscriptions: ['id'], history: ['id', 'subscriptionId'], settings: ['key'] });
});

describe('abonnements', () => {
  test('un abonnement ajouté est toujours là après réouverture (FR-10.10)', async () => {
    const added = await repository.add(draft);
    db.close();

    const reopened = createSubscriptionRepository(open());

    expect(await reopened.list()).toEqual({ subscriptions: [added], unreadable: [] });
  });

  test('une modification est enregistrée avec son historique', async () => {
    const { id } = await repository.add(draft);
    now = new Date('2027-01-10T08:00:00.000Z');

    const updated = await repository.update(id, { amountMinor: 6_000 });

    expect((await repository.list()).subscriptions).toEqual([updated]);
    expect(await repository.history(id)).toMatchObject([
      {
        subscriptionId: id,
        changedAt: '2027-01-10T08:00:00.000Z',
        before: { amountMinor: 5_000 },
        after: { amountMinor: 6_000 },
      },
    ]);
  });

  test('l’historique est rendu dans l’ordre des changements', async () => {
    const { id } = await repository.add(draft);
    for (const [day, status] of [
      ['11', 'paused'],
      ['12', 'active'],
      ['13', 'cancelled'],
    ] as const) {
      now = new Date(`2027-01-${day}T08:00:00.000Z`);
      await repository.update(id, { status });
    }

    expect((await repository.history(id)).map((entry) => entry.after)).toEqual([
      'paused',
      'active',
      'cancelled',
    ]);
  });

  test('une modification refusée ne laisse aucune trace', async () => {
    const added = await repository.add(draft);

    await expect(repository.update(added.id, { amountMinor: 0 })).rejects.toThrow();

    expect((await repository.list()).subscriptions).toEqual([added]);
    expect(await repository.history(added.id)).toEqual([]);
  });

  test('si l’historique ne peut pas être écrit, l’abonnement n’est pas modifié', async () => {
    const added = await repository.add(draft);
    db.history.hook('creating', () => {
      throw new Error('écriture impossible');
    });

    await expect(repository.update(added.id, { amountMinor: 6_000 })).rejects.toThrow();

    expect((await repository.list()).subscriptions).toEqual([added]);
  });

  test('modifier un abonnement absent est une erreur', async () => {
    await expect(repository.update('absent', { name: 'X' })).rejects.toThrow('introuvable');
  });

  test('supprimer efface aussi l’historique, et lui seul (FR-12.4)', async () => {
    const netflix = await repository.add(draft);
    const spotify = await repository.add({ ...draft, name: 'Spotify' });
    await repository.update(netflix.id, { status: 'paused' });
    await repository.update(spotify.id, { status: 'paused' });

    await repository.remove(netflix.id);

    expect((await repository.list()).subscriptions.map(({ name }) => name)).toEqual(['Spotify']);
    expect(await db.history.count()).toBe(1);
    expect(await repository.history(spotify.id)).toHaveLength(1);
  });

  test('annuler une suppression rétablit tout à l’identique (FR-12.3)', async () => {
    const { id } = await repository.add(draft);
    await repository.update(id, { status: 'paused' });
    const before = [await db.subscriptions.toArray(), await db.history.toArray()];

    const removed = await repository.remove(id);
    expect([await db.subscriptions.count(), await db.history.count()]).toEqual([0, 0]);
    await repository.restore(removed);

    expect([await db.subscriptions.toArray(), await db.history.toArray()]).toEqual(before);
  });

  test('l’observateur reçoit la liste, puis chaque changement (FR-11.2)', async () => {
    const seen: string[][] = [];
    const stop = repository.observe(
      ({ subscriptions }) => seen.push(subscriptions.map(({ name }) => name)),
      (error) => {
        throw error;
      },
    );
    await vi.waitFor(() => expect(seen).toEqual([[]]));

    await repository.add(draft);
    await vi.waitFor(() => expect(seen.at(-1)).toEqual(['Netflix']));

    stop();
    await repository.add({ ...draft, name: 'Spotify' });
    expect(seen.at(-1)).toEqual(['Netflix']);
  });

  test('un enregistrement illisible est signalé et conservé, sans bloquer les autres', async () => {
    const added = await repository.add(draft);
    await db.table('subscriptions').add({ id: 'abime', name: 'Sans prix' });

    expect(await repository.list()).toEqual({ subscriptions: [added], unreadable: ['abime'] });
    await repository.advanceRenewals('2027-03-05');
    expect(await db.subscriptions.count()).toBe(2);
  });
});

describe('avancement des échéances', () => {
  test('remettre à « Actif » avance aussitôt une date dépassée', async () => {
    const { id } = await repository.add({ ...draft, status: 'paused' });
    now = new Date('2027-03-05T12:00:00.000Z');

    const updated = await repository.update(id, { status: 'active' });

    expect(updated.nextRenewalDate).toBe('2027-03-28');
    expect((await repository.list()).subscriptions).toEqual([updated]);
  });

  test('n’ajoute rien à l’historique et ne compte pas comme une modification (FR-22.5)', async () => {
    const added = await repository.add(draft);

    await repository.advanceRenewals('2027-03-05');

    expect((await repository.list()).subscriptions).toEqual([
      { ...added, nextRenewalDate: '2027-03-28' },
    ]);
    expect(await db.history.count()).toBe(0);
  });

  test('remis à « Actif », un abonnement reprend son avancement (FR-22.4)', async () => {
    const { id } = await repository.add({ ...draft, status: 'paused' });
    await repository.advanceRenewals('2027-03-05');
    expect((await repository.list()).subscriptions[0]?.nextRenewalDate).toBe('2026-12-28');

    await repository.update(id, { status: 'active' });
    await repository.advanceRenewals('2027-03-05');

    expect((await repository.list()).subscriptions[0]?.nextRenewalDate).toBe('2027-03-28');
  });
});

describe('paramètres', () => {
  test('un choix est conservé après réouverture', async () => {
    const settings = createSettingsRepository(db);
    expect(await settings.getTheme()).toBeUndefined();
    await settings.setTheme('dark');
    db.close();

    expect(await createSettingsRepository(open()).getTheme()).toBe('dark');
  });

  test('une valeur inconnue est ignorée', async () => {
    await db.table('settings').put({ key: 'theme', value: 'rose' });

    expect(await createSettingsRepository(db).getTheme()).toBeUndefined();
  });
});
