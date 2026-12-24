import { Button } from '../../components/ui/Button';
import { useI18n } from '../../i18n/I18nProvider';

/** Première visite, et retour à un appareil sans abonnement (FR-05). */
export function Welcome({ onAdd }: { onAdd: () => void }) {
  const { common, dashboard, subscriptions } = useI18n().messages;

  return (
    <section data-theme="dark" className="night mt-3 rounded-xl px-6 pt-8 md:px-12 md:pt-14">
      <p className="mb-4 max-w-[17ch] text-balance font-semibold text-[1.75rem] leading-[1.15] tracking-tight md:text-[2.25rem]">
        {common.description}
      </p>
      <p className="mb-7 max-w-[46ch] text-text-muted">{dashboard.welcome.privacy}</p>
      <Button onClick={onAdd} className="max-md:w-full max-[374px]:px-2">
        {subscriptions.addFirst}
      </Button>
      <div aria-hidden="true" className="welcome-line">
        <span className="welcome-mark left-[12%] h-14.5" />
        <span data-picked="" className="welcome-mark left-[34%] h-26" />
        <span className="welcome-mark left-[61%] h-10" />
        <span className="welcome-mark left-[86%] h-19.5" />
      </div>
    </section>
  );
}
