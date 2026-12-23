import { useEffect, useState } from 'react';
import { Avatar } from '../../components/ui/Avatar';
import { settingsRepository } from '../../data';
import { DEFAULT_NOTICE_DAYS, isDueSoon } from '../../domain/settings/notice';
import type { Renewal } from '../../domain/subscription/overview';
import type { Subscription } from '../../domain/subscription/schema';
import { useI18n } from '../../i18n/I18nProvider';
import { useMoney } from '../../i18n/useMoney';
import { formatCivilDate } from '../../lib/dates';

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
        {renewals.map(({ subscription, date, daysLeft }) => {
          const isSoon = isDueSoon(daysLeft, noticeDays);
          return (
            <li key={subscription.id}>
              <button
                type="button"
                onClick={() => onOpen(subscription)}
                className="flex w-full items-center gap-3.5 rounded-lg px-3 py-3 text-left transition-[background-color,transform] duration-press ease-out active:scale-99 can-hover:hover:bg-hover"
              >
                <Avatar name={subscription.name} />
                <span className="min-w-0 flex-1">
                  <span className="block truncate font-medium">{subscription.name}</span>
                  <span className="block text-body-sm text-text-muted">
                    {formatCivilDate(date, locale, { day: 'numeric', month: 'long' })}
                  </span>
                </span>
                <span className="text-right">
                  <span className="block font-medium tabular-nums">
                    {money(subscription.amountMinor, subscription.currency)}
                  </span>
                  <span
                    data-soon={isSoon ? '' : undefined}
                    className="block text-body-sm text-text-muted data-soon:font-medium data-soon:text-warning"
                  >
                    {texts.inDays(daysLeft)}
                  </span>
                </span>
              </button>
            </li>
          );
        })}
      </ul>
    </section>
  );
}

function useNoticeDays() {
  const [days, setDays] = useState(DEFAULT_NOTICE_DAYS);
  useEffect(
    () =>
      settingsRepository.observeNoticeDays(setDays, (error) => {
        console.warn('Lecture du délai impossible.', error);
      }),
    [],
  );
  return days;
}
