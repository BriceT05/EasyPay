import { readFile } from 'node:fs/promises';
import AxeBuilder from '@axe-core/playwright';
import { expect, type Page, test } from '@playwright/test';
import { CANVA, ICLOUD, NETFLIX, openCalendar, openSettings, panel, stored } from './app';

test.use({ locale: 'fr-FR', colorScheme: 'light' });

const SPOTIFY = '6f2b8a4e-6c1d-4e5f-8a9b-0c1d2e3f4a5b';
const WEEKLY = '7f2b8a4e-6c1d-4e5f-8a9b-0c1d2e3f4a5b';
const netflix = stored(NETFLIX, 'Netflix');
const spotify = stored(SPOTIFY, 'Spotify', { amountMinor: 2000 });
const icloud = stored(ICLOUD, 'iCloud+', {
  amountMinor: 299,
  currency: 'EUR',
  nextRenewalDate: '2026-12-26',
  anchorDay: 26,
  category: 'cloud',
});
const weekly = stored(WEEKLY, 'Le Monde', {
  amountMinor: 1000,
  billingCycle: { unit: 'week', interval: 1 },
  nextRenewalDate: '2026-12-30',
  anchorDay: 30,
  category: 'news',
});
const excluded = [
  stored(CANVA, 'En pause', { status: 'paused' }),
  stored(CANVA.replace('4', 'a'), 'Annulé', { status: 'cancelled' }),
  stored(CANVA.replace('4', 'b'), 'Non suivi', { tracked: false }),
];

const DESKTOP = { width: 1280, height: 900 };
const PHONE = { width: 390, height: 844 };

const button = (page: Page, name: string | RegExp) =>
  page.getByRole('main').getByRole('button', { name });
const choose = (page: Page, view: 'Mois' | 'Agenda') =>
  page.getByRole('group', { name: 'Affichage' }).getByRole('button', { name: view }).click();
const month = (page: Page) => page.getByRole('main').getByRole('heading', { level: 2 });
const summary = (page: Page) => page.getByRole('main').getByRole('status');
const grid = (page: Page) => page.getByRole('table');
const cell = (page: Page, date: string) => grid(page).locator(`td:has(time[datetime="${date}"])`);
const agenda = (page: Page) => page.getByTestId('agenda').getByRole('listitem');

