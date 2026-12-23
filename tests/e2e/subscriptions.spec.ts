import AxeBuilder from '@axe-core/playwright';
import { expect, type Page, test } from '@playwright/test';
import { database } from './database';

test.use({ locale: 'fr-FR', colorScheme: 'light' });

const NETFLIX = '3f2b8a4e-6c1d-4e5f-8a9b-0c1d2e3f4a5b';
const CANVA = '4f2b8a4e-6c1d-4e5f-8a9b-0c1d2e3f4a5b';
const ICLOUD = '5f2b8a4e-6c1d-4e5f-8a9b-0c1d2e3f4a5b';

const stored = (id: string, name: string, changes: object = {}) => ({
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

const samples = [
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

const rows = (page: Page) => page.getByRole('list', { name: 'Abonnements' }).getByRole('listitem');
const row = (page: Page, name: string) => rows(page).getByRole('button', { name });
const panel = (page: Page) => page.getByRole('dialog');
const addButton = (page: Page) =>
  page.getByRole('button', { name: 'Ajouter un abonnement', exact: true });

/** Ouvre l'application le 23 décembre 2026 avec ces abonnements déjà enregistrés. */
async function open(page: Page, subscriptions: object[] = samples) {
  await page.clock.setSystemTime(new Date(2026, 11, 23, 12));
  await page.goto('/');
  await expect(page.getByText("Vous n'avez encore aucun abonnement.")).toBeVisible();
  for (const subscription of subscriptions) {
    await database(page, 'subscriptions', { put: subscription });
  }
  if (subscriptions.length > 0) {
    await page.reload();
    await expect(rows(page).first()).toBeVisible();
  }
}

async function fill(page: Page, name: string, price: string, date = '2027-01-02') {
  await panel(page).getByLabel('Nom', { exact: true }).fill(name);
  await panel(page).getByLabel('Prix', { exact: true }).fill(price);
  await panel(page).getByLabel('Prochaine échéance').fill(date);
}

test.describe('ajouter', () => {
  test('un premier abonnement, conservé après rechargement (FR-10.1, FR-10.10)', async ({
    page,
  }) => {
    await open(page, []);
    await page.getByRole('button', { name: 'Ajouter un premier abonnement' }).click();
    await fill(page, 'Netflix', '5 000');
    await expect(panel(page).getByText(/^Soit 60\s000\sF\sCFA par an\.$/)).toBeVisible();
    await panel(page).getByRole('button', { name: "Ajouter l'abonnement" }).click();

    await expect(panel(page)).toBeHidden();
    await expect(page.getByRole('status')).toContainText('Netflix ajouté');
    await expect(row(page, 'Netflix')).toContainText(/5\s000\sF\sCFA/);

    await page.reload();
    await expect(row(page, 'Netflix')).toContainText('par mois');
    expect(await database(page, 'subscriptions', { all: true })).toMatchObject([
      { name: 'Netflix', amountMinor: 5000, currency: 'XOF', category: 'other', tracked: true },
    ]);
  });

  test('les erreurs n’apparaissent qu’à l’envoi et disparaissent à la correction (FR-10.3)', async ({
    page,
  }) => {
    await open(page, []);
    await addButton(page).click();
    const name = panel(page).getByLabel('Nom', { exact: true });
    const price = panel(page).getByLabel('Prix', { exact: true });
    await name.fill('  ');
    await price.fill('12,50');
    await expect(panel(page).locator('[aria-invalid=true]')).toHaveCount(0);

    await panel(page).getByRole('button', { name: "Ajouter l'abonnement" }).click();

    await expect(name).toBeFocused();
    await expect(name).toHaveAccessibleDescription("Saisissez le nom de l'abonnement.");
    await expect(price).toHaveAccessibleDescription('Cette devise ne prend pas de décimales.');
    await expect(panel(page).locator('[aria-invalid=true]')).toHaveCount(3);

    await name.fill('Netflix');
    await expect(name).not.toHaveAttribute('aria-invalid');
    await panel(page).getByLabel('Devise').selectOption('EUR');
    await expect(price).not.toHaveAttribute('aria-invalid');
    expect(await database(page, 'subscriptions', { all: true })).toEqual([]);
  });

  test('avec une fréquence personnalisée, un statut et des notes (FR-10.8)', async ({ page }) => {
    await open(page, []);
    await addButton(page).click();
    await fill(page, 'Coursera', '49');
    await panel(page).getByRole('button', { name: 'Autre fréquence' }).click();
    await panel(page).getByLabel('Tous les').fill('6');
    await panel(page).getByLabel('Unité').selectOption({ label: 'semaines' });
    await expect(panel(page).getByLabel('Toutes les')).toHaveValue('6');
    await panel(page).getByRole('button', { name: 'Statut et notes' }).click();
    await panel(page).getByRole('button', { name: 'En pause' }).click();
    await panel(page).getByLabel('Notes (facultatif)').fill('Formation');
    await expect(panel(page).getByText('9 / 500')).toBeVisible();
    await panel(page).getByRole('button', { name: "Ajouter l'abonnement" }).click();

    await expect(row(page, 'Coursera')).toContainText('toutes les 6 semaines');
    await expect(row(page, 'Coursera')).toContainText('En pause');
    expect(await database(page, 'subscriptions', { all: true })).toMatchObject([
      { billingCycle: { unit: 'week', interval: 6 }, status: 'paused', notes: 'Formation' },
    ]);
  });

  test('l’ajout réapparaît même si un filtre le cachait', async ({ page }) => {
    await open(page);
    await page.getByLabel('Rechercher par nom').fill('zzz');
    await expect(page.getByText('Aucun abonnement ne correspond à votre recherche.')).toBeVisible();
    await addButton(page).click();
    await fill(page, 'Spotify', '2000');
    await panel(page).getByRole('button', { name: "Ajouter l'abonnement" }).click();

    await expect(row(page, 'Spotify')).toBeInViewport();
    await expect(page.getByLabel('Rechercher par nom')).toHaveValue('');
  });

  test('si l’enregistrement échoue, la saisie est conservée (FR-10.9)', async ({ page }) => {
    await open(page, []);
    await addButton(page).click();
    await fill(page, 'Netflix', '5000');
    await page.evaluate(() => {
      IDBObjectStore.prototype.add = () => {
        throw new DOMException('plein', 'QuotaExceededError');
      };
    });
    await panel(page).getByRole('button', { name: "Ajouter l'abonnement" }).click();

    await expect(panel(page).getByRole('alert')).toContainText("n'a pas pu être enregistré");
    await expect(panel(page).getByLabel('Nom', { exact: true })).toHaveValue('Netflix');
  });
});

test.describe('consulter et modifier', () => {
  test('le détail donne les coûts estimés et rend le focus (FR-13)', async ({ page }) => {
    await open(page);
    await row(page, 'Canva').focus();
    await page.keyboard.press('Enter');

    await expect(panel(page).getByRole('heading', { name: 'Canva' })).toBeVisible();
    await expect(panel(page)).toContainText(/Coût mensuel estimé2\s500\sF\sCFA/);
    await expect(panel(page)).toContainText(/Coût annuel estimé30\s000\sF\sCFA/);
    await expect(panel(page)).toContainText('Prochaine échéance15 janvier 2027');
    await expect(panel(page)).toContainText('CatégorieLogiciels');

    await page.keyboard.press('Escape');
    await expect(panel(page)).toBeHidden();
    await expect(row(page, 'Canva')).toBeFocused();
  });

  test('modifier part des valeurs actuelles et garde le prix précédent (FR-11.1, HIS.1)', async ({
    page,
  }) => {
    await open(page);
    await row(page, 'Netflix').click();
    await panel(page).getByRole('button', { name: 'Modifier' }).click();
    const price = panel(page).getByLabel('Prix', { exact: true });
    await expect(panel(page).getByLabel('Nom', { exact: true })).toHaveValue('Netflix');
    await expect(price).toHaveValue('5000');
    await price.fill('6000');
    await panel(page).getByRole('button', { name: 'Enregistrer' }).click();

    await expect(row(page, 'Netflix')).toContainText(/6\s000\sF\sCFA/);
    await expect(page.getByRole('status')).toContainText('Netflix modifié');
    expect(await database(page, 'history', { all: true })).toMatchObject([
      { type: 'price', before: { amountMinor: 5000 }, after: { amountMinor: 6000 } },
    ]);
  });

  test('fermer sans enregistrer ne modifie rien (FR-11.3)', async ({ page }) => {
    await open(page);
    await row(page, 'Netflix').click();
    await panel(page).getByRole('button', { name: 'Modifier' }).click();
    await panel(page).getByLabel('Nom', { exact: true }).fill('Autre');
    await panel(page).getByRole('button', { name: 'Fermer' }).click();
    await expect(panel(page)).toBeHidden();

    await row(page, 'Netflix').click();
    await panel(page).getByRole('button', { name: 'Modifier' }).click();
    await expect(panel(page).getByLabel('Nom', { exact: true })).toHaveValue('Netflix');
  });

  test('le statut et le suivi changent aussitôt (FR-14)', async ({ page }) => {
    await open(page);
    await row(page, 'Netflix').click();
    await panel(page).getByRole('button', { name: 'Annulé' }).click();
    await expect(panel(page).getByRole('button', { name: 'Annulé' })).toHaveAttribute(
      'aria-pressed',
      'true',
    );
    const tracking = panel(page).getByRole('switch', { name: 'Suivre cet abonnement' });
    await tracking.click();
    await expect(tracking).toHaveAttribute('aria-checked', 'false');
    await page.keyboard.press('Escape');

    await expect(row(page, 'Netflix')).toHaveCount(0);
    await page.getByRole('button', { name: 'Non suivis' }).click();
    await expect(row(page, 'Netflix')).toContainText('Annulé');
    await expect(row(page, 'Netflix')).toContainText('Non suivi');
  });
});

test.describe('supprimer', () => {
  async function remove(page: Page, name: string) {
    await row(page, name).click();
    await panel(page).getByRole('button', { name: 'Supprimer', exact: true }).click();
    const text = `Supprimer ${name} ? Son historique sera aussi effacé.`;
    await expect(panel(page).getByText(text)).toBeVisible();
    await panel(page)
      .getByRole('button', { name: `Supprimer ${name}` })
      .click();
    await expect(panel(page)).toBeHidden();
  }

  test('« Conserver » ne modifie rien (FR-12.1)', async ({ page }) => {
    await open(page);
    await row(page, 'Netflix').click();
    await panel(page).getByRole('button', { name: 'Supprimer', exact: true }).click();
    await panel(page).getByRole('button', { name: 'Conserver' }).click();
    await page.keyboard.press('Escape');

    await expect(row(page, 'Netflix')).toBeVisible();
  });

  test('« Annuler » au clavier rétablit tout à l’identique (FR-12.3, FR-12.6)', async ({
    page,
  }) => {
    await open(page);
    const before = await database(page, 'subscriptions', { all: true });
    await remove(page, 'Netflix');
    await expect(row(page, 'Netflix')).toHaveCount(0);
    await expect(page.getByRole('status')).toContainText('Netflix supprimé');

    await expect(page.getByRole('button', { name: 'Annuler', exact: true })).toBeFocused();
    await page.keyboard.press('Enter');

    await expect(row(page, 'Netflix')).toBeVisible();
    await expect(page.getByRole('status')).not.toContainText('Netflix supprimé');
    expect(await database(page, 'subscriptions', { all: true })).toEqual(before);
  });

  test('« Annuler » disparaît après 5 secondes et rien ne subsiste (FR-12.2, FR-12.4)', async ({
    page,
  }) => {
    await open(page, [samples[0] ?? {}]);
    await page.clock.pauseAt(new Date(2026, 11, 23, 12, 5));
    await row(page, 'Netflix').click();
    await panel(page).getByRole('button', { name: 'Supprimer', exact: true }).click();
    await panel(page).getByRole('button', { name: 'Supprimer Netflix' }).click();
    const undo = page.getByRole('button', { name: 'Annuler', exact: true });
    await expect(undo).toBeVisible();

    await page.clock.runFor(4_900);
    await expect(undo).toBeEnabled();
    await page.clock.runFor(200);
    await expect(undo).toBeDisabled();
    // Animation de sortie.
    await page.clock.runFor(300);

    await expect(undo).toHaveCount(0);
    await expect(page.getByText("Vous n'avez encore aucun abonnement.")).toBeVisible();
    expect(await database(page, 'subscriptions', { all: true })).toEqual([]);
    await expect(page.getByRole('heading', { level: 1 })).toBeFocused();
  });

  test('deux suppressions rapprochées s’annulent chacune', async ({ page }) => {
    await open(page);
    await remove(page, 'Netflix');
    await remove(page, 'Canva');
    const undo = page.getByRole('button', { name: 'Annuler', exact: true });
    await expect(undo).toHaveCount(2);

    await undo.first().click();
    await expect(row(page, 'Netflix')).toBeVisible();
    await undo.last().click();
    await expect(row(page, 'Canva')).toBeVisible();
  });

  test('fermer l’application pendant le délai termine la suppression (FR-12.5)', async ({
    page,
  }) => {
    await open(page);
    await remove(page, 'Netflix');
    await page.reload();

    await expect(row(page, 'Canva')).toBeVisible();
    await expect(row(page, 'Netflix')).toHaveCount(0);
  });
});

test.describe('liste', () => {
  test('recherche, filtres et tri (FR-15)', async ({ page }) => {
    await open(page);
    await expect(rows(page)).toHaveCount(2);
    await expect(page.getByText('3 abonnements : 2 actifs, 1 en pause, 0 annulé')).toBeVisible();

    await page.getByRole('button', { name: 'Tous', exact: true }).click();
    await expect(rows(page).first()).toContainText('iCloud+');
    await page.getByLabel('Trier').selectOption({ label: 'Trier par nom' });
    await expect(rows(page).first()).toContainText('Canva');
    await page.getByLabel('Statut').selectOption({ label: 'Actifs' });
    await expect(rows(page)).toHaveCount(2);
    await page.getByLabel('Catégorie').selectOption({ label: 'Cloud' });
    await expect(rows(page)).toHaveCount(1);
    await page.getByLabel('Rechercher par nom').fill('NET');
    await expect(page.getByText('Aucun abonnement ne correspond à votre recherche.')).toBeVisible();
  });

  test('un enregistrement abîmé est signalé sans être supprimé', async ({ page }) => {
    await open(page, [...samples, { id: 'abime', name: 'Sans prix' }]);

    await expect(page.getByText('1 abonnement est illisible')).toBeVisible();
    await expect(rows(page)).toHaveCount(2);
    expect(await database(page, 'subscriptions', { get: 'abime' })).toBeTruthy();
  });

  test('sans base disponible, un message le dit', async ({ page }) => {
    await page.addInitScript(() => {
      IDBFactory.prototype.open = () => {
        throw new DOMException('refusé', 'SecurityError');
      };
    });
    await page.goto('/');

    await expect(page.getByRole('alert')).toContainText('ne peuvent pas être lus');
  });
});

for (const colorScheme of ['light', 'dark'] as const) {
  test(`liste, détail et formulaire sans erreur détectée par axe (${colorScheme})`, async ({
    page,
  }) => {
    await page.emulateMedia({ colorScheme, reducedMotion: 'reduce' });
    await open(page);
    const violations = async () => (await new AxeBuilder({ page }).analyze()).violations;
    await page.getByRole('button', { name: 'Tous', exact: true }).click();
    expect(await violations()).toEqual([]);

    await row(page, 'Netflix').click();
    await panel(page).getByRole('button', { name: 'Supprimer', exact: true }).click();
    expect(await violations()).toEqual([]);

    await panel(page).getByRole('button', { name: 'Modifier' }).click();
    await panel(page).getByLabel('Nom', { exact: true }).fill('');
    await panel(page).getByRole('button', { name: 'Enregistrer' }).click();
    await expect(panel(page).locator('[aria-invalid=true]')).toHaveCount(1);
    expect(await violations()).toEqual([]);
  });
}

test('sur mobile, le panneau se ferme en le faisant glisser vers le bas', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await open(page);
  await row(page, 'Netflix').click();
  const box = async () => (await panel(page).boundingBox()) ?? { x: 0, y: 0, width: 0, height: 0 };
  await expect.poll(async () => Math.round((await box()).y + (await box()).height)).toBe(844);
  const { y } = await box();

  await page.mouse.move(195, y + 14);
  await page.mouse.down();
  await page.mouse.move(195, y + 30);
  await page.waitForTimeout(150);
  await page.mouse.up();
  // Un petit geste lent ne ferme rien.
  await expect(panel(page)).toBeVisible();
  await expect.poll(async () => Math.round((await box()).y)).toBe(Math.round(y));

  await page.mouse.move(195, y + 14);
  await page.mouse.down();
  await page.mouse.move(195, y + 200, { steps: 5 });
  await page.mouse.up();
  await expect(panel(page)).toBeHidden();
});

test('aucun défilement horizontal à 320 px, dans la page comme dans le panneau', async ({
  page,
}) => {
  await page.setViewportSize({ width: 320, height: 640 });
  await open(page);
  const overflow = (selector: string) =>
    page.locator(selector).evaluate((element) => element.scrollWidth - element.clientWidth);
  expect(await overflow('html')).toBe(0);

  await addButton(page).click();
  await panel(page).getByRole('button', { name: 'Autre fréquence' }).click();
  expect(await overflow('dialog')).toBe(0);
});
