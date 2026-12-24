// @vitest-environment node
import { describe, expect, test } from 'vitest';
import type { Subscription } from '../subscription/schema';
import { createIcs, exportPeriodEnd } from './ics';

const make = (name: string, changes: Partial<Subscription> = {}): Subscription => ({
  id: name,
  name,
  amountMinor: 5_000,
  currency: 'XOF',
  billingCycle: { unit: 'month', interval: 1 },
  nextRenewalDate: '2026-12-28',
  anchorDay: 28,
  category: 'streaming',
  status: 'active',
  tracked: true,
  createdAt: '2026-12-01T10:00:00.000Z',
  updatedAt: '2026-12-01T10:00:00.000Z',
  ...changes,
});
const TODAY = '2026-12-23';

const create = (subscriptions: Subscription[], noticeDays: 1 | 3 | 7 = 3) =>
  createIcs(subscriptions, {
    today: TODAY,
    now: new Date('2026-12-23T12:34:56.789Z'),
    noticeDays,
    describe: ({ name }) => name,
  });

/** Relit le fichier selon la RFC 5545 : lignes dépliées, puis texte sans échappement. */
function read(ics: string) {
  const lines = ics.replaceAll('\r\n ', '').split('\r\n');
  const valuesOf = (property: string) =>
    lines
      .filter((line) => line.startsWith(`${property}:`))
      .map((line) => line.slice(property.length + 1));
  return {
    lines,
    valuesOf,
    dates: valuesOf('DTSTART;VALUE=DATE'),
    summaries: valuesOf('SUMMARY').map((text) =>
      text.replace(/\\(.)/g, (_, character) => (character === 'n' ? '\n' : character)),
    ),
  };
}

test('le fichier suit la structure attendue, avec des lignes terminées par CRLF', () => {
  const ics = create([make('Canva', { billingCycle: { unit: 'year', interval: 1 } })]);
  expect(ics.split('\r\n')).toEqual([
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//subscription-tracker//subscription-tracker//FR',
    'CALSCALE:GREGORIAN',
    'BEGIN:VEVENT',
    'UID:Canva-20261228@subscription-tracker',
    'DTSTAMP:20261223T123456Z',
    'DTSTART;VALUE=DATE:20261228',
    'DTEND;VALUE=DATE:20261229',
    'SUMMARY:Canva',
    'TRANSP:TRANSPARENT',
    'BEGIN:VALARM',
    'ACTION:DISPLAY',
    'DESCRIPTION:Canva',
    'TRIGGER:-P2DT15H',
    'END:VALARM',
    'END:VEVENT',
    'END:VCALENDAR',
    '',
  ]);
});

describe('période de 12 mois (V-4, FR-32.1)', () => {
  test('elle va d’aujourd’hui au même jour un an plus tard', () => {
    expect(exportPeriodEnd(TODAY)).toBe('2027-12-23');
    expect(exportPeriodEnd('2028-02-29')).toBe('2029-02-28');
  });

  test('chaque échéance y figure, bornes comprises', () => {
    const yearly = make('Annuel', {
      nextRenewalDate: TODAY,
      anchorDay: 23,
      billingCycle: { unit: 'year', interval: 1 },
    });
    expect(read(create([yearly])).dates).toEqual(['20261223', '20271223']);
    expect(read(create([make('Netflix')])).dates).toHaveLength(12);
  });

  test('les fins de mois restent justes', () => {
    const last = make('Fin de mois', { nextRenewalDate: '2026-12-31', anchorDay: 31 });
    expect(read(create([last])).dates.slice(0, 5)).toEqual([
      '20261231',
      '20270131',
      '20270228',
      '20270331',
      '20270430',
    ]);
  });

  test('une prochaine échéance plus lointaine y figure quand même, une seule fois', () => {
    const far = make('Tous les 3 ans', {
      nextRenewalDate: '2028-06-28',
      billingCycle: { unit: 'year', interval: 3 },
    });
    expect(read(create([far])).dates).toEqual(['20280628']);
  });

  test('ni en pause, ni annulé, ni non suivi', () => {
    const { summaries } = read(
      create([
        make('Pause', { status: 'paused' }),
        make('Annulé', { status: 'cancelled' }),
        make('Non suivi', { tracked: false }),
        make('Netflix', { billingCycle: { unit: 'year', interval: 1 } }),
      ]),
    );
    expect(summaries).toEqual(['Netflix']);
  });
});

test.each([
  [1, '-PT15H'],
  [3, '-P2DT15H'],
  [7, '-P6DT15H'],
] as const)('%i jours avant à 9 h : %s (FR-32.3)', (noticeDays, trigger) => {
  const triggers = read(create([make('Netflix')], noticeDays)).valuesOf('TRIGGER');
  expect(triggers).toHaveLength(12);
  expect(new Set(triggers)).toEqual(new Set([trigger]));
});

test.each([
  ['Journal, édition ; week-end \\ été'],
  ['🎬 Ciné 👨‍👩‍👧‍👦 '.repeat(6).trim()],
  ['é'.repeat(80)],
])('le nom « %s » est restitué, sans ligne de plus de 75 octets (FR-32.5)', (name) => {
  const ics = create([make(name, { billingCycle: { unit: 'year', interval: 1 } })]);
  expect(read(ics).summaries).toEqual([name]);
  const sizes = ics.split('\r\n').map((line) => new TextEncoder().encode(line).length);
  expect(Math.max(...sizes)).toBeLessThanOrEqual(75);
});

test('un nom ne peut pas ajouter de ligne au fichier', () => {
  const ics = create([
    make('A\r\nEND:VEVENT\u0007', { billingCycle: { unit: 'year', interval: 1 } }),
  ]);
  expect(read(ics).summaries).toEqual(['A\nEND:VEVENT']);
  expect(read(ics).lines.filter((line) => line === 'END:VEVENT')).toHaveLength(1);
});

test('exporter à nouveau garde les mêmes identifiants, tous différents', () => {
  const uids = read(create([make('Netflix'), make('Spotify')])).valuesOf('UID');
  expect(new Set(uids).size).toBe(24);
  expect(read(create([make('Netflix'), make('Spotify')], 7)).valuesOf('UID')).toEqual(uids);
});
