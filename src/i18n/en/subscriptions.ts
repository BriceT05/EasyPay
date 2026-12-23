import type { Messages } from '../fr';
import { plural } from '../plural';

const units = {
  day: { one: 'day', other: 'days' },
  week: { one: 'week', other: 'weeks' },
  month: { one: 'month', other: 'months' },
  year: { one: 'year', other: 'years' },
};

export const subscriptions: Messages['subscriptions'] = {
  title: 'Subscriptions',
  add: 'Add',
  addLong: 'Add a subscription',
  addFirst: 'Add your first subscription',
  empty: 'You have no subscriptions yet.',
  noMatch: 'No subscription matches your search.',
  loadFailed:
    'Your subscriptions cannot be read. Check that your browser allows this site to store data, then reload the page.',
  unreadable: (count) =>
    plural('en', count, {
      one: '1 subscription cannot be read and is not shown in the list. It has not been deleted.',
      other: `${count} subscriptions cannot be read and are not shown in the list. They have not been deleted.`,
    }),
  count: ({ total, active, paused, cancelled }) =>
    `${total} ${plural('en', total, { one: 'subscription', other: 'subscriptions' })}: ${active} active, ${paused} paused, ${cancelled} canceled`,
  search: 'Search by name',
  tracking: { label: 'Tracking', tracked: 'Tracked', untracked: 'Not tracked', all: 'All' },
  statusFilter: {
    label: 'Status',
    all: 'All statuses',
    active: 'Active',
    paused: 'Paused',
    cancelled: 'Canceled',
  },
  categoryFilter: { label: 'Category', all: 'Categories' },
  sort: { label: 'Sort', date: 'Sort by date', name: 'Sort by name', amount: 'Sort by amount' },
  status: { label: 'Status', active: 'Active', paused: 'Paused', cancelled: 'Canceled' },
  notTracked: 'Not tracked',
  categories: {
    streaming: 'Streaming',
    music: 'Music',
    software: 'Software',
    cloud: 'Cloud',
    productivity: 'Productivity',
    games: 'Games',
    news: 'News',
    education: 'Education',
    health: 'Health/Fitness',
    other: 'Other',
  },
  cycle: ({ unit, interval }) => {
    if (interval === 1) return `per ${units[unit].one}`;
    if (unit === 'month' && interval === 3) return 'per quarter';
    return `every ${interval} ${units[unit].other}`;
  },
  unknownCurrency: (code) => `Unknown currency (${code})`,
  saveFailed: 'The change could not be saved. Please try again.',
  detail: {
    track: 'Track this subscription',
    trackHelp: 'Counted in your totals and renewals if it is active.',
    monthly: 'Estimated monthly cost',
    annual: 'Estimated annual cost',
    next: 'Next renewal',
    category: 'Category',
    notes: 'Notes',
    convention: 'Estimate based on 365 days or 52 weeks per year.',
    edit: 'Edit',
    remove: 'Delete',
    confirm: (name) => `Delete ${name}? Its history will also be erased.`,
    removeNamed: (name) => `Delete ${name}`,
    keep: 'Keep',
  },
  form: {
    edit: (name) => `Edit ${name}`,
    name: 'Name',
    amount: 'Price',
    currency: 'Currency',
    cycle: 'Billing cycle',
    presets: { month: 'Monthly', quarter: 'Quarterly', year: 'Yearly', week: 'Weekly' },
    custom: 'Other frequency',
    every: () => 'Every',
    unit: 'Unit',
    units: { day: 'days', week: 'weeks', month: 'months', year: 'years' },
    date: 'Next renewal',
    category: 'Category',
    more: 'Status and notes',
    notes: 'Notes (optional)',
    perYear: (amount) => `That is ${amount} per year.`,
    perMonth: (amount) => `That is about ${amount} per month.`,
    submitAdd: 'Add subscription',
    submitEdit: 'Save',
    failed:
      'The subscription could not be saved. Your entries have been kept: please try again in a moment.',
    errors: {
      name: 'Enter the name of the subscription.',
      amount: 'Enter an amount greater than zero, for example 1250.',
      tooLarge: 'This amount is too large. Enter a smaller amount.',
      unknownCurrency: 'Choose a currency from the list.',
      decimals: (count) =>
        count === 0
          ? 'This currency does not use decimals.'
          : `Enter at most ${count} ${plural('en', count, { one: 'decimal', other: 'decimals' })} for this currency.`,
      interval: 'Enter a whole number greater than zero.',
      date: 'Choose a date from today onwards.',
    },
  },
  toast: {
    added: (name) => `${name} added`,
    updated: (name) => `${name} updated`,
    removed: (name) => `${name} deleted`,
    undoFailed: (name) => `${name} could not be restored.`,
  },
};
