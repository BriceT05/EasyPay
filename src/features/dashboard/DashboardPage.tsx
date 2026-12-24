import { Plus } from 'lucide-react';
import { type ReactNode, useState } from 'react';
import { Breakdown } from '../../components/ui/Breakdown';
import { Button } from '../../components/ui/Button';
import { SegmentedControl } from '../../components/ui/SegmentedControl';
import { totalsByCurrency } from '../../domain/billing/cost';
import { addDays } from '../../domain/billing/renewal';
import {
  breakdownByCategory,
  countByStatus,
  countedSubscriptions,
  currenciesByUse,
  renewalsByDay,
  upcomingRenewals,
} from '../../domain/subscription/overview';
import type { Subscription } from '../../domain/subscription/schema';
import { useI18n } from '../../i18n/I18nProvider';
import { PAGE_TITLE_ID } from '../../lib/focus';
import { useToday } from '../../lib/useToday';
import { Timeline } from './Timeline';
import { type Period, Totals } from './Totals';
import { LAST_DAY } from './timeline-layout';
import { UpcomingRenewals } from './UpcomingRenewals';
import { Welcome } from './Welcome';

type DashboardPageProps = {
  /** Absents tant que la base n'est pas lue, ou si elle ne peut pas l'être. */
  subscriptions: readonly Subscription[] | undefined;
  /** Messages à montrer sous le titre. */
  notices: ReactNode;
  onAdd: () => void;
  onOpen: (subscription: Subscription) => void;
};

export function DashboardPage({ subscriptions, notices, onAdd, onOpen }: DashboardPageProps) {
  const { common, dashboard, subscriptions: texts } = useI18n().messages;
  const isEmpty = subscriptions?.length === 0;

  return (
    <>
      <div className="mb-1 flex min-h-11 items-center justify-between gap-3">
        <h1 id={PAGE_TITLE_ID} tabIndex={-1} className="text-h1 outline-none">
          {isEmpty ? dashboard.welcome.title(common.appName) : dashboard.title}
        </h1>
        {subscriptions && !isEmpty && (
          <Button aria-label={texts.addLong} onClick={onAdd} className="max-md:w-11 max-md:px-0">
            <Plus aria-hidden="true" size={20} />
            <span className="max-md:hidden">{texts.add}</span>
          </Button>
        )}
      </div>
      {notices}
      {isEmpty && <Welcome onAdd={onAdd} />}
      {subscriptions && !isEmpty && <Overview subscriptions={subscriptions} onOpen={onOpen} />}
    </>
  );
}

type OverviewProps = {
  subscriptions: readonly Subscription[];
  onOpen: (subscription: Subscription) => void;
};

function Overview({ subscriptions, onOpen }: OverviewProps) {
  const { locale, messages } = useI18n();
  const texts = messages.dashboard;
  const today = useToday();
  const [period, setPeriod] = useState<Period>('month');
  const [chosenCurrency, setChosenCurrency] = useState<string>();

  const counted = countedSubscriptions(subscriptions);
  const currencies = currenciesByUse(counted);
  const currency = currencies.find((code) => code === chosenCurrency) ?? currencies[0];
  const totals = totalsByCurrency(counted).sort(
    (a, b) => currencies.indexOf(a.currency) - currencies.indexOf(b.currency),
  );

  return (
    <>
      <p className="mb-6 text-text-muted">
        {messages.subscriptions.count(countByStatus(subscriptions))}
      </p>

      <section
        data-theme="dark"
        aria-label={texts.spending}
        className="night -mx-1 mb-8 overflow-hidden rounded-xl p-5 pb-4 md:mx-0 md:mb-10 md:px-8 md:pt-7 md:pb-6"
      >
        {currency ? (
          <>
            <div className="mb-4 flex flex-wrap items-center justify-between gap-x-4 gap-y-2.5">
              <p className="text-text-muted">{texts.spending}</p>
              <SegmentedControl
                label={texts.period.label}
                options={[
                  { value: 'month', label: texts.period.month },
                  { value: 'year', label: texts.period.year },
                ]}
                value={period}
                onChange={setPeriod}
              />
            </div>
            <Totals
              totals={totals}
              period={period}
              selected={currency}
              onSelect={setChosenCurrency}
            />
            <p className="mt-2 text-balance text-body-sm text-text-subtle">{texts.convention}</p>
            <Timeline
              days={renewalsByDay(
                counted.filter((subscription) => subscription.currency === currency),
                today,
                addDays(today, LAST_DAY),
                locale,
              )}
              currency={currency}
              today={today}
              onOpen={onOpen}
            />
          </>
        ) : (
          <p className="py-3 text-text-muted">
            {counted.length === 0 ? texts.noneCounted : texts.unknownCurrencies}
          </p>
        )}
      </section>

      <div className="grid grid-cols-[minmax(0,1fr)] gap-9 lg:grid-cols-[minmax(0,1.15fr)_minmax(0,1fr)] lg:gap-14">
        <UpcomingRenewals renewals={upcomingRenewals(counted, today, locale)} onOpen={onOpen} />
        {currency && (
          <Breakdown
            title={texts.breakdown(currencyName(currency, locale))}
            shares={breakdownByCategory(counted, currency)}
            currency={currency}
          />
        )}
      </div>
    </>
  );
}

/** Nom au pluriel dans la langue de l'interface, par exemple « euros ». */
function currencyName(currency: string, locale: string): string {
  const parts = new Intl.NumberFormat(locale, {
    style: 'currency',
    currency,
    currencyDisplay: 'name',
  }).formatToParts(2);
  return parts.find(({ type }) => type === 'currency')?.value ?? currency;
}
