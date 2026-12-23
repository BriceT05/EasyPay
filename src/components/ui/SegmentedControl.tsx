import type { MouseEvent } from 'react';

type SegmentedControlProps<Value extends string> = {
  label: string;
  options: readonly { value: Value; label: string }[];
  value: Value;
  onChange: (value: Value, event: MouseEvent) => void;
};

export function SegmentedControl<Value extends string>({
  label,
  options,
  value,
  onChange,
}: SegmentedControlProps<Value>) {
  const selected = options.findIndex((option) => option.value === value);

  return (
    <fieldset
      aria-label={label}
      className="relative inline-grid auto-cols-fr grid-flow-col rounded-md bg-hover p-0.75"
    >
      <span
        aria-hidden="true"
        // La bordure transparente devient visible en mode de contraste élevé.
        className="absolute inset-y-0.75 left-0.75 rounded-sm border border-transparent bg-segment shadow-sm transition-transform duration-base ease-out"
        style={{
          width: `calc((100% - 6px) / ${options.length})`,
          transform: `translateX(${selected * 100}%)`,
        }}
      />
      {options.map((option) => (
        <button
          key={option.value}
          type="button"
          aria-pressed={option.value === value}
          onClick={(event) => onChange(option.value, event)}
          className="before:-inset-y-0.75 relative h-9.5 before:absolute before:inset-x-0 whitespace-nowrap rounded-sm px-3.5 text-center font-medium text-body-sm text-text-muted transition-colors duration-press aria-pressed:text-text"
        >
          {option.label}
        </button>
      ))}
    </fieldset>
  );
}
