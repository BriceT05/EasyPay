import { ChevronRight } from 'lucide-react';
import { type FormEvent, type ReactNode, useEffect, useId, useRef, useState } from 'react';
import { Button } from '../../components/ui/Button';
import { Collapse } from '../../components/ui/Collapse';
import { Field, FieldError, inputStyle, Select, textareaStyle } from '../../components/ui/fields';
import { SegmentedControl } from '../../components/ui/SegmentedControl';
import { annualCost, monthlyCost } from '../../domain/billing/cost';
import { civilDateOf } from '../../domain/billing/renewal';
import { decimalsOf, selectableCurrencies } from '../../domain/money/currencies';
import { roundHalfEven } from '../../domain/money/fraction';
import type { AmountError } from '../../domain/money/parse';
import {
  billingUnits,
  categories,
  type Subscription,
  statuses,
} from '../../domain/subscription/schema';
import { useI18n } from '../../i18n/I18nProvider';
import { useMoney } from '../../i18n/useMoney';
import {
  type CyclePreset,
  chargeOf,
  cyclePresets,
  emptyValues,
  type FormDraft,
  type FormErrors,
  type FormValues,
  validate,
  valuesOf,
} from './form-values';

type SubscriptionFormProps = {
  /** Absent pour un ajout. */
  original?: Subscription | undefined;
  defaultCurrency: string;
  onSubmit: (draft: FormDraft) => Promise<unknown>;
};

export function SubscriptionForm({ original, defaultCurrency, onSubmit }: SubscriptionFormProps) {
  const { locale, messages } = useI18n();
  const texts = messages.subscriptions;
  const { form } = texts;
  const money = useMoney();
  const ids = { custom: useId(), more: useId(), interval: useId(), notes: useId() };
  const formRef = useRef<HTMLFormElement>(null);
  const saving = useRef(false);

  const [values, setValues] = useState<FormValues>(() =>
    original ? valuesOf(original, decimalSeparator(locale)) : emptyValues(defaultCurrency),
  );
  // Chaque envoi refusé change ce nombre, pour replacer le focus sur la première erreur.
  const [rejections, setRejections] = useState(0);
  const [failed, setFailed] = useState(false);
  const [showsMore, setShowsMore] = useState(false);

  const today = civilDateOf(new Date());
  const result = validate(values, today, original);
  // Aucune erreur avant le premier envoi, puis mise à jour à chaque correction (FR-10.3).
  const errors: FormErrors = rejections > 0 && 'errors' in result ? result.errors : {};
  const charge = chargeOf(values);
  const isCustom = values.cycle === 'custom';

  useEffect(() => {
    if (rejections > 0) {
      formRef.current?.querySelector<HTMLElement>('[aria-invalid=true]')?.focus();
    }
  }, [rejections]);

  const set = (changes: Partial<FormValues>) =>
    setValues((current) => ({ ...current, ...changes }));
  // La valeur d'une liste vient toujours d'une des options affichées.
  const bind = <Key extends keyof FormValues>(key: Key) => ({
    value: values[key],
    onChange: (event: { target: { value: string } }) =>
      set({ [key]: event.target.value as FormValues[Key] }),
  });

  async function submit(event: FormEvent) {
    event.preventDefault();
    if (saving.current) return;
    if ('errors' in result) {
      setRejections((count) => count + 1);
      return;
    }
    saving.current = true;
    setFailed(false);
    try {
      await onSubmit(result.draft);
    } catch (error) {
      console.warn('Enregistrement impossible.', error);
      setFailed(true);
    } finally {
      saving.current = false;
    }
  }

  const amountMessages: Record<AmountError, string> = {
    invalid: form.errors.amount,
    notPositive: form.errors.amount,
    tooLarge: form.errors.tooLarge,
    tooManyDecimals: form.errors.decimals(decimalsOf(values.currency) ?? 0),
    unknownCurrency: form.errors.unknownCurrency,
  };
  let estimate = '';
  if (charge) {
    estimate =
      values.cycle === 'month'
        ? form.perYear(money(roundHalfEven(annualCost(charge)), charge.currency))
        : form.perMonth(money(roundHalfEven(monthlyCost(charge)), charge.currency));
  }

  return (
    <form ref={formRef} noValidate onSubmit={submit}>
      <Field label={form.name} error={errors.name && form.errors.name} className="mb-4.5">
        {(field) => (
          <input
            {...field}
            {...bind('name')}
            data-initial-focus
            maxLength={80}
            autoComplete="off"
            className={inputStyle}
          />
        )}
      </Field>

      <PriceFields
        amountLabel={form.amount}
        currencyLabel={form.currency}
        error={errors.amount && amountMessages[errors.amount]}
        amount={bind('amount')}
        currency={bind('currency')}
        original={original?.currency}
      />

      <p className="mb-1.5 font-medium text-body-sm">{form.cycle}</p>
      <SegmentedControl
        fullWidth
        label={form.cycle}
        options={(Object.keys(cyclePresets) as CyclePreset[]).map((value) => ({
          value,
          label: form.presets[value],
        }))}
        value={values.cycle === 'custom' ? undefined : values.cycle}
        onChange={(cycle) => set({ cycle })}
      />
      <Disclosure
        label={form.custom}
        open={isCustom}
        controls={ids.custom}
        onToggle={() => set({ cycle: isCustom ? 'month' : 'custom' })}
      />
      <Collapse id={ids.custom} open={isCustom}>
        <div className="grid grid-cols-[auto_5rem_1fr] items-center gap-2.5 py-1.5">
          <label htmlFor={ids.interval}>{form.every(values.unit)}</label>
          <input
            id={ids.interval}
            {...bind('interval')}
            inputMode="numeric"
            maxLength={3}
            autoComplete="off"
            aria-describedby={`${ids.interval}-error`}
            aria-invalid={errors.interval}
            className={`${inputStyle} tabular-nums`}
          />
          <Select aria-label={form.unit} {...bind('unit')}>
            {billingUnits.map((unit) => (
              <option key={unit} value={unit}>
                {form.units[unit]}
              </option>
            ))}
          </Select>
        </div>
        <FieldError
          id={`${ids.interval}-error`}
          message={errors.interval && form.errors.interval}
        />
      </Collapse>

      <Field label={form.date} error={errors.date && form.errors.date} className="mt-3 mb-4.5">
        {(field) => (
          <input
            {...field}
            {...bind('date')}
            type="date"
            min={today}
            max="9999-12-31"
            className={`${inputStyle} appearance-none tabular-nums`}
          />
        )}
      </Field>

      <Field label={form.category}>
        {(field) => (
          <Select {...field} {...bind('category')}>
            {categories.map((category) => (
              <option key={category} value={category}>
                {texts.categories[category]}
              </option>
            ))}
          </Select>
        )}
      </Field>

      <Disclosure
        label={form.more}
        open={showsMore}
        controls={ids.more}
        onToggle={() => setShowsMore(!showsMore)}
      />
      <Collapse id={ids.more} open={showsMore}>
        <p className="mb-1.5 pt-1 font-medium text-body-sm">{texts.status.label}</p>
        <SegmentedControl
          fullWidth
          label={texts.status.label}
          options={statuses.map((value) => ({ value, label: texts.status[value] }))}
          value={values.status}
          onChange={(status) => set({ status })}
        />
        <label htmlFor={ids.notes} className="mt-4.5 mb-1.5 block font-medium text-body-sm">
          {form.notes}
        </label>
        <textarea
          id={ids.notes}
          {...bind('notes')}
          maxLength={500}
          aria-describedby={`${ids.notes}-count`}
          className={textareaStyle}
        />
        <p id={`${ids.notes}-count`} className="mt-1.5 text-body-sm text-text-muted tabular-nums">
          {values.notes.length} / 500
        </p>
      </Collapse>

      <p aria-live="polite" className="mt-3 mb-5 min-h-6 text-text-muted tabular-nums">
        {estimate}
      </p>
      {failed && (
        <p role="alert" className="mb-5 rounded-lg bg-danger-soft px-4 py-3.5 text-danger">
          {form.failed}
        </p>
      )}
      <Button type="submit" className="w-full">
        {original ? form.submitEdit : form.submitAdd}
      </Button>
    </form>
  );
}

