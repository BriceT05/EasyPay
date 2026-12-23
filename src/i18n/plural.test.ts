import { expect, test } from 'vitest';
import { plural } from './plural';

test('le zéro est au singulier en français et au pluriel en anglais', () => {
  expect(plural('fr', 0, { one: 'jour', other: 'jours' })).toBe('jour');
  expect(plural('en', 0, { one: 'day', other: 'days' })).toBe('days');
});

test('distingue un et plusieurs', () => {
  expect(plural('fr', 1, { one: 'jour', other: 'jours' })).toBe('jour');
  expect(plural('en', 2, { one: 'day', other: 'days' })).toBe('days');
});

test('une catégorie sans forme dédiée utilise la forme générale', () => {
  expect(plural('fr', 1_000_000, { one: 'jour', other: 'jours' })).toBe('jours');
});
