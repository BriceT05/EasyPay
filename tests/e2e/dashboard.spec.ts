import AxeBuilder from '@axe-core/playwright';
import { expect, type Page, test } from '@playwright/test';
import { CANVA, ICLOUD, NETFLIX, openDashboard, openSettings, panel, row, stored } from './app';
import { database } from './database';

test.use({ locale: 'fr-FR', colorScheme: 'light' });

const SPOTIFY = '6f2b8a4e-6c1d-4e5f-8a9b-0c1d2e3f4a5b';
const netflix = stored(NETFLIX, 'Netflix');
const spotify = stored(SPOTIFY, 'Spotify', {
  amountMinor: 2000,
  nextRenewalDate: '2027-01-02',
  anchorDay: 2,
  category: 'music',
});
const canva = stored(CANVA, 'Canva', {
  amountMinor: 30_000,
  billingCycle: { unit: 'year', interval: 1 },
  nextRenewalDate: '2027-01-15',
  anchorDay: 15,
  category: 'software',
});
const icloud = stored(ICLOUD, 'iCloud+', {
  amountMinor: 299,
  currency: 'EUR',
  nextRenewalDate: '2026-12-26',
  anchorDay: 26,
  category: 'cloud',
});
const reference = [netflix, spotify, canva];

const title = (page: Page) => page.getByRole('heading', { level: 1 });
const button = (page: Page, name: string | RegExp) => page.getByRole('button', { name });
const total = (page: Page) => page.getByRole('group', { name: 'Total par devise' });
const next = (page: Page) =>
  page.getByRole('list', { name: 'Prochains renouvellements' }).getByRole('listitem');
const shares = (page: Page) =>
  page.getByRole('list', { name: /^Répartition par mois/ }).getByRole('listitem');
const timeline = (page: Page) =>
  page.getByRole('slider', { name: 'Échéances des 30 prochains jours' });

test('les totaux de référence, par mois et par an (FR-01, FR-02.1, FR-02.4)', async ({ page }) => {
  await openDashboard(page, [...reference, stored(ICLOUD, 'Arrêté', { status: 'cancelled' })]);
  await expect(page).toHaveTitle('Tableau de bord – Ritmelia');
  await expect(page.getByText('4 abonnements : 3 actifs, 0 en pause, 1 annulé')).toBeVisible();
  await expect(page.getByText('Dépense estimée')).toBeVisible();
  await expect(page.getByText(/52 semaines et 365 jours/)).toBeVisible();
  await expect(total(page)).toContainText(/9\s500\sF\sCFA/);
  await button(page, 'Par an').click();
  await expect(total(page)).toContainText(/114\s000\sF\sCFA/);
});

test('mettre en pause depuis le tableau change le total sans recharger (FR-02.2)', async ({
  page,
}) => {
  await openDashboard(page, reference);
  await next(page)
    .getByRole('button', { name: /Spotify/ })
    .click();
  await panel(page).getByRole('button', { name: 'En pause' }).click();
  await page.keyboard.press('Escape');
  await expect(total(page)).toContainText(/7\s500\sF\sCFA/);
  await expect(next(page).filter({ hasText: 'Spotify' })).toHaveCount(0);
  await expect(title(page)).toHaveText('Tableau de bord');
});

test('chaque devise a son total, ses échéances et sa répartition (FR-02.3, FR-04.1)', async ({
  page,
}) => {
  await openDashboard(page, [...reference, icloud]);
  await expect(button(page, /9\s500\sF\sCFA/)).toHaveAttribute('aria-pressed', 'true');
  await expect(shares(page)).toHaveText([
    /Streaming.*5\s000\sF\sCFA.*53\s%/,
    /Logiciels.*2\s500\sF\sCFA.*26\s%/,
    /Musique.*2\s000\sF\sCFA.*21\s%/,
  ]);

  await button(page, /2,99\s€/)
    .first()
    .click();
  await expect(page.getByRole('heading', { name: 'Répartition par mois, en euros' })).toBeVisible();
  await expect(shares(page)).toHaveText([/Cloud.*2,99\s€.*100\s%/]);
  await expect(timeline(page)).toHaveAttribute('aria-valuetext', /^iCloud\+/);
  // Les prochains renouvellements réunissent toutes les devises, sans les additionner.
  await expect(next(page)).toHaveCount(4);
});

