import { formatMoney } from '../../domain/money/format';
import type { Status } from '../../domain/subscription/schema';
import { useI18n } from '../../i18n/I18nProvider';

export function useMoney() {
  const { locale, messages } = useI18n();
  return (amountMinor: number | bigint, currency: string) =>
    formatMoney(BigInt(amountMinor), currency, locale) ??
    messages.subscriptions.unknownCurrency(currency);
}

const statusStyles: Record<Status, string> = {
  active: 'border-transparent bg-success-soft text-success',
  paused: 'border-transparent bg-warning-soft text-warning',
  cancelled: 'border-transparent bg-neutral-soft text-neutral',
};
const badge =
  'inline-block whitespace-nowrap rounded-sm border px-2 py-0.5 font-medium text-body-sm';

export function StatusBadge({ status, className = '' }: { status: Status; className?: string }) {
  const { subscriptions } = useI18n().messages;
  return (
    <span className={`${badge} ${statusStyles[status]} ${className}`}>
      {subscriptions.status[status]}
    </span>
  );
}

export function UntrackedBadge() {
  const { subscriptions } = useI18n().messages;
  return (
    <span className={`${badge} border-border-strong text-neutral`}>{subscriptions.notTracked}</span>
  );
}
