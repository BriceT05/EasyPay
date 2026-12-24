import { expect, type Page } from '@playwright/test';
import { database } from './database';

export const NETFLIX = '3f2b8a4e-6c1d-4e5f-8a9b-0c1d2e3f4a5b';
export const CANVA = '4f2b8a4e-6c1d-4e5f-8a9b-0c1d2e3f4a5b';
export const ICLOUD = '5f2b8a4e-6c1d-4e5f-8a9b-0c1d2e3f4a5b';

export const stored = (id: string, name: string, changes: object = {}) => ({
  id,
  name,
  amountMinor: 5000,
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

export const samples = [
  stored(NETFLIX, 'Netflix'),
  stored(CANVA, 'Canva', {
    amountMinor: 30_000,
    billingCycle: { unit: 'year', interval: 1 },
    nextRenewalDate: '2027-01-15',
    anchorDay: 15,
    category: 'software',
    status: 'paused',
  }),
  stored(ICLOUD, 'iCloud+', {
    amountMinor: 299,
    currency: 'EUR',
    nextRenewalDate: '2026-12-26',
    anchorDay: 26,
    category: 'cloud',
    tracked: false,
  }),
];

export const rows = (page: Page) =>
  page.getByRole('list', { name: 'Abonnements' }).getByRole('listitem');
export const row = (page: Page, name: string) => rows(page).getByRole('button', { name });
export const panel = (page: Page) => page.getByRole('dialog');
export const addButton = (page: Page) =>
  page.getByRole('button', { name: 'Ajouter un abonnement', exact: true });

/** Ouvre l'application le 23 décembre 2026 avec ces abonnements déjà enregistrés. */
export async function open(page: Page, subscriptions: object[] = samples) {
  await page.clock.setSystemTime(new Date(2026, 11, 23, 12));
  await page.goto('/subscriptions');
  await expect(page.getByText("Vous n'avez encore aucun abonnement.")).toBeVisible();
  for (const subscription of subscriptions) {
    await database(page, 'subscriptions', { put: subscription });
  }
  if (subscriptions.length > 0) {
    await page.reload();
    await expect(rows(page).first()).toBeVisible();
  }
}

export async function openSettings(page: Page) {
  await page.getByRole('link', { name: 'Paramètres', exact: true }).click();
  await expect(page.getByRole('heading', { level: 1, name: 'Paramètres' })).toBeVisible();
}

export async function openSubscriptions(page: Page) {
  await page.getByRole('link', { name: 'Abonnements', exact: true }).click();
  await expect(page.getByRole('heading', { level: 1, name: 'Abonnements' })).toBeVisible();
}

/** Ouvre le tableau de bord le 23 décembre 2026 avec ces abonnements déjà enregistrés. */
export async function openDashboard(page: Page, subscriptions: object[]) {
  await open(page, subscriptions);
  await page.goto('/');
  await expect(page.getByRole('heading', { level: 1 })).toHaveText(
    subscriptions.length > 0 ? 'Tableau de bord' : 'Bienvenue dans EasyPay',
  );
}

/** Ouvre le calendrier le 23 décembre 2026 avec ces abonnements déjà enregistrés. */
export async function openCalendar(page: Page, subscriptions: object[]) {
  await open(page, subscriptions);
  await page.getByRole('link', { name: 'Calendrier', exact: true }).click();
  await expect(page.getByRole('group', { name: 'Affichage' })).toBeVisible();
}

/** Ouvre les statistiques le 23 décembre 2026 avec ces abonnements déjà enregistrés. */
export async function openStatistics(page: Page, subscriptions: object[]) {
  await open(page, subscriptions);
  await page.getByRole('link', { name: 'Statistiques', exact: true }).click();
  await expect(page.getByRole('heading', { level: 1, name: 'Statistiques' })).toBeVisible();
}
