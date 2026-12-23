import { addDays, addMonths, type CivilDate, daysBetween } from '../billing/renewal';
import { type RenewalDay, renewalsByDay } from '../subscription/overview';
import type { Subscription } from '../subscription/schema';

/** Un mois est désigné par la date civile de son premier jour. */
export const monthOf = (date: CivilDate): CivilDate => `${date.slice(0, 8)}01`;

export const shiftMonth = (month: CivilDate, offset: number): CivilDate =>
  addMonths(month, offset, 1);

const lastDayOf = (month: CivilDate) => addDays(shiftMonth(month, 1), -1);

/** Semaines du lundi au dimanche ; « null » pour un jour hors du mois. */
export function weeksOfMonth(month: CivilDate): (CivilDate | null)[][] {
  const daysBefore = (new Date(`${month}T00:00:00Z`).getUTCDay() + 6) % 7;
  const dayCount = daysBetween(month, lastDayOf(month)) + 1;
  const weekCount = Math.ceil((daysBefore + dayCount) / 7);
  return Array.from({ length: weekCount }, (_, week) =>
    Array.from({ length: 7 }, (_, weekday) => {
      const index = week * 7 + weekday - daysBefore;
      return index >= 0 && index < dayCount ? addDays(month, index) : null;
    }),
  );
}

/** Échéances du mois, à partir d'aujourd'hui pour le mois en cours (FR-30, FR-31). */
export function renewalsOfMonth(
  counted: readonly Subscription[],
  month: CivilDate,
  today: CivilDate,
  locale: string,
): RenewalDay[] {
  const from = month > today ? month : today;
  return renewalsByDay(counted, from, lastDayOf(month), locale).map((day) => ({
    ...day,
    daysLeft: daysBetween(today, day.date),
  }));
}
