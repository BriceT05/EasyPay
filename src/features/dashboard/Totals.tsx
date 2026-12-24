import { useLayoutEffect, useRef } from 'react';
import { RollingAmount } from '../../components/ui/RollingAmount';
import type { CurrencyTotal } from '../../domain/billing/cost';
import { useI18n } from '../../i18n/I18nProvider';
import { useMoney } from '../../i18n/useMoney';
import { easing, prefersReducedMotion } from '../../lib/motion';

export type Period = 'month' | 'year';

type TotalsProps = {
  totals: readonly CurrencyTotal[];
  period: Period;
  selected: string;
  onSelect: (currency: string) => void;
};

/** Un total par devise, jamais additionnés. Celui qui est choisi règle le reste de l'écran. */
export function Totals({ totals, period, selected, onSelect }: TotalsProps) {
  const { dashboard } = useI18n().messages;
  const money = useMoney();
  const groupRef = useRef<HTMLFieldSetElement>(null);
  useSizeMotion(groupRef);

  return (
    <fieldset
      ref={groupRef}
      aria-label={dashboard.totals}
      className="@container relative flex min-w-0 flex-wrap items-end gap-x-6 gap-y-1 lg:gap-x-10"
    >
      {totals.map(({ currency, monthly, annual }) => {
        const isSelected = currency === selected;
        const amount = (
          <RollingAmount
            text={money(period === 'month' ? monthly : annual, currency)}
            className={isSelected ? 'rolling-large' : ''}
          />
        );
        // Une seule devise : il n'y a rien à choisir.
        if (totals.length === 1) return <p key={currency}>{amount}</p>;
        return (
          <button
            key={currency}
            type="button"
            data-currency={currency}
            aria-pressed={isSelected}
            onClick={() => onSelect(currency)}
            className="min-h-11 origin-bottom-left rounded-md text-left text-text-subtle transition-[color,transform] duration-press ease-out active:scale-97 aria-pressed:text-text can-hover:hover:text-text"
          >
            {amount}
          </button>
        );
      })}
    </fieldset>
  );
}

type Box = { left: number; bottom: number; height: number };

/** Le total choisi grandit depuis sa taille précédente, au lieu de sauter. */
function useSizeMotion(groupRef: React.RefObject<HTMLElement | null>) {
  const previous = useRef(new Map<string, Box>());

  useLayoutEffect(() => {
    const boxes = new Map<string, Box>();
    for (const item of groupRef.current?.querySelectorAll<HTMLElement>('[data-currency]') ?? []) {
      const { offsetLeft: left, offsetTop, offsetHeight: height } = item;
      const currency = item.dataset.currency ?? '';
      const box = { left, bottom: offsetTop + height, height };
      const before = previous.current.get(currency);
      boxes.set(currency, box);
      if (!before || before.height === height || prefersReducedMotion()) continue;
      const move = `translate(${before.left - left}px, ${before.bottom - box.bottom}px)`;
      item.animate(
        [{ transform: `${move} scale(${before.height / height})` }, { transform: 'none' }],
        { duration: 420, easing: easing('out') },
      );
    }
    previous.current = boxes;
  });
}
