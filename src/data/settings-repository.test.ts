// @vitest-environment node
import 'fake-indexeddb/auto';
import { IDBFactory, IDBKeyRange } from 'fake-indexeddb';
import { beforeEach, expect, test, vi } from 'vitest';
import { AppDatabase } from './database';
import { createSettingsRepository, type SettingsRepository } from './settings-repository';

let db: AppDatabase;
let repository: SettingsRepository;

beforeEach(() => {
  db = new AppDatabase({ indexedDB: new IDBFactory(), IDBKeyRange });
  repository = createSettingsRepository(db);
});

test('sans choix, aucune langue n’est enregistrée', async () => {
  expect(await repository.getLanguage()).toBeUndefined();
});

test('la langue choisie est relue', async () => {
  await repository.setLanguage('en');
  expect(await repository.getLanguage()).toBe('en');
});

test('une langue inconnue est ignorée', async () => {
  await db.settings.put({ key: 'language', value: 'de' });
  expect(await repository.getLanguage()).toBeUndefined();
});

test('le délai vaut 3 jours par défaut (FR-40.1)', async () => {
  expect(await repository.getNoticeDays()).toBe(3);
});

test.each([1, 3, 7] as const)('le délai de %i jour(s) est relu', async (days) => {
  await repository.setNoticeDays(days);
  expect(await repository.getNoticeDays()).toBe(days);
});

test('un délai non proposé revient à 3 jours', async () => {
  await db.settings.put({ key: 'noticeDays', value: 5 });
  expect(await repository.getNoticeDays()).toBe(3);
});

test('un changement de délai est signalé', async () => {
  const onDays = vi.fn();
  const stop = repository.observeNoticeDays(onDays, vi.fn());
  await vi.waitFor(() => expect(onDays).toHaveBeenLastCalledWith(3));
  await repository.setNoticeDays(7);
  await vi.waitFor(() => expect(onDays).toHaveBeenLastCalledWith(7));
  stop();
});
