import { formatMoney } from '../domain/money/format';
import { useI18n } from './I18nProvider';

export function useMoney() {
  const { locale, messages } = useI18n();
  return (amountMinor: number | bigint, currency: string) =>
    formatMoney(BigInt(amountMinor), currency, locale) ??
    messages.subscriptions.unknownCurrency(currency);
}
