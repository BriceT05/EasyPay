import AxeBuilder from '@axe-core/playwright';
import { expect, type Page, test } from '@playwright/test';
import { NETFLIX, open, openSettings, panel, row, rows, stored } from './app';
import { database } from './database';

test.use({ locale: 'fr-FR', colorScheme: 'light' });

const LANGUAGE_KEY = 'subscription-tracker:language';
const choice = (page: Page, group: string, name: string) =>
  page.getByRole('group', { name: group }).getByRole('button', { name, exact: true });
const link = (page: Page, name: string) => page.getByRole('link', { name, exact: true });
const title = (page: Page) => page.getByRole('heading', { level: 1 });

/** Compte les changements de section animés. */
async function countTransitions(page: Page) {
  await page.addInitScript(() => {
    const start = document.startViewTransition;
    document.startViewTransition = function (this: Document, ...args) {
      document.documentElement.dataset.transitions = String(
        Number(document.documentElement.dataset.transitions ?? 0) + 1,
      );
      return start.apply(this, args);
    };
  });
  return () => page.evaluate(() => Number(document.documentElement.dataset.transitions ?? 0));
}

test('les sections ont une adresse, un titre et suivent le bouton Retour', async ({ page }) => {
  await open(page);
  await expect(page).toHaveURL('/subscriptions');
  await expect(page).toHaveTitle('Abonnements – Ritmelia');
  await expect(link(page, 'Abonnements')).toHaveAttribute('aria-current', 'page');

  await link(page, 'Paramètres').click();
  await expect(page).toHaveURL('/settings');
  await expect(page).toHaveTitle('Paramètres – Ritmelia');
  await expect(title(page)).toHaveText('Paramètres');
  await expect(title(page)).toBeFocused();
  await expect(link(page, 'Paramètres')).toHaveAttribute('aria-current', 'page');
  await expect(link(page, 'Abonnements')).not.toHaveAttribute('aria-current', 'page');

  await page.reload();
  await expect(title(page)).toHaveText('Paramètres');
  await page.goBack();
  await expect(rows(page).first()).toBeVisible();
});

test('une adresse inconnue mène au tableau de bord', async ({ page }) => {
  await page.goto('/nulle-part');
  await expect(page).toHaveURL('/');
  await expect(title(page)).toHaveText('Bienvenue dans Ritmelia');
});

test('le changement de section est animé à la souris, immédiat au clavier', async ({ page }) => {
  const transitions = await countTransitions(page);
  await open(page, []);
  await link(page, 'Paramètres').click();
  await expect(title(page)).toHaveText('Paramètres');
  expect(await transitions()).toBe(1);

  await link(page, 'Abonnements').focus();
  await page.keyboard.press('Enter');
  await expect(title(page)).toHaveText('Abonnements');
  expect(await transitions()).toBe(1);
});

test('aucune animation de section en mouvement réduit', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  const transitions = await countTransitions(page);
  await open(page, []);
  await openSettings(page);
  expect(await transitions()).toBe(0);
});

test('changer de langue traduit tout, sans toucher aux données (FR-64)', async ({ page }) => {
  const saved = stored(NETFLIX, 'Abonnement télé', { amountMinor: 1299, currency: 'EUR' });
  await open(page, [saved]);
  await expect(row(page, 'Abonnement télé')).toContainText('12,99');
  await openSettings(page);
  await expect(choice(page, 'Langue', 'Français')).toHaveAttribute('aria-pressed', 'true');

  await choice(page, 'Langue', 'English').click();
  await expect(title(page)).toHaveText('Settings');
  await expect(page).toHaveTitle('Settings – Ritmelia');
  await expect(page.locator('html')).toHaveAttribute('lang', 'en');
  await expect(choice(page, 'Language', 'English')).toHaveAttribute('aria-pressed', 'true');
  await expect
    .poll(() => database(page, 'settings', { get: 'language' }))
    .toMatchObject({ value: 'en' });

  await page.reload();
  await expect(title(page)).toHaveText('Settings');
  await link(page, 'Subscriptions').click();
  const item = page.getByRole('listitem').filter({ hasText: 'Abonnement télé' });
  await expect(item).toContainText('€12.99');
  expect(await database(page, 'subscriptions', { get: NETFLIX })).toEqual(saved);
});

