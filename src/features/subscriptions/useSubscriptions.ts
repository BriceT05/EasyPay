import { useEffect, useState } from 'react';
import { subscriptionRepository } from '../../data';
import type { SubscriptionList } from '../../data/subscription-repository';

export type SubscriptionsState =
  { status: 'loading' } | { status: 'failed' } | ({ status: 'ready' } & SubscriptionList);

/** Abonnements enregistrés, tenus à jour à chaque changement de la base. */
export function useSubscriptions(): SubscriptionsState {
  const [state, setState] = useState<SubscriptionsState>({ status: 'loading' });

  useEffect(
    () =>
      subscriptionRepository.observe(
        (list) => setState({ status: 'ready', ...list }),
        (error) => {
          console.warn('Lecture des abonnements impossible.', error);
          setState({ status: 'failed' });
        },
      ),
    [],
  );

  return state;
}
