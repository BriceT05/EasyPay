import { readFile } from 'node:fs/promises';
import { createServer } from 'node:http';
import type { AddressInfo } from 'node:net';
import { extname, join } from 'node:path';
import { expect, type Page, test } from '@playwright/test';
import { addButton, NETFLIX, open, openSubscriptions, panel, row, stored } from './app';

// Les autres tests s'en passent : ils interceptent des fichiers que le service worker servirait.
test.use({ locale: 'fr-FR', colorScheme: 'light', serviceWorkers: 'allow' });

const title = (page: Page) => page.getByRole('heading', { level: 1 });

/**
 * Attend un service worker actif : tous les fichiers sont alors enregistrés sur l'appareil. Deux
 * signaux trompent : « controller » manque si la page est rechargée pendant l'activation, et l'état
 * lu dans WebKit peut rester « activating ».
 */
const readyForOffline = (page: Page) =>
  expect
    .poll(
      () =>
        page.evaluate(async () =>
          Boolean((await navigator.serviceWorker.getRegistration())?.active),
        ),
      { timeout: 15_000 },
    )
    .toBe(true);

test('après la première visite, tout fonctionne sans réseau (NFR-06)', async ({
  page,
  context,
}) => {
  const failures: string[] = [];
  page.on('requestfailed', (request) => {
    const reason = request.failure()?.errorText ?? '';
    // Changer de page interrompt un préchargement en cours : ce n'est pas un échec du réseau.
    if (!/abort|cancel/i.test(reason)) failures.push(`${reason} ${request.url()}`);
  });
  await open(page, [stored(NETFLIX, 'Netflix')]);
  await readyForOffline(page);
  await context.setOffline(true);

  await page.reload();
  await expect(row(page, 'Netflix')).toBeVisible();
  expect(await page.evaluate(() => document.fonts.check('16px "Inter Variable"'))).toBe(true);
  for (const [path, name] of [
    ['/', 'Tableau de bord'],
    ['/calendar', 'Calendrier'],
    ['/statistics', 'Statistiques'],
    ['/settings', 'Paramètres'],
  ] as const) {
    await page.goto(path);
    await expect(title(page)).toHaveText(name);
  }
  await page.goto('/calendar');
  await expect(page.getByRole('button', { name: 'Exporter vers un agenda' })).toBeVisible();
  await page.goto('/statistics');
  await expect(page.getByRole('list', { name: 'Les plus coûteux' })).toContainText('Netflix');

  await openSubscriptions(page);
  await row(page, 'Netflix').click();
  await panel(page).getByRole('button', { name: 'En pause' }).click();
  await page.keyboard.press('Escape');
  await expect(row(page, 'Netflix')).toContainText('En pause');
  await page.reload();
  await expect(row(page, 'Netflix')).toContainText('En pause');
  expect(failures).toEqual([]);
});

test('le manifeste rend l’application installable', async ({ page, request }) => {
  await page.goto('/');
  const href = await page.locator('link[rel="manifest"]').getAttribute('href');
  const manifest = await (await request.get(href ?? '')).json();
  expect(manifest).toMatchObject({
    id: '/',
    name: 'Ritmelia',
    short_name: 'Ritmelia',
    lang: 'fr',
    start_url: '/',
    scope: '/',
    display: 'standalone',
  });
  expect(manifest.icons).toEqual([
    expect.objectContaining({ sizes: '192x192', purpose: 'any' }),
    expect.objectContaining({ sizes: '512x512', purpose: 'any' }),
    expect.objectContaining({ sizes: '512x512', purpose: 'maskable' }),
  ]);

  const apple = await page.locator('link[rel="apple-touch-icon"]').getAttribute('href');
  const icons = [...manifest.icons, { src: apple, sizes: '180x180' }];
  for (const { src, sizes } of icons) {
    const size = await page.evaluate(async (url) => {
      const image = new Image();
      image.src = url;
      await image.decode();
      return `${image.naturalWidth}x${image.naturalHeight}`;
    }, src);
    expect(size).toBe(sizes);
  }
});

