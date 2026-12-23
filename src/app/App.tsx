import { useCallback, useEffect, useState } from 'react';
import logo from '../assets/logo.webp';
import { ToastProvider } from '../components/ui/Toaster';
import { BackupReminder } from '../features/settings/BackupReminder';
import { DataSettings } from '../features/settings/DataSettings';
import { ThemePicker } from '../features/settings/ThemePicker';
import { SubscriptionsPage } from '../features/subscriptions/SubscriptionsPage';
import { useSubscriptions } from '../features/subscriptions/useSubscriptions';
import { useI18n } from '../i18n/I18nProvider';
import { focusPageTitle } from '../lib/focus';

export function App() {
  const { common } = useI18n().messages;
  const state = useSubscriptions();
  const [erasures, setErasures] = useState(0);
  const handleErased = useCallback(() => setErasures((count) => count + 1), []);

  // Après une suppression totale, l'application repart comme à la première visite (FR-62.4).
  useEffect(() => {
    if (erasures === 0) return;
    scrollTo({ top: 0 });
    focusPageTitle();
  }, [erasures]);

  const subscriptions = state.status === 'ready' ? state.subscriptions : [];
  const unreadable = state.status === 'ready' ? state.unreadable.length : 0;

  return (
    <ToastProvider>
      <div className="mx-auto flex min-h-dvh max-w-300 flex-col px-4 md:px-8">
        <header className="flex items-center gap-2.5 py-5">
          <img src={logo} alt="" width={34} height={28} />
          <p className="font-semibold text-h2">{common.appName}</p>
        </header>
        <main className="flex-1 pb-12">
          {/* Provisoire : le rappel rejoindra le tableau de bord (T-130). */}
          <BackupReminder subscriptions={subscriptions} />
          <SubscriptionsPage key={erasures} state={state} />
        </main>
        {/* Provisoire : ces réglages rejoindront l'écran Paramètres (T-123). */}
        <footer className="border-border border-t pb-24">
          <DataSettings
            subscriptions={subscriptions}
            unreadable={unreadable}
            onErased={handleErased}
          />
          <div className="flex justify-center pt-5">
            <ThemePicker />
          </div>
        </footer>
      </div>
    </ToastProvider>
  );
}
