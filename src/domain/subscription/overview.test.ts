// @vitest-environment node
import { describe, expect, test } from 'vitest';
import {
  breakdownByCategory,
  countByStatus,
  countedSubscriptions,
  currenciesByUse,
  rankByCost,
  renewalsByDay,
  upcomingRenewals,
} from './overview';
import type { Subscription } from './schema';

let created = 0;
const make = (name: string, changes: Partial<Subscription> = {}): Subscription => ({
  id: `id-${++created}`,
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

test('chaque statut est compté, suivi ou non (FR-01)', () => {
  const counts = countByStatus([
    make('A'),
    make('B', { tracked: false }),
    make('C', { status: 'paused' }),
    make('D', { status: 'cancelled', tracked: false }),
  ]);
  expect(counts).toEqual({ total: 4, active: 2, paused: 1, cancelled: 1 });
});

test('seuls les abonnements actifs et suivis comptent (FR-02.2)', () => {
  const counted = countedSubscriptions([
    make('Netflix'),
    make('Pause', { status: 'paused' }),
    make('Annulé', { status: 'cancelled' }),
    make('Non suivi', { tracked: false }),
  ]);
  expect(counted.map(({ name }) => name)).toEqual(['Netflix']);
});

test('la devise la plus utilisée vient d’abord, puis l’ordre alphabétique', () => {
  const inCurrency = (currency: string) => make(currency, { currency });
  expect(currenciesByUse(['USD', 'XOF', 'EUR', 'XOF'].map(inCurrency))).toEqual([
    'XOF',
    'EUR',
    'USD',
  ]);
});

test('une devise absente de la table n’a pas de total (FR-23.3)', () => {
  expect(currenciesByUse([make('Inconnu', { currency: 'ZZZ' })])).toEqual([]);
});

describe('prochains renouvellements (FR-03)', () => {
  const names = (subscriptions: Subscription[], today = TODAY) =>
    upcomingRenewals(subscriptions, today, 'fr').map(({ subscription }) => subscription.name);

  test('cinq au plus, par date puis par nom, chacun une seule fois', () => {
    expect(
      names([
        make('F', { nextRenewalDate: '2027-02-01' }),
        make('Zoom'),
        make('Émission'),
        make('Chaque jour', {
          nextRenewalDate: TODAY,
          billingCycle: { unit: 'day', interval: 1 },
        }),
        make('D', { nextRenewalDate: '2026-12-30' }),
        make('E', { nextRenewalDate: '2026-12-31' }),
      ]),
    ).toEqual(['Chaque jour', 'Émission', 'Zoom', 'D', 'E']);
  });

  test('le délai se compte en jours civils', () => {
    const [today, tomorrow, later] = upcomingRenewals(
      [
        make('A', { nextRenewalDate: '2026-12-23' }),
        make('B', { nextRenewalDate: '2026-12-24' }),
        make('C', { nextRenewalDate: '2027-01-02' }),
      ],
      TODAY,
      'fr',
    );
    expect([today?.daysLeft, tomorrow?.daysLeft, later?.daysLeft]).toEqual([0, 1, 10]);
  });

  test('application restée ouverte : une date dépassée avance', () => {
    expect(upcomingRenewals([make('Netflix')], '2026-12-29', 'fr')[0]).toMatchObject({
      date: '2027-01-28',
      daysLeft: 30,
    });
  });
});

describe('échéances par jour', () => {
  test('toutes les échéances de la période, bornes comprises, groupées par jour', () => {
    const days = renewalsByDay(
      [
        make('Spotify', { amountMinor: 2_000 }),
        make('Netflix'),
        make('Hebdo', {
          nextRenewalDate: '2026-12-23',
          billingCycle: { unit: 'week', interval: 1 },
        }),
        make('Trop tard', { nextRenewalDate: '2027-01-22' }),
      ],
      TODAY,
      '2027-01-21',
      'fr',
    );
    expect(days.map(({ date, daysLeft }) => [date, daysLeft])).toEqual([
      ['2026-12-23', 0],
      ['2026-12-28', 5],
      ['2026-12-30', 7],
      ['2027-01-06', 14],
      ['2027-01-13', 21],
      ['2027-01-20', 28],
    ]);
    expect(days[1]?.subscriptions.map(({ name }) => name)).toEqual(['Netflix', 'Spotify']);
    expect(days[1]?.amountMinor).toBe(7_000n);
  });

  test('le 31 revient après un mois court', () => {
    const days = renewalsByDay(
      [make('Fin de mois', { nextRenewalDate: '2027-01-31', anchorDay: 31 })],
      '2027-01-30',
      '2027-03-31',
      'fr',
    );
    expect(days.map(({ date }) => date)).toEqual(['2027-01-31', '2027-02-28', '2027-03-31']);
  });
});

describe('répartition par catégorie (FR-04)', () => {
  const canva = make('Canva', {
    amountMinor: 30_000,
    billingCycle: { unit: 'year', interval: 1 },
    category: 'software',
  });

  test('abonnements de référence : 74 % et 26 % (FR-04.2)', () => {
    const shares = breakdownByCategory(
      [canva, make('Netflix'), make('Spotify', { amountMinor: 2_000 })],
      'XOF',
    );
    expect(shares).toMatchObject([
      { category: 'streaming', monthly: 7_000n, percent: 74, ratio: 1 },
      { category: 'software', monthly: 2_500n, percent: 26 },
    ]);
    expect(shares[1]?.ratio).toBeCloseTo(2_500 / 7_000, 3);
  });

  test('une seule devise à la fois (FR-04.1)', () => {
    expect(breakdownByCategory([canva, make('Cloud', { currency: 'EUR' })], 'EUR')).toMatchObject([
      { category: 'streaming', monthly: 5_000n, percent: 100 },
    ]);
  });

  test('trois parts égales valent 33 % chacune, dans l’ordre des catégories (FR-04.3)', () => {
    const shares = breakdownByCategory(
      (['music', 'cloud', 'streaming'] as const).map((category) => make(category, { category })),
      'XOF',
    );
    expect(shares.map(({ category, percent }) => [category, percent])).toEqual([
      ['streaming', 33],
      ['music', 33],
      ['cloud', 33],
    ]);
  });

  test('une part non nulle sous 1 % vaut « moins de 1 » (FR-04.3)', () => {
    const shares = breakdownByCategory(
      [
        make('Grand', { amountMinor: 99_100 }),
        make('Petit', { amountMinor: 900, category: 'news' }),
      ],
      'XOF',
    );
    expect(shares.map(({ percent }) => percent)).toEqual([99, 'below1']);
  });
});

describe('classement par coût mensuel (FR-51)', () => {
  const rank = (subscriptions: Subscription[], currency = 'XOF') =>
    rankByCost(subscriptions, currency, 'fr').map(({ subscription, monthly }) => [
      subscription.name,
      monthly,
    ]);

  test('du plus cher au moins cher, ramené au mois, une devise à la fois (FR-51.1)', () => {
    const subscriptions = [
      make('Spotify', { amountMinor: 2_000 }),
      make('Canva', { amountMinor: 30_000, billingCycle: { unit: 'year', interval: 1 } }),
      make('Cloud', { amountMinor: 299, currency: 'EUR' }),
      make('Netflix'),
    ];
    expect(rank(subscriptions)).toEqual([
      ['Netflix', 5_000n],
      ['Canva', 2_500n],
      ['Spotify', 2_000n],
    ]);
    expect(rank(subscriptions, 'EUR')).toEqual([['Cloud', 299n]]);
  });

  test('les valeurs exactes départagent deux montants arrondis identiques (FR-51.2)', () => {
    const yearly = { unit: 'year', interval: 1 } as const;
    expect(
      rank([
        make('A', { amountMinor: 1_200, billingCycle: yearly }),
        make('B', { amountMinor: 1_201, billingCycle: yearly }),
      ]),
    ).toEqual([
      ['B', 100n],
      ['A', 100n],
    ]);
  });

  test('à égalité exacte, l’ordre est alphabétique (FR-51.2)', () => {
    const names = ['Zoom', 'Écran', 'abc'].map((name) => make(name));
    expect(rank(names).map(([name]) => name)).toEqual(['abc', 'Écran', 'Zoom']);
  });
});
