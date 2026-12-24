import { expect, test } from '@playwright/test';

test('Inter est servie avec l’application et chargée une seule fois', async ({
  page,
  browserName,
}) => {
  const fonts: string[] = [];
  page.on('request', (request) => {
    if (request.resourceType() === 'font') fonts.push(request.url());
  });
  await page.goto('/');
  const loaded = await page.evaluate(async () => {
    await document.fonts.ready;
    return [...document.fonts].filter((f) => f.status === 'loaded').map((f) => f.family);
  });

  expect(loaded).toContain('Inter');
  // WebKit annonce deux fois le préchargement, pour un seul téléchargement.
  expect(browserName === 'webkit' ? [...new Set(fonts)] : fonts).toHaveLength(1);
  expect(new URL(fonts[0] ?? '').origin).toBe(new URL(page.url()).origin);
  await expect(page.locator('body')).toHaveCSS('font-family', /^"?Inter"?,/);
});

test('les chiffres tabulaires ont tous la même largeur', async ({ page }) => {
  await page.goto('/');
  const widths = await page.evaluate(async () => {
    await document.fonts.ready;
    const measure = (text: string, variant: string) => {
      const span = document.createElement('span');
      span.textContent = text;
      span.style.cssText = `position:absolute;font-size:100px;font-variant-numeric:${variant}`;
      document.body.append(span);
      const { width } = span.getBoundingClientRect();
      span.remove();
      return width;
    };
    return {
      tabular: [measure('1111', 'tabular-nums'), measure('0000', 'tabular-nums')],
      proportional: [measure('1111', 'normal'), measure('0000', 'normal')],
    };
  });

  expect(widths.tabular[0]).toBeCloseTo(widths.tabular[1] ?? 0, 1);
  // Inter a des chiffres proportionnels par défaut : la police de repli échouerait ici.
  expect(widths.proportional[0]).toBeLessThan(widths.proportional[1] ?? 0);
});
