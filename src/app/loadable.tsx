import { type ComponentType, useEffect, useState } from 'react';
import { Button } from '../components/ui/Button';
import { useI18n } from '../i18n/I18nProvider';

/**
 * Page chargée à la demande (ARCHITECTURE §7). Une fois préchargée, elle s'affiche au premier
 * rendu : avec React.lazy, le changement de section animé montrerait d'abord une page vide.
 */
export function loadable<Props extends object>(load: () => Promise<ComponentType<Props>>) {
  let loaded: ComponentType<Props> | undefined;
  const preload = async () => {
    loaded ??= await load();
    return loaded;
  };

  function Page(props: Props) {
    const [View, setView] = useState(() => loaded);
    const [hasFailed, setHasFailed] = useState(false);

    useEffect(() => {
      if (View) return;
      preload().then(
        (component) => setView(() => component),
        () => setHasFailed(true),
      );
    }, [View]);

    if (View) return <View {...props} />;
    return hasFailed ? <LoadFailure /> : null;
  }
  return Object.assign(Page, { preload });
}

function LoadFailure() {
  const { loadFailure, reload } = useI18n().messages.common;
  return (
    <div role="alert" className="py-3">
      <p className="mb-4 text-text-muted">{loadFailure}</p>
      <Button variant="secondary" onClick={() => location.reload()}>
        {reload}
      </Button>
    </div>
  );
}
