import { readFile } from 'node:fs/promises';
import AxeBuilder from '@axe-core/playwright';
import { expect, type Page, test } from '@playwright/test';
import {
  NETFLIX,
  open,
  openDashboard,
  openSettings,
  openSubscriptions,
  panel,
  row,
  rows,
  samples,
  stored,
} from './app';
import { database } from './database';

test.use({ locale: 'fr-FR', colorScheme: 'light' });

const button = (page: Page, name: string) => page.getByRole('button', { name, exact: true });
const inPanel = (page: Page, name: string) =>
  panel(page).getByRole('button', { name, exact: true });

const historyEntry = {
  id: '6f2b8a4e-6c1d-4e5f-8a9b-0c1d2e3f4a5b',
  subscriptionId: NETFLIX,
  changedAt: '2026-12-10T10:00:00.000Z',
  type: 'price',
  before: { amountMinor: 4000, currency: 'XOF' },
  after: { amountMinor: 5000, currency: 'XOF' },
};
const file = (changes: object = {}) => ({
  format: 'subscription-tracker-backup',
  schemaVersion: 1,
  exportedAt: '2026-12-20T10:00:00.000Z',
  subscriptions: [stored(NETFLIX, 'Netflix')],
  history: [historyEntry],
  settings: { theme: 'dark' },
  ...changes,
});

async function chooseFile(page: Page, content: string | object) {
  await button(page, 'Importer').click();
  await page.getByTestId('backup-file').setInputFiles({
    name: 'sauvegarde.json',
    mimeType: 'application/json',
    buffer: Buffer.from(typeof content === 'string' ? content : JSON.stringify(content)),
  });
}

async function content(page: Page) {
  return {
    subscriptions: await database(page, 'subscriptions', { all: true }),
    history: await database(page, 'history', { all: true }),
  };
}

test('exporter, tout supprimer puis restaurer rend les mêmes données (FR-60, FR-62)', async ({
  page,
}) => {
  await open(page);
  await openSettings(page);
  await database(page, 'history', { put: historyEntry });
  await page.getByRole('group', { name: 'Thème' }).getByRole('button', { name: 'Sombre' }).click();
  const before = await content(page);
  const requests: string[] = [];
  page.on('request', (request) => {
    if (!request.url().startsWith('blob:')) requests.push(request.url());
  });

  const downloading = page.waitForEvent('download');
  await button(page, 'Exporter').click();
  const download = await downloading;
  await expect(page.getByText('Sauvegarde exportée')).toBeVisible();
  expect(download.suggestedFilename()).toBe('subscription-tracker-2026-12-23.json');
  expect(requests).toEqual([]);
  const text = await readFile(await download.path(), 'utf8');
  expect(JSON.parse(text)).toMatchObject({ schemaVersion: 1, settings: { theme: 'dark' } });

  await button(page, 'Tout supprimer').click();
  await expect(panel(page)).toContainText("3 abonnements et tout l'historique");
  await inPanel(page, 'Continuer sans exporter').click();
  await inPanel(page, 'Tout supprimer').click();

  await expect(
    page.getByRole('heading', { level: 1, name: 'Bienvenue dans Ritmelia' }),
  ).toBeVisible();
  await expect(page.getByText('Toutes les données ont été supprimées')).toBeVisible();
  await expect(page.getByRole('heading', { level: 1 })).toBeFocused();
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'light');
  expect(await content(page)).toEqual({ subscriptions: [], history: [] });
  expect(await database(page, 'settings', { all: true })).toEqual([]);
  expect(await page.evaluate(() => localStorage.length)).toBe(0);

  await page.reload();
  await expect(
    page.getByRole('heading', { level: 1, name: 'Bienvenue dans Ritmelia' }),
  ).toBeVisible();
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'light');

  await openSettings(page);
  await chooseFile(page, text);
  await expect(panel(page)).toContainText('3 abonnements trouvés');
  await inPanel(page, 'Remplacer').first().click();
  await inPanel(page, 'Remplacer').last().click();
  await expect(page.getByText('Sauvegarde restaurée')).toBeVisible();
  await openSubscriptions(page);
  await expect(rows(page)).toHaveCount(2);
  expect(await content(page)).toEqual(before);
});

test('abandonner la suppression totale ne modifie rien (FR-62.2)', async ({ page }) => {
  await open(page);
  await openSettings(page);
  const before = await content(page);

  await button(page, 'Tout supprimer').click();
  await page.keyboard.press('Escape');
  await expect(panel(page)).toBeHidden();
  await button(page, 'Tout supprimer').click();
  const downloading = page.waitForEvent('download');
  await inPanel(page, 'Exporter une sauvegarde').click();
  await downloading;
  await expect(panel(page).getByRole('status')).toHaveText('Sauvegarde exportée');
  await inPanel(page, 'Continuer').click();
  await inPanel(page, 'Conserver mes données').click();

  await expect(panel(page)).toBeHidden();
  expect(await content(page)).toEqual(before);
});

test('un « Annuler » encore affiché ne ramène rien après une suppression totale', async ({
  page,
}) => {
  await open(page);
  await row(page, 'Netflix').click();
  await inPanel(page, 'Supprimer').click();
  await inPanel(page, 'Supprimer Netflix').click();
  await expect(button(page, 'Annuler')).toBeVisible();

  await openSettings(page);
  await button(page, 'Tout supprimer').click();
  await inPanel(page, 'Continuer sans exporter').click();
  await inPanel(page, 'Tout supprimer').click();

  await expect(page.getByText('Toutes les données ont été supprimées')).toBeVisible();
  // Sans attendre : après 5 secondes, il aurait disparu de toute façon.
  expect(await button(page, 'Annuler').count()).toBe(0);
});

