import { z } from 'zod';
import { decimalsOf } from '../money/currencies';
import { historyEntrySchema } from '../subscription/history';
import { type Subscription, storedSubscriptionSchema } from '../subscription/schema';

/** À augmenter à chaque changement du format, en gardant la lecture des versions précédentes. */
export const BACKUP_VERSION = 1;
export const MAX_BACKUP_BYTES = 5 * 1024 * 1024;

const FORMAT = 'subscription-tracker-backup';

const headerSchema = z.object({ format: z.literal(FORMAT), schemaVersion: z.int().min(1) });

const isUnique = (items: readonly { id: string }[]) =>
  new Set(items.map(({ id }) => id)).size === items.length;

const backupSchema = z
  .object({
    format: z.literal(FORMAT),
    schemaVersion: z.literal(BACKUP_VERSION),
    exportedAt: storedSubscriptionSchema.shape.updatedAt,
    subscriptions: z.array(storedSubscriptionSchema).refine(isUnique),
    history: z.array(historyEntrySchema).refine(isUnique),
    /** Conservés dans le fichier, jamais appliqués à l'import (V-2). */
    settings: z.record(z.string(), z.unknown()),
  })
  .refine(({ subscriptions, history }) => {
    const ids = new Set(subscriptions.map(({ id }) => id));
    return history.every(({ subscriptionId }) => ids.has(subscriptionId));
  });

export type Backup = z.infer<typeof backupSchema>;
export type BackupError =
  { error: 'invalid' } | { error: 'newer' } | { error: 'currency'; codes: string[] };

export function createBackup(content: Omit<Backup, 'format' | 'schemaVersion'>): Backup {
  return { format: FORMAT, schemaVersion: BACKUP_VERSION, ...content };
}

/** Un fichier importé n'est jamais fiable : au moindre défaut, il est refusé en entier (FR-61.3). */
export function parseBackup(text: string): { backup: Backup } | BackupError {
  let content: unknown;
  try {
    content = JSON.parse(text);
  } catch {
    return { error: 'invalid' };
  }

  const header = headerSchema.safeParse(content).data;
  if (header && header.schemaVersion > BACKUP_VERSION) return { error: 'newer' };

  const backup = backupSchema.safeParse(content).data;
  if (!backup) return { error: 'invalid' };

  const codes = new Set(backup.subscriptions.map(({ currency }) => currency));
  const unknown = [...codes].filter((code) => decimalsOf(code) === undefined);
  return unknown.length > 0 ? { error: 'currency', codes: unknown } : { backup };
}

/** Abonnements du fichier à enregistrer lors d'une fusion (V-1). */
export function subscriptionsToWrite(
  current: readonly Subscription[],
  incoming: readonly Subscription[],
): { added: Subscription[]; updated: Subscription[] } {
  const known = new Map(current.map(({ id, updatedAt }) => [id, updatedAt]));
  const added: Subscription[] = [];
  const updated: Subscription[] = [];
  for (const subscription of incoming) {
    const updatedAt = known.get(subscription.id);
    if (updatedAt === undefined) added.push(subscription);
    else if (subscription.updatedAt > updatedAt) updated.push(subscription);
  }
  return { added, updated };
}

/** Noms du fichier déjà portés par un autre abonnement de l'appareil (V-1). */
export function namesakes(
  current: readonly Subscription[],
  incoming: readonly Subscription[],
): string[] {
  const ids = new Set(current.map(({ id }) => id));
  const names = new Set(current.map(({ name }) => name.toLowerCase()));
  const found = incoming.filter(({ id, name }) => !ids.has(id) && names.has(name.toLowerCase()));
  return [...new Set(found.map(({ name }) => name))];
}
