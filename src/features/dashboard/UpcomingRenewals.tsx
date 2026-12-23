import { RenewalRow } from '../../components/ui/RenewalRow';
import { isDueSoon } from '../../domain/settings/notice';
import type { Renewal } from '../../domain/subscription/overview';
import type { Subscription } from '../../domain/subscription/schema';
import { useI18n } from '../../i18n/I18nProvider';
import { useMoney } from '../../i18n/useMoney';
import { formatCivilDate } from '../../lib/dates';
import { useNoticeDays } from '../../lib/useNoticeDays';

type UpcomingRenewalsProps = {
  renewals: readonly Renewal[];
  onOpen: (subscription: Subscription) => void;
};

/** Cinq prochains renouvellements, toutes devises réunies, sans les additionner (FR-03). */
export function UpcomingRenewals({ renewals, onOpen }: UpcomingRenewalsProps) {
  const { locale, messages } = useI18n();
  const texts = messages.dashboard;
  const money = useMoney();
  const noticeDays = useNoticeDays();

  return (
    <section>
      <h2 className="mb-2 text-h2">{texts.upcoming}</h2>
      {renewals.length === 0 && <p className="py-3 text-text-muted">{texts.noUpcoming}</p>}
      <ul aria-label={texts.upcoming} className="-mx-3">
        {renewals.map(({ subscription, date, daysLeft }) => (
          <li key={subscription.id}>
            <RenewalRow
              name={subscription.name}
              detail={formatCivilDate(date, locale, { day: 'numeric', month: 'long' })}
              amount={money(subscription.amountMinor, subscription.currency)}
              delay={texts.inDays(daysLeft)}
              isSoon={isDueSoon(daysLeft, noticeDays)}
              onOpen={() => onOpen(subscription)}
            />
          </li>
        ))}
      </ul>
    </section>
  );
}
