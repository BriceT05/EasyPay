import { liveQuery } from 'dexie';
import { z } from 'zod';
import { type Backup, createBackup, subscriptionsToWrite } from '../domain/backup/backup';
import type { ReminderState } from '../domain/backup/reminder';
import { civilDateOf } from '../domain/billing/renewal';
import { historyEntrySchema } from '../domain/subscription/history';
import type { AppDatabase } from './database';
import { createSettingsRepository } from './settings-repository';
import type { SubscriptionRepository } from './subscription-repository';

export type ImportMode = 'merge' | 'replace';

export interface BackupRepository {
  /** « unreadable » : nombre d'abonnements abîmés, qui ne peuvent pas figurer dans le fichier. */
  create(): Promise<{ backup: Backup; unreadable: number }>;
  /** Tout est écrit, ou rien (FR-61.8). Les paramètres de l'appareil ne changent pas (V-2). */
  import(backup: Backup, mode: ImportMode): Promise<{ added: number; updated: number }>;
  /** Vide toute la base : abonnements, historiques et paramètres (FR-62). */
  eraseAll(): Promise<void>;
  markExported(backup: Backup): Promise<void>;
  snoozeReminder(until: string): Promise<void>;
  reminderState(): Promise<ReminderState>;
  observeReminder(
    onState: (state: ReminderState) => void,
    onError: (error: unknown) => void,
  ): () => void;
}

const lastExportSchema = z.object({ at: z.iso.datetime(), count: z.int().min(0) });

export function createBackupRepository(
  db: AppDatabase,
  subscriptionRepository: Pick<SubscriptionRepository, 'list' | 'advanceRenewals'>,
  clock = () => new Date(),
): BackupRepository {
  const settingsRepository = createSettingsRepository(db);

  async function reminderState(): Promise<ReminderState> {
    const [exported, snoozed] = await db.settings.bulkGet(['lastExport', 'reminderSnoozedUntil']);
    const lastExport = lastExportSchema.safeParse(exported?.value).data;
    const snoozedUntil = z.iso.datetime().safeParse(snoozed?.value).data;
    return { ...(lastExport && { lastExport }), ...(snoozedUntil && { snoozedUntil }) };
  }

  return {
    create: () =>
      db.transaction('r', db.tables, async () => {
        const exportedAt = clock().toISOString();
        const { subscriptions, unreadable } = await subscriptionRepository.list();
        const ids = new Set(subscriptions.map(({ id }) => id));
        // Une entrée abîmée ou sans abonnement ferait refuser tout le fichier à l'import.
        const history = (await db.history.toArray()).flatMap((row) => {
          const { data } = historyEntrySchema.safeParse(row);
          return data && ids.has(data.subscriptionId) ? [data] : [];
        });
        const theme = (await settingsRepository.getTheme()) ?? 'system';
        const language = await settingsRepository.getLanguage();
        const noticeDays = await settingsRepository.getNoticeDays();
        const settings = { theme, noticeDays, ...(language && { language }) };
        return {
          backup: createBackup({ exportedAt, subscriptions, history, settings }),
          unreadable: unreadable.length,
        };
      }),

    import: ({ subscriptions, history }, mode) =>
      db.transaction('rw', db.subscriptions, db.history, async () => {
        if (mode === 'replace') {
          await db.subscriptions.clear();
          await db.history.clear();
        }
        const current = (await subscriptionRepository.list()).subscriptions;
        const { added, updated } = subscriptionsToWrite(current, subscriptions);
        await db.subscriptions.bulkPut([...added, ...updated]);

        const known = new Set(await db.history.toCollection().primaryKeys());
        await db.history.bulkAdd(history.filter(({ id }) => !known.has(id)));
        await subscriptionRepository.advanceRenewals(civilDateOf(clock()));
        return { added: added.length, updated: updated.length };
      }),

    eraseAll: () =>
      db.transaction('rw', db.tables, async () => {
        for (const table of db.tables) await table.clear();
      }),

    async markExported({ exportedAt, subscriptions }) {
      const value = { at: exportedAt, count: subscriptions.length };
      await db.settings.put({ key: 'lastExport', value });
    },
    async snoozeReminder(until) {
      await db.settings.put({ key: 'reminderSnoozedUntil', value: until });
    },
    reminderState,
    observeReminder(onState, onError) {
      const subscription = liveQuery(reminderState).subscribe(onState, onError);
      return () => subscription.unsubscribe();
    },
  };
}
