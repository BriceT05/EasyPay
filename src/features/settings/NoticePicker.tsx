import { useEffect, useState } from 'react';
import { SegmentedControl } from '../../components/ui/SegmentedControl';
import { useToast } from '../../components/ui/Toaster';
import { settingsRepository } from '../../data';
import { type NoticeDays, noticePeriods } from '../../domain/settings/notice';
import { useI18n } from '../../i18n/I18nProvider';

/** Délai à partir duquel une échéance est signalée (FR-40.1). */
export function NoticePicker() {
  const { notice } = useI18n().messages.settings;
  const showToast = useToast();
  const [days, setDays] = useState<NoticeDays>();

  useEffect(
    () =>
      settingsRepository.observeNoticeDays(setDays, (error) => {
        console.warn('Lecture du délai impossible.', error);
      }),
    [],
  );

  return (
    <SegmentedControl
      // Le premier affichage de la valeur enregistrée n'est pas un changement : pas d'animation.
      key={days === undefined ? 'loading' : 'ready'}
      label={notice.label}
      options={noticePeriods.map((value) => ({ value: `${value}`, label: notice.days(value) }))}
      value={days === undefined ? undefined : `${days}`}
      onChange={(value) => {
        const next = noticePeriods.find((period) => `${period}` === value);
        if (!next) return;
        settingsRepository.setNoticeDays(next).catch((error: unknown) => {
          console.warn('Enregistrement du délai impossible.', error);
          showToast({ message: notice.failed });
        });
      }}
    />
  );
}
