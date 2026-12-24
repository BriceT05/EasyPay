import type { CivilDate } from '../domain/billing/renewal';

/** Réutilisés : en créer un par ligne ralentirait une longue liste (NFR-02). */
const formats = new Map<string, Intl.DateTimeFormat>();

/** Une date civile n'a pas de fuseau : elle est lue et affichée en UTC pour ne jamais se décaler. */
export function formatCivilDate(
  date: CivilDate,
  locale: string,
  options: Intl.DateTimeFormatOptions,
): string {
  const key = `${locale} ${JSON.stringify(options)}`;
  let format = formats.get(key);
  if (!format) {
    format = new Intl.DateTimeFormat(locale, { ...options, timeZone: 'UTC' });
    formats.set(key, format);
  }
  return format.format(new Date(`${date}T00:00:00Z`));
}
