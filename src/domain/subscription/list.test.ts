// @vitest-environment node
import { describe, expect, test } from 'vitest';
import { createSubscription, type SubscriptionDraft } from './changes';
import { defaultCriteria, type ListCriteria, selectSubscriptions } from './list';

const make = (name: string, changes: Partial<SubscriptionDraft> = {}) =>
  createSubscription(
    {
      name,
      amountMinor: 1_000,
      currency: 'EUR',
      billingCycle: { unit: 'month', interval: 1 },
      nextRenewalDate: '2027-01-15',
      category: 'other',
      status: 'active',
      tracked: true,
      ...changes,
    },
    '3f2b8a4e-6c1d-4e5f-8a9b-0c1d2e3f4a5b',
    '2026-12-23T10:00:00.000Z',
  );

const names = (subscriptions: ReturnType<typeof make>[], criteria: Partial<ListCriteria> = {}) =>
  selectSubscriptions(subscriptions, { ...defaultCriteria, ...criteria }, 'fr').map(
    ({ name }) => name,
  );

describe('recherche et filtres (FR-15)', () => {
  const all = [
    make('Netflix', { category: 'streaming' }),
    make('Disney+', { category: 'streaming', status: 'cancelled' }),
    make('Game Pass', { category: 'games', tracked: false }),
    make('Netto Drive', { category: 'cloud', status: 'paused' }),
  ];

  test('par défaut : les abonnements suivis, quel que soit leur statut (FR-15.1)', () => {
    expect(names(all)).toEqual(['Disney+', 'Netflix', 'Netto Drive']);
  });

  test('suivi : « Non suivis » et « Tous » (FR-14.2)', () => {
    expect(names(all, { tracking: 'untracked' })).toEqual(['Game Pass']);
    expect(names(all, { tracking: 'all' })).toHaveLength(4);
  });

  test('une partie du nom suffit, sans tenir compte des majuscules (FR-15.2)', () => {
    expect(names(all, { query: ' NET ' })).toEqual(['Netflix', 'Netto Drive']);
    expect(names(all, { query: 'flix' })).toEqual(['Netflix']);
  });

  test('la recherche et tous les filtres se combinent (FR-15.3)', () => {
    expect(names(all, { query: 'net', status: 'paused' })).toEqual(['Netto Drive']);
    expect(names(all, { query: 'net', status: 'paused', category: 'streaming' })).toEqual([]);
    expect(names(all, { tracking: 'all', category: 'games', query: 'pass' })).toEqual([
      'Game Pass',
    ]);
  });
});

describe('tri (FR-15.4)', () => {
  test('par date puis par nom', () => {
    const list = [
      make('Zoom'),
      make('Émile'),
      make('Fnac'),
      make('Premier', { nextRenewalDate: '2027-01-02' }),
    ];

    expect(names(list)).toEqual(['Premier', 'Émile', 'Fnac', 'Zoom']);
  });

  test('par nom', () => {
    expect(names([make('b'), make('É'), make('A')], { sort: 'name' })).toEqual(['A', 'b', 'É']);
  });

  test('par montant : groupé par devise, puis du plus cher au moins cher par mois', () => {
    const list = [
      make('30 000 par an', {
        amountMinor: 30_000,
        currency: 'XOF',
        billingCycle: { unit: 'year', interval: 1 },
      }),
      make('5 000 par mois', { amountMinor: 5_000, currency: 'XOF' }),
      make('3 euros', { amountMinor: 300 }),
      make('1 euro par semaine', { amountMinor: 100, billingCycle: { unit: 'week', interval: 1 } }),
    ];

    expect(names(list, { sort: 'amount' })).toEqual([
      '1 euro par semaine',
      '3 euros',
      '5 000 par mois',
      '30 000 par an',
    ]);
  });
});
