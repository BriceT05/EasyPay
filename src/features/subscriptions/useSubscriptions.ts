import { useEffect, useState } from 'react';
import { subscriptionRepository } from '../../data';
import type { SubscriptionList } from '../../data/subscription-repository';

type State =
  { status: 'loading' } | { status: 'failed' } | ({ status: 'ready' } & SubscriptionList);

/** Abonnements enregistrés, tenus à jour à chaque changement de la base. */
export function useSubscriptions(): State {
  const [state, setState] = useState<State>({ status: 'loading' });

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
