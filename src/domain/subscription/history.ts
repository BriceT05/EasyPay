import { z } from 'zod';
import { storedSubscriptionSchema } from './schema';

const { currency, id, amountMinor, status, updatedAt } = storedSubscriptionSchema.shape;
const priceSchema = z.object({ amountMinor, currency });
const entry = { id: z.uuid(), subscriptionId: id, changedAt: updatedAt };

/** Un changement de prix (montant ou devise) ou de statut, avec l'ancienne et la nouvelle valeur (V-7). */
export const historyEntrySchema = z.discriminatedUnion('type', [
  z.object({ ...entry, type: z.literal('price'), before: priceSchema, after: priceSchema }),
  z.object({ ...entry, type: z.literal('status'), before: status, after: status }),
]);

export type HistoryEntry = z.infer<typeof historyEntrySchema>;
