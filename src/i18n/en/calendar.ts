import type { Messages } from '../fr';
import { plural } from '../plural';

export const calendar: Messages['calendar'] = {
  title: 'Calendar',
  view: { label: 'View', month: 'Month', agenda: 'Agenda' },
  previousMonth: 'Previous month',
  nextMonth: 'Next month',
  summary: (count, month) =>
    count === 0
      ? `No upcoming renewal in ${month}`
      : `${count} upcoming ${plural('en', count, { one: 'renewal', other: 'renewals' })} in ${month}`,
  empty: 'Nothing planned this month.',
  day: (date, count) =>
    `${date}, ${count} ${plural('en', count, { one: 'renewal', other: 'renewals' })}`,
};
