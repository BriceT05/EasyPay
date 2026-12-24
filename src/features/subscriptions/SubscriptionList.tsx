import { memo, useEffect, useRef } from 'react';
import { Avatar } from '../../components/ui/Avatar';
import type { Subscription } from '../../domain/subscription/schema';
import { useI18n } from '../../i18n/I18nProvider';
import { useMoney } from '../../i18n/useMoney';
import { formatCivilDate } from '../../lib/dates';
import { prefersReducedMotion } from '../../lib/motion';
import { StatusBadge, UntrackedBadge } from './parts';
import { useListMotion } from './useListMotion';

type SubscriptionListProps = {
  subscriptions: readonly Subscription[];
  query: string;
  /** Abonnement qui vient d'être ajouté, à montrer brièvement. */
  highlightedId: string | null;
  onHighlighted: () => void;
  onOpen: (subscription: Subscription) => void;
};

export function SubscriptionList({
  subscriptions,
  query,
  highlightedId,
  onHighlighted,
  onOpen,
}: SubscriptionListProps) {
  const texts = useI18n().messages.subscriptions;
  const listRef = useRef<HTMLUListElement>(null);
  useListMotion(listRef, query);

  const isHighlightedShown = subscriptions.some(({ id }) => id === highlightedId);
  useEffect(() => {
    if (!highlightedId || !isHighlightedShown) return;
    const row = listRef.current?.querySelector(`[data-id="${highlightedId}"] button`);
    row?.scrollIntoView({
      block: 'nearest',
      behavior: prefersReducedMotion() ? 'auto' : 'smooth',
    });
    row?.animate(
      [
        { backgroundColor: 'color-mix(in srgb, var(--color-primary) 18%, transparent)' },
        { backgroundColor: 'transparent' },
      ],
      { duration: 1600, easing: 'ease' },
    );
    onHighlighted();
  }, [highlightedId, isHighlightedShown, onHighlighted]);

  return (
    <ul ref={listRef} aria-label={texts.title} className="relative -mx-3">
      {subscriptions.map((subscription) => (
        <li key={subscription.id} data-id={subscription.id} className="list-row">
          <Row subscription={subscription} onOpen={onOpen} />
        </li>
      ))}
    </ul>
  );
}

type RowProps = Pick<SubscriptionListProps, 'onOpen'> & { subscription: Subscription };

/** Redessinée seulement si son abonnement change : une liste de 500 lignes reste fluide (NFR-02). */
const Row = memo(function Row({ subscription, onOpen }: RowProps) {
  const { locale, messages } = useI18n();
  const texts = messages.subscriptions;
  const money = useMoney();
  const { name, category, status, tracked, nextRenewalDate } = subscription;

  return (
    <button
      type="button"
      onClick={() => onOpen(subscription)}
      className="flex w-full items-center gap-3.5 rounded-lg px-3 py-3.5 text-left -outline-offset-2 transition-[background-color,transform] duration-press ease-out active:scale-99 can-hover:hover:bg-hover"
    >
      <Avatar name={name} />
      <span className="min-w-0 flex-1">
        <span className="block truncate font-medium">{name}</span>
        <span className="block truncate text-body-sm text-text-muted">
          {texts.categories[category]}
        </span>
      </span>
      <span className="flex flex-col items-end gap-1.5 md:w-48 md:flex-row md:items-center">
        <StatusBadge status={status} className={status === 'active' ? 'max-md:hidden' : ''} />
        {!tracked && <UntrackedBadge />}
      </span>
      <span className="w-32 text-body-sm text-text-muted tabular-nums max-md:hidden">
        {status === 'active' &&
          formatCivilDate(nextRenewalDate, locale, {
            day: 'numeric',
            month: 'short',
            year: 'numeric',
          })}
      </span>
      <span className="text-right tabular-nums md:w-40">
        <span className="block whitespace-nowrap font-medium">
          {money(subscription.amountMinor, subscription.currency)}
        </span>
        <span className="block text-body-sm text-text-muted">
          {texts.cycle(subscription.billingCycle)}
        </span>
      </span>
    </button>
  );
});