test('les prochains renouvellements suivent le délai choisi (FR-03, FR-40.2, FR-40.3)', async ({
  page,
}) => {
  await openDashboard(page, [
    ...reference,
    icloud,
    stored(SPOTIFY.replace('6', 'a'), 'Aujourd’hui', { nextRenewalDate: '2026-12-23' }),
    stored(SPOTIFY.replace('6', 'b'), 'Demain', { nextRenewalDate: '2026-12-24' }),
  ]);
  await expect(next(page)).toHaveText([
    /Aujourd’hui.*23 décembre.*aujourd'hui/,
    /Demain.*24 décembre.*demain/,
    /iCloud\+.*26 décembre.*2,99\s€.*dans 3 jours/,
    /Netflix.*28 décembre.*dans 5 jours/,
    /Spotify.*2 janvier.*dans 10 jours/,
  ]);
  await expect(next(page).locator('[data-soon]')).toHaveCount(3);

  await openSettings(page);
  await button(page, '7 jours').click();
  await page.getByRole('link', { name: /Tableau de bord|Accueil/ }).click();
  await expect(next(page).locator('[data-soon]')).toHaveCount(4);
});

test('une échéance proche se distingue par sa couleur, en plus du texte (FR-40.3)', async ({
  page,
}) => {
  await openDashboard(page, [netflix, icloud]);
  const colorOf = (delay: string) =>
    next(page)
      .getByText(delay, { exact: true })
      .evaluate((text) => getComputedStyle(text).color);
  expect(await colorOf('dans 3 jours')).not.toBe(await colorOf('dans 5 jours'));
});

test('une échéance proche en pause, annulée ou non suivie n’est pas signalée (FR-40.3)', async ({
  page,
}) => {
  const near = { nextRenewalDate: '2026-12-24', anchorDay: 24 };
  await openDashboard(page, [
    icloud,
    stored(NETFLIX, 'En pause', { ...near, status: 'paused' }),
    stored(SPOTIFY, 'Annulé', { ...near, status: 'cancelled' }),
    stored(CANVA, 'Non suivi', { ...near, tracked: false }),
  ]);
  await expect(next(page)).toHaveText([/iCloud\+/]);
  await expect(page.locator('[data-soon]')).toHaveCount(1);
});

test('la ligne de temps se parcourt au clavier et réunit les échéances d’un même jour', async ({
  page,
}) => {
  await openDashboard(page, [
    netflix,
    { ...spotify, nextRenewalDate: '2026-12-28', anchorDay: 28 },
    canva,
  ]);
  await timeline(page).focus();
  await expect(timeline(page)).toHaveAttribute(
    'aria-valuetext',
    /^Netflix et Spotify, lundi 28 décembre, dans 5 jours, 7\s000\sF\sCFA$/,
  );
  await page.keyboard.press('ArrowRight');
  await expect(timeline(page)).toHaveAttribute('aria-valuetext', /^Canva, vendredi 15 janvier/);
  await page.keyboard.press('Home');
  await page.getByTestId('timeline-reading').getByRole('button', { name: 'Spotify' }).click();
  await expect(panel(page).getByRole('heading', { name: 'Spotify' })).toBeVisible();
});

test('la ligne de temps suit le pointeur', async ({ page }) => {
  await openDashboard(page, reference);
  const box = await timeline(page).boundingBox();
  if (!box) throw new Error('Ligne de temps absente.');
  await page.mouse.move(box.x + box.width * 0.78, box.y + 40);
  await expect(page.getByTestId('timeline-reading')).toContainText('Canva');
});

