// @vitest-environment node
import { expect, test } from 'vitest';
import { isBackupDue, snoozeUntil } from './reminder';

const DAY = 86_400_000;
const start = new Date('2026-12-01T10:00:00.000Z');
const after = (days: number) => new Date(start.getTime() + days * DAY);
const subscription = (changedAfter = 0) => ({
  createdAt: start.toISOString(),
  updatedAt: after(changedAfter).toISOString(),
});
const lastExport = { at: start.toISOString(), count: 1 };

test('sans abonnement, jamais de rappel (FR-65.3)', () => {
  expect(isBackupDue([], {}, after(400))).toBe(false);
});

test('sans export, le délai part du premier abonnement (V-3)', () => {
  const subscriptions = [
    { ...subscription(20), createdAt: after(20).toISOString() },
    subscription(),
  ];
  expect(isBackupDue(subscriptions, {}, after(29))).toBe(false);
  expect(isBackupDue(subscriptions, {}, after(30))).toBe(true);
});

test('après un export, il faut 30 jours et un changement (FR-65.1)', () => {
  expect(isBackupDue([subscription(5)], { lastExport }, after(29))).toBe(false);
  expect(isBackupDue([subscription(5)], { lastExport }, after(30))).toBe(true);
  expect(isBackupDue([subscription(0)], { lastExport }, after(30))).toBe(false);
});

test('une suppression compte comme un changement', () => {
  const twoExported = { ...lastExport, count: 2 };
  expect(isBackupDue([subscription()], { lastExport: twoExported }, after(30))).toBe(true);
});

test('« Plus tard » masque le rappel 7 jours (FR-65.2)', () => {
  const snoozedUntil = snoozeUntil(after(30));
  expect(isBackupDue([subscription()], { snoozedUntil }, after(36))).toBe(false);
  expect(isBackupDue([subscription()], { snoozedUntil }, after(37))).toBe(true);
});
