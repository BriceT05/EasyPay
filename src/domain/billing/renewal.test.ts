// @vitest-environment node
import { afterEach, describe, expect, test, vi } from 'vitest';
import type { BillingCycle } from '../subscription/schema';
import { advanceRenewal, anchorDayOf, civilDateOf, nextRenewal } from './renewal';

const cycle = (interval: number, unit: BillingCycle['unit']): BillingCycle => ({ interval, unit });
const monthly = cycle(1, 'month');

function following(first: string, billingCycle: BillingCycle, count: number) {
  const anchorDay = anchorDayOf(first);
  const dates: string[] = [];
  let date = first;
  while (dates.length < count) {
    date = nextRenewal({ nextRenewalDate: date, billingCycle, anchorDay });
    dates.push(date);
  }
  return dates;
}

const schedules: [string, BillingCycle, string[]][] = [
  ['2027-01-31', monthly, ['2027-02-28', '2027-03-31', '2027-04-30']],
  ['2028-01-31', monthly, ['2028-02-29', '2028-03-31']],
  ['2028-02-29', cycle(1, 'year'), ['2029-02-28', '2030-02-28', '2031-02-28', '2032-02-29']],
  ['2026-08-31', cycle(6, 'month'), ['2027-02-28', '2027-08-31']],
  ['2026-12-28', cycle(1, 'week'), ['2027-01-04', '2027-01-11']],
  ['2026-12-24', cycle(10, 'day'), ['2027-01-03', '2027-01-13']],
];

afterEach(() => {
  vi.unstubAllEnvs();
});

describe('prochaine échéance (FR-21)', () => {
  test.each(schedules)('%s, cycle %o → %j (FR-21.1)', (first, billingCycle, expected) => {
    expect(following(first, billingCycle, expected.length)).toEqual(expected);
  });

  // Dakar, Paris (heure d'été), Apia et Honolulu : de UTC+13 à UTC-10.
  test.each([
    ['Africa/Dakar', 0],
    ['Europe/Paris', -60],
    ['Pacific/Apia', -780],
    ['Pacific/Honolulu', 600],
  ])('mêmes dates dans le fuseau %s, heure d’été comprise (FR-21.2)', (zone, offset) => {
    vi.stubEnv('TZ', zone);
    expect(new Date(2027, 0, 1).getTimezoneOffset()).toBe(offset);

    for (const [first, billingCycle, expected] of schedules) {
      expect(following(first, billingCycle, expected.length)).toEqual(expected);
    }
    // Passages à l'heure d'été et à l'heure d'hiver en Europe.
    expect(following('2027-03-27', cycle(1, 'day'), 2)).toEqual(['2027-03-28', '2027-03-29']);
    expect(following('2027-10-30', cycle(1, 'day'), 2)).toEqual(['2027-10-31', '2027-11-01']);
  });
});

describe('date du jour', () => {
  test.each([
    ['Pacific/Honolulu', '2026-12-31'],
    ['Pacific/Apia', '2027-01-01'],
  ])('suit la date locale de l’appareil (%s)', (zone, expected) => {
    vi.stubEnv('TZ', zone);

    expect(civilDateOf(new Date('2027-01-01T00:30:00Z'))).toBe(expected);
  });
});

describe('avancement automatique (FR-22)', () => {
  const subscription = {
    nextRenewalDate: '2026-12-28',
    billingCycle: monthly,
    anchorDay: 28,
    status: 'active',
  } as const;

  test('rattrape toutes les échéances passées (FR-22.1)', () => {
    expect(advanceRenewal(subscription, '2027-03-05')).toBe('2027-03-28');
  });

  test('une échéance du jour n’avance que le lendemain (FR-22.2)', () => {
    expect(advanceRenewal(subscription, '2026-12-28')).toBe('2026-12-28');
    expect(advanceRenewal(subscription, '2026-12-29')).toBe('2027-01-28');
  });

  test.each(['paused', 'cancelled'] as const)(
    'statut %s : la date est conservée (FR-22.3)',
    (status) => {
      expect(advanceRenewal({ ...subscription, status }, '2027-03-05')).toBe('2026-12-28');
    },
  );

  test('le jour d’origine revient après un mois court', () => {
    const endOfMonth = { ...subscription, nextRenewalDate: '2027-02-28', anchorDay: 31 };

    expect(advanceRenewal(endOfMonth, '2027-03-01')).toBe('2027-03-31');
  });

  test('un cycle en jours garde son rythme après une longue absence', () => {
    const everyTenDays = { ...subscription, billingCycle: cycle(10, 'day') };

    expect(advanceRenewal(everyTenDays, '2027-01-07')).toBe('2027-01-07');
    expect(advanceRenewal(everyTenDays, '2027-01-08')).toBe('2027-01-17');
  });

  test.each([0, -1, 1.5])(
    'un intervalle de %d est refusé au lieu de bloquer l’application',
    (n) => {
      expect(() =>
        advanceRenewal({ ...subscription, billingCycle: cycle(n, 'month') }, '2027-03-05'),
      ).toThrow(RangeError);
    },
  );
});
