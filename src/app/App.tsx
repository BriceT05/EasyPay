import logo from '../assets/logo.webp';
import { ToastProvider } from '../components/ui/Toaster';
import { ThemePicker } from '../features/settings/ThemePicker';
import { SubscriptionsPage } from '../features/subscriptions/SubscriptionsPage';
import { useI18n } from '../i18n/I18nProvider';

export function App() {
  const { common } = useI18n().messages;

  return (
    <ToastProvider>
      <div className="mx-auto flex min-h-dvh max-w-300 flex-col px-4 md:px-8">
        <header className="flex items-center gap-2.5 py-5">
          <img src={logo} alt="" width={34} height={28} />
          <p className="font-semibold text-h2">{common.appName}</p>
        </header>
        <main className="flex-1 pb-12">
          <SubscriptionsPage />
        </main>
        {/* Provisoire : le choix du thème rejoindra l'écran Paramètres (T-123). */}
        <footer className="flex justify-center border-border border-t pt-5 pb-24">
          <ThemePicker />
        </footer>
      </div>
    </ToastProvider>
  );
}
