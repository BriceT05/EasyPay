import type { CategoryShare } from '../../domain/subscription/overview';
import { useI18n } from '../../i18n/I18nProvider';
import { useMoney } from '../../i18n/useMoney';

/** Répartition des coûts mensuels par catégorie, dans une seule devise (FR-04). */
export function Breakdown({
  shares,
  currency,
}: {
  shares: readonly CategoryShare[];
  currency: string;
}) {
  const { locale, messages } = useI18n();
  const money = useMoney();
  const title = messages.dashboard.breakdown(currencyName(currency, locale));

  const formatPercent = (percent: number) =>
    new Intl.NumberFormat(locale, { style: 'percent' }).format(percent / 100);

  return (
    <section>
      <h2 className="mb-3 text-h2">{title}</h2>
      <ul aria-label={title}>
        {shares.map(({ category, monthly, percent, ratio }, rank) => (
          // Chaque barre va de son ancienne longueur à la nouvelle quand la devise change.
          <li key={rank} className="py-2.25">
            <p className="mb-1.75 flex justify-between gap-3">
              <span>{messages.subscriptions.categories[category]}</span>
              <span className="text-right text-text-muted tabular-nums">
                {money(monthly, currency)},{' '}
                <span className="whitespace-nowrap">
                  {percent === 'below1'
                    ? messages.dashboard.lessThan(formatPercent(1))
                    : formatPercent(percent)}
                </span>
              </span>
            </p>
            <div className="h-2 overflow-hidden rounded-full bg-hover">
              <div
                className="h-full rounded-full bg-primary transition-transform duration-data ease-out"
                style={{ transform: `translateX(${(ratio - 1) * 100}%)` }}
              />
            </div>
          </li>
        ))}
      </ul>
    </section>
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
