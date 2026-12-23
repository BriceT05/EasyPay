import { render, screen } from '@testing-library/react';
import { expect, test } from 'vitest';
import { I18nProvider } from '../i18n/I18nProvider';
import { App } from './App';

test.each([
  [['fr-SN'], 'fr', "L'application est en cours de construction."],
  [['en-GB'], 'en', 'The app is under construction.'],
])('avec les préférences %j, la page est entièrement en « %s »', (preferences, lang, text) => {
  render(
    <I18nProvider preferences={preferences}>
      <App />
    </I18nProvider>,
  );

  expect(screen.getByRole('heading', { level: 1, name: 'EasyPay' })).toBeInTheDocument();
  expect(screen.getByText(text)).toBeInTheDocument();
  expect(document.documentElement).toHaveAttribute('lang', lang);
});