function decimalSeparator(locale: string): string {
  const parts = new Intl.NumberFormat(locale).formatToParts(1.5);
  return parts.find(({ type }) => type === 'decimal')?.value ?? '.';
}

type Binding = { value: string; onChange: (event: { target: { value: string } }) => void };
type PriceFieldsProps = {
  amountLabel: string;
  currencyLabel: string;
  error: string | undefined;
  amount: Binding;
  currency: Binding;
  /** Devise actuelle : elle reste proposée même si elle a été retirée de la table. */
  original: string | undefined;
};

function PriceFields({
  amountLabel,
  currencyLabel,
  error,
  amount,
  currency,
  original,
}: PriceFieldsProps) {
  const { locale } = useI18n();
  const id = useId();
  const [options] = useState(() => {
    const names = new Intl.DisplayNames(locale, { type: 'currency' });
    const codes = new Set([...selectableCurrencies(), ...(original ? [original] : [])]);
    return [...codes].sort().map((code) => ({ code, label: `${code} (${names.of(code)})` }));
  });

  return (
    <div className="mb-4.5">
      <div className="grid grid-cols-[minmax(0,1fr)_8.5rem] gap-x-3 gap-y-1.5">
        <label htmlFor={`${id}-amount`} className="font-medium text-body-sm">
          {amountLabel}
        </label>
        <label htmlFor={`${id}-currency`} className="font-medium text-body-sm">
          {currencyLabel}
        </label>
        <input
          id={`${id}-amount`}
          {...amount}
          inputMode="decimal"
          autoComplete="off"
          aria-describedby={`${id}-error`}
          aria-invalid={error ? true : undefined}
          className={`${inputStyle} tabular-nums`}
        />
        <Select id={`${id}-currency`} {...currency} shortValue={currency.value}>
          {options.map(({ code, label }) => (
            <option key={code} value={code}>
              {label}
            </option>
          ))}
        </Select>
      </div>
      <FieldError id={`${id}-error`} message={error} />
    </div>
  );
}

type DisclosureProps = {
  label: ReactNode;
  open: boolean;
  controls: string;
  onToggle: () => void;
};

function Disclosure({ label, open, controls, onToggle }: DisclosureProps) {
  return (
    <button
      type="button"
      aria-expanded={open}
      aria-controls={controls}
      onClick={onToggle}
      className="group flex min-h-11 items-center gap-1.5 rounded-md font-medium text-primary"
    >
      <ChevronRight
        aria-hidden="true"
        size={16}
        className="transition-transform duration-base ease-out group-aria-expanded:rotate-90"
      />
      {label}
    </button>
  );
}
