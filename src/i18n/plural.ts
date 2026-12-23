import type { Language } from './locale';

type PluralForms = { other: string } & Partial<Record<Intl.LDMLPluralRule, string>>;

export function plural(language: Language, count: number, forms: PluralForms): string {
  return forms[new Intl.PluralRules(language).select(count)] ?? forms.other;
}