for (const [reason, value, message] of [
  ['du texte', 'bonjour', "n'est pas une sauvegarde Ritmelia valide"],
  ['un champ manquant', file({ history: undefined }), "n'est pas une sauvegarde Ritmelia valide"],
  ['une version plus récente', file({ schemaVersion: 2 }), "d'une version plus récente"],
  ['trop de données', ' '.repeat(5 * 1024 * 1024 + 1), 'dépasse 5 Mo'],
  [
    'une devise inconnue',
    file({ subscriptions: [stored(NETFLIX, 'Netflix', { currency: 'ZZZ' })] }),
    'devise inconnue : ZZZ',
  ],
] as const) {
  test(`un fichier est refusé sans rien modifier : ${reason} (FR-61.3)`, async ({ page }) => {
    await open(page);
    await openSettings(page);
    const before = await content(page);
    await chooseFile(page, value);
    await expect(panel(page).getByRole('alert')).toContainText(message);
    await expect(panel(page).getByRole('alert')).toContainText("Aucune donnée n'a été modifiée.");
    expect(await content(page)).toEqual(before);
  });
}

test('l’aperçu montre le contenu, et le fermer ne modifie rien (FR-61.1, FR-61.2)', async ({
  page,
}) => {
  await open(page);
  await openSettings(page);
  const before = await content(page);
  await chooseFile(page, file());
  await expect(panel(page)).toContainText('1 abonnement trouvé');
  await expect(panel(page)).toContainText('Sauvegarde du 20 décembre 2026');
  await expect(panel(page).getByRole('list', { name: 'Contenu du fichier' })).toContainText(
    'Netflix',
  );
  await inPanel(page, 'Remplacer').click();
  await expect(panel(page)).toContainText('Vos 3 abonnements actuels et leur historique');
  await inPanel(page, 'Annuler').click();
  await expect(panel(page)).toBeHidden();
  expect(await content(page)).toEqual(before);
});

test('« Fusionner » ajoute sans rien effacer et signale les homonymes (FR-61.5, V-1)', async ({
  page,
}) => {
  await open(page);
  await openSettings(page);
  const name = '<img src=x onerror="document.title=1">';
  await chooseFile(
    page,
    file({
      subscriptions: [
        stored('7f2b8a4e-6c1d-4e5f-8a9b-0c1d2e3f4a5b', 'netflix'),
        stored('8f2b8a4e-6c1d-4e5f-8a9b-0c1d2e3f4a5b', name),
      ],
      history: [],
    }),
  );
  await expect(panel(page)).toContainText('porte déjà ce nom sur cet appareil : netflix');
  await inPanel(page, 'Fusionner').last().click();

  await expect(page.getByText('2 abonnements ajoutés')).toBeVisible();
  await openSubscriptions(page);
  await expect(row(page, 'Netflix')).toHaveCount(2);
  // Un nom contenant du HTML reste du texte (FR-61.9).
  await expect(rows(page).getByText(name)).toBeVisible();
  await expect(page).toHaveTitle('Abonnements – Ritmelia');
});

test('le rappel de sauvegarde suit V-3 (FR-65)', async ({ page }) => {
  const reminder = page.getByText('Pensez à exporter une sauvegarde.');
  // Abonnements créés le 1er décembre à 10 h UTC.
  await openDashboard(page, samples);
  await expect(reminder).toBeHidden();

  await page.clock.setSystemTime(new Date('2026-12-31T10:00:00Z'));
  await page.reload();
  await expect(reminder).toBeVisible();
  await button(page, 'Plus tard').click();
  await expect(reminder).toBeHidden();
  await expect
    .poll(() => database(page, 'settings', { get: 'reminderSnoozedUntil' }))
    .toMatchObject({ value: expect.stringMatching(/^2027-01-07T10:00:/) });

  await page.clock.setSystemTime(new Date('2027-01-07T10:01:00Z'));
  await page.reload();
  await expect(reminder).toBeVisible();
  const downloading = page.waitForEvent('download');
  await page.getByRole('main').getByRole('button', { name: 'Exporter' }).click();
  await downloading;
  await expect(reminder).toBeHidden();
});

for (const colorScheme of ['light', 'dark'] as const) {
  test(`réglages, aperçu et confirmations sans erreur axe ni débordement (${colorScheme})`, async ({
    page,
  }) => {
    test.slow();
    await page.emulateMedia({ colorScheme, reducedMotion: 'reduce' });
    await page.setViewportSize({ width: 320, height: 640 });
    await open(page);
    await openSettings(page);
    const check = async () => {
      expect((await new AxeBuilder({ page }).analyze()).violations).toEqual([]);
      const overflow = await page.evaluate(() =>
        [document.documentElement, ...document.querySelectorAll('dialog[open]')].some(
          (element) => element.scrollWidth > element.clientWidth,
        ),
      );
      expect(overflow).toBe(false);
    };
    await check();
    await chooseFile(page, 'bonjour');
    await expect(panel(page).getByRole('alert')).toBeVisible();
    await check();
    await page.keyboard.press('Escape');
    await chooseFile(page, file());
    await inPanel(page, 'Remplacer').click();
    await check();
    await page.keyboard.press('Escape');
    await button(page, 'Tout supprimer').hover();
    await check();
    await button(page, 'Tout supprimer').click();
    await inPanel(page, 'Continuer sans exporter').hover();
    await check();
    await inPanel(page, 'Continuer sans exporter').click();
    await check();
  });
}
