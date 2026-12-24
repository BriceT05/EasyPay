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
  [
    ['fr-SN'],
    'fr',
    'Bienvenue dans Ritmelia',
    "Vos données restent sur cet appareil. Aucun compte n'est nécessaire.",
  ],
  [['en-GB'], 'en', 'Welcome to Ritmelia', 'Your data stays on this device. No account is needed.'],
])('avec les préférences %j, la page est en « %s »', async (preferences, lang, title, text) => {
  render(
    <I18nProvider preferences={preferences}>
      <MemoryRouter>
        <App />
      </MemoryRouter>
    </I18nProvider>,
  );

  expect(await screen.findByRole('heading', { level: 1, name: title })).toBeInTheDocument();
  expect(screen.getByText(text)).toBeInTheDocument();
  expect(document.documentElement).toHaveAttribute('lang', lang);
  expect(document.title).toMatch(/^(Tableau de bord|Dashboard) – Ritmelia$/);
});
