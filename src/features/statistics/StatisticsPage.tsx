import { type CSSProperties, type MouseEvent, useState } from 'react';
import { AmountRow } from '../../components/ui/AmountRow';
import { Breakdown } from '../../components/ui/Breakdown';
import { Select } from '../../components/ui/fields';
import { RollingAmount } from '../../components/ui/RollingAmount';
import { SegmentedControl } from '../../components/ui/SegmentedControl';
import { totalsByCurrency } from '../../domain/billing/cost';
import {
  breakdownByCategory,
  countedSubscriptions,
  currenciesByUse,
  rankByCost,
} from '../../domain/subscription/overview';
import type { Subscription } from '../../domain/subscription/schema';
import { useI18n } from '../../i18n/I18nProvider';
import { useMoney } from '../../i18n/useMoney';

export type StatisticsPageProps = {
  subscriptions: readonly Subscription[];
  onOpen: (subscription: Subscription) => void;
};

/** Comparaison, classement et répartition, une devise à la fois (FR-50 à FR-52). */
export function StatisticsPage({ subscriptions, onOpen }: StatisticsPageProps) {
  const { locale, messages } = useI18n();
  const texts = messages.statistics;
  const { period, convention, unknownCurrencies } = messages.dashboard;
  const money = useMoney();
  const [chosenCurrency, setChosenCurrency] = useState<string>();
  const [isAnimated, setIsAnimated] = useState(false);

  const counted = countedSubscriptions(subscriptions);
  const currencies = currenciesByUse(counted);
  const currency = currencies.find((code) => code === chosenCurrency) ?? currencies[0];
  const total = totalsByCurrency(counted).find((entry) => entry.currency === currency);

  if (!currency || !total) {
    return (
      <p className="py-3 text-text-muted">
        {counted.length === 0 ? texts.empty : unknownCurrencies}
      </p>
    );
  }

  return (
    <>
      <div className="mb-6 flex flex-wrap items-center justify-between gap-x-6 gap-y-4">
        <p className="text-text-muted">{convention}</p>
        <CurrencyPicker
          currencies={currencies}
          value={currency}
          onChange={(next, event) => {
            // Au clavier, le changement est immédiat (DESIGN_SYSTEM §5).
            setIsAnimated(event !== undefined && event.detail !== 0);
            setChosenCurrency(next);
          }}
        />
      </div>

      <dl className="mb-9 grid grid-cols-2 gap-3 border-border border-y py-6 md:gap-6 lg:grid-cols-[minmax(0,1.15fr)_minmax(0,1fr)] lg:gap-14">
        {[
          { label: period.month, amount: total.monthly },
          { label: period.year, amount: total.annual },
        ].map(({ label, amount }) => (
          <div key={label} className="@container min-w-0">
            <dt className="mb-1 text-text-muted">{label}</dt>
            <dd>
              <RollingAmount text={money(amount, currency)} className="rolling-medium" />
            </dd>
          </div>
        ))}
      </dl>

      <div className="grid grid-cols-[minmax(0,1fr)] gap-9 lg:grid-cols-[minmax(0,1.15fr)_minmax(0,1fr)] lg:gap-14">
        <section>
          <h2 className="mb-2 text-h2">{texts.ranking}</h2>
          <ol
            key={currency}
            aria-label={texts.ranking}
            className="ranking"
            data-animated={isAnimated ? '' : undefined}
          >
            {rankByCost(counted, currency, locale).map(({ subscription, monthly }, index) => (
              <li
                key={subscription.id}
                className="-mr-3 flex items-center"
                style={{ '--order': Math.min(index, 8) } as CSSProperties}
              >
                <span aria-hidden="true" className="min-w-5 text-text-subtle tabular-nums">
                  {index + 1}
                </span>
                <div className="min-w-0 flex-1">
                  <AmountRow
                    name={subscription.name}
                    detail={messages.subscriptions.categories[subscription.category]}
                    amount={money(monthly, currency)}
                    note={texts.perMonth}
                    onOpen={() => onOpen(subscription)}
                  />
                </div>
              </li>
            ))}
          </ol>
        </section>
        <Breakdown
          title={texts.byCategory}
          shares={breakdownByCategory(counted, currency)}
          currency={currency}
        />
      </div>
    </>
  );
}

/** Au-delà, les noms ne tiennent plus côte à côte sur un téléphone. */
const MAX_SEGMENTS = 4;

/** Le symbole « F CFA » est plus connu que le code XOF ; les autres codes sont sans ambiguïté. */
const shortName = (currency: string) => (currency === 'XOF' ? 'F CFA' : currency);

type CurrencyPickerProps = {
  currencies: readonly string[];
  value: string;
  onChange: (currency: string, event?: MouseEvent) => void;
};

function CurrencyPicker({ currencies, value, onChange }: CurrencyPickerProps) {
  const label = useI18n().messages.statistics.currency;
  // Une seule devise : il n'y a rien à choisir.
  if (currencies.length === 1) return null;
  if (currencies.length > MAX_SEGMENTS) {
    return (
      <Select
        aria-label={label}
        value={value}
        onChange={(event) => onChange(event.target.value)}
        className="w-32"
      >
        {currencies.map((currency) => (
          <option key={currency} value={currency}>
            {shortName(currency)}
          </option>
        ))}
      </Select>
    );
  }
  return (
    <SegmentedControl
      label={label}
      options={currencies.map((currency) => ({ value: currency, label: shortName(currency) }))}
      value={value}
      onChange={onChange}
    />
  );
}
