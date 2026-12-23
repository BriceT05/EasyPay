import { useEffect, useState } from 'react';
import { Button } from '../../components/ui/Button';
import { useToast } from '../../components/ui/Toaster';
import { backupRepository } from '../../data';
import { isBackupDue, type ReminderState, snoozeUntil } from '../../domain/backup/reminder';
import type { Subscription } from '../../domain/subscription/schema';
import { useI18n } from '../../i18n/I18nProvider';
import { focusPageTitle } from '../../lib/focus';
import { exportBackup } from './export-backup';

/** Bandeau de rappel de sauvegarde (FR-65). */
export function BackupReminder({ subscriptions }: { subscriptions: readonly Subscription[] }) {
  const texts = useI18n().messages.settings.backup;
  const showToast = useToast();
  const [state, setState] = useState<ReminderState>();

  useEffect(
    () =>
      backupRepository.observeReminder(setState, (error) => {
        console.warn('Lecture du rappel de sauvegarde impossible.', error);
      }),
    [],
  );

  if (!state || !isBackupDue(subscriptions, state, new Date())) return null;

  async function exportNow() {
    try {
      const unreadable = await exportBackup();
      showToast({ message: unreadable ? texts.exportedWithout(unreadable) : texts.exported });
      focusPageTitle();
    } catch (error) {
      console.warn('Export impossible.', error);
      showToast({ message: texts.exportFailed });
    }
  }

  async function snooze() {
    const snoozedUntil = snoozeUntil(new Date());
    // Masqué tout de suite, même si l'enregistrement échoue.
    setState({ ...state, snoozedUntil });
    focusPageTitle();
    try {
      await backupRepository.snoozeReminder(snoozedUntil);
    } catch (error) {
      console.warn('Report du rappel non enregistré.', error);
    }
  }

  return (
    <section
      aria-label={texts.title}
      className="mb-6 flex flex-wrap items-center justify-between gap-x-6 gap-y-3 rounded-lg bg-hover px-4 py-3.5"
    >
      <p className="max-w-[60ch]">{texts.reminder}</p>
      <div className="flex gap-3">
        <Button variant="secondary" onClick={exportNow}>
          {texts.export}
        </Button>
        <Button variant="ghost" onClick={snooze}>
          {texts.later}
        </Button>
      </div>
    </section>
  );
}
