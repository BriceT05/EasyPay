import { useCallback, useLayoutEffect, useRef, useState } from 'react';
import { Navigate, Route, Routes, useLocation, useNavigate, useNavigationType } from 'react-router';
import { ToastProvider } from '../components/ui/Toaster';
import { DashboardPage } from '../features/dashboard/DashboardPage';
import { BackupReminder } from '../features/settings/BackupReminder';
import { SettingsPage } from '../features/settings/SettingsPage';
import { ReadProblems } from '../features/subscriptions/ReadProblems';
import { SubscriptionsPage } from '../features/subscriptions/SubscriptionsPage';
import { useSubscriptionPanel } from '../features/subscriptions/useSubscriptionPanel';
import { useSubscriptions } from '../features/subscriptions/useSubscriptions';
import { useI18n } from '../i18n/I18nProvider';
import { focusPageTitle } from '../lib/focus';
import { Navigation } from './Navigation';
import { sectionAt, sections } from './sections';

export function App() {
  return (
    <ToastProvider>
      <Sections />
    </ToastProvider>
  );
}

function Sections() {
  const state = useSubscriptions();
  const navigate = useNavigate();
  const { pathname } = useLocation();
  const [highlightedId, setHighlightedId] = useState<string | null>(null);
  const clearHighlight = useCallback(() => setHighlightedId(null), []);
  useSectionChange();

  const subscriptions = state.status === 'ready' ? state.subscriptions : [];
  const unreadable = state.status === 'ready' ? state.unreadable.length : 0;

  const { panel, openDetail, openForm } = useSubscriptionPanel(subscriptions, ({ id }) => {
    // Le premier ajout depuis l'accueil montre les premiers totaux (FR-05.3) ; les suivants, la liste.
    if (pathname === sections.dashboard.path && subscriptions.length === 0) return;
    setHighlightedId(id);
    if (pathname !== sections.subscriptions.path) navigate(sections.subscriptions.path);
  });

  return (
    <>
      <div className="min-h-dvh lg:grid lg:grid-cols-[232px_minmax(0,1fr)]">
        <Navigation />
        <main className="mx-auto w-full max-w-300 px-4 pt-4 pb-28 md:px-6 lg:px-8 lg:pt-7 lg:pb-16">
          <Routes>
            <Route
              path={sections.dashboard.path}
              element={
                <DashboardPage
                  subscriptions={state.status === 'ready' ? subscriptions : undefined}
                  notices={
                    <>
                      <ReadProblems state={state} />
                      <BackupReminder subscriptions={subscriptions} />
                    </>
                  }
                  onAdd={() => openForm()}
                  onOpen={openDetail}
                />
              }
            />
            <Route
              path={sections.subscriptions.path}
              element={
                <SubscriptionsPage
                  state={state}
                  highlightedId={highlightedId}
                  onHighlighted={clearHighlight}
                  onAdd={() => openForm()}
                  onOpen={openDetail}
                />
              }
            />
            <Route
              path={sections.settings.path}
              element={
                <SettingsPage
                  subscriptions={subscriptions}
                  unreadable={unreadable}
                  onErased={() => navigate(sections.dashboard.path)}
                />
              }
            />
            <Route path="*" element={<Navigate to={sections.dashboard.path} replace />} />
          </Routes>
        </main>
      </div>
      {panel}
    </>
  );
}

/** Titre de l'onglet ; puis, après une navigation, haut de page et focus sur le titre. */
function useSectionChange() {
  const { messages } = useI18n();
  const { pathname } = useLocation();
  const navigationType = useNavigationType();
  const previous = useRef(pathname);
  const pageTitle = messages[sectionAt(pathname) ?? 'dashboard'].title;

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
