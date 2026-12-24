import AxeBuilder from '@axe-core/playwright';
import { expect, type Page, test } from '@playwright/test';
import {
  CANVA,
  ICLOUD,
  NETFLIX,
  openDashboard,
  openStatistics,
  openSubscriptions,
  panel,
  stored,
} from './app';

test.use({ locale: 'fr-FR', colorScheme: 'light' });

const SPOTIFY = '6f2b8a4e-6c1d-4e5f-8a9b-0c1d2e3f4a5b';
const netflix = stored(NETFLIX, 'Netflix');
const spotify = stored(SPOTIFY, 'Spotify', { amountMinor: 2000, category: 'music' });
const canva = stored(CANVA, 'Canva', {
  amountMinor: 30_000,
  billingCycle: { unit: 'year', interval: 1 },
  category: 'software',
});
const domain = stored(ICLOUD, 'Domaine', {
  amountMinor: 1000,
  currency: 'EUR',
  billingCycle: { unit: 'year', interval: 1 },
  category: 'cloud',
});
const excluded = [
  stored(CANVA.replace('4', 'a'), 'En pause', { status: 'paused' }),
  stored(CANVA.replace('4', 'b'), 'Annulé', { status: 'cancelled' }),
  stored(CANVA.replace('4', 'c'), 'Non suivi', { tracked: false }),
];

const main = (page: Page) => page.getByRole('main');
const totals = (page: Page) => main(page).getByRole('definition');
const ranking = (page: Page) =>
  main(page).getByRole('list', { name: 'Les plus coûteux' }).getByRole('listitem');
const shares = (page: Page, name: string | RegExp = 'Par catégorie, par mois') =>
  main(page).getByRole('list', { name }).getByRole('listitem');
const currency = (page: Page) => main(page).getByRole('group', { name: 'Devise' });

test('comparaison, classement et répartition de référence (FR-50 à FR-52)', async ({ page }) => {
  await openStatistics(page, [spotify, canva, netflix, ...excluded]);
  await expect(page).toHaveURL('/statistics');
  await expect(page).toHaveTitle('Statistiques – Ritmelia');
  await expect(page.getByRole('heading', { level: 1 })).toBeFocused();
  await expect(totals(page)).toHaveText([/9\s500\sF\sCFA/, /114\s000\sF\sCFA/]);
  await expect(ranking(page)).toHaveText([
    /1.*Netflix.*Streaming.*5\s000\sF\sCFA.*par mois/,
    /2.*Canva.*Logiciels.*2\s500\sF\sCFA/,
    /3.*Spotify.*Musique.*2\s000\sF\sCFA/,
  ]);
  await expect(shares(page)).toHaveText([/Streaming.*53\s%/, /Logiciels.*26\s%/, /Musique.*21\s%/]);
  // Une seule devise : rien à choisir.
  await expect(currency(page)).toHaveCount(0);
});

test('les montants sont ceux du tableau de bord (FR-50.1, FR-52.1)', async ({ page }) => {
  await openDashboard(page, [netflix, spotify, canva]);
  const total = main(page).getByRole('group', { name: 'Total par devise' }).locator('.sr-only');
  const monthly = await total.innerText();
  await main(page).getByRole('button', { name: 'Par an' }).click();
  await expect(total).not.toHaveText(monthly);
  const annual = await total.innerText();
  const categories = await shares(page, /^Répartition/).allInnerTexts();

  await page.getByRole('link', { name: 'Statistiques', exact: true }).click();
  await expect(totals(page).locator('.sr-only')).toHaveText([monthly, annual]);
  expect(await shares(page).allInnerTexts()).toEqual(categories);
});

test('chaque devise a ses statistiques, et chaque total son arrondi (FR-51.1, FR-52.2)', async ({
  page,
}) => {
  await openStatistics(page, [netflix, spotify, domain]);
  await expect(currency(page).getByRole('button')).toHaveText(['F CFA', 'EUR']);
  await expect(ranking(page)).toHaveCount(2);
  await currency(page).getByRole('button', { name: 'EUR' }).click();
  // 0,83 × 12 donnerait 9,96 €.
  await expect(totals(page)).toHaveText([/0,83\s€/, /10,00\s€/]);
  await expect(ranking(page)).toHaveText([/Domaine.*0,83\s€/]);
  await expect(shares(page)).toHaveText([/Cloud.*0,83\s€.*100\s%/]);
});

test('au-delà de quatre devises, une liste remplace les boutons', async ({ page }) => {
  await openStatistics(
    page,
    ['XOF', 'EUR', 'USD', 'GBP', 'CHF'].map((code, index) =>
      stored(SPOTIFY.replace('6', `${index}`), `Service ${code}`, { currency: code }),
    ),
  );
  const list = main(page).getByRole('combobox', { name: 'Devise' });
  await expect(list.getByRole('option')).toHaveCount(5);
  await list.selectOption('USD');
  await expect(ranking(page)).toHaveText([/Service USD/]);
});

test('mettre en pause depuis le classement met l’écran à jour', async ({ page }) => {
  await openStatistics(page, [netflix, spotify]);
  await ranking(page)
    .getByRole('button', { name: /Spotify/ })
    .click();
  await panel(page).getByRole('button', { name: 'En pause' }).click();
  await page.keyboard.press('Escape');
  await expect(ranking(page)).toHaveText([/Netflix/]);
  await expect(totals(page).first()).toContainText(/5\s000\sF\sCFA/);
  await expect(page.getByRole('heading', { level: 1 })).toBeFocused();
});

test('sans abonnement actif et suivi, un texte remplace les graphiques', async ({ page }) => {
  await openStatistics(page, excluded);
  await expect(
    page.getByText('Ajoutez un abonnement actif et suivi pour voir vos statistiques.'),
  ).toBeVisible();
  await expect(main(page).getByRole('list')).toHaveCount(0);
  await expect(totals(page)).toHaveCount(0);
});

test('l’adresse directe et le retour vers une autre section fonctionnent', async ({ page }) => {
  await openStatistics(page, [netflix]);
  await page.reload();
  await expect(ranking(page)).toHaveCount(1);
  await openSubscriptions(page);
  await page.goBack();
  await expect(ranking(page)).toHaveCount(1);
});

for (const colorScheme of ['light', 'dark'] as const) {
  test.describe(colorScheme, () => {
    test.use({ colorScheme });
    test('accessible, sans défilement horizontal de 320 à 1440 px', async ({ page }) => {
      const large = { ...netflix, name: 'Un nom vraiment très long '.repeat(3).trim() };
      await openStatistics(page, [{ ...large, amountMinor: 999_999_999_999 }, spotify, domain]);
      expect((await new AxeBuilder({ page }).analyze()).violations).toEqual([]);
      for (const width of [320, 390, 768, 1024, 1440]) {
        await page.setViewportSize({ width, height: 900 });
        expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(width);
      }
    });
  });
}
