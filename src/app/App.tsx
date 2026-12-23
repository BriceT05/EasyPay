import logo from '../assets/logo.webp';
import { useI18n } from '../i18n/I18nProvider';

export function App() {
  const { common } = useI18n().messages;

  return (
    <main>
      <img src={logo} alt="" width={96} height={80} />
      <h1>{common.appName}</h1>
      <p>{common.underConstruction}</p>
    </main>
  );
}
