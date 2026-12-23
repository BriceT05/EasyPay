import { Plus } from 'lucide-react';
import { useState } from 'react';
import { Button } from '../../components/ui/Button';
import {
  defaultCriteria,
  type ListCriteria,
  selectSubscriptions,
} from '../../domain/subscription/list';
import { countByStatus } from '../../domain/subscription/overview';
import type { Subscription } from '../../domain/subscription/schema';
import { useI18n } from '../../i18n/I18nProvider';
import { PAGE_TITLE_ID } from '../../lib/focus';
import { ReadProblems } from './ReadProblems';
import { SubscriptionFilters } from './SubscriptionFilters';
import { SubscriptionList } from './SubscriptionList';
import type { SubscriptionsState } from './useSubscriptions';

type SubscriptionsPageProps = {
  state: SubscriptionsState;
  /** Abonnement qui vient d'être ajouté, à montrer brièvement. */
  highlightedId: string | null;
  onHighlighted: () => void;
  onAdd: () => void;
  onOpen: (subscription: Subscription) => void;
};

export function SubscriptionsPage({
  state,
  highlightedId,
  onHighlighted,
  onAdd,
  onOpen,
}: SubscriptionsPageProps) {
  const { locale, messages } = useI18n();
  const texts = messages.subscriptions;
  const [criteria, setCriteria] = useState(defaultCriteria);
  const [lastHighlighted, setLastHighlighted] = useState(highlightedId);

  // Un filtre ne doit pas cacher ce qui vient d'être ajouté.
  if (highlightedId !== lastHighlighted) {
    setLastHighlighted(highlightedId);
    if (highlightedId) setCriteria({ ...defaultCriteria, sort: criteria.sort });
  }

  const all = state.status === 'ready' ? state.subscriptions : [];
  const shown = selectSubscriptions(all, criteria, locale);
  const changeCriteria = (changes: Partial<ListCriteria>) =>
    setCriteria((current) => ({ ...current, ...changes }));

  return (
    <>
      <div className="mb-1 flex min-h-11 items-center justify-between gap-3">
        <h1 id={PAGE_TITLE_ID} tabIndex={-1} className="text-h1 outline-none">
          {texts.title}
        </h1>
        {state.status === 'ready' && (
          <Button aria-label={texts.addLong} onClick={onAdd} className="max-md:w-11 max-md:px-0">
            <Plus aria-hidden="true" size={20} />
            <span className="max-md:hidden">{texts.add}</span>
          </Button>
        )}
      </div>

      <ReadProblems state={state} />

      {all.length > 0 && (
        <>
          <p className="mb-6 text-text-muted">{texts.count(countByStatus(all))}</p>
          <SubscriptionFilters criteria={criteria} onChange={changeCriteria} />
          {shown.length === 0 && (
            <p className="py-14 text-center text-text-muted">{texts.noMatch}</p>
          )}
          <SubscriptionList
            subscriptions={shown}
            query={criteria.query}
            highlightedId={highlightedId}
            onHighlighted={onHighlighted}
            onOpen={onOpen}
          />
        </>
      )}
      {state.status === 'ready' && all.length === 0 && (
        <div className="py-14 text-center text-text-muted">
          <p className="mb-4">{texts.empty}</p>
          <Button onClick={onAdd}>{texts.addFirst}</Button>
        </div>
      )}
    </>
  );
}
