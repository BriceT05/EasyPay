import type { CivilDate } from '../domain/billing/renewal';

/** Une date civile n'a pas de fuseau : elle est lue et affichée en UTC pour ne jamais se décaler. */
export function formatCivilDate(
  date: CivilDate,
  locale: string,
  options: Intl.DateTimeFormatOptions,
): string {
  return new Intl.DateTimeFormat(locale, { ...options, timeZone: 'UTC' }).format(
    new Date(`${date}T00:00:00Z`),
  );
}
