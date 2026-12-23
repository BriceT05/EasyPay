import type { Messages } from '../fr';
import { plural } from '../plural';
import { common } from './common';

const count = (value: number) =>
  `${value} ${plural('en', value, { one: 'subscription', other: 'subscriptions' })}`;
const unchanged = 'No data has been changed.';

export const settings: Messages['settings'] = {
  title: 'Settings',
  theme: { label: 'Theme', light: 'Light', dark: 'Dark', system: 'System' },
  language: 'Language',
  notice: {
    title: 'Upcoming renewals',
    help: `Renewals that are coming up are highlighted in the app. ${common.appName} cannot notify you when it is closed.`,
    label: 'Notice period',
    days: (value) => `${value} ${plural('en', value, { one: 'day', other: 'days' })}`,
    failed: 'The notice period could not be saved. Please try again.',
  },
  privacy: {
    title: 'Privacy',
    help: 'No account, no analytics, no tracking. Your subscriptions are not sent to a server. Our hosting provider, Cloudflare, processes the technical data needed to deliver the pages, such as your IP address.',
  },
  feedback: {
    title: 'Your feedback',
    help: 'Messages are public, posted on GitHub, and require a GitHub account. Please do not include any personal or financial information.',
    open: 'Give feedback',
    newTab: '(new tab)',
  },
  backup: {
    title: 'Backup',
    help: 'Your subscriptions are stored on this device only. Clearing your browser data erases them, so please export a backup regularly.',
    export: 'Export',
    import: 'Import',
    exported: 'Backup exported',
    exportedWithout: (unreadable) =>
      `Backup exported, without ${count(unreadable)} that cannot be read`,
    exportFailed: 'The backup could not be created. Please try again.',
    reminder: 'Your data is stored on this device only. Remember to export a backup.',
    later: 'Later',
  },
  import: {
    title: 'Import a backup',
    help: `Choose an ${common.appName} backup file. You will see its content before anything changes.`,
    choose: 'Choose a file',
    errors: {
      invalid: `This file is not a valid ${common.appName} backup. ${unchanged}`,
      tooLarge: `This file is larger than 5 MB, the maximum size of a backup. ${unchanged}`,
      newer: `This file comes from a newer version of the app. Reload the page to update it, then try again. ${unchanged}`,
      currency: (codes) => `This file contains an unknown currency: ${codes}. ${unchanged}`,
    },
    previewTitle: 'Check the backup',
    found: (value) => `${count(value)} found`,
    date: (date) => `Backup from ${date}`,
    list: 'File content',
    mode: 'What should happen to the current data?',
    merge: 'Merge',
    replace: 'Replace',
    mergeHelp:
      'The subscriptions in the file are added to those on this device. If a subscription exists on both sides, its most recent version is kept.',
    namesakes: (names) =>
      `Another subscription already has this name on this device: ${names}. Both will be kept.`,
    replaceHelp: (value) =>
      value === 0
        ? 'The subscriptions in the file will be saved on this device.'
        : plural('en', value, {
            one: 'Your current subscription and its history will be erased, then replaced with those in the file.',
            other: `Your ${value} current subscriptions and their history will be erased, then replaced with those in the file.`,
          }),
    cancel: 'Cancel',
    failed: 'The backup could not be imported. Your data has not changed. Please try again.',
    restored: 'Backup restored',
    merged: ({ added, updated }) => {
      if (added > 0 && updated > 0) return `${count(added)} added, ${updated} updated`;
      if (added > 0) return `${count(added)} added`;
      if (updated > 0) return `${count(updated)} updated`;
      return 'This device was already up to date';
    },
  },
  erase: {
    title: 'Delete all data',
    help: 'Erases your subscriptions, their history and your settings on this device.',
    open: 'Delete everything',
    intro: 'This erases from this device:',
    subscriptions: (value) =>
      value === 0 ? 'your subscriptions and all history' : `${count(value)} and all history`,
    settings: 'your settings, including language and theme',
    advice: 'If you want to keep them, export a backup first.',
    export: 'Export a backup',
    continueWithout: 'Continue without exporting',
    continue: 'Continue',
    confirmTitle: 'Confirm deletion',
    confirmHelp: 'Your data will be permanently erased. You will not be able to undo this.',
    keep: 'Keep my data',
    confirm: 'Delete everything',
    failed: 'Your data could not be deleted. Please try again.',
    done: 'All data has been deleted',
  },
};
