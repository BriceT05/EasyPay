import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { I18nProvider } from '../i18n/I18nProvider';
import { followSystemTheme } from '../lib/theme';
import { App } from './App';

const root = document.getElementById('root');
if (!root) throw new Error('Élément #root introuvable.');

followSystemTheme();

createRoot(root).render(
  <StrictMode>
    <I18nProvider preferences={navigator.languages}>
      <App />
    </I18nProvider>
  </StrictMode>,
);
