import type { MouseEvent } from 'react';

type SegmentedControlProps<Value extends string> = {
  label: string;
  options: readonly { value: Value; label: string; lang?: string }[];
  /** Sans valeur, aucun choix n'est sélectionné. */
  value: Value | undefined;
  onChange: (value: Value, event: MouseEvent) => void;
  /** Occupe toute la largeur, avec des marges réduites pour les écrans étroits. */
  fullWidth?: boolean;
};

export function SegmentedControl<Value extends string>({
  label,
  options,
  value,
  onChange,
  fullWidth = false,
}: SegmentedControlProps<Value>) {
  const selected = options.findIndex((option) => option.value === value);

  return (
    <fieldset
      aria-label={label}
      className={`relative auto-cols-fr grid-flow-col rounded-md bg-hover p-0.75 ${fullWidth ? 'grid w-full' : 'inline-grid'}`}
    >
      <span
        aria-hidden="true"
        // La bordure transparente devient visible en mode de contraste élevé.
        className="absolute inset-y-0.75 left-0.75 rounded-sm border border-transparent bg-segment shadow-sm transition-[transform,opacity] duration-base ease-out"
        style={{
          width: `calc((100% - 6px) / ${options.length})`,
          transform: `translateX(${Math.max(selected, 0) * 100}%)`,
          opacity: selected < 0 ? 0 : 1,
        }}
      />
      {options.map((option) => (
        <button
          key={option.value}
          type="button"
          lang={option.lang}
          aria-pressed={option.value === value}
          onClick={(event) => onChange(option.value, event)}
          className={`before:-inset-y-0.75 relative h-9.5 before:absolute before:inset-x-0 whitespace-nowrap rounded-sm text-center font-medium text-body-sm text-text-muted transition-colors duration-press aria-pressed:text-text ${fullWidth ? 'px-0.5 max-[374px]:text-caption md:px-3' : 'px-3.5'}`}
        >
          {option.label}
        </button>
      ))}
    </fieldset>
  );
}
