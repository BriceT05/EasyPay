// @vitest-environment node
import { describe, expect, test } from 'vitest';
import { roundHalfEven } from '../money/fraction';
import type { BillingCycle } from '../subscription/schema';
import { annualCost, monthlyCost, totalsByCurrency } from './cost';

const charge = (
  amountMinor: number,
  currency: string,
  interval: number,
  unit: BillingCycle['unit'],
) => ({
  amountMinor,
  currency,
  billingCycle: { interval, unit },
});

describe('coûts mensuel et annuel (FR-20)', () => {
  test.each([
    [5_000, 'XOF', 1, 'month', 5_000n, 60_000n],
    [30_000, 'XOF', 1, 'year', 2_500n, 30_000n],
    [1_000, 'XOF', 1, 'week', 4_333n, 52_000n],
    [10_000, 'XOF', 6, 'month', 1_667n, 20_000n],
    [30, 'XOF', 1, 'year', 2n, 30n],
    [18, 'XOF', 1, 'year', 2n, 18n],
    [2_999, 'EUR', 3, 'month', 1_000n, 11_996n],
    [100, 'EUR', 10, 'day', 304n, 3_650n],
  ] as const)(
    '%i %s, cycle %i %s → %s par mois, %s par an (FR-20.1)',
    (amount, currency, interval, unit, monthly, annual) => {
      const item = charge(amount, currency, interval, unit);

      expect(roundHalfEven(monthlyCost(item))).toBe(monthly);
      expect(roundHalfEven(annualCost(item))).toBe(annual);
    },
  );

  test('un montant non entier est refusé (FR-20.3)', () => {
    expect(() => annualCost(charge(12.5, 'EUR', 1, 'month'))).toThrow(RangeError);
  });
});

describe('totaux par devise', () => {
  test('exemple de référence : 9 500 XOF par mois, 114 000 XOF par an', () => {
    const totals = totalsByCurrency([
      charge(5_000, 'XOF', 1, 'month'),
      charge(2_000, 'XOF', 1, 'month'),
      charge(30_000, 'XOF', 1, 'year'),
    ]);

    expect(totals).toEqual([{ currency: 'XOF', monthly: 9_500n, annual: 114_000n }]);
  });

  test('le total part des valeurs exactes : 13 000 et non 12 999 (FR-20.2)', () => {
    const weekly = charge(1_000, 'XOF', 1, 'week');

    expect(totalsByCurrency([weekly, weekly, weekly])[0]?.monthly).toBe(13_000n);
  });

  test('deux devises ne sont jamais additionnées (FR-23.1)', () => {
    const totals = totalsByCurrency([
      charge(5_000, 'XOF', 1, 'month'),
      charge(1_299, 'EUR', 1, 'month'),
      charge(4_500, 'XOF', 1, 'month'),
    ]);

    expect(totals).toEqual([
      { currency: 'XOF', monthly: 9_500n, annual: 114_000n },
      { currency: 'EUR', monthly: 1_299n, annual: 15_588n },
    ]);
  });

  test('une devise inconnue n’entre dans aucun total (FR-23.3)', () => {
    expect(totalsByCurrency([charge(100, 'ZZZ', 1, 'month')])).toEqual([]);
  });

  test('sans abonnement, il n’y a aucun total', () => {
    expect(totalsByCurrency([])).toEqual([]);
  });
});
