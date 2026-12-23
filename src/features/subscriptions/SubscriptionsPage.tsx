import { Plus } from 'lucide-react';
import { useCallback, useState } from 'react';
import { Button } from '../../components/ui/Button';
import { Panel } from '../../components/ui/Panel';
import { useToast } from '../../components/ui/Toaster';
import { subscriptionRepository } from '../../data';
import {
  defaultCriteria,
  type ListCriteria,
  selectSubscriptions,
} from '../../domain/subscription/list';
import type { Subscription } from '../../domain/subscription/schema';
import { useI18n } from '../../i18n/I18nProvider';
import { PAGE_TITLE_ID } from '../../lib/focus';
import type { FormDraft } from './form-values';
import { SubscriptionDetail } from './SubscriptionDetail';
import { SubscriptionFilters } from './SubscriptionFilters';
import { SubscriptionForm } from './SubscriptionForm';
import { SubscriptionList } from './SubscriptionList';
import type { SubscriptionsState } from './useSubscriptions';

/** Contenu du panneau. Il reste en place pendant l'animation de fermeture. */
type View =
  | { kind: 'detail'; key: string; subscription: Subscription }
  | { kind: 'form'; key: string; subscription?: Subscription };

let openings = 0;
const newKey = () => String(++openings);

export function SubscriptionsPage({ state }: { state: SubscriptionsState }) {
  const { locale, messages } = useI18n();
  const texts = messages.subscriptions;
  const showToast = useToast();
  const [criteria, setCriteria] = useState(defaultCriteria);
  const [view, setView] = useState<View | null>(null);
  const [isOpen, setIsOpen] = useState(false);
  const [highlightedId, setHighlightedId] = useState<string | null>(null);

  const all = state.status === 'ready' ? state.subscriptions : [];
  const unreadable = state.status === 'ready' ? state.unreadable.length : 0;
  const shown = selectSubscriptions(all, criteria, locale);
  const countOf = (status: Subscription['status']) =>
    all.filter((subscription) => subscription.status === status).length;

  const close = useCallback(() => setIsOpen(false), []);
  const clearHighlight = useCallback(() => setHighlightedId(null), []);
  const changeCriteria = (changes: Partial<ListCriteria>) =>
    setCriteria((current) => ({ ...current, ...changes }));

  function show(next: View) {
    setView(next);
    setIsOpen(true);
  }
  const openForm = (subscription?: Subscription) =>
    show({ kind: 'form', key: newKey(), ...(subscription && { subscription }) });

  async function add(draft: FormDraft) {
    const added = await subscriptionRepository.add({ ...draft, tracked: true });
    // Un filtre ne doit pas cacher ce qui vient d'être ajouté.
    setCriteria({ ...defaultCriteria, sort: criteria.sort });
    setHighlightedId(added.id);
    close();
    showToast({ message: texts.toast.added(added.name) });
  }

  async function edit(id: string, draft: FormDraft) {
    const updated = await subscriptionRepository.update(id, draft);
    close();
    showToast({ message: texts.toast.updated(updated.name) });
  }

  async function remove({ id, name }: Subscription) {
    const removed = await subscriptionRepository.remove(id);
    close();
    showToast({
      message: texts.toast.removed(name),
      onUndo: () => {
        subscriptionRepository.restore(removed).catch((error: unknown) => {
          console.warn('Rétablissement impossible.', error);
          showToast({ message: texts.toast.undoFailed(name) });
        });
      },
    });
  }

  function renderPanel() {
    if (!view) return null;
    if (view.kind === 'form') {
      const { key, subscription } = view;
      return (
        <SubscriptionForm
          key={key}
          original={subscription}
          defaultCurrency={latestCurrency(all) ?? 'XOF'}
          onSubmit={(draft) => (subscription ? edit(subscription.id, draft) : add(draft))}
        />
      );
    }
    const current = all.find(({ id }) => id === view.subscription.id) ?? view.subscription;
    return (
      <SubscriptionDetail
        key={view.key}
        subscription={current}
        onUpdate={(changes) => subscriptionRepository.update(current.id, changes)}
        onEdit={() => openForm(current)}
        onRemove={() => remove(current)}
      />
    );
  }

  let title = '';
  if (view?.kind === 'detail') title = view.subscription.name;
  else if (view)
    title = view.subscription ? texts.form.edit(view.subscription.name) : texts.addLong;

  return (
    <>
      <div className="mb-1 flex min-h-11 items-center justify-between gap-3">
        <h1 id={PAGE_TITLE_ID} tabIndex={-1} className="text-h1 outline-none">
          {texts.title}
        </h1>
        {state.status === 'ready' && (
          <Button
            aria-label={texts.addLong}
            onClick={() => openForm()}
            className="max-md:w-11 max-md:px-0"
          >
            <Plus aria-hidden="true" size={20} />
            <span className="max-md:hidden">{texts.add}</span>
          </Button>
        )}
      </div>

      {state.status === 'failed' && (
        <p role="alert" className="mt-4 rounded-lg bg-danger-soft px-4 py-3.5 text-danger">
          {texts.loadFailed}
        </p>
      )}
      {unreadable > 0 && (
        <p className="my-4 rounded-lg bg-warning-soft px-4 py-3.5 text-warning">
          {texts.unreadable(unreadable)}
        </p>
      )}

      {all.length > 0 && (
        <>
          <p className="mb-6 text-text-muted">
            {texts.count({
              total: all.length,
              active: countOf('active'),
              paused: countOf('paused'),
              cancelled: countOf('cancelled'),
            })}
          </p>
          <SubscriptionFilters criteria={criteria} onChange={changeCriteria} />
          {shown.length === 0 && (
            <p className="py-14 text-center text-text-muted">{texts.noMatch}</p>
          )}
          <SubscriptionList
            subscriptions={shown}
            query={criteria.query}
            highlightedId={highlightedId}
            onHighlighted={clearHighlight}
            onOpen={(subscription) => show({ kind: 'detail', key: newKey(), subscription })}
          />
        </>
      )}
      {state.status === 'ready' && all.length === 0 && (
        <div className="py-14 text-center text-text-muted">
          <p className="mb-4">{texts.empty}</p>
          <Button onClick={() => openForm()}>{texts.addFirst}</Button>
        </div>
      )}

      <Panel open={isOpen} onClose={close} title={title} contentKey={view?.key ?? ''}>
        {renderPanel()}
      </Panel>
    </>
  );
}

/** Aucune devise principale n'existe : la dernière utilisée est seulement proposée. */
function latestCurrency(subscriptions: readonly Subscription[]): string | undefined {
  let latest: Subscription | undefined;
  for (const subscription of subscriptions) {
    if (!latest || subscription.createdAt > latest.createdAt) latest = subscription;
  }
  return latest?.currency;
}
