import type { Messages } from '../fr';
import { plural } from '../plural';
import { common } from './common';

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
  export: {
    open: 'Export to a calendar',
    invitation: `To be notified even when ${common.appName} is closed, add your due dates to your usual calendar.`,
    content: (count) => {
      if (count === 0) return 'No active and tracked subscription: there is nothing to export.';
      const owner = plural('en', count, {
        one: 'your active and tracked subscription',
        other: `your ${count} active and tracked subscriptions`,
      });
      return `${common.appName} prepares an .ics file with the due dates of ${owner}, over the next 12 months.`;
    },
    compatibility: 'You can import it into Google Calendar, Apple Calendar and Outlook.',
    alarm: (notice) =>
      `It asks for a reminder at 9 am, ${notice} before each due date. Some calendars apply their own settings instead.`,
    static: 'It does not update itself: export it again after a change.',
    download: 'Download the file',
    done: 'File downloaded. Import it into your calendar.',
  },
};
