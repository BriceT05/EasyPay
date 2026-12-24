import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { BrowserRouter } from 'react-router';
import { I18nProvider } from '../i18n/I18nProvider';
import { App } from './App';
import { startServiceWorker } from './service-worker';
import { startApplication } from './startup';

const root = document.getElementById('root');
if (!root) throw new Error('Élément #root introuvable.');

startApplication();

createRoot(root).render(
  <StrictMode>
    <I18nProvider preferences={navigator.languages}>
      {/* Sans « transitions » React, un changement de section est appliqué d'un seul coup. */}
      <BrowserRouter useTransitions={false}>
        <App />
      </BrowserRouter>
    </I18nProvider>
  </StrictMode>,
);

if (import.meta.env.PROD) {
  startServiceWorker().catch((error: unknown) => {
    console.warn('Mode hors ligne indisponible.', error);
  });
}
