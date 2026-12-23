import { useLayoutEffect, useRef } from 'react';
import { Navigate, Route, Routes, useLocation, useNavigate, useNavigationType } from 'react-router';
import { ToastProvider } from '../components/ui/Toaster';
import { BackupReminder } from '../features/settings/BackupReminder';
import { SettingsPage } from '../features/settings/SettingsPage';
import { SubscriptionsPage } from '../features/subscriptions/SubscriptionsPage';
import { useSubscriptions } from '../features/subscriptions/useSubscriptions';
import { useI18n } from '../i18n/I18nProvider';
import { focusPageTitle } from '../lib/focus';
import { Navigation } from './Navigation';
import { sections } from './sections';

export function App() {
  const state = useSubscriptions();
  const navigate = useNavigate();
  useSectionChange();

  const subscriptions = state.status === 'ready' ? state.subscriptions : [];
  const unreadable = state.status === 'ready' ? state.unreadable.length : 0;

  return (
    <ToastProvider>
      <div className="min-h-dvh lg:grid lg:grid-cols-[232px_minmax(0,1fr)]">
        <Navigation />
        <main className="mx-auto w-full max-w-300 px-4 pt-4 pb-28 md:px-6 lg:px-8 lg:pt-7 lg:pb-16">
          <Routes>
            <Route
              path={sections.subscriptions.path}
              element={
                <>
                  {/* Provisoire : le rappel rejoindra le tableau de bord (T-130). */}
                  <BackupReminder subscriptions={subscriptions} />
                  <SubscriptionsPage state={state} />
                </>
              }
            />
            <Route
              path={sections.settings.path}
              element={
                <SettingsPage
                  subscriptions={subscriptions}
                  unreadable={unreadable}
                  onErased={() => navigate(sections.subscriptions.path)}
                />
              }
            />
            <Route path="*" element={<Navigate to={sections.subscriptions.path} replace />} />
          </Routes>
        </main>
      </div>
    </ToastProvider>
  );
}

/** Titre de l'onglet ; puis, après une navigation, haut de page et focus sur le titre. */
function useSectionChange() {
  const { messages } = useI18n();
  const { pathname } = useLocation();
  const navigationType = useNavigationType();
  const previous = useRef(pathname);
  const pageTitle =
    pathname === sections.settings.path ? messages.settings.title : messages.subscriptions.title;

  useLayoutEffect(() => {
    document.title = `${pageTitle} – ${messages.common.appName}`;
  }, [pageTitle, messages]);

  useLayoutEffect(() => {
    if (previous.current === pathname) return;
    previous.current = pathname;
    // Une redirection au chargement n'est pas une navigation de l'utilisateur.
    if (navigationType === 'REPLACE') return;
    // Avec le bouton Retour, le navigateur rétablit lui-même la position.
    if (navigationType === 'PUSH') scrollTo({ top: 0 });
    focusPageTitle();
  }, [pathname, navigationType]);
}
