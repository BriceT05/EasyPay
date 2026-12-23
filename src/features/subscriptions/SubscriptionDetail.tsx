import { type ReactNode, useId, useState } from 'react';
import { Avatar } from '../../components/ui/Avatar';
import { Button } from '../../components/ui/Button';
import { Collapse } from '../../components/ui/Collapse';
import { SegmentedControl } from '../../components/ui/SegmentedControl';
import { Switch } from '../../components/ui/Switch';
import { annualCost, monthlyCost } from '../../domain/billing/cost';
import { roundHalfEven } from '../../domain/money/fraction';
import type { SubscriptionDraft } from '../../domain/subscription/changes';
import { type Subscription, statuses } from '../../domain/subscription/schema';
import { useI18n } from '../../i18n/I18nProvider';
import { useMoney } from '../../i18n/useMoney';
import { formatCivilDate } from '../../lib/dates';
import { prefersReducedMotion } from '../../lib/motion';

type SubscriptionDetailProps = {
  subscription: Subscription;
  onUpdate: (changes: Partial<SubscriptionDraft>) => Promise<unknown>;
  onEdit: () => void;
  onRemove: () => Promise<unknown>;
};

export function SubscriptionDetail({
  subscription,
  onUpdate,
  onEdit,
  onRemove,
}: SubscriptionDetailProps) {
  const { locale, messages } = useI18n();
  const texts = messages.subscriptions;
  const money = useMoney();
  const confirmId = useId();
  const [confirming, setConfirming] = useState(false);
  const [failed, setFailed] = useState(false);
  const { name, amountMinor, currency, billingCycle, status, tracked, notes } = subscription;
  const isEstimated = billingCycle.unit === 'day' || billingCycle.unit === 'week';

  async function attempt(action: () => Promise<unknown>) {
    setFailed(false);
    try {
      await action();
    } catch (error) {
      console.warn('Changement impossible.', error);
      setFailed(true);
    }
  }

  return (
    <>
      <div className="mb-6 flex items-center gap-4">
        <Avatar name={name} large />
        <div className="min-w-0">
          <p className="wrap-anywhere text-h1 tabular-nums">{money(amountMinor, currency)}</p>
          <p className="text-text-muted">{texts.cycle(billingCycle)}</p>
        </div>
      </div>

      <p className="mb-1.5 font-medium text-body-sm">{texts.status.label}</p>
      <SegmentedControl
        fullWidth
        label={texts.status.label}
        options={statuses.map((value) => ({ value, label: texts.status[value] }))}
        value={status}
        onChange={(value) => attempt(() => onUpdate({ status: value }))}
      />

      <div className="my-6 flex items-center justify-between gap-4">
        <div>
          <p className="font-medium">{texts.detail.track}</p>
          <p className="text-body-sm text-text-muted">{texts.detail.trackHelp}</p>
        </div>
        <Switch
          label={texts.detail.track}
          checked={tracked}
          onChange={(value) => attempt(() => onUpdate({ tracked: value }))}
        />
      </div>

      <dl className="mb-6">
        <Line label={texts.detail.monthly}>
          {money(roundHalfEven(monthlyCost(subscription)), currency)}
        </Line>
        <Line label={texts.detail.annual}>
          {money(roundHalfEven(annualCost(subscription)), currency)}
        </Line>
        <Line label={texts.detail.next}>
          {formatCivilDate(subscription.nextRenewalDate, locale, {
            day: 'numeric',
            month: 'long',
            year: 'numeric',
          })}
        </Line>
        <Line label={texts.detail.category}>{texts.categories[subscription.category]}</Line>
        {notes && <Line label={texts.detail.notes}>{notes}</Line>}
      </dl>
      {isEstimated && (
        <p className="-mt-3 mb-6 text-body-sm text-text-muted">{texts.detail.convention}</p>
      )}

      {failed && (
        <p role="alert" className="mb-5 rounded-lg bg-danger-soft px-4 py-3.5 text-danger">
          {texts.saveFailed}
        </p>
      )}

      <div className="flex gap-3">
        <Button variant="secondary" className="flex-1" onClick={onEdit}>
          {texts.detail.edit}
        </Button>
        <Button
          variant="ghost"
          className="flex-1"
          aria-expanded={confirming}
          aria-controls={confirmId}
          onClick={() => setConfirming(!confirming)}
        >
          {texts.detail.remove}
        </Button>
      </div>
      <Collapse id={confirmId} open={confirming}>
        <div
          ref={(element) => {
            if (!element || !confirming) return;
            // Sur un petit écran, la question se déplie sous le bord visible.
            const timer = setTimeout(
              () =>
                element.scrollIntoView({
                  block: 'nearest',
                  behavior: prefersReducedMotion() ? 'auto' : 'smooth',
                }),
              270,
            );
            return () => clearTimeout(timer);
          }}
          className="pb-1"
        >
          <p className="wrap-anywhere pt-5 pb-3">{texts.detail.confirm(name)}</p>
          <div className="flex gap-3">
            <Button
              variant="danger"
              className="flex-1"
              aria-label={texts.detail.removeNamed(name)}
              onClick={() => attempt(onRemove)}
            >
              {texts.detail.remove}
            </Button>
            <Button variant="secondary" className="flex-1" onClick={() => setConfirming(false)}>
              {texts.detail.keep}
            </Button>
          </div>
        </div>
      </Collapse>
    </>
  );
}

function Line({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className="flex justify-between gap-4 border-border border-b py-3">
      <dt className="shrink-0 text-text-muted">{label}</dt>
      <dd className="wrap-anywhere min-w-0 whitespace-pre-line text-right tabular-nums">
        {children}
      </dd>
    </div>
  );
}
