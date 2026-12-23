import { useI18n } from '../../i18n/I18nProvider';
import type { SubscriptionsState } from './useSubscriptions';

/** Base inaccessible, ou abonnements enregistrés devenus illisibles (FR-10.10). */
export function ReadProblems({ state }: { state: SubscriptionsState }) {
  const texts = useI18n().messages.subscriptions;

  if (state.status === 'failed') {
    return (
      <p role="alert" className="my-4 rounded-lg bg-danger-soft px-4 py-3.5 text-danger">
        {texts.loadFailed}
      </p>
    );
  }
  if (state.status !== 'ready' || state.unreadable.length === 0) return null;
  return (
    <p className="my-4 rounded-lg bg-warning-soft px-4 py-3.5 text-warning">
      {texts.unreadable(state.unreadable.length)}
    </p>
  );
}
