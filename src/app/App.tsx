import { useI18n } from '../i18n/I18nProvider';

export function App() {
  const { common } = useI18n().messages;

  return (
    <main>
      <h1>{common.appName}</h1>
      <p>{common.underConstruction}</p>
    </main>
  );
}
