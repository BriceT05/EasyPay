// @vitest-environment node
import { describe, expect, test } from 'vitest';
import { createSubscription, historyEntries, updateSubscription } from './changes';

const id = '3f2b8a4e-6c1d-4e5f-8a9b-0c1d2e3f4a5b';
const created = '2026-12-23T10:00:00.000Z';
const later = '2027-01-10T08:00:00.000Z';
const draft = {
  name: 'Netflix',
  amountMinor: 5_000,
  currency: 'XOF',
  billingCycle: { unit: 'month', interval: 1 },
  nextRenewalDate: '2027-01-31',
  category: 'streaming',
  status: 'active',
  tracked: true,
} as const;
const subscription = createSubscription(draft, id, created);

let count = 0;
const newId = () => `00000000-0000-4000-8000-${String(++count).padStart(12, '0')}`;

describe('création', () => {
  test('le jour d’origine vient de la première date', () => {
    expect(subscription).toEqual({
      ...draft,
      id,
      anchorDay: 31,
      createdAt: created,
      updatedAt: created,
    });
  });

  test('une devise inconnue est refusée', () => {
    expect(() => createSubscription({ ...draft, currency: 'ZZZ' }, id, created)).toThrow();
  });
});

describe('modification', () => {
  const february = { ...subscription, nextRenewalDate: '2027-02-28' };

  test('changer un autre champ conserve le jour d’origine (FR-11.4)', () => {
    const renamed = updateSubscription(february, { name: 'Netflix 4K' }, later);

    expect(renamed).toEqual({ ...february, name: 'Netflix 4K', updatedAt: later });
  });

  test('renvoyer la même date conserve aussi le jour d’origine', () => {
    const same = { name: 'Autre', nextRenewalDate: '2027-02-28' };

    expect(updateSubscription(february, same, later).anchorDay).toBe(31);
  });

  test('choisir une nouvelle date redéfinit le jour d’origine (FR-11.4)', () => {
    expect(updateSubscription(february, { nextRenewalDate: '2027-03-05' }, later).anchorDay).toBe(
      5,
    );
  });

  test('passer de semaines ou jours à mois ou ans repart du jour affiché', () => {
    const weekly = {
      ...subscription,
      billingCycle: { unit: 'week', interval: 1 },
      nextRenewalDate: '2027-02-04',
      anchorDay: 28,
    } as const;
    const monthly = { billingCycle: { unit: 'month', interval: 1 } } as const;
    const daily = { billingCycle: { unit: 'day', interval: 10 } } as const;
    const yearly = { billingCycle: { unit: 'year', interval: 1 } } as const;

    expect(updateSubscription(weekly, monthly, later).anchorDay).toBe(4);
    expect(updateSubscription({ ...weekly, ...daily }, yearly, later).anchorDay).toBe(4);
    expect(updateSubscription(weekly, daily, later).anchorDay).toBe(28);
    expect(updateSubscription(february, yearly, later).anchorDay).toBe(31);
  });

  test('enregistrer sans rien changer ne modifie rien, pas même la date de modification', () => {
    expect(updateSubscription(subscription, { ...draft, name: ' Netflix ' }, later)).toBe(
      subscription,
    );
  });

  test('un abonnement dont la devise n’est plus connue reste modifiable', () => {
    const unknown = { ...subscription, currency: 'ZZZ' };

    expect(updateSubscription(unknown, { notes: 'À vérifier' }, later).notes).toBe('À vérifier');
    expect(() => updateSubscription(subscription, { currency: 'ZZZ' }, later)).toThrow();
  });
});

describe('historique (HIS.1, HIS.2, V-7)', () => {
  const entriesFor = (changes: Parameters<typeof updateSubscription>[1]) =>
    historyEntries(subscription, updateSubscription(subscription, changes, later), newId);

  test('un changement de montant garde l’ancienne et la nouvelle valeur', () => {
    expect(entriesFor({ amountMinor: 6_000 })).toEqual([
      {
        id: expect.any(String),
        subscriptionId: id,
        changedAt: later,
        type: 'price',
        before: { amountMinor: 5_000, currency: 'XOF' },
        after: { amountMinor: 6_000, currency: 'XOF' },
      },
    ]);
  });

  test('changer la devise seule est un changement de prix', () => {
    expect(entriesFor({ currency: 'XAF' })).toMatchObject([{ type: 'price' }]);
  });

  test('changer le statut ajoute une entrée', () => {
    expect(entriesFor({ status: 'paused' })).toMatchObject([
      { type: 'status', before: 'active', after: 'paused' },
    ]);
  });

  test('prix et statut changés ensemble : deux entrées', () => {
    expect(entriesFor({ amountMinor: 1, status: 'cancelled' })).toHaveLength(2);
  });

  test('nom, catégorie, notes, date et suivi n’ajoutent rien', () => {
    const others = {
      name: 'X',
      category: 'other',
      notes: 'X',
      nextRenewalDate: '2027-04-01',
      tracked: false,
    } as const;

    expect(entriesFor(others)).toEqual([]);
    expect(entriesFor({})).toEqual([]);
  });
});