test('la langue est retrouvée dans la base, qui l’emporte sur la copie (D-05)', async ({
  page,
}) => {
  await page.goto('/settings');
  await choice(page, 'Langue', 'English').click();
  await expect
    .poll(() => database(page, 'settings', { get: 'language' }))
    .toMatchObject({ value: 'en' });

  await page.evaluate((key) => localStorage.setItem(key, 'fr'), LANGUAGE_KEY);
  await page.reload();
  await expect(title(page)).toHaveText('Settings');
  expect(await page.evaluate((key) => localStorage.getItem(key), LANGUAGE_KEY)).toBe('en');
});

test('tout supprimer rend aussi la langue du navigateur (FR-62)', async ({ page }) => {
  await page.goto('/settings');
  await choice(page, 'Langue', 'English').click();
  await page.getByRole('button', { name: 'Delete everything' }).click();
  await panel(page).getByRole('button', { name: 'Continue without exporting' }).click();
  await panel(page).getByRole('button', { name: 'Delete everything' }).click();

  await expect(title(page)).toHaveText('Bienvenue dans Ritmelia');
  await expect(title(page)).toBeFocused();
  await expect(page.getByText('Toutes les données ont été supprimées')).toBeVisible();
  expect(await page.evaluate(() => localStorage.length)).toBe(0);
  expect(await database(page, 'settings', { all: true })).toEqual([]);
});

test('le délai des échéances vaut 3 jours et le choix est conservé (FR-40.1, FR-40.4)', async ({
  page,
}) => {
  await page.goto('/settings');
  await expect(
    page.getByText('Ritmelia ne peut pas vous prévenir quand il est fermé.'),
  ).toBeVisible();
  await expect(choice(page, 'Délai', '3 jours')).toHaveAttribute('aria-pressed', 'true');

  await choice(page, 'Délai', '7 jours').click();
  await expect(choice(page, 'Délai', '7 jours')).toHaveAttribute('aria-pressed', 'true');
  await expect
    .poll(() => database(page, 'settings', { get: 'noticeDays' }))
    .toMatchObject({ value: 7 });
  await page.reload();
  await expect(choice(page, 'Délai', '7 jours')).toHaveAttribute('aria-pressed', 'true');
});

test('« Votre avis » avertit que les messages sont publics et ouvre GitHub à part', async ({
  page,
}) => {
  await page.goto('/settings');
  await expect(page.getByText('Les messages sont publics, sur GitHub')).toBeVisible();
  const feedback = page.getByRole('link', { name: /Donner votre avis/ });
  await expect(feedback).toHaveAttribute('href', 'https://github.com/BriceT05/EasyPay/issues/new');
  await expect(feedback).toHaveAttribute('target', '_blank');
  await expect(feedback).toHaveAttribute('rel', /noreferrer/);
});

for (const locale of ['fr-FR', 'en-US']) {
  test.describe(locale, () => {
    test.use({ locale });
    for (const colorScheme of ['light', 'dark'] as const) {
      test(`aucune erreur axe ni débordement à 320 px (${colorScheme})`, async ({ page }) => {
        await page.emulateMedia({ colorScheme, reducedMotion: 'reduce' });
        await page.setViewportSize({ width: 320, height: 640 });
        await page.goto('/settings');
        await expect(page.locator('fieldset [aria-pressed=true]')).toHaveCount(3);
        expect((await new AxeBuilder({ page }).analyze()).violations).toEqual([]);
        expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
      });
    }
  });
}
