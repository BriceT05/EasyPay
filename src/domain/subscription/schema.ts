import { z } from 'zod';
import { decimalsOf } from '../money/currencies';

// Zod génère sinon du code à la volée, ce qu'une politique de sécurité stricte interdit (T-102).
z.config({ jitless: true });

export const categories = [
  'streaming',
  'music',
  'software',
  'cloud',
  'productivity',
  'games',
  'news',
  'education',
  'health',
  'other',
] as const;

export const statuses = ['active', 'paused', 'cancelled'] as const;
export const billingUnits = ['day', 'week', 'month', 'year'] as const;

const billingCycleSchema = z.object({
  unit: z.enum(billingUnits),
  interval: z.int().min(1).max(999),
});

/** Précision fixe : deux horodatages se comparent comme du texte. */
const timestampSchema = z.iso.datetime({ precision: 3 });

/**
 * Abonnement relu depuis le stockage local (REQUIREMENTS.md §1). Une devise absente de la table
 * y est tolérée : l'abonnement est conservé, signalé et exclu des totaux (D-08).
 */
export const storedSubscriptionSchema = z.object({
  id: z.uuid(),
  name: z.string().trim().min(1).max(80),
  amountMinor: z.int().positive(),
  currency: z.string().regex(/^[A-Z]{3}$/),
  billingCycle: billingCycleSchema,
  nextRenewalDate: z.iso.date(),
  anchorDay: z.int().min(1).max(31),
  category: z.enum(categories),
  status: z.enum(statuses),
  tracked: z.boolean(),
  notes: z.string().max(500).optional(),
  createdAt: timestampSchema,
  updatedAt: timestampSchema,
});

/** Abonnement saisi ou importé : la devise doit figurer dans la table ISO 4217. */
export const subscriptionSchema = storedSubscriptionSchema.extend({
  currency: z.string().refine((code) => decimalsOf(code) !== undefined),
});

export type Subscription = z.infer<typeof subscriptionSchema>;
export type BillingCycle = Subscription['billingCycle'];
export type Category = Subscription['category'];
export type Status = Subscription['status'];
