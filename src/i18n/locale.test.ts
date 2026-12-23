import { describe, expect, test } from 'vitest';
import { detectLanguage, resolveLocale } from './locale';

describe('langue au premier lancement', () => {
  test.each([
    [['fr'], 'fr'],
    [['fr-SN', 'en-US'], 'fr'],
    [['FR-ca'], 'fr'],
    [['en-GB', 'fr-FR'], 'en'],
    [['de-DE', 'fr-CH', 'en'], 'fr'],
    [['de-DE', 'es'], 'en'],
    [['frr'], 'en'],
    [[], 'en'],
  ])('%j donne %s', (preferences, expected) => {
    expect(detectLanguage(preferences)).toBe(expected);
  });

  test('ignore une préférence illisible au lieu de bloquer le démarrage', () => {
    expect(detectLanguage(['en-US@posix', 'fr-FR'])).toBe('fr');
  });
});

describe('format régional', () => {
  test('utilise la variante déclarée par le navigateur pour la langue choisie', () => {
    expect(resolveLocale('fr', ['en-GB', 'fr-SN'])).toBe('fr-SN');
    expect(resolveLocale('en', ['fr-SN', 'en-GB'])).toBe('en-GB');
  });

  test('prend une variante régionale placée après la langue seule', () => {
    expect(resolveLocale('fr', ['fr', 'fr-CA'])).toBe('fr-CA');
  });

  test('sans variante régionale, prend fr-FR ou en-US', () => {
    expect(resolveLocale('fr', ['fr', 'en-GB'])).toBe('fr-FR');
    expect(resolveLocale('en', ['fr-SN'])).toBe('en-US');
  });
});
