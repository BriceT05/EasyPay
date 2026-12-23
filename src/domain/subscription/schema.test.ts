// @vitest-environment node
import { describe, expect, test, vi } from 'vitest';
import { storedSubscriptionSchema, subscriptionSchema } from './schema';

const valid = {
  id: '3f2b8a4e-6c1d-4e5f-8a9b-0c1d2e3f4a5b',
  name: 'Netflix',
  amountMinor: 5_000,
  currency: 'XOF',
  billingCycle: { unit: 'month', interval: 1 },
  nextRenewalDate: '2027-02-28',
  anchorDay: 31,
  category: 'streaming',
  status: 'active',
  tracked: true,
  createdAt: '2026-12-23T10:00:00.000Z',
  updatedAt: '2026-12-23T10:00:00.000Z',
};

const accepts = (changes: object) => subscriptionSchema.safeParse({ ...valid, ...changes }).success;

describe('abonnement valide', () => {
  test('est restitué à l’identique, avec ou sans notes', () => {
    expect(subscriptionSchema.parse(valid)).toEqual(valid);
    const withNotes = { ...valid, notes: 'Compte familial' };
    expect(subscriptionSchema.parse(withNotes)).toEqual(withNotes);
  });

  test('les espaces autour du nom sont retirés (FR-10.5)', () => {
    expect(subscriptionSchema.parse({ ...valid, name: '  Netflix ' }).name).toBe('Netflix');
  });

  test('un nom contenant du HTML reste du texte (FR-61.9)', () => {
    const name = '<b>Netflix</b>';
    expect(subscriptionSchema.parse({ ...valid, name }).name).toBe(name);
  });

  test.each([
    ['nom de 80 caractères', { name: 'a'.repeat(80) }],
    ['notes de 500 caractères', { notes: 'a'.repeat(500) }],
    ['29 février bissextile', { nextRenewalDate: '2028-02-29' }],
    ['fréquence de 999', { billingCycle: { unit: 'day', interval: 999 } }],
  ])('accepte : %s', (_, changes) => {
    expect(accepts(changes)).toBe(true);
  });
});

describe('valeurs refusées', () => {
  test.each(Object.keys(valid))('champ « %s » manquant (FR-61.3)', (field) => {
    expect(accepts({ [field]: undefined })).toBe(false);
  });

  test.each([
    ['nom vide', { name: '' }],
    ['nom composé d’espaces', { name: '   ' }],
    ['nom de 81 caractères', { name: 'a'.repeat(81) }],
    ['notes de 501 caractères', { notes: 'a'.repeat(501) }],
    ['montant nul', { amountMinor: 0 }],
    ['montant négatif', { amountMinor: -1 }],
    ['montant non entier', { amountMinor: 12.5 }],
    ['montant trop grand pour être exact', { amountMinor: 2 ** 53 }],
    ['montant en texte', { amountMinor: '5000' }],
    ['fréquence nulle', { billingCycle: { unit: 'month', interval: 0 } }],
    ['fréquence non entière', { billingCycle: { unit: 'month', interval: 1.5 } }],
    ['fréquence de quatre chiffres', { billingCycle: { unit: 'month', interval: 1000 } }],
    ['unité de cycle inconnue', { billingCycle: { unit: 'hour', interval: 1 } }],
    ['date inexistante', { nextRenewalDate: '2027-02-29' }],
    ['date avec une heure', { nextRenewalDate: '2027-02-28T00:00:00Z' }],
    ['jour d’origine 0', { anchorDay: 0 }],
    ['jour d’origine 32', { anchorDay: 32 }],
    ['catégorie inconnue', { category: 'crypto' }],
    ['statut inconnu', { status: 'expired' }],
    ['suivi en texte', { tracked: 'true' }],
    ['identifiant qui n’est pas un UUID', { id: '42' }],
    ['horodatage sans millisecondes', { updatedAt: '2026-12-23T10:00:00Z' }],
  ])('%s', (_, changes) => {
    expect(accepts(changes)).toBe(false);
  });
});

describe('devise inconnue', () => {
  const unknown = { ...valid, currency: 'ZZZ' };

  test('refusée à la saisie et à l’import, sur le champ concerné (FR-61.3)', () => {
    expect(subscriptionSchema.safeParse(unknown).error?.issues[0]?.path).toEqual(['currency']);
  });

  test('conservée si l’abonnement est déjà enregistré (FR-23.3)', () => {
    expect(storedSubscriptionSchema.parse(unknown)).toEqual(unknown);
  });

  test('un code mal formé est refusé partout', () => {
    expect(storedSubscriptionSchema.safeParse({ ...valid, currency: 'eur' }).success).toBe(false);
  });
});

test('la validation ne génère pas de code, ce que la politique de sécurité interdira', async () => {
  // Zod ne fait cet essai qu'une fois : il faut une copie neuve du module pour l'observer.
  vi.resetModules();
  const generator = vi.fn();
  vi.stubGlobal('Function', generator);
  try {
    const fresh = await import('./schema');
    expect(fresh.subscriptionSchema.safeParse(valid).success).toBe(true);
  } finally {
    vi.unstubAllGlobals();
  }
  expect(generator).not.toHaveBeenCalled();
});