test('première visite : présentation, abandon, puis premiers totaux (FR-05)', async ({ page }) => {
  await openDashboard(page, []);
  await expect(title(page)).toHaveText('Bienvenue dans Ritmelia');
  await expect(page.getByText('Vos données restent sur cet appareil.')).toBeVisible();
  await expect(page.getByRole('main').getByRole('button')).toHaveCount(1);

  await button(page, 'Ajouter un premier abonnement').click();
  await page.keyboard.press('Escape');
  await expect(title(page)).toHaveText('Bienvenue dans Ritmelia');
  expect(await database(page, 'subscriptions', { all: true })).toEqual([]);

  await button(page, 'Ajouter un premier abonnement').click();
  await panel(page).getByLabel('Nom', { exact: true }).fill('Netflix');
  await panel(page).getByLabel('Prix', { exact: true }).fill('5000');
  await panel(page).getByLabel('Prochaine échéance').fill('2027-01-02');
  await button(page, "Ajouter l'abonnement").click();
  await expect(title(page)).toHaveText('Tableau de bord');
  await expect(title(page)).toBeFocused();
  await expect(total(page)).toContainText(/5\s000\sF\sCFA/);
});

test('un ajout suivant mène à la liste, où il est visible', async ({ page }) => {
  await openDashboard(page, reference);
  await button(page, 'Ajouter un abonnement').click();
  await panel(page).getByLabel('Nom', { exact: true }).fill('Deezer');
  await panel(page).getByLabel('Prix', { exact: true }).fill('3000');
  await panel(page).getByLabel('Prochaine échéance').fill('2027-01-02');
  await button(page, "Ajouter l'abonnement").click();
  await expect(page).toHaveURL('/subscriptions');
  await expect(row(page, 'Deezer')).toBeInViewport();
  await expect(title(page)).toBeFocused();
});

test('sans abonnement actif et suivi, un texte le dit, sans montant (FR-02.5, FR-03.4)', async ({
  page,
}) => {
  await openDashboard(page, [stored(NETFLIX, 'Netflix', { status: 'paused' })]);
  await expect(page.getByText('Aucun abonnement actif et suivi pour le moment.')).toBeVisible();
  await expect(page.getByText('Aucun renouvellement à venir.')).toBeVisible();
  await expect(page.getByRole('main')).not.toContainText('CFA');
});

test('les chiffres défilent quand le total change, sauf en mouvement réduit', async ({ page }) => {
  await openDashboard(page, reference);
  const moving = () =>
    page.evaluate(
      () =>
        document
          .getAnimations()
          .filter(
            ({ effect }) =>
              effect instanceof KeyframeEffect && effect.target?.closest('.rolling-digit'),
          ).length,
    );
  await button(page, 'Par an').click();
  expect(await moving()).toBeGreaterThan(0);
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await button(page, 'Par mois').click();
  expect(await moving()).toBe(0);
});

for (const colorScheme of ['light', 'dark'] as const) {
  test(`aucune erreur axe ni débordement à 320 px, même avec de grands montants (${colorScheme})`, async ({
    page,
  }) => {
    await page.emulateMedia({ colorScheme, reducedMotion: 'reduce' });
    await page.setViewportSize({ width: 320, height: 640 });
    const check = async () => {
      expect((await new AxeBuilder({ page }).analyze()).violations).toEqual([]);
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
      const isInside = await page.evaluate(() =>
        [...document.querySelectorAll('.rolling')].every(
          (amount) => amount.getBoundingClientRect().right <= innerWidth - 16,
        ),
      );
      expect(isInside).toBe(true);
    };
    await openDashboard(page, []);
    await check();
    await openDashboard(page, [
      stored(NETFLIX, 'Un abonnement au nom particulièrement long', { amountMinor: 987_654_321 }),
      icloud,
    ]);
    await check();
  });
}
