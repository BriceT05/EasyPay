import { useEffect, useState } from 'react';
import { settingsRepository } from '../data';
import { DEFAULT_NOTICE_DAYS } from '../domain/settings/notice';

/** Délai choisi dans les Paramètres pour signaler les échéances proches (FR-40). */
export function useNoticeDays() {
  const [days, setDays] = useState(DEFAULT_NOTICE_DAYS);
  useEffect(
    () =>
      settingsRepository.observeNoticeDays(setDays, (error) => {
        console.warn('Lecture du délai impossible.', error);
      }),
    [],
  );
  return days;
}