test('une mise à jour attend le prochain chargement, sans couper une saisie', async ({ page }, {
  project,
}) => {
  // Piloté par Playwright, le Chrome installé garde l'ancienne version active plus de 50 s.
  test.skip(Boolean(project.use.channel), 'Vérifié sans Playwright (PROGRESS, T-171).');
  const { url, publish, close } = await serveBuild();
  const version = () => page.locator('html').getAttribute('data-version');
  const waiting = () =>
    page.evaluate(async () => Boolean((await navigator.serviceWorker.getRegistration())?.waiting));
  try {
    await page.goto(`${url}/subscriptions`);
    await readyForOffline(page);
    publish('2');
    await page.reload();
    expect(await version()).toBe('1');

    await addButton(page).click();
    const name = panel(page).getByLabel('Nom', { exact: true });
    await name.fill('Saisie en cours');
    await expect.poll(waiting).toBe(true);
    await expect(name).toHaveValue('Saisie en cours');
    expect(await version()).toBe('1');

    await page.reload();
    await expect.poll(version).toBe('2');
    await expect(title(page)).toHaveText('Abonnements');
    expect(await waiting()).toBe(false);
  } finally {
    await close();
  }
});

/** Sert l'application construite, avec un numéro de version que « publish » remplace. */
async function serveBuild() {
  const types: Record<string, string> = {
    '.html': 'text/html',
    '.js': 'text/javascript',
    '.css': 'text/css',
    '.webmanifest': 'application/manifest+json',
  };
  let version = '1';
  const server = createServer(async (request, response) => {
    const { pathname } = new URL(request.url ?? '/', 'http://localhost');
    const file = extname(pathname) ? pathname : '/index.html';
    try {
      let content: Buffer | string = await readFile(join('dist', file));
      if (file === '/index.html') {
        content = `${content}`.replace('<html', `<html data-version="${version}"`);
      }
      if (file === '/sw.js') {
        // Comme après une nouvelle construction, l'empreinte de index.html change.
        const original = `${content}`;
        content = original.replace(/(url:"index\.html",revision:")[^"]*/, `$1${version}`);
        if (content === original) throw new Error('index.html absent de sw.js');
      }
      response.setHeader('Content-Type', types[extname(file)] ?? 'application/octet-stream');
      response.setHeader('Cache-Control', 'no-cache');
      response.end(content);
    } catch (error) {
      response.statusCode = 404;
      response.end(String(error));
    }
  });
  await new Promise<void>((resolve) => server.listen(0, 'localhost', resolve));
  return {
    url: `http://localhost:${(server.address() as AddressInfo).port}`,
    publish: (next: string) => {
      version = next;
    },
    close: () => {
      server.closeAllConnections();
      return new Promise((resolve) => server.close(resolve));
    },
  };
}

test('une mise à jour qui s’active tard ne recharge pas une saisie en cours', async ({ page }) => {
  const { url, publish, close } = await serveBuild();
  try {
    await page.goto(`${url}/subscriptions`);
    await readyForOffline(page);
    publish('2');
    await page.reload();
    const waiting = () =>
      page.evaluate(async () =>
        Boolean((await navigator.serviceWorker.getRegistration())?.waiting),
      );
    await expect.poll(waiting).toBe(true);
    // Chrome peut attendre 30 s avant d'activer la nouvelle version : le test choisit le moment.
    await page.addInitScript(() => {
      ServiceWorker.prototype.postMessage = () => {
        document.documentElement.dataset.requested = '';
      };
    });
    await page.reload();
    await expect(page.locator('html')).toHaveAttribute('data-requested');

    await addButton(page).click();
    const name = panel(page).getByLabel('Nom', { exact: true });
    await name.fill('Saisie en cours');
    await page.evaluate(() => navigator.serviceWorker.dispatchEvent(new Event('controllerchange')));
    await page.waitForTimeout(500);
    await expect(name).toHaveValue('Saisie en cours');
  } finally {
    await close();
  }
});

test('le stockage durable est demandé au premier abonnement, pas avant', async ({ page }) => {
  await page.addInitScript(() => {
    let requests = 0;
    StorageManager.prototype.persisted = async () => false;
    StorageManager.prototype.persist = async () => {
      requests += 1;
      document.documentElement.dataset.requests = `${requests}`;
      return true;
    };
  });
  const requests = () => page.locator('html').getAttribute('data-requests');
  await open(page, []);
  expect(await requests()).toBeNull();

  await addButton(page).click();
  await panel(page).getByLabel('Nom', { exact: true }).fill('Netflix');
  await panel(page).getByLabel('Prix', { exact: true }).fill('5000');
  await panel(page).getByLabel('Prochaine échéance').fill('2026-12-28');
  await page.keyboard.press('Enter');
  await expect(row(page, 'Netflix')).toBeVisible();
  await expect.poll(requests).toBe('1');
});