test.describe('sur grand écran', () => {
  test.use({ viewport: DESKTOP });

  test('le mois s’affiche d’abord, avec chaque échéance à son jour (FR-30.1, FR-31.1)', async ({
    page,
  }) => {
    await openCalendar(page, [netflix, icloud, weekly, ...excluded]);
    await expect(page).toHaveURL('/calendar');
    await expect(page).toHaveTitle('Calendrier – Ritmelia');
    await expect(page.getByRole('heading', { level: 1 })).toBeFocused();
    await expect(month(page)).toHaveText(/^décembre 2026$/i);
    await expect(grid(page).getByRole('button')).toHaveCount(3);
    await expect(cell(page, '2026-12-26').getByRole('button')).toHaveAccessibleName(
      /^iCloud\+, 2,99\s€$/,
    );
    await expect(cell(page, '2026-12-28')).toContainText('Netflix');

    await button(page, 'Mois suivant').click();
    await expect(month(page)).toHaveText(/^janvier 2027$/i);
    for (const day of ['06', '13', '20', '27']) {
      await expect(cell(page, `2027-01-${day}`)).toContainText('Le Monde');
    }
    await expect(grid(page).getByRole('button')).toHaveCount(6);
  });

  test('aujourd’hui est marqué par une pastille et pour les lecteurs d’écran (FR-30.3)', async ({
    page,
  }) => {
    await openCalendar(page, [netflix]);
    const today = page.locator('[aria-current="date"]');
    await expect(today).toHaveText('23');
    const filled = (date: string) =>
      cell(page, date)
        .locator('time')
        .evaluate((day) => getComputedStyle(day).backgroundColor);
    expect(await filled('2026-12-23')).not.toBe('rgba(0, 0, 0, 0)');
    expect(await filled('2026-12-24')).toBe('rgba(0, 0, 0, 0)');
    await button(page, 'Mois suivant').click();
    await expect(today).toHaveCount(0);
  });

  test('l’agenda contient les mêmes échéances, dans l’ordre (FR-31.2, FR-31.3)', async ({
    page,
  }) => {
    await openCalendar(page, [spotify, netflix, icloud, weekly, ...excluded]);
    await choose(page, 'Agenda');
    await expect(grid(page)).toHaveCount(0);
    await expect(page.getByTestId('agenda').getByRole('heading', { level: 3 })).toHaveText([
      /samedi 26 décembre/i,
      /lundi 28 décembre/i,
      /mercredi 30 décembre/i,
    ]);
    await expect(agenda(page)).toHaveText([
      /iCloud\+.*Cloud.*2,99\s€.*dans 3 jours/,
      /Netflix.*Streaming.*5\s000\sF\sCFA.*dans 5 jours/,
      /Spotify.*2\s000\sF\sCFA/,
      /Le Monde.*1\s000\sF\sCFA.*dans 7 jours/,
    ]);
    await expect(agenda(page).locator('[data-soon]')).toHaveCount(1);
    // Le mois affiché est conservé d'une vue à l'autre.
    await button(page, 'Mois suivant').click();
    await expect(agenda(page)).toHaveCount(7);
    await choose(page, 'Mois');
    await expect(month(page)).toHaveText(/^janvier 2027$/i);
    await expect(grid(page).getByRole('button')).toHaveCount(7);
  });

  test('au clavier : mois annoncé, aucun retour avant le mois en cours (FR-30.2)', async ({
    page,
  }) => {
    await openCalendar(page, [netflix]);
    await expect(summary(page)).toHaveText('1 renouvellement à venir en décembre 2026');
    await expect(button(page, 'Mois précédent')).toHaveAttribute('aria-disabled', 'true');
    await button(page, 'Mois suivant').focus();
    await page.keyboard.press('Enter');
    await expect(summary(page)).toHaveText('1 renouvellement à venir en janvier 2027');
    // Au clavier, le changement est immédiat.
    await expect(page.locator('.calendar-view')).not.toHaveAttribute('data-from');

    await button(page, 'Mois précédent').focus();
    await page.keyboard.press('Enter');
    await expect(month(page)).toHaveText(/^décembre 2026$/i);
    await expect(button(page, 'Mois précédent')).toBeFocused();
    await page.keyboard.press('Enter');
    await expect(month(page)).toHaveText(/^décembre 2026$/i);
  });

  test('un mois sans échéance le dit, dans les deux vues (FR-30.4)', async ({ page }) => {
    await openCalendar(page, [
      stored(CANVA, 'Canva', { billingCycle: { unit: 'year', interval: 1 } }),
    ]);
    await button(page, 'Mois suivant').click();
    await expect(summary(page)).toHaveText('Aucun renouvellement à venir en janvier 2027');
    await choose(page, 'Agenda');
    await expect(page.getByText('Rien de prévu ce mois-ci.')).toBeVisible();
  });

  test('le détail s’ouvre depuis le mois, et le suivi agit aussitôt (FR-13.1, FR-14.1)', async ({
    page,
  }) => {
    await openCalendar(page, [netflix, spotify]);
    await button(page, /^Netflix/).click();
    await expect(panel(page).getByRole('heading', { name: 'Netflix' })).toBeVisible();
    await page.keyboard.press('Escape');
    await expect(button(page, /^Netflix/)).toBeFocused();

    await button(page, /^Netflix/).click();
    await panel(page).getByRole('switch').click();
    await page.keyboard.press('Escape');
    await expect(button(page, /^Netflix/)).toHaveCount(0);
    await expect(button(page, /^Spotify/)).toBeVisible();
    await expect(page.getByRole('heading', { level: 1 })).toBeFocused();
  });

  test('le mois glisse à la souris, sauf en mouvement réduit', async ({ page }) => {
    await openCalendar(page, [netflix]);
    const moving = () =>
      page
        .locator('.calendar-view')
        .evaluate((view) => view.getAnimations({ subtree: true }).length);
    await button(page, 'Mois suivant').click();
    expect(await moving()).toBeGreaterThan(0);
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await button(page, 'Mois suivant').click();
    expect(await moving()).toBe(0);
  });
});

test.describe('sur téléphone', () => {
  test.use({ viewport: PHONE });

  test('l’agenda s’affiche d’abord ; dans le mois, un jour montre ses échéances (FR-31.1)', async ({
    page,
  }) => {
    await openCalendar(page, [netflix, spotify, icloud]);
    await expect(agenda(page)).toHaveCount(3);
    await choose(page, 'Mois');
    // Le premier jour concerné est déjà choisi.
    await expect(button(page, /^samedi 26 décembre, 1 renouvellement$/i)).toHaveAttribute(
      'aria-pressed',
      'true',
    );
    await expect(agenda(page)).toHaveText([/iCloud\+/]);
    const day = button(page, /^lundi 28 décembre, 2 renouvellements$/i);
    await day.click();
    await expect(day).toHaveAttribute('aria-pressed', 'true');
    await expect(agenda(page)).toHaveText([/Netflix/, /Spotify/]);
    await agenda(page)
      .getByRole('button', { name: /Spotify/ })
      .click();
    await expect(panel(page).getByRole('heading', { name: 'Spotify' })).toBeVisible();
  });
});

test('l’agenda signale les échéances selon le délai choisi (FR-40.2)', async ({ page }) => {
  await openCalendar(page, [icloud, netflix, weekly]);
  const soon = agenda(page).locator('[data-soon]');
  for (const [delay, expected] of [
    ['1 jour', []],
    ['3 jours', ['dans 3 jours']],
    ['7 jours', ['dans 3 jours', 'dans 5 jours', 'dans 7 jours']],
  ] as const) {
    await openSettings(page);
    await button(page, delay).click();
    await page.getByRole('link', { name: 'Calendrier', exact: true }).click();
    await choose(page, 'Agenda');
    await expect(agenda(page)).toHaveCount(3);
    await expect(soon).toHaveText([...expected]);
  }
});

