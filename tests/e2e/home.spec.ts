import AxeBuilder from '@axe-core/playwright';
import { expect, test } from '@playwright/test';

for (const { locale, lang, title, text } of [
  {
    locale: 'fr-SN',
    lang: 'fr',
    title: 'Bienvenue dans Ritmelia',
    text: "Vos données restent sur cet appareil. Aucun compte n'est nécessaire.",
  },
  {
    locale: 'en-GB',
    lang: 'en',
    title: 'Welcome to Ritmelia',
    text: 'Your data stays on this device. No account is needed.',
  },
]) {
  test.describe(`navigateur en ${locale}`, () => {
    test.use({ locale });

    test('la page s’affiche dans la bonne langue, sans erreur ni requête externe', async ({
      page,
      baseURL,
    }) => {
      const problems: string[] = [];
      page.on('pageerror', (error) => problems.push(error.message));
      page.on('console', (message) => {
        if (message.type() === 'error') problems.push(message.text());
      });
      page.on('request', (request) => {
        if (!request.url().startsWith(`${baseURL}/`)) problems.push(request.url());
      });

      await page.goto('/');

      await expect(page.getByRole('heading', { level: 1, name: title })).toBeVisible();
      await expect(page.getByText(text)).toBeVisible();
      await expect(page.locator('html')).toHaveAttribute('lang', lang);
      expect(problems).toEqual([]);
    });

    for (const colorScheme of ['light', 'dark'] as const) {
      test(`aucune erreur d’accessibilité détectée par axe (${colorScheme})`, async ({ page }) => {
        await page.emulateMedia({ colorScheme });
        await page.goto('/');
        await expect(page.getByRole('heading', { level: 1 })).toBeVisible();

        const { violations } = await new AxeBuilder({ page }).analyze();

        expect(violations).toEqual([]);
      });
    }
  });
}

test('aucun défilement horizontal à 320 px', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 640 });
  await page.goto('/');
  await expect(page.getByRole('heading', { level: 1 })).toBeVisible();

  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(320);
});

test('le logo et l’icône d’onglet se chargent', async ({ page, request }) => {
  await page.goto('/');

  const logo = page.locator('header img');
  await expect(logo).toBeVisible();
  // Décoratif : le nom de l'application est écrit juste à côté.
  await expect(logo).toHaveAttribute('alt', '');
  await expect.poll(() => logo.evaluate((img: HTMLImageElement) => img.naturalWidth)).toBe(136);

  const icon = await request.get((await page.locator('link[rel=icon]').getAttribute('href')) ?? '');
  expect(icon.headers()['content-type']).toBe('image/png');
});
