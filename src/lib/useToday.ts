import { useSyncExternalStore } from 'react';
import { type CivilDate, civilDateOf } from '../domain/billing/renewal';

function subscribe(onChange: () => void) {
  document.addEventListener('visibilitychange', onChange);
  return () => document.removeEventListener('visibilitychange', onChange);
}

/** Date du jour, relue quand on revient sur l'application restée ouverte. */
export const useToday = (): CivilDate =>
  useSyncExternalStore(subscribe, () => civilDateOf(new Date()));
