import {
  addDays,
  addMonths,
  advanceRenewal,
  anchorDayOf,
  type CivilDate,
  nextRenewal,
} from '../billing/renewal';
import type { NoticeDays } from '../settings/notice';
import { countedSubscriptions } from '../subscription/overview';
import type { Subscription } from '../subscription/schema';

type IcsOptions = {
  today: CivilDate;
  now: Date;
  /** Nombre de jours entre l'alarme et l'échéance. */
  noticeDays: NoticeDays;
  /** Titre de l'événement : nom et montant. */
  describe: (subscription: Subscription) => string;
};

/** Le nom commercial n'est pas définitif (D-12) : ces identifiants doivent rester stables. */
const SOURCE = 'subscription-tracker';

/** Dernier jour de l'export : 12 mois après aujourd'hui, compris (V-4). */
export const exportPeriodEnd = (today: CivilDate): CivilDate =>
  addMonths(today, 12, anchorDayOf(today));

/**
 * Fichier iCalendar (RFC 5545) des échéances actives et suivies (FR-32). Chaque date est écrite :
 * une règle de répétition « le 31 » sauterait les mois courts.
 */
export function createIcs(
  subscriptions: readonly Subscription[],
  { today, now, noticeDays, describe }: IcsOptions,
): string {
  const lastDay = exportPeriodEnd(today);
  const stamp = `${now.toISOString().slice(0, 19).replaceAll(/[-:]/g, '')}Z`;

  const events = countedSubscriptions(subscriptions).flatMap((subscription) => {
    const summary = escapeText(describe(subscription));
    return datesUntil(lastDay, subscription, today).flatMap((date) => [
      'BEGIN:VEVENT',
      `UID:${subscription.id}-${compact(date)}@${SOURCE}`,
      `DTSTAMP:${stamp}`,
      `DTSTART;VALUE=DATE:${compact(date)}`,
      `DTEND;VALUE=DATE:${compact(addDays(date, 1))}`,
      `SUMMARY:${summary}`,
      // Une échéance ne rend pas la journée « occupée ».
      'TRANSP:TRANSPARENT',
      'BEGIN:VALARM',
      'ACTION:DISPLAY',
      `DESCRIPTION:${summary}`,
      `TRIGGER:${triggerFor(noticeDays)}`,
      'END:VALARM',
      'END:VEVENT',
    ]);
  });

  return [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    `PRODID:-//${SOURCE}//${SOURCE}//FR`,
    'CALSCALE:GREGORIAN',
    ...events,
    'END:VCALENDAR',
  ]
    .map((line) => `${fold(line)}\r\n`)
    .join('');
}

/** Échéances jusqu'au dernier jour, et au moins la prochaine. */
function datesUntil(lastDay: CivilDate, subscription: Subscription, today: CivilDate) {
  const dates = [];
  let date = advanceRenewal(subscription, today);
  do {
    dates.push(date);
    date = nextRenewal({ ...subscription, nextRenewalDate: date });
  } while (date <= lastDay);
  return dates;
}

const compact = (date: CivilDate) => date.replaceAll('-', '');

/** À 9 h, soit 15 heures avant le minuit qui ouvre le jour suivant. */
const triggerFor = (days: NoticeDays) => (days === 1 ? '-PT15H' : `-P${days - 1}DT15H`);

const escapeText = (text: string) =>
  text
    .replaceAll(/[\\;,]/g, '\\$&')
    .replaceAll(/\r\n|\r|\n/g, '\\n')
    .replaceAll(/\p{Cc}/gu, '');

/** Une ligne compte au plus 75 octets ; la suite commence par une espace. */
function fold(line: string) {
  const encoder = new TextEncoder();
  let folded = '';
  let size = 0;
  for (const character of line) {
    const bytes = encoder.encode(character).length;
    if (size + bytes > 75) {
      folded += '\r\n ';
      size = 1;
    }
    folded += character;
    size += bytes;
  }
  return folded;
}
