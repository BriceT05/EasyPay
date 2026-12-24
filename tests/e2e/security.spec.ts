import { expect, type Page, test } from '@playwright/test';
import { addButton, open, openSettings, panel, row } from './app';

test.use({ locale: 'fr-FR', colorScheme: 'dark' });

/** Relève ce que la politique de sécurité bloque, y compris avant le premier rendu. */
async function watchViolations(page: Page) {
  const violations: string[] = [];
  await page.exposeFunction('reportViolation', (text: string) => violations.push(text));
  await page.addInitScript(() => {
    document.addEventListener('securitypolicyviolation', (event) => {
      const { reportViolation } = window as unknown as { reportViolation(text: string): void };
      reportViolation(`${event.violatedDirective} ${event.blockedURI} ${event.sourceFile}`);
    });
  });
  return violations;
}

test('les en-têtes de l’hébergeur protègent la page (NFR-07)', async ({ request }) => {
  const headers = (await request.get('/')).headers();
  const policy = headers['content-security-policy'] ?? '';
  expect(policy).toContain("default-src 'self'");
  expect(policy).toContain("frame-ancestors 'none'");
  expect(policy).not.toContain('unsafe');
  expect(headers['x-content-type-options']).toBe('nosniff');
  expect(headers['referrer-policy']).toBe('no-referrer');
});

test('l’application ne demande rien que la politique de sécurité bloque', async ({ page }) => {
  const violations = await watchViolations(page);
  await open(page);
  // Le script qui évite l'éclair blanc est autorisé par son empreinte.
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark');
  await row(page, 'Netflix').click();
  await expect(panel(page)).toBeVisible();
  await page.keyboard.press('Escape');
  await addButton(page).click();
  await expect(panel(page)).toBeVisible();
  await page.keyboard.press('Escape');
  for (const path of ['/', '/calendar', '/statistics']) {
    await page.goto(path);
    await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
  }
  await openSettings(page);
  const download = page.waitForEvent('download');
  await page
    .getByRole('button', { name: /^Exporter/ })
    .first()
    .click();
  await download;
  expect(violations).toEqual([]);
});

test('un script ajouté à la page est bloqué', async ({ page }) => {
  const violations = await watchViolations(page);
  await page.goto('/');
  await page.evaluate(() => {
    const script = document.createElement('script');
    script.textContent = 'document.documentElement.dataset.injected = "true"';
    document.head.append(script);
  });
  await expect.poll(() => violations.length).toBe(1);
  await expect(page.locator('html')).not.toHaveAttribute('data-injected');
});
