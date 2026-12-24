import { useCallback, useState } from 'react';
import { Button } from '../../components/ui/Button';
import { Panel } from '../../components/ui/Panel';
import { useToast } from '../../components/ui/Toaster';
import { civilDateOf } from '../../domain/billing/renewal';
import { createIcs } from '../../domain/calendar/ics';
import { countedSubscriptions } from '../../domain/subscription/overview';
import type { Subscription } from '../../domain/subscription/schema';
import { useI18n } from '../../i18n/I18nProvider';
import { useMoney } from '../../i18n/useMoney';
import { downloadFile } from '../../lib/download';
import { useNoticeDays } from '../../lib/useNoticeDays';

/** Export des échéances vers l'agenda de l'utilisateur, qui se charge des rappels (FR-32). */
export function ExportSection({ subscriptions }: { subscriptions: readonly Subscription[] }) {
  const { messages } = useI18n();
  const texts = messages.calendar.export;
  const money = useMoney();
  const noticeDays = useNoticeDays();
  const showToast = useToast();
  const [isOpen, setIsOpen] = useState(false);
  const close = useCallback(() => setIsOpen(false), []);
  const count = countedSubscriptions(subscriptions).length;

  function download() {
    const now = new Date();
    const today = civilDateOf(now);
    const ics = createIcs(subscriptions, {
      today,
      now,
      noticeDays,
      describe: ({ name, amountMinor, currency }) => `${name}, ${money(amountMinor, currency)}`,
    });
    // Le nom du fichier ne contient pas le nom commercial (D-12).
    downloadFile(`subscription-tracker-${today}.ics`, ics, 'text/calendar;charset=utf-8');
    close();
    showToast({ message: texts.done });
  }

  return (
    <>
      <div className="mt-8 flex flex-wrap items-center justify-between gap-x-6 gap-y-3 border-border border-t pt-5">
        <p className="max-w-[52ch] text-text-muted">{texts.invitation}</p>
        <Button variant="secondary" onClick={() => setIsOpen(true)} className="max-md:w-full">
          {texts.open}
        </Button>
      </div>
      <Panel open={isOpen} onClose={close} title={texts.open} contentKey="export">
        <p className="mb-4">{texts.content(count)}</p>
        <ul className="mb-6 grid list-disc gap-2 pl-5 text-text-muted marker:text-text-subtle">
          <li>{texts.compatibility}</li>
          <li>{texts.alarm(messages.settings.notice.days(noticeDays))}</li>
          <li>{texts.static}</li>
        </ul>
        <Button className="w-full" disabled={count === 0} onClick={download}>
          {texts.download}
        </Button>
      </Panel>
    </>
  );
}
