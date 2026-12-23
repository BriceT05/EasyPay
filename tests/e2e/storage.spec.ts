import { expect, type Page, test } from '@playwright/test';

test.use({ locale: 'fr-FR', colorScheme: 'light' });

const DARK = 'rgb(11, 18, 32)';
const THEME_KEY = 'subscription-tracker:theme';

const choice = (page: Page, name: string) =>
  page.getByRole('group', { name: 'Thème' }).getByRole('button', { name });

/** Lit ou écrit directement dans IndexedDB, sans passer par le code de l'application. */
function database(page: Page, store: string, action: { put: object } | { get: string }) {
  return page.evaluate(
    ([storeName, request]) =>
      new Promise<unknown>((resolve, reject) => {
        const opening = indexedDB.open('subscription-tracker');
        opening.onerror = () => reject(opening.error);
        opening.onsuccess = () => {
          const db = opening.result;
          const transaction = db.transaction(storeName, 'readwrite');
          const table = transaction.objectStore(storeName);
          const operation = 'put' in request ? table.put(request.put) : table.get(request.get);
          transaction.oncomplete = () => {
            db.close();
            resolve(operation.result);
          };
          transaction.onerror = () => reject(transaction.error);
        };
      }),
    [store, action] as const,
  );
}

async function chooseDark(page: Page) {
  await page.goto('/');
  await choice(page, 'Sombre').click();
  await expect
    .poll(() => database(page, 'settings', { get: 'theme' }))
    .toMatchObject({
      value: 'dark',
    });
}

test('le thème est retrouvé dans la base si sa copie rapide a disparu', async ({ page }) => {
  await chooseDark(page);
  await page.evaluate((key) => localStorage.removeItem(key), THEME_KEY);

  await page.reload();

  await expect(page.locator('html')).toHaveCSS('background-color', DARK);
  await expect(choice(page, 'Sombre')).toHaveAttribute('aria-pressed', 'true');
});

test('en cas d’écart, la base l’emporte et la copie est corrigée (D-05)', async ({ page }) => {
  await chooseDark(page);
  await page.evaluate((key) => localStorage.setItem(key, 'light'), THEME_KEY);

  await page.reload();

  await expect(page.locator('html')).toHaveCSS('background-color', DARK);
  expect(await page.evaluate((key) => localStorage.getItem(key), THEME_KEY)).toBe('dark');
});

test('les échéances passées avancent au chargement (FR-22.1, FR-22.4)', async ({ page }) => {
  await page.clock.setFixedTime(new Date(2027, 2, 5, 12));
  await chooseDark(page);
  const id = '3f2b8a4e-6c1d-4e5f-8a9b-0c1d2e3f4a5b';
  await database(page, 'subscriptions', {
    put: {
      id,
      name: 'Netflix',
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
    },
  });

  await page.reload();

  await expect
    .poll(() => database(page, 'subscriptions', { get: id }))
    .toMatchObject({
      nextRenewalDate: '2027-03-28',
      updatedAt: '2026-12-01T10:00:00.000Z',
    });
});

test('sans base disponible, l’application démarre et le thème reste utilisable', async ({
  page,
}) => {
  const failures: string[] = [];
  page.on('pageerror', (error) => failures.push(error.message));
  await page.addInitScript(() => {
    IDBFactory.prototype.open = () => {
      throw new DOMException('refusé', 'SecurityError');
    };
  });

  await page.goto('/');
  await choice(page, 'Sombre').click();
  await page.reload();

  await expect(page.locator('html')).toHaveCSS('background-color', DARK);
  expect(failures).toEqual([]);
});
