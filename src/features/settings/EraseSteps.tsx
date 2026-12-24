import { useState } from 'react';
import { Button } from '../../components/ui/Button';
import { useI18n } from '../../i18n/I18nProvider';
import { Alert } from './Alert';
import { exportBackup } from './export-backup';

export function EraseWarning({ count, onContinue }: { count: number; onContinue: () => void }) {
  const { backup, erase } = useI18n().messages.settings;
  // Une notification serait cachée par le panneau : le résultat s'affiche ici.
  const [exported, setExported] = useState<string>();
  const [failed, setFailed] = useState(false);

  async function exportFirst() {
    setFailed(false);
    try {
      const missing = await exportBackup();
      setExported(missing ? backup.exportedWithout(missing) : backup.exported);
    } catch (error) {
      console.warn('Export impossible.', error);
      setFailed(true);
    }
  }

  return (
    <>
      <p className="mb-3 text-text-muted">{erase.intro}</p>
      <ul className="mb-5 grid list-disc gap-1.5 pl-5">
        <li>{erase.subscriptions(count)}</li>
        <li>{erase.settings}</li>
      </ul>
      <p className="mb-5 text-text-muted">{erase.advice}</p>
      {failed && <Alert>{backup.exportFailed}</Alert>}
      <div className="grid gap-3">
        <Button variant="secondary" onClick={exportFirst}>
          {erase.export}
        </Button>
        <p role="status" className="text-center text-body-sm text-success empty:hidden">
          {exported}
        </p>
        <Button
          variant="ghost"
          className="text-danger! can-hover:hover:bg-danger-soft!"
          onClick={onContinue}
        >
          {exported ? erase.continue : erase.continueWithout}
        </Button>
      </div>
    </>
  );
}

type EraseConfirmationProps = { onConfirm: () => Promise<void>; onCancel: () => void };

export function EraseConfirmation({ onConfirm, onCancel }: EraseConfirmationProps) {
  const texts = useI18n().messages.settings.erase;
  const [failed, setFailed] = useState(false);

  async function confirm() {
    setFailed(false);
    try {
      await onConfirm();
    } catch (error) {
      console.warn('Suppression impossible.', error);
      setFailed(true);
    }
  }

  return (
    <>
      <p className="mb-5 text-text-muted">{texts.confirmHelp}</p>
      {failed && <Alert>{texts.failed}</Alert>}
      <div className="grid gap-3">
        <Button variant="secondary" onClick={onCancel}>
          {texts.keep}
        </Button>
        <Button variant="danger" onClick={confirm}>
          {texts.confirm}
        </Button>
      </div>
    </>
  );
}
