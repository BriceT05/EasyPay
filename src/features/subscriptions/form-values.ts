import type { Charge } from '../../domain/billing/cost';
import type { CivilDate } from '../../domain/billing/renewal';
import { type AmountError, amountToText, parseAmount } from '../../domain/money/parse';
import type { SubscriptionDraft } from '../../domain/subscription/changes';
import type {
  BillingCycle,
  Category,
  Status,
  Subscription,
} from '../../domain/subscription/schema';

export const cyclePresets = {
  month: { unit: 'month', interval: 1 },
  quarter: { unit: 'month', interval: 3 },
  year: { unit: 'year', interval: 1 },
  week: { unit: 'week', interval: 1 },
} as const satisfies Record<string, BillingCycle>;

export type CyclePreset = keyof typeof cyclePresets;

/** Saisie telle qu'elle apparaît dans les champs, avant vérification. */
export type FormValues = {
  name: string;
  amount: string;
  currency: string;
  cycle: CyclePreset | 'custom';
  interval: string;
  unit: BillingCycle['unit'];
  date: string;
  category: Category;
  status: Status;
  notes: string;
};

export type FormErrors = { name?: true; amount?: AmountError; interval?: true; date?: true };
export type FormDraft = Omit<SubscriptionDraft, 'tracked'>;

export const emptyValues = (currency: string): FormValues => ({
  name: '',
  amount: '',
  currency,
  cycle: 'month',
  interval: '',
  unit: 'month',
  date: '',
  category: 'other',
  status: 'active',
  notes: '',
});

export function presetOf({ unit, interval }: BillingCycle): CyclePreset | undefined {
  return (Object.keys(cyclePresets) as CyclePreset[]).find(
    (key) => cyclePresets[key].unit === unit && cyclePresets[key].interval === interval,
  );
}

export function valuesOf(subscription: Subscription, decimalSeparator: string): FormValues {
  const { name, amountMinor, currency, billingCycle, category, status, notes } = subscription;
  const preset = presetOf(billingCycle);
  return {
    name,
    amount: amountToText(amountMinor, currency, decimalSeparator),
    currency,
    cycle: preset ?? 'custom',
    interval: preset ? '' : String(billingCycle.interval),
    unit: preset ? 'month' : billingCycle.unit,
    date: subscription.nextRenewalDate,
    category,
    status,
    notes: notes ?? '',
  };
}

function cycleOf({ cycle, interval, unit }: FormValues): BillingCycle | undefined {
  if (cycle !== 'custom') return cyclePresets[cycle];
  const text = interval.trim();
  return /^[1-9]\d{0,2}$/.test(text) ? { unit, interval: Number(text) } : undefined;
}

/** De quoi estimer le coût pendant la saisie, dès que le prix et le cycle sont valides. */
export function chargeOf(values: FormValues): Charge | undefined {
  const amount = parseAmount(values.amount, values.currency);
  const billingCycle = cycleOf(values);
  if ('error' in amount || !billingCycle) return undefined;
  return { ...amount, currency: values.currency, billingCycle };
}

/** Vérifie toute la saisie d'un coup (FR-10.4). « original » : l'abonnement en cours de modification. */
export function validate(
  values: FormValues,
  today: CivilDate,
  original?: Subscription,
): { draft: FormDraft } | { errors: FormErrors } {
  const { currency, date, category, status } = values;
  const errors: FormErrors = {};

  const name = values.name.trim();
  if (!name) errors.name = true;

  // Champ vide et devise inchangée : le prix d'une devise devenue inconnue est conservé tel quel.
  const keepsUnknownPrice =
    original?.currency === currency &&
    values.amount.trim() === '' &&
    amountToText(original.amountMinor, currency, '.') === '';
  const amount = keepsUnknownPrice
    ? { amountMinor: original.amountMinor }
    : parseAmount(values.amount, currency);
  if ('error' in amount) errors.amount = amount.error;

  const billingCycle = cycleOf(values);
  if (!billingCycle) errors.interval = true;

  // Une date passée qui n'a pas été touchée ne bloque pas (FR-11.5).
  const isValidDate = /^\d{4}-\d{2}-\d{2}$/.test(date) && date >= today;
  if (!isValidDate && date !== original?.nextRenewalDate) errors.date = true;

  if ('error' in amount || !billingCycle || Object.keys(errors).length > 0) return { errors };
  return {
    draft: {
      name,
      amountMinor: amount.amountMinor,
      currency,
      billingCycle,
      nextRenewalDate: date,
      category,
      status,
      notes: values.notes.trim() || undefined,
    },
  };
}
