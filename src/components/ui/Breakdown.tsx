import type { CategoryShare } from '../../domain/subscription/overview';
import { useI18n } from '../../i18n/I18nProvider';
import { useMoney } from '../../i18n/useMoney';

type BreakdownProps = {
  title: string;
  shares: readonly CategoryShare[];
  currency: string;
};

/** Répartition des coûts mensuels par catégorie, dans une seule devise (FR-04, FR-50). */
export function Breakdown({ title, shares, currency }: BreakdownProps) {
  const { locale, messages } = useI18n();
  const money = useMoney();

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
