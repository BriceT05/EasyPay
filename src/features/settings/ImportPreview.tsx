import { useState } from 'react';
import { Avatar } from '../../components/ui/Avatar';
import { Button } from '../../components/ui/Button';
import { SegmentedControl } from '../../components/ui/SegmentedControl';
import type { ImportMode } from '../../data/backup-repository';
import { type Backup, namesakes } from '../../domain/backup/backup';
import { formatMoney } from '../../domain/money/format';
import type { Subscription } from '../../domain/subscription/schema';
import { useI18n } from '../../i18n/I18nProvider';

type ImportPreviewProps = {
  backup: Backup;
  current: readonly Subscription[];
  /** Abonnements effacés par « Remplacer », y compris ceux qui sont illisibles. */
  currentCount: number;
  onImport: (mode: ImportMode) => Promise<void>;
  onCancel: () => void;
};

export function ImportPreview({
  backup,
  current,
  currentCount,
  onImport,
  onCancel,
}: ImportPreviewProps) {
  const { locale, messages } = useI18n();
  const texts = messages.settings.import;
  const [mode, setMode] = useState<ImportMode>('merge');
  const [isImporting, setIsImporting] = useState(false);
  const [failed, setFailed] = useState(false);

  const { subscriptions } = backup;
  const sameNames = mode === 'merge' ? namesakes(current, subscriptions) : [];
  const date = new Intl.DateTimeFormat(locale, { dateStyle: 'long' }).format(
    new Date(backup.exportedAt),
  );

  async function submit() {
    if (isImporting) return;
    setIsImporting(true);
    setFailed(false);
    try {
      await onImport(mode);
    } catch (error) {
      console.warn('Import impossible.', error);
      setFailed(true);
      setIsImporting(false);
    }
  }

  return (
    <>
      <div className="mb-5 rounded-lg bg-hover p-4">
        <p className="font-semibold">{texts.found(subscriptions.length)}</p>
        <p className="text-body-sm text-text-muted">{texts.date(date)}</p>
      </div>
      {subscriptions.length > 0 && (
        <ul
          aria-label={texts.list}
          // Une longue liste défile sans éloigner le choix à faire ; elle reste accessible au clavier.
          // biome-ignore lint/a11y/noNoninteractiveTabindex: zone défilante
          tabIndex={0}
          className="mb-5 max-h-67 overflow-y-auto"
        >
          {subscriptions.map(({ id, name, category, amountMinor, currency, billingCycle }) => (
            <li key={id} className="flex items-center gap-3.5 py-2">
              <Avatar name={name} />
              <span className="min-w-0 flex-1">
                <span className="block truncate font-medium">{name}</span>
                <span className="block truncate text-body-sm text-text-muted">
                  {messages.subscriptions.categories[category]}
                </span>
              </span>
              <span className="text-right tabular-nums">
                <span className="block whitespace-nowrap font-medium">
                  {formatMoney(BigInt(amountMinor), currency, locale)}
                </span>
                <span className="block text-body-sm text-text-muted">
                  {messages.subscriptions.cycle(billingCycle)}
                </span>
              </span>
            </li>
          ))}
        </ul>
      )}

      <p className="mb-1.5 font-medium text-body-sm">{texts.mode}</p>
      <SegmentedControl
        fullWidth
        label={texts.mode}
        options={[
          { value: 'merge', label: texts.merge },
          { value: 'replace', label: texts.replace },
        ]}
        value={mode}
        onChange={setMode}
      />
      <div aria-live="polite" className="my-5 grid gap-3 text-text-muted">
        <p>{mode === 'merge' ? texts.mergeHelp : texts.replaceHelp(currentCount)}</p>
        {sameNames.length > 0 && (
          <p className="wrap-anywhere">
            {texts.namesakes(new Intl.ListFormat(locale).format(sameNames))}
          </p>
        )}
      </div>
      {failed && (
        <p role="alert" className="mb-5 rounded-lg bg-danger-soft px-4 py-3.5 text-danger">
          {texts.failed}
        </p>
      )}
      <div className="flex gap-3">
        <Button variant="secondary" className="flex-1" onClick={onCancel}>
          {texts.cancel}
        </Button>
        <Button
          variant={mode === 'replace' && currentCount > 0 ? 'danger' : 'primary'}
          className="flex-1"
          onClick={submit}
        >
          {mode === 'merge' ? texts.merge : texts.replace}
        </Button>
      </div>
    </>
  );
}
