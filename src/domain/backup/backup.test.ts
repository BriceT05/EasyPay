// @vitest-environment node
import { describe, expect, test } from 'vitest';
import type { Subscription } from '../subscription/schema';
import { type Backup, namesakes, parseBackup, subscriptionsToWrite } from './backup';

const ID = '3f2b8a4e-6c1d-4e5f-8a9b-0c1d2e3f4a5b';
const OTHER_ID = '4f2b8a4e-6c1d-4e5f-8a9b-0c1d2e3f4a5b';

const netflix: Subscription = {
  id: ID,
  name: 'Netflix',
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
};

const backup: Backup = {
  format: 'subscription-tracker-backup',
  schemaVersion: 1,
  exportedAt: '2026-12-20T10:00:00.000Z',
  subscriptions: [netflix],
  history: [
    {
      id: '5f2b8a4e-6c1d-4e5f-8a9b-0c1d2e3f4a5b',
      subscriptionId: ID,
      changedAt: '2026-12-10T10:00:00.000Z',
      type: 'status',
      before: 'paused',
      after: 'active',
    },
  ],
  settings: { theme: 'dark' },
};

const parse = (value: unknown) => parseBackup(JSON.stringify(value));

describe('lecture d’une sauvegarde (FR-61.3)', () => {
  test('un fichier valide est rendu à l’identique', () => {
    expect(parse(backup)).toEqual({ backup });
  });

  test.each([
    ['du texte', 'bonjour'],
    ['un fichier vide', ''],
    ['un JSON coupé', JSON.stringify(backup).slice(0, -5)],
    ['une liste', '[]'],
    ['null', 'null'],
  ])('%s est refusé', (_, text) => {
    expect(parseBackup(text)).toEqual({ error: 'invalid' });
  });

  test.each(['format', 'schemaVersion', 'exportedAt', 'subscriptions', 'history', 'settings'])(
    'sans « %s », le fichier est refusé',
    (field) => {
      expect(parse({ ...backup, [field]: undefined })).toEqual({ error: 'invalid' });
    },
  );

  test.each([
    ['un autre format', { format: 'autre' }],
    ['un champ manquant', { subscriptions: [{ ...netflix, name: undefined }] }],
    ['un prix négatif', { subscriptions: [{ ...netflix, amountMinor: -1 }] }],
    ['deux fois le même identifiant', { subscriptions: [netflix, netflix] }],
    ['deux fois la même entrée', { history: [...backup.history, ...backup.history] }],
    ['un historique sans abonnement', { subscriptions: [] }],
    ['une version nulle', { schemaVersion: 0 }],
  ])('%s fait refuser tout le fichier', (_, changes) => {
    expect(parse({ ...backup, ...changes })).toEqual({ error: 'invalid' });
  });

  test('une devise inconnue est nommée, une seule fois', () => {
    const subscriptions = [
      { ...netflix, currency: 'ZZZ' },
      { ...netflix, id: OTHER_ID, currency: 'ZZZ' },
    ];
    expect(parse({ ...backup, subscriptions })).toEqual({ error: 'currency', codes: ['ZZZ'] });
  });

  test('une version plus récente est reconnue même si son contenu a changé (V-6)', () => {
    const { format } = backup;
    expect(parse({ format, schemaVersion: 2, items: [] })).toEqual({ error: 'newer' });
  });
});

describe('fusion (V-1)', () => {
  const renamed = (name: string, updatedAt: string) => ({ ...netflix, name, updatedAt });

  test('un abonnement inconnu est ajouté, même s’il porte un nom déjà utilisé', () => {
    const incoming = { ...netflix, id: OTHER_ID };
    expect(subscriptionsToWrite([netflix], [incoming])).toEqual({ added: [incoming], updated: [] });
    expect(namesakes([netflix], [incoming])).toEqual(['Netflix']);
  });

  test('la version modifiée le plus récemment est gardée (FR-61.6)', () => {
    const newer = renamed('Netflix Famille', '2026-12-15T10:00:00.000Z');
    expect(subscriptionsToWrite([netflix], [newer])).toEqual({ added: [], updated: [newer] });
    expect(subscriptionsToWrite([newer], [netflix])).toEqual({ added: [], updated: [] });
  });

  test('à égalité, celle de l’appareil est gardée', () => {
    const incoming = renamed('Autre nom', netflix.updatedAt);
    expect(subscriptionsToWrite([netflix], [incoming])).toEqual({ added: [], updated: [] });
  });

  test('le même abonnement des deux côtés n’est pas un homonyme', () => {
    expect(namesakes([netflix], [netflix])).toEqual([]);
  });

  test('un homonyme est reconnu sans tenir compte des majuscules', () => {
    expect(namesakes([netflix], [{ ...netflix, id: OTHER_ID, name: 'NETFLIX' }])).toEqual([
      'NETFLIX',
    ]);
  });
});
