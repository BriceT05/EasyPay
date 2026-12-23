// @vitest-environment node
import { describe, expect, test } from 'vitest';
import type { Subscription } from '../subscription/schema';
import { monthOf, renewalsOfMonth, shiftMonth, weeksOfMonth } from './month';

const make = (name: string, changes: Partial<Subscription> = {}): Subscription => ({
  id: name,
  name,
  amountMinor: 5_000,
  currency: 'XOF',
  billingCycle: { unit: 'month', interval: 1 },
  nextRenewalDate: '2026-12-28',
  anchorDay: 28,
  category: 'streaming',
  status: 'active',
  tracked: true,
  createdAt: '2026-12-01T10:00:00.000Z',
  updatedAt: '2026-12-01T10:00:00.000Z',
  ...changes,
});
const TODAY = '2026-12-23';

test('un mois est désigné par son premier jour', () => {
  expect(monthOf('2026-12-23')).toBe('2026-12-01');
});

test.each([
  ['2026-12-01', 1, '2027-01-01'],
  ['2027-01-01', -1, '2026-12-01'],
  ['2026-12-01', 14, '2028-02-01'],
])('depuis %s, un décalage de %i mois mène à %s', (month, offset, expected) => {
  expect(shiftMonth(month, offset)).toBe(expected);
});

describe('semaines d’un mois, du lundi au dimanche', () => {
  test('les jours hors du mois sont vides', () => {
    const weeks = weeksOfMonth('2026-12-01');
    expect(weeks).toHaveLength(5);
    expect(weeks[0]).toEqual([
      null,
      '2026-12-01',
      '2026-12-02',
      '2026-12-03',
      '2026-12-04',
      '2026-12-05',
      '2026-12-06',
    ]);
    expect(weeks[4]).toEqual([
      '2026-12-28',
      '2026-12-29',
      '2026-12-30',
      '2026-12-31',
      null,
      null,
      null,
    ]);
  });

  test.each([
    // Février 2027 commence un lundi et finit un dimanche.
    ['2027-02-01', 4, 28],
    ['2028-02-01', 5, 29],
    // Août 2027 commence un dimanche.
    ['2027-08-01', 6, 31],
  ])('%s occupe %i semaines et compte %i jours', (month, weekCount, dayCount) => {
    const weeks = weeksOfMonth(month);
    expect(weeks).toHaveLength(weekCount);
    expect(weeks.every((week) => week.length === 7)).toBe(true);
    expect(weeks.flat().filter(Boolean)).toHaveLength(dayCount);
  });
});

describe('échéances d’un mois (FR-30.1)', () => {
  const datesOf = (subscription: Subscription, month: string) =>
    renewalsOfMonth([subscription], month, TODAY, 'fr').map(({ date }) => date);

  test('un abonnement hebdomadaire y figure plusieurs fois', () => {
    const weekly = make('Hebdo', { billingCycle: { unit: 'week', interval: 1 } });
    expect(datesOf(weekly, '2027-01-01')).toEqual([
      '2027-01-04',
      '2027-01-11',
      '2027-01-18',
      '2027-01-25',
    ]);
  });

  test('les bornes du mois sont comprises, et le 31 revient après un mois court', () => {
    const daily = make('Quotidien', { billingCycle: { unit: 'day', interval: 1 } });
    expect(datesOf(daily, '2027-01-01')).toHaveLength(31);
    const last = make('Fin de mois', { nextRenewalDate: '2026-12-31', anchorDay: 31 });
    expect(datesOf(last, '2027-02-01')).toEqual(['2027-02-28']);
    expect(datesOf(last, '2027-03-01')).toEqual(['2027-03-31']);
  });

  test('un abonnement annuel ne figure que dans son mois', () => {
    const yearly = make('Annuel', { billingCycle: { unit: 'year', interval: 1 } });
    expect(datesOf(yearly, '2027-01-01')).toEqual([]);
    expect(datesOf(yearly, '2027-12-01')).toEqual(['2027-12-28']);
  });

  test('le mois en cours part d’aujourd’hui, compris', () => {
    const daily = make('Quotidien', {
      nextRenewalDate: '2026-12-20',
      billingCycle: { unit: 'day', interval: 1 },
    });
    expect(datesOf(daily, '2026-12-01')).toHaveLength(9);
    expect(datesOf(daily, '2026-12-01')[0]).toBe(TODAY);
  });

  test('le délai se compte depuis aujourd’hui, pas depuis le début du mois', () => {
    const [day] = renewalsOfMonth([make('Netflix')], '2027-01-01', TODAY, 'fr');
    expect(day).toMatchObject({ date: '2027-01-28', daysLeft: 36 });
  });

  test('un même jour réunit ses abonnements par ordre alphabétique', () => {
    const [day] = renewalsOfMonth([make('Spotify'), make('Netflix')], '2026-12-01', TODAY, 'fr');
    expect(day?.subscriptions.map(({ name }) => name)).toEqual(['Netflix', 'Spotify']);
  });

  test('un mois déjà passé est vide', () => {
    expect(datesOf(make('Netflix'), '2026-11-01')).toEqual([]);
  });
});
