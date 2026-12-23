import { type ChangeEvent, type ReactNode, useCallback, useRef, useState } from 'react';
import { Button } from '../../components/ui/Button';
import { Panel } from '../../components/ui/Panel';
import { useToast } from '../../components/ui/Toaster';
import { backupRepository } from '../../data';
import type { ImportMode } from '../../data/backup-repository';
import {
  type Backup,
  type BackupError,
  MAX_BACKUP_BYTES,
  parseBackup,
} from '../../domain/backup/backup';
import type { Subscription } from '../../domain/subscription/schema';
import { useI18n } from '../../i18n/I18nProvider';
import { resetThemePreference } from '../../lib/theme';
import { exportBackup } from './export-backup';
import { ImportPreview } from './ImportPreview';

type View = { kind: 'import' | 'erase' | 'confirmErase' } | { kind: 'preview'; backup: Backup };

type DataSettingsProps = {
  subscriptions: readonly Subscription[];
  /** Nombre d'abonnements illisibles : ils seraient effacés avec les autres. */
  unreadable: number;
  onErased: () => void;
};

/** Sauvegarde, restauration et suppression de toutes les données (FR-60 à FR-62). */
export function DataSettings({ subscriptions, unreadable, onErased }: DataSettingsProps) {
  const texts = useI18n().messages.settings;
  const showToast = useToast();
  const [view, setView] = useState<View>({ kind: 'import' });
  const [isOpen, setIsOpen] = useState(false);
  // Remonte le contenu à chaque ouverture : ni erreur ni choix d'une fois sur l'autre.
  const [opening, setOpening] = useState(0);
  const close = useCallback(() => setIsOpen(false), []);
  const count = subscriptions.length + unreadable;

  function open(kind: 'import' | 'erase') {
    setView({ kind });
    setOpening(opening + 1);
    setIsOpen(true);
  }

  async function exportNow() {
    try {
      const missing = await exportBackup();
      showToast({
        message: missing ? texts.backup.exportedWithout(missing) : texts.backup.exported,
      });
    } catch (error) {
      console.warn('Export impossible.', error);
      showToast({ message: texts.backup.exportFailed });
    }
  }

  async function importBackup(backup: Backup, mode: ImportMode) {
    const result = await backupRepository.import(backup, mode);
    close();
    showToast({
      message: mode === 'replace' ? texts.import.restored : texts.import.merged(result),
      clearsUndo: true,
    });
  }

  async function eraseAll() {
    await backupRepository.eraseAll();
    resetThemePreference();
    close();
    showToast({ message: texts.erase.done, clearsUndo: true });
    onErased();
  }

  const titles = {
    import: texts.import.title,
    preview: texts.import.previewTitle,
    erase: texts.erase.title,
    confirmErase: texts.erase.confirmTitle,
  };

  return (
    <>
      <Section title={texts.backup.title} help={texts.backup.help}>
        <Button variant="secondary" onClick={exportNow}>
          {texts.backup.export}
        </Button>
        <Button variant="secondary" onClick={() => open('import')}>
          {texts.backup.import}
        </Button>
      </Section>
      <Section title={texts.erase.title} help={texts.erase.help}>
        <Button variant="secondary" className="text-danger" onClick={() => open('erase')}>
          {texts.erase.open}
        </Button>
      </Section>

      <Panel
        open={isOpen}
        onClose={close}
        title={titles[view.kind]}
        contentKey={`${opening}-${view.kind}`}
      >
        {view.kind === 'import' && (
          <ChooseFile key={opening} onChosen={(backup) => setView({ kind: 'preview', backup })} />
        )}
        {view.kind === 'preview' && (
          <ImportPreview
            key={opening}
            backup={view.backup}
            current={subscriptions}
            currentCount={count}
            onImport={(mode) => importBackup(view.backup, mode)}
            onCancel={close}
          />
        )}
        {view.kind === 'erase' && (
          <EraseWarning
            key={opening}
            count={count}
            onContinue={() => setView({ kind: 'confirmErase' })}
          />
        )}
        {view.kind === 'confirmErase' && (
          <EraseConfirmation key={opening} onConfirm={eraseAll} onCancel={close} />
        )}
      </Panel>
    </>
  );
}

function Section({ title, help, children }: { title: string; help: string; children: ReactNode }) {
  return (
    <section className="flex flex-wrap items-center justify-between gap-x-6 gap-y-3 border-border border-b py-5">
      <div>
        <h2 className="font-semibold">{title}</h2>
        <p className="max-w-[52ch] text-body-sm text-text-muted">{help}</p>
      </div>
      <div className="flex flex-wrap gap-3">{children}</div>
    </section>
  );
}

function Alert({ children }: { children: ReactNode }) {
  return (
    <p
      role="alert"
      className="wrap-anywhere mb-5 rounded-lg bg-danger-soft px-4 py-3.5 text-danger"
    >
      {children}
    </p>
  );
}

function ChooseFile({ onChosen }: { onChosen: (backup: Backup) => void }) {
  const texts = useI18n().messages.settings.import;
  const inputRef = useRef<HTMLInputElement>(null);
  const [failure, setFailure] = useState<BackupError | { error: 'tooLarge' }>();

  async function read(event: ChangeEvent<HTMLInputElement>) {
    const input = event.target;
    const file = input.files?.[0];
    if (!file) return;
    setFailure(undefined);
    const result = await readBackup(file);
    // Permet de choisir à nouveau le même fichier.
    input.value = '';
    if ('backup' in result) onChosen(result.backup);
    else setFailure(result);
  }

  return (
    <>
      <p className="mb-5 text-text-muted">{texts.help}</p>
      {failure && (
        <Alert>
          {failure.error === 'currency'
            ? texts.errors.currency(failure.codes.join(', '))
            : texts.errors[failure.error]}
        </Alert>
      )}
      <input
        ref={inputRef}
        type="file"
        accept=".json,application/json"
        hidden
        data-testid="backup-file"
        onChange={read}
      />
      <Button className="w-full" onClick={() => inputRef.current?.click()}>
        {texts.choose}
      </Button>
    </>
  );
}

async function readBackup(file: File) {
  if (file.size > MAX_BACKUP_BYTES) return { error: 'tooLarge' } as const;
  try {
    return parseBackup(await file.text());
  } catch (error) {
    console.warn('Lecture du fichier impossible.', error);
    return { error: 'invalid' } as const;
  }
}

function EraseWarning({ count, onContinue }: { count: number; onContinue: () => void }) {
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
        <Button variant="ghost" className="text-danger!" onClick={onContinue}>
          {exported ? erase.continue : erase.continueWithout}
        </Button>
      </div>
    </>
  );
}

type EraseConfirmationProps = { onConfirm: () => Promise<void>; onCancel: () => void };

function EraseConfirmation({ onConfirm, onCancel }: EraseConfirmationProps) {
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