/** Télécharge le fichier .ics et le relit : lignes dépliées, texte sans échappement. */
async function exportIcs(page: Page) {
  await button(page, 'Exporter vers un agenda').click();
  const downloading = page.waitForEvent('download');
  await panel(page).getByRole('button', { name: 'Télécharger le fichier' }).click();
  const download = await downloading;
  const text = await readFile(await download.path(), 'utf8');
  const lines = text.replaceAll('\r\n ', '').split('\r\n');
  const valuesOf = (property: string) =>
    lines
      .filter((line) => line.startsWith(`${property}:`))
      .map((line) => line.slice(property.length + 1).replaceAll(/\\(.)/g, '$1'));
  return { fileName: download.suggestedFilename(), valuesOf };
}

test('le fichier .ics reprend les échéances et les montants du calendrier (FR-32.1, FR-32.2)', async ({
  page,
}) => {
  await openCalendar(page, [netflix, icloud, weekly, ...excluded]);
  const { fileName, valuesOf } = await exportIcs(page);
  expect(fileName).toBe('subscription-tracker-2026-12-23.ics');
  await expect(page.getByText('Fichier téléchargé. Importez-le dans votre agenda.')).toBeVisible();
  await expect(panel(page)).toHaveCount(0);
  await expect(button(page, 'Exporter vers un agenda')).toBeFocused();

  const names = new Set(valuesOf('SUMMARY').map((text) => text.replaceAll(/\s/g, ' ')));
  expect(names).toEqual(
    new Set(['Netflix, 5 000 F CFA', 'iCloud+, 2,99 €', 'Le Monde, 1 000 F CFA']),
  );

  await choose(page, 'Agenda');
  const dates = valuesOf('DTSTART;VALUE=DATE');
  await expect(agenda(page)).toHaveCount(dates.filter((date) => date.startsWith('202612')).length);
  await button(page, 'Mois suivant').click();
  await expect(agenda(page)).toHaveCount(dates.filter((date) => date.startsWith('202701')).length);
  expect(new Set(valuesOf('TRIGGER'))).toEqual(new Set(['-P2DT15H']));
});

test('l’alarme suit le délai choisi dans les Paramètres (FR-32.3)', async ({ page }) => {
  await openCalendar(page, [netflix]);
  await openSettings(page);
  await button(page, '7 jours').click();
  await page.getByRole('link', { name: 'Calendrier', exact: true }).click();
  const { valuesOf } = await exportIcs(page);
  expect(new Set(valuesOf('TRIGGER'))).toEqual(new Set(['-P6DT15H']));
});

test('le panneau d’export prévient avant le téléchargement (FR-32.6)', async ({ page }) => {
  await openCalendar(page, [netflix, spotify]);
  await button(page, 'Exporter vers un agenda').click();
  await expect(panel(page)).toContainText('vos 2 abonnements actifs et suivis');
  await expect(panel(page)).toContainText('un rappel à 9 h, 3 jours avant chaque échéance');
  await expect(panel(page)).toContainText('Il ne se met pas à jour tout seul');
});

test('sans abonnement actif et suivi, rien n’est à télécharger (FR-32.6)', async ({ page }) => {
  await openCalendar(page, excluded);
  await button(page, 'Exporter vers un agenda').click();
  await expect(panel(page)).toContainText('Aucun abonnement actif et suivi');
  await expect(panel(page).getByRole('button', { name: 'Télécharger le fichier' })).toBeDisabled();
});

test('l’adresse directe fonctionne, et la page se charge à la demande', async ({ page }) => {
  await page.goto('/calendar');
  await expect(summary(page)).toHaveText(/^Aucun renouvellement à venir en /);
});

test('si la page ne se charge pas, un message propose de recharger', async ({ page }) => {
  await page.route(/CalendarPage.*\.js/, (route) => route.abort());
  await page.goto('/calendar');
  await expect(page.getByRole('alert')).toContainText("Cette page n'a pas pu être chargée.");
  await page.unroute(/CalendarPage.*\.js/);
  await button(page, 'Recharger').click();
  await expect(summary(page)).toBeVisible();
});

for (const colorScheme of ['light', 'dark'] as const) {
  test(`aucune erreur axe ni débordement à 320 et 1024 px (${colorScheme})`, async ({ page }) => {
    await page.emulateMedia({ colorScheme, reducedMotion: 'reduce' });
    const longName = stored(NETFLIX, 'Un abonnement au nom particulièrement long', {
      amountMinor: 987_654_321,
    });
    await openCalendar(page, [longName, spotify, icloud, weekly]);
    for (const width of [320, 1024]) {
      await page.setViewportSize({ width, height: 700 });
      for (const view of ['Agenda', 'Mois'] as const) {
        await choose(page, view);
        expect((await new AxeBuilder({ page }).analyze()).violations).toEqual([]);
        expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(width);
      }
      await button(page, 'Exporter vers un agenda').click();
      expect((await new AxeBuilder({ page }).analyze()).violations).toEqual([]);
      await page.keyboard.press('Escape');
    }
  });
}
