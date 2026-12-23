import { formatMoney } from '../../domain/money/format';
import type { Status } from '../../domain/subscription/schema';
import { useI18n } from '../../i18n/I18nProvider';

export function useMoney() {
  const { locale, messages } = useI18n();
  return (amountMinor: number | bigint, currency: string) =>
    formatMoney(BigInt(amountMinor), currency, locale) ??
    messages.subscriptions.unknownCurrency(currency);
}

/** Initiale du service : les logos des marques ne sont pas utilisés (DESIGN_SYSTEM §7). */
export function Avatar({ name, large = false }: { name: string; large?: boolean }) {
  const size = large ? 'size-14 rounded-lg text-h2' : 'size-10 rounded-md';
  return (
    <span
      aria-hidden="true"
      className={`grid shrink-0 place-items-center bg-hover font-semibold text-text-muted ${size}`}
    >
      {[...name][0]?.toUpperCase()}
    </span>
  );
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
