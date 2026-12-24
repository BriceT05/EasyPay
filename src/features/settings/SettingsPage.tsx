import { SquareArrowOutUpRight } from 'lucide-react';
import { type ReactNode, useCallback, useState } from 'react';
import { Button, ExternalLink } from '../../components/ui/Button';
import { Panel } from '../../components/ui/Panel';
import { useToast } from '../../components/ui/Toaster';
import { backupRepository } from '../../data';
import type { ImportMode } from '../../data/backup-repository';
import type { Backup } from '../../domain/backup/backup';
import type { Subscription } from '../../domain/subscription/schema';
import { useI18n } from '../../i18n/I18nProvider';
import { resetLanguagePreference } from '../../i18n/language-preference';
import { PAGE_TITLE_ID } from '../../lib/focus';
import { resetThemePreference } from '../../lib/theme';
import { ChooseBackup } from './ChooseBackup';
import { EraseConfirmation, EraseWarning } from './EraseSteps';
import { exportBackup } from './export-backup';
import { ImportPreview } from './ImportPreview';
import { LanguagePicker } from './LanguagePicker';
import { NoticePicker } from './NoticePicker';
import { ThemePicker } from './ThemePicker';

/** Tickets publics du dépôt : aucun formulaire tiers ni adresse e-mail (D-14). */
const FEEDBACK_URL = 'https://github.com/BriceT05/EasyPay/issues/new';

type View = { kind: 'import' | 'erase' | 'confirmErase' } | { kind: 'preview'; backup: Backup };

type SettingsPageProps = {
  subscriptions: readonly Subscription[];
  /** Nombre d'abonnements illisibles : ils seraient effacés avec les autres. */
  unreadable: number;
  onErased: () => void;
};

/** Paramètres : affichage, rappels, sauvegarde, confidentialité et suppression totale. */
export function SettingsPage({ subscriptions, unreadable, onErased }: SettingsPageProps) {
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
    resetLanguagePreference();
    close();
    showToast({ message: (messages) => messages.settings.erase.done, clearsUndo: true });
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
      <h1
        id={PAGE_TITLE_ID}
        tabIndex={-1}
        className="flex min-h-11 items-center text-h1 outline-none"
      >
        {texts.title}
      </h1>
      <div className="max-w-190">
        <Section title={texts.theme.label}>
          <ThemePicker />
        </Section>
        <Section title={texts.language}>
          <LanguagePicker />
        </Section>
        <Section title={texts.notice.title} help={texts.notice.help}>
          <NoticePicker />
        </Section>
        <Section title={texts.backup.title} help={texts.backup.help}>
          <Button variant="secondary" onClick={exportNow}>
            {texts.backup.export}
          </Button>
          <Button variant="secondary" onClick={() => open('import')}>
            {texts.backup.import}
          </Button>
        </Section>
        <Section title={texts.privacy.title} help={texts.privacy.help} />
        <Section title={texts.feedback.title} help={texts.feedback.help}>
          <ExternalLink href={FEEDBACK_URL}>
            {texts.feedback.open}
            <SquareArrowOutUpRight aria-hidden="true" size={16} />
            <span className="sr-only">{texts.feedback.newTab}</span>
          </ExternalLink>
        </Section>
        <Section title={texts.erase.title} help={texts.erase.help}>
          <Button
            variant="secondary"
            className="text-danger can-hover:hover:bg-danger-soft!"
            onClick={() => open('erase')}
          >
            {texts.erase.open}
          </Button>
        </Section>
      </div>

      <Panel
        open={isOpen}
        onClose={close}
        title={titles[view.kind]}
        contentKey={`${opening}-${view.kind}`}
      >
        {view.kind === 'import' && (
          <ChooseBackup key={opening} onChosen={(backup) => setView({ kind: 'preview', backup })} />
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

function Section({
  title,
  help,
  children,
}: {
  title: string;
  help?: string;
  children?: ReactNode;
}) {
  return (
    <section className="flex flex-wrap items-center justify-between gap-x-6 gap-y-3 border-border border-b py-5">
      <div>
        <h2 className="font-semibold">{title}</h2>
        {help && <p className="mt-1 max-w-[46ch] text-body-sm text-text-muted">{help}</p>}
      </div>
      {children && <div className="flex flex-wrap gap-3">{children}</div>}
    </section>
  );
}
