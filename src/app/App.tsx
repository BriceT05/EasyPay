import logo from '../assets/logo.webp';
import { ThemePicker } from '../features/settings/ThemePicker';
import { useI18n } from '../i18n/I18nProvider';

export function App() {
  const { common } = useI18n().messages;

  return (
    <main className="mx-auto flex min-h-dvh max-w-300 flex-col items-center justify-center px-4 py-8 text-center">
      <img src={logo} alt="" width={96} height={80} />
      <h1 className="mt-6 text-h1">{common.appName}</h1>
      <p className="mt-1 mb-8 text-text-muted">{common.underConstruction}</p>
      <ThemePicker />
    </main>
  );
}
