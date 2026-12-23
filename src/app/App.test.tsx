import 'fake-indexeddb/auto';
import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router';
import { beforeAll, expect, test, vi } from 'vitest';
import { I18nProvider } from '../i18n/I18nProvider';
import { App } from './App';

beforeAll(() => {
  // Absent de jsdom. Le panneau lui-même est testé dans un vrai navigateur.
  HTMLDialogElement.prototype.close ??= () => {};
  vi.stubGlobal('scrollTo', () => {});
});

test.each([
  [['fr-SN'], 'fr', 'Abonnements', "Vous n'avez encore aucun abonnement."],
  [['en-GB'], 'en', 'Subscriptions', 'You have no subscriptions yet.'],
])('avec les préférences %j, la page est en « %s »', async (preferences, lang, title, text) => {
  render(
    <I18nProvider preferences={preferences}>
      <MemoryRouter>
        <App />
      </MemoryRouter>
    </I18nProvider>,
  );

  expect(screen.getByRole('heading', { level: 1, name: title })).toBeInTheDocument();
  expect(await screen.findByText(text)).toBeInTheDocument();
  expect(document.documentElement).toHaveAttribute('lang', lang);
  expect(document.title).toBe(`${title} – EasyPay`);
});
