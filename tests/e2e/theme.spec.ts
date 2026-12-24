import AxeBuilder from '@axe-core/playwright';
import { expect, type Page, test } from '@playwright/test';

const LIGHT = 'rgb(247, 248, 250)';
const DARK = 'rgb(11, 18, 32)';

test.use({ locale: 'fr-FR' });

const choice = (page: Page, name: string) =>
  page.getByRole('group', { name: 'Thème' }).getByRole('button', { name });

async function expectBackground(page: Page, color: string) {
  await expect(page.locator('html')).toHaveCSS('background-color', color);
  // Couleur de la barre du système autour de l'application, surtout une fois installée.
  const hex = `#${color
    .match(/\d+/g)
    ?.map((part) => Number(part).toString(16).padStart(2, '0'))
    .join('')}`;
  await expect(page.locator('meta[name="theme-color"]')).toHaveAttribute('content', hex);
}

test('sans choix, le thème suit l’appareil sans recharger la page', async ({ page }) => {
  await page.emulateMedia({ colorScheme: 'dark' });
  await page.goto('/settings');
  await expect(choice(page, 'Système')).toHaveAttribute('aria-pressed', 'true');
  await expectBackground(page, DARK);

  await page.emulateMedia({ colorScheme: 'light' });
  await expectBackground(page, LIGHT);
});

test('le choix prime sur l’appareil et il est conservé', async ({ page }) => {
  await page.emulateMedia({ colorScheme: 'light' });
  await page.goto('/settings');
  await choice(page, 'Sombre').click();
  await expectBackground(page, DARK);

  await page.reload();
  await expect(choice(page, 'Sombre')).toHaveAttribute('aria-pressed', 'true');
  await expectBackground(page, DARK);

  await page.emulateMedia({ colorScheme: 'dark' });
  await choice(page, 'Clair').click();
  await expectBackground(page, LIGHT);

  await choice(page, 'Système').click();
  await expectBackground(page, DARK);
});

test('le bon thème est appliqué avant le démarrage de l’application', async ({ page }) => {
  await page.emulateMedia({ colorScheme: 'light' });
  await page.goto('/settings');
  await choice(page, 'Sombre').click();

  // Sans son JavaScript, la page ne peut dépendre que du script placé avant le rendu.
  await page.route('**/*.js', (route) => route.abort());
  await page.reload();

  await expect(page.locator('#root')).toBeEmpty();
  await expectBackground(page, DARK);
});

test('sans stockage disponible, l’application démarre et le choix vaut pour la session', async ({
  page,
}) => {
  await page.addInitScript(() => {
    Object.defineProperty(window, 'localStorage', {
      get() {
        throw new DOMException('refusé', 'SecurityError');
      },
    });
  });
  await page.emulateMedia({ colorScheme: 'light' });
  await page.goto('/settings');
  await choice(page, 'Sombre').click();
  await expectBackground(page, DARK);

  // Un changement de l'appareil ne doit pas écraser ce choix.
  await page.emulateMedia({ colorScheme: 'dark' });
  await page.emulateMedia({ colorScheme: 'light' });
  await expectBackground(page, DARK);
});

test('le thème se choisit au clavier', async ({ page }) => {
  await page.emulateMedia({ colorScheme: 'light' });
  await page.goto('/settings');
  await choice(page, 'Sombre').focus();
  await page.keyboard.press('Enter');
  await expectBackground(page, DARK);
});

for (const theme of ['Clair', 'Sombre']) {
  test(`aucune erreur d’accessibilité détectée par axe en thème ${theme}`, async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.goto('/settings');
    await choice(page, theme).click();
    const { violations } = await new AxeBuilder({ page }).analyze();
    expect(violations).toEqual([]);
  });
}
