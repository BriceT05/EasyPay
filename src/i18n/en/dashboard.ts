import type { Messages } from '../fr';
import { plural } from '../plural';

export const dashboard: Messages['dashboard'] = {
  title: 'Dashboard',
  shortTitle: 'Home',
  welcome: {
    title: (appName) => `Welcome to ${appName}`,
    lead: 'Your subscriptions, their due dates and their cost, in one place.',
    privacy: 'Your data stays on this device. No account is needed.',
  },
  spending: 'Estimated spending',
  convention: 'Estimate based on 52 weeks and 365 days per year.',
  period: { label: 'Period', month: 'Per month', year: 'Per year' },
  totals: 'Total by currency',
  noneCounted: 'No active and tracked subscription yet.',
  unknownCurrencies: 'No total: the currency of your subscriptions is unknown.',
  timeline: 'Charges in the next 30 days',
  timelineToday: 'Today',
  timelineEmpty: 'No charge in the next 30 days.',
  upcoming: 'Upcoming renewals',
  noUpcoming: 'No upcoming renewal.',
  inDays: (days) => {
    if (days === 0) return 'today';
    if (days === 1) return 'tomorrow';
    return `in ${days} ${plural('en', days, { one: 'day', other: 'days' })}`;
  },
  breakdown: (currency) => `Monthly breakdown, in ${currency}`,
  lessThan: (percent) => `< ${percent}`,
};
