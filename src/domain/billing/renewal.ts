import type { Subscription } from '../subscription/schema';

/** Date civile « AAAA-MM-JJ », sans heure ni fuseau. Deux dates se comparent comme du texte. */
export type CivilDate = string;
/** « anchorDay » est le jour du mois d'origine : le 31 revient après un mois court. */
type Renewal = Pick<Subscription, 'nextRenewalDate' | 'billingCycle' | 'anchorDay'>;

const pad = (value: number, length: number) => String(value).padStart(length, '0');
const toCivilDate = (year: number, month: number, day: number): CivilDate =>
  `${pad(year, 4)}-${pad(month, 2)}-${pad(day, 2)}`;

const dayOf = (date: CivilDate) => Number(date.slice(8));

/** Calcul en UTC, où chaque jour dure 24 heures : l'heure d'été n'a aucun effet. */
export function addDays(date: CivilDate, days: number): CivilDate {
  const utc = new Date(`${date}T00:00:00Z`);
  utc.setUTCDate(utc.getUTCDate() + days);
  return toCivilDate(utc.getUTCFullYear(), utc.getUTCMonth() + 1, utc.getUTCDate());
}

export function addMonths(date: CivilDate, months: number, anchorDay: number): CivilDate {
  const monthIndex = Number(date.slice(0, 4)) * 12 + Number(date.slice(5, 7)) - 1 + months;
  const year = Math.floor(monthIndex / 12);
  const month = (monthIndex % 12) + 1;
  // Le jour 0 du mois suivant est le dernier jour du mois.
  const daysInMonth = new Date(Date.UTC(year, month, 0)).getUTCDate();
  return toCivilDate(year, month, Math.min(anchorDay, daysInMonth));
}

/** Nombre de jours civils entre deux dates, sans effet de l'heure d'été. */
export const daysBetween = (from: CivilDate, to: CivilDate) =>
  (Date.parse(`${to}T00:00:00Z`) - Date.parse(`${from}T00:00:00Z`)) / 86_400_000;

/** Date locale de l'appareil. */
export function civilDateOf(date: Date): CivilDate {
  return toCivilDate(date.getFullYear(), date.getMonth() + 1, date.getDate());
}

/** À calculer seulement quand l'utilisateur choisit une date, jamais lors d'un avancement. */
export const anchorDayOf = dayOf;

export function nextRenewal({ nextRenewalDate, billingCycle, anchorDay }: Renewal): CivilDate {
  const { unit, interval } = billingCycle;
  if (!Number.isInteger(interval) || interval < 1) {
    throw new RangeError('L’intervalle doit être un entier d’au moins 1.');
  }
  switch (unit) {
    case 'day':
      return addDays(nextRenewalDate, interval);
    case 'week':
      return addDays(nextRenewalDate, interval * 7);
    case 'month':
      return addMonths(nextRenewalDate, interval, anchorDay);
    case 'year':
      return addMonths(nextRenewalDate, interval * 12, anchorDay);
  }
}

/** Première échéance du jour ou à venir. En pause ou annulé, la date est conservée (FR-22). */
export function advanceRenewal(
  renewal: Renewal & Pick<Subscription, 'status'>,
  today: CivilDate,
): CivilDate {
  let { nextRenewalDate } = renewal;
  if (renewal.status !== 'active') return nextRenewalDate;
  while (nextRenewalDate < today) {
    nextRenewalDate = nextRenewal({ ...renewal, nextRenewalDate });
  }
  return nextRenewalDate;
}
