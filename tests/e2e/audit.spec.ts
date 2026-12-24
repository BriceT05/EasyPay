import { expect, type Page, test } from '@playwright/test';
import { open, rows, stored } from './app';

test.use({ locale: 'fr-FR', colorScheme: 'light' });

const many = (count: number) =>
  Array.from({ length: count }, (_, index) =>
    stored(`3f2b8a4e-6c1d-4e5f-8a9b-${`${index}`.padStart(12, '0')}`, `Service ${index}`, {
      amountMinor: 1000 + ((index * 37) % 500),
    }),
  );

test('avec 500 abonnements, un tri n’anime que les lignes visibles (NFR-02)', async ({ page }) => {
  await open(page, many(500));
  await expect(rows(page)).toHaveCount(500);
  const moving = await page.getByLabel('Trier').evaluate((select: HTMLSelectElement) => {
    select.value = 'amount';
    select.dispatchEvent(new Event('change', { bubbles: true }));
    return new Promise<number>((resolve) =>
      requestAnimationFrame(() =>
        resolve(document.getAnimations().filter(({ effect }) => isRow(effect)).length),
      ),
    );
    function isRow(effect: AnimationEffect | null) {
      return (effect as KeyframeEffect | null)?.target?.matches('li[data-id]') ?? false;
    }
  });
  expect(moving).toBeGreaterThan(0);
  expect(moving).toBeLessThan(50);
});

test('au clavier, la barre du bas ne cache jamais l’élément choisi (NFR-04)', async ({ page }) => {
  await open(page, many(12));
  await page.setViewportSize({ width: 390, height: 700 });
  for (const path of ['/', '/subscriptions', '/statistics', '/settings']) {
    await page.goto(path);
    await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
    await page.waitForLoadState('networkidle');
    expect(await hiddenStops(page), path).toEqual([]);
  }
});

/** Parcourt la page avec Tab et rend les éléments que la barre du bas recouvre. */
async function hiddenStops(page: Page) {
  const hidden: string[] = [];
  const coveredFocus = () =>
    page.evaluate(() => {
      const focused = document.activeElement;
      const bar = document.querySelector('.section-bar');
      if (!focused || !bar || focused === document.body || bar.contains(focused)) return null;
      const isCovered = focused.getBoundingClientRect().bottom > bar.getBoundingClientRect().top;
      return isCovered ? (focused.textContent ?? '') : null;
    });
  for (let stop = 0; stop < 40; stop++) {
    await page.keyboard.press('Tab');
    if ((await coveredFocus()) === null) continue;
    // Firefox et Safari font défiler la page juste après avoir déplacé le focus.
    await page.waitForTimeout(200);
    const covered = await coveredFocus();
    if (covered !== null) hidden.push(covered);
  }
  return hidden;
}

for (const [locale, description] of [
  ['fr-FR', 'Vos abonnements, leurs échéances et leur coût, au même endroit.'],
  ['en-US', 'Your subscriptions, their due dates and their cost, in one place.'],
] as const) {
  test.describe(locale, () => {
    test.use({ locale });
    test('la page est décrite dans la langue de l’utilisateur', async ({ page }) => {
      await page.goto('/');
      await expect(page.locator('meta[name="description"]')).toHaveAttribute(
        'content',
        description,
      );
    });
  });
}
