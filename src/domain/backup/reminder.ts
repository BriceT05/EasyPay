import type { Subscription } from '../subscription/schema';

const DAY = 86_400_000;

export type ReminderState = {
  /** Date du dernier export et nombre d'abonnements qu'il contenait. */
  lastExport?: { at: string; count: number };
  snoozedUntil?: string;
};

/** Rappel de sauvegarde : au plus tous les 30 jours, et seulement s'il est utile (V-3). */
export function isBackupDue(
  subscriptions: readonly Pick<Subscription, 'createdAt' | 'updatedAt'>[],
  { lastExport, snoozedUntil }: ReminderState,
  now: Date,
): boolean {
  const [firstCreatedAt] = subscriptions.map(({ createdAt }) => createdAt).sort();
  if (!firstCreatedAt) return false;
  if (snoozedUntil && now < new Date(snoozedUntil)) return false;

  const hasChanged =
    !lastExport ||
    // Une suppression ne laisse pas de date : elle se voit au nombre d'abonnements.
    subscriptions.length !== lastExport.count ||
    subscriptions.some(({ updatedAt }) => updatedAt > lastExport.at);
  const since = lastExport?.at ?? firstCreatedAt;
  return hasChanged && now.getTime() - Date.parse(since) >= 30 * DAY;
}

/** « Plus tard » masque le rappel 7 jours (V-3). */
export const snoozeUntil = (now: Date) => new Date(now.getTime() + 7 * DAY).toISOString();
