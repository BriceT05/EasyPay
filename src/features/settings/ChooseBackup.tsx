import { type ChangeEvent, useRef, useState } from 'react';
import { Button } from '../../components/ui/Button';
import {
  type Backup,
  type BackupError,
  MAX_BACKUP_BYTES,
  parseBackup,
} from '../../domain/backup/backup';
import { useI18n } from '../../i18n/I18nProvider';
import { Alert } from './Alert';

export function ChooseBackup({ onChosen }: { onChosen: (backup: Backup) => void }) {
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
