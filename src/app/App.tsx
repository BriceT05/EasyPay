import { type ReactNode, useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import { Navigate, Route, Routes, useLocation, useNavigate, useNavigationType } from 'react-router';
import { ToastProvider } from '../components/ui/Toaster';
import { DashboardPage } from '../features/dashboard/DashboardPage';
import { BackupReminder } from '../features/settings/BackupReminder';
import { SettingsPage } from '../features/settings/SettingsPage';
import { ReadProblems } from '../features/subscriptions/ReadProblems';
import { SubscriptionsPage } from '../features/subscriptions/SubscriptionsPage';
import { useSubscriptionPanel } from '../features/subscriptions/useSubscriptionPanel';
import {
  type SubscriptionsState,
  useSubscriptions,
} from '../features/subscriptions/useSubscriptions';
import { useI18n } from '../i18n/I18nProvider';
import { focusPageTitle, PAGE_TITLE_ID } from '../lib/focus';
import { requestPersistentStorage } from '../lib/persistent-storage';
import { loadable } from './loadable';
import { Navigation } from './Navigation';
import { sectionAt, sections } from './sections';

const CalendarPage = loadable(() =>
  import('../features/calendar/CalendarPage').then((module) => module.CalendarPage),
);
const StatisticsPage = loadable(() =>
  import('../features/statistics/StatisticsPage').then((module) => module.StatisticsPage),
);

export function App() {
  return (
    <ToastProvider>
      <Sections />
    </ToastProvider>
  );
}

function Sections() {
  const { calendar, statistics } = useI18n().messages;
  const state = useSubscriptions();
  const navigate = useNavigate();
  const { pathname } = useLocation();
  const [highlightedId, setHighlightedId] = useState<string | null>(null);
  const clearHighlight = useCallback(() => setHighlightedId(null), []);
  useSectionChange();
  useFocusAfterRemoval(state);
  usePersistentStorage(state);

  // Sans attendre la visite, mais après le premier affichage des données, pour ne pas le ralentir.
  // En cas d'échec, chaque page réessaiera.
  const isLoading = state.status === 'loading';
  useEffect(() => {
    if (isLoading) return;
    CalendarPage.preload().catch(() => {});
    StatisticsPage.preload().catch(() => {});
  }, [isLoading]);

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
              path={sections.calendar.path}
              element={
                <LoadedSection title={calendar.title} state={state}>
                  <CalendarPage subscriptions={subscriptions} onOpen={openDetail} />
                </LoadedSection>
              }
            />
            <Route
              path={sections.statistics.path}
              element={
                <LoadedSection title={statistics.title} state={state}>
                  <StatisticsPage subscriptions={subscriptions} onOpen={openDetail} />
                </LoadedSection>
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

type LoadedSectionProps = { title: string; state: SubscriptionsState; children: ReactNode };

/** Section chargée à la demande. Son titre la précède, pour recevoir le focus. */
function LoadedSection({ title, state, children }: LoadedSectionProps) {
  return (
    <>
      <h1
        id={PAGE_TITLE_ID}
        tabIndex={-1}
        className="mb-1 flex min-h-11 items-center text-h1 outline-none"
      >
        {title}
      </h1>
      <ReadProblems state={state} />
      {state.status === 'ready' && children}
    </>
  );
}

/** Une modification peut retirer de l'écran l'élément qui a le focus : le titre le reprend. */
function useFocusAfterRemoval(state: SubscriptionsState) {
  const previous = useRef(state);
  useEffect(() => {
    const wasReady = previous.current.status === 'ready';
    previous.current = state;
    if (wasReady && document.activeElement === document.body) focusPageTitle();
  }, [state]);
}

/**
 * Dès qu'il y a quelque chose à protéger, pas avant : certains navigateurs posent la question à
 * l'utilisateur. Une fois l'application installée, la demande est refaite à chaque ouverture.
 */
function usePersistentStorage(state: SubscriptionsState) {
  const count = state.status === 'ready' ? state.subscriptions.length : undefined;
  const previous = useRef(count);
  useEffect(() => {
    const isFirstAdded = previous.current === 0;
    previous.current = count;
    if (!count) return;
    if (isFirstAdded || matchMedia('(display-mode: standalone)').matches) {
      requestPersistentStorage();
    }
  }, [count]);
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
    document
      .querySelector('meta[name="description"]')
      ?.setAttribute('content', messages.common.description);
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
