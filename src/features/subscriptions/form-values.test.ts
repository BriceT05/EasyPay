// @vitest-environment node
import { describe, expect, test } from 'vitest';
import { createSubscription } from '../../domain/subscription/changes';
import { chargeOf, emptyValues, type FormValues, validate, valuesOf } from './form-values';

const today = '2026-12-23';
const filled: FormValues = {
  ...emptyValues('EUR'),
  name: ' Netflix ',
  amount: '12,50',
  date: '2026-12-28',
};
const check = (changes: Partial<FormValues>) => validate({ ...filled, ...changes }, today);

describe('ajout (FR-10)', () => {
  test('cinq champs suffisent ; le reste a une valeur par défaut (FR-10.1, FR-10.2)', () => {
    expect(validate(filled, today)).toEqual({
      draft: {
        name: 'Netflix',
        amountMinor: 1_250,
        currency: 'EUR',
        billingCycle: { unit: 'month', interval: 1 },
        nextRenewalDate: '2026-12-28',
        category: 'other',
        status: 'active',
        notes: undefined,
      },
    });
  });

  test('toutes les erreurs sont signalées ensemble (FR-10.4)', () => {
    const empty = { ...emptyValues('EUR'), name: '  ', cycle: 'custom', interval: '0' } as const;

    expect(validate(empty, today)).toEqual({
      errors: { name: true, amount: 'invalid', interval: true, date: true },
    });
  });

  test('des décimales de trop sont refusées selon la devise (FR-10.6)', () => {
    expect(check({ currency: 'XOF' })).toEqual({ errors: { amount: 'tooManyDecimals' } });
  });

  test('aujourd’hui est accepté, hier est refusé', () => {
    expect(check({ date: today })).toHaveProperty('draft');
    expect(check({ date: '2026-12-22' })).toEqual({ errors: { date: true } });
    expect(check({ date: '12026-12-28' })).toEqual({ errors: { date: true } });
  });

  test.each([
    ['week', { unit: 'week', interval: 1 }],
    ['quarter', { unit: 'month', interval: 3 }],
    ['year', { unit: 'year', interval: 1 }],
  ] as const)('cycle « %s »', (cycle, billingCycle) => {
    expect(check({ cycle })).toMatchObject({ draft: { billingCycle } });
  });

  test('fréquence personnalisée : un entier de 1 à 999 (FR-10.5, FR-10.8)', () => {
    const custom = (interval: string) => check({ cycle: 'custom', interval, unit: 'day' });

    expect(custom('45')).toMatchObject({ draft: { billingCycle: { unit: 'day', interval: 45 } } });
    for (const invalid of ['', '1,5', '-2', '1000']) {
      expect(custom(invalid)).toEqual({ errors: { interval: true } });
    }
  });
});

describe('modification (FR-11)', () => {
  const original = createSubscription(
    {
      name: 'Canva',
      amountMinor: 1_205,
      currency: 'EUR',
      billingCycle: { unit: 'month', interval: 2 },
      nextRenewalDate: '2026-11-30',
      category: 'software',
      status: 'paused',
      tracked: false,
      notes: 'Équipe',
    },
    '3f2b8a4e-6c1d-4e5f-8a9b-0c1d2e3f4a5b',
    '2026-10-01T10:00:00.000Z',
  );
  const values = valuesOf(original, ',');

  test('le formulaire reprend toutes les valeurs (FR-11.1)', () => {
    expect(values).toEqual({
      name: 'Canva',
      amount: '12,05',
      currency: 'EUR',
      cycle: 'custom',
      interval: '2',
      unit: 'month',
      date: '2026-11-30',
      category: 'software',
      status: 'paused',
      notes: 'Équipe',
    });
    expect(valuesOf({ ...original, billingCycle: { unit: 'month', interval: 3 } }, ',').cycle).toBe(
      'quarter',
    );
    expect(valuesOf({ ...original, amountMinor: 5_000, currency: 'XOF' }, ',').amount).toBe('5000');
    expect(valuesOf({ ...original, amountMinor: 5 }, '.').amount).toBe('0.05');
  });

  test('une date passée non touchée ne bloque pas (FR-11.5), une autre date passée si', () => {
    expect(validate({ ...values, notes: '' }, today, original)).toMatchObject({
      draft: { nextRenewalDate: '2026-11-30', notes: undefined },
    });
    expect(validate({ ...values, date: '2026-12-01' }, today, original)).toEqual({
      errors: { date: true },
    });
  });

  test('une devise devenue inconnue n’empêche pas de modifier le reste', () => {
    const unknown = { ...original, currency: 'ZZZ' };
    const edited = { ...valuesOf(unknown, ','), name: 'Canva Pro' };

    expect(edited.amount).toBe('');
    expect(validate(edited, today, unknown)).toMatchObject({
      draft: { name: 'Canva Pro', amountMinor: 1_205, currency: 'ZZZ' },
    });
    expect(validate({ ...edited, amount: '3' }, today, unknown)).toEqual({
      errors: { amount: 'unknownCurrency' },
    });
  });
});

test('le coût estimé n’est calculé que si le prix et le cycle sont valides', () => {
  expect(chargeOf(filled)).toEqual({
    amountMinor: 1_250,
    currency: 'EUR',
    billingCycle: { unit: 'month', interval: 1 },
  });
  expect(chargeOf({ ...filled, amount: '' })).toBeUndefined();
  expect(chargeOf({ ...filled, cycle: 'custom', interval: '' })).toBeUndefined();
});
