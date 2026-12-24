import { type ReactNode, useCallback, useState } from 'react';
import { Panel } from '../../components/ui/Panel';
import { useToast } from '../../components/ui/Toaster';
import { subscriptionRepository } from '../../data';
import type { Subscription } from '../../domain/subscription/schema';
import { useI18n } from '../../i18n/I18nProvider';
import type { FormDraft } from './form-values';
import { SubscriptionDetail } from './SubscriptionDetail';
import { SubscriptionForm } from './SubscriptionForm';

/** Contenu du panneau. Il reste en place pendant l'animation de fermeture. */
type View =
  | { kind: 'detail'; key: string; subscription: Subscription }
  | { kind: 'form'; key: string; subscription?: Subscription };

let openings = 0;
const newKey = () => String(++openings);

type SubscriptionPanel = {
  openDetail: (subscription: Subscription) => void;
  openForm: (subscription?: Subscription) => void;
  panel: ReactNode;
};

/** Détail et formulaire d'un abonnement, communs à toutes les sections. */
export function useSubscriptionPanel(
  subscriptions: readonly Subscription[],
  onAdded: (subscription: Subscription) => void,
): SubscriptionPanel {
  const texts = useI18n().messages.subscriptions;
  const showToast = useToast();
  const [view, setView] = useState<View | null>(null);
  const [isOpen, setIsOpen] = useState(false);
  const close = useCallback(() => setIsOpen(false), []);

  const show = useCallback((next: View) => {
    setView(next);
    setIsOpen(true);
  }, []);
  // Stable : les lignes d'une longue liste ne sont pas redessinées à chaque ouverture (NFR-02).
  const openDetail = useCallback(
    (subscription: Subscription) => show({ kind: 'detail', key: newKey(), subscription }),
    [show],
  );
  const openForm = (subscription?: Subscription) =>
    show({ kind: 'form', key: newKey(), ...(subscription && { subscription }) });

  async function add(draft: FormDraft) {
    const added = await subscriptionRepository.add({ ...draft, tracked: true });
    onAdded(added);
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

  function renderContent() {
    if (!view) return null;
    if (view.kind === 'form') {
      const { key, subscription } = view;
      return (
        <SubscriptionForm
          key={key}
          original={subscription}
          defaultCurrency={latestCurrency(subscriptions) ?? 'XOF'}
          onSubmit={(draft) => (subscription ? edit(subscription.id, draft) : add(draft))}
        />
      );
    }
    const current =
      subscriptions.find(({ id }) => id === view.subscription.id) ?? view.subscription;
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

  return {
    openDetail,
    openForm,
    panel: (
      <Panel open={isOpen} onClose={close} title={title} contentKey={view?.key ?? ''}>
        {renderContent()}
      </Panel>
    ),
  };
}

/** Aucune devise principale n'existe : la dernière utilisée est seulement proposée. */
function latestCurrency(subscriptions: readonly Subscription[]): string | undefined {
  let latest: Subscription | undefined;
  for (const subscription of subscriptions) {
    if (!latest || subscription.createdAt > latest.createdAt) latest = subscription;
  }
  return latest?.currency;
}
