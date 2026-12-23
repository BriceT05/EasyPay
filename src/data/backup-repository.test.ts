// @vitest-environment node
import 'fake-indexeddb/auto';
import { IDBFactory, IDBKeyRange } from 'fake-indexeddb';
import { beforeEach, describe, expect, test } from 'vitest';
import { parseBackup } from '../domain/backup/backup';
import { createBackupRepository } from './backup-repository';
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

let db: AppDatabase;
let now: Date;
let subscriptions: ReturnType<typeof createSubscriptionRepository>;
let backups: ReturnType<typeof createBackupRepository>;

beforeEach(() => {
  db = new AppDatabase({ indexedDB: new IDBFactory(), IDBKeyRange });
  now = new Date('2026-12-23T10:00:00.000Z');
  subscriptions = createSubscriptionRepository(db, () => now);
  backups = createBackupRepository(db, subscriptions, () => now);
});

const content = async () => ({
  subscriptions: await db.subscriptions.toArray(),
  history: await db.history.toArray(),
  settings: await db.settings.toArray(),
});

/** Passe par le texte du fichier, comme un vrai export suivi d'un vrai import. */
async function exported() {
  const result = parseBackup(JSON.stringify((await backups.create()).backup));
  if (!('backup' in result)) throw new Error(result.error);
  return result.backup;
}

async function fillDatabase() {
  const netflix = await subscriptions.add({ ...draft, notes: 'Compte familial' });
  await subscriptions.add({ ...draft, name: 'Canva', status: 'cancelled', tracked: false });
  await subscriptions.update(netflix.id, { amountMinor: 6_000 });
  await createSettingsRepository(db).setTheme('dark');
  return netflix.id;
}

describe('export', () => {
  test('contient tout : abonnements, historique, paramètres, date et version (FR-60.1, HIS.3)', async () => {
    await fillDatabase();
    const { backup, unreadable } = await backups.create();

    expect(backup).toMatchObject({
      schemaVersion: 1,
      exportedAt: '2026-12-23T10:00:00.000Z',
      history: [{ before: { amountMinor: 5_000 }, after: { amountMinor: 6_000 } }],
      settings: { theme: 'dark', noticeDays: 3 },
    });
    expect(backup.subscriptions.map(({ name }) => name).sort()).toEqual(['Canva', 'Netflix']);
    expect(unreadable).toBe(0);
  });

  test('un abonnement illisible est compté, sans rendre le fichier inutilisable', async () => {
    await fillDatabase();
    await db.table('subscriptions').add({ id: 'abime', name: 'Sans prix' });
    await db.table('history').add({ id: 'orpheline', subscriptionId: 'abime' });

    expect((await backups.create()).unreadable).toBe(1);
    expect((await exported()).subscriptions).toHaveLength(2);
  });
});

describe('import', () => {
  test('exporter, tout supprimer puis remplacer restitue tout à l’identique (FR-60.3)', async () => {
    await fillDatabase();
    const before = await content();
    const backup = await exported();
    await backups.eraseAll();
    await backups.import(backup, 'replace');

    expect(await content()).toEqual({ ...before, settings: [] });
  });

  test('« Remplacer » ne laisse que le contenu du fichier, sans toucher aux paramètres (FR-61.4, FR-61.7)', async () => {
    await fillDatabase();
    const backup = await exported();
    const extra = await subscriptions.add({ ...draft, name: 'Spotify' });
    await subscriptions.update(extra.id, { status: 'paused' });
    await db.table('subscriptions').add({ id: 'abime' });
    await createSettingsRepository(db).setTheme('light');

    await backups.import(backup, 'replace');

    const after = await content();
    expect(after.subscriptions.map(({ name }) => name).sort()).toEqual(['Canva', 'Netflix']);
    expect(after.history).toEqual(backup.history);
    expect(after.settings).toEqual([{ key: 'theme', value: 'light' }]);
  });

  test('« Fusionner » garde le plus récent, réunit les historiques et ne supprime rien (FR-61.5)', async () => {
    const id = await fillDatabase();
    const backup = await exported();
    now = new Date('2026-12-24T10:00:00.000Z');
    await subscriptions.update(id, { amountMinor: 7_000 });
    await subscriptions.add({ ...draft, name: 'Spotify' });
    const before = await content();

    expect(await backups.import(backup, 'merge')).toEqual({ added: 0, updated: 0 });
    expect(await content()).toEqual(before);

    await subscriptions.remove(id);
    expect(await backups.import(backup, 'merge')).toEqual({ added: 1, updated: 0 });
    const once = await content();
    expect(once.subscriptions).toHaveLength(3);
    await backups.import(backup, 'merge');
    expect(await content()).toEqual(once);
  });

  test('la fusion répare un abonnement illisible présent dans le fichier', async () => {
    const id = await fillDatabase();
    const backup = await exported();
    await db.table('subscriptions').put({ id });
    await backups.import(backup, 'merge');
    expect((await subscriptions.list()).unreadable).toEqual([]);
  });

  test.each(['merge', 'replace'] as const)(
    'si l’écriture échoue (%s), rien n’a changé (FR-61.8)',
    async (mode) => {
      await fillDatabase();
      const backup = await exported();
      await backups.eraseAll();
      await subscriptions.add({ ...draft, name: 'Spotify' });
      const before = await content();
      db.history.hook('creating', () => {
        throw new Error('écriture impossible');
      });

      await expect(backups.import(backup, mode)).rejects.toThrow();
      expect(await content()).toEqual(before);
    },
  );

  test('les échéances passées du fichier avancent aussitôt', async () => {
    await subscriptions.add(draft);
    const backup = await exported();
    now = new Date('2027-03-05T12:00:00.000Z');
    await backups.import(backup, 'replace');
    expect((await subscriptions.list()).subscriptions[0]?.nextRenewalDate).toBe('2027-03-28');
  });
});

test('tout supprimer vide toutes les tables (FR-62.3)', async () => {
  await fillDatabase();
  await db.table('subscriptions').add({ id: 'abime' });
  await backups.eraseAll();
  for (const table of db.tables) expect(await table.count()).toBe(0);
});

test('le dernier export et le report du rappel sont retenus', async () => {
  await fillDatabase();
  const { backup } = await backups.create();
  await backups.markExported(backup);
  await backups.snoozeReminder('2026-12-30T10:00:00.000Z');
  expect(await backups.reminderState()).toEqual({
    lastExport: { at: '2026-12-23T10:00:00.000Z', count: 2 },
    snoozedUntil: '2026-12-30T10:00:00.000Z',
  });

  await db.table('settings').put({ key: 'lastExport', value: 'hier' });
  expect(await backups.reminderState()).toEqual({ snoozedUntil: '2026-12-30T10:00:00.000Z' });
});
