import { RenewalRow } from '../../components/ui/RenewalRow';
import { isDueSoon } from '../../domain/settings/notice';
import type { RenewalDay } from '../../domain/subscription/overview';
import type { Subscription } from '../../domain/subscription/schema';
import { useI18n } from '../../i18n/I18nProvider';
import { useMoney } from '../../i18n/useMoney';
import { formatCivilDate } from '../../lib/dates';
import { useNoticeDays } from '../../lib/useNoticeDays';

type DayRenewalsProps = {
  days: readonly RenewalDay[];
  onOpen: (subscription: Subscription) => void;
};

/** Échéances de chaque jour, dans l'ordre chronologique (FR-31). */
export function DayRenewals({ days, onOpen }: DayRenewalsProps) {
  const { locale, messages } = useI18n();
  const money = useMoney();
  const noticeDays = useNoticeDays();

  return (
    <div data-testid="agenda" className="grid grid-cols-[minmax(0,1fr)] gap-5">
      {days.map(({ date, daysLeft, subscriptions }) => (
        <section key={date}>
          <h3 className="mb-1 font-semibold first-letter:uppercase">
            {formatCivilDate(date, locale, { weekday: 'long', day: 'numeric', month: 'long' })}
          </h3>
          <ul className="-mx-3">
            {subscriptions.map((subscription) => (
              <li key={subscription.id}>
                <RenewalRow
                  name={subscription.name}
                  detail={messages.subscriptions.categories[subscription.category]}
                  amount={money(subscription.amountMinor, subscription.currency)}
                  delay={messages.dashboard.inDays(daysLeft)}
                  isSoon={isDueSoon(daysLeft, noticeDays)}
                  onOpen={() => onOpen(subscription)}
                />
              </li>
            ))}
          </ul>
        </section>
      ))}
    </div>
  );
}
