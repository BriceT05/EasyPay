import { ChevronDown, CircleAlert } from 'lucide-react';
import { type ComponentProps, type ReactNode, useId } from 'react';

const control =
  'w-full rounded-md border border-border-strong bg-surface text-text transition-colors duration-press aria-invalid:border-danger';
export const inputStyle = `${control} h-11 px-3`;
export const textareaStyle = `${control} block min-h-24 resize-y px-3 py-2.5`;

type SelectProps = ComponentProps<'select'> & {
  /** Texte affiché une fois la liste fermée, quand celui de l'option est trop long. */
  shortValue?: string;
};

export function Select({ className = '', shortValue, ...props }: SelectProps) {
  return (
    <span className={`relative block ${className}`}>
      <select
        {...props}
        className={`${inputStyle} appearance-none truncate pr-9 ${shortValue ? 'text-transparent *:text-text forced-colors:text-[FieldText]' : ''}`}
      />
      {shortValue && (
        <span
          aria-hidden="true"
          className="-translate-y-1/2 pointer-events-none absolute top-1/2 left-3.25 forced-colors:hidden"
        >
          {shortValue}
        </span>
      )}
      <ChevronDown
        aria-hidden="true"
        size={16}
        className="-translate-y-1/2 pointer-events-none absolute top-1/2 right-3 text-text-subtle"
      />
    </span>
  );
}

type FieldProps = {
  label: string;
  error?: string | undefined;
  className?: string;
  /** Reçoit l'identifiant du champ et les attributs qui le relient à son erreur. */
  children: (field: {
    id: string;
    'aria-describedby': string;
    'aria-invalid': true | undefined;
  }) => ReactNode;
};

export function Field({ label, error, className = '', children }: FieldProps) {
  const id = useId();
  const errorId = `${id}-error`;
  return (
    <div className={className}>
      <label htmlFor={id} className="mb-1.5 block font-medium text-body-sm">
        {label}
      </label>
      {children({ id, 'aria-describedby': errorId, 'aria-invalid': error ? true : undefined })}
      <FieldError id={errorId} message={error} />
    </div>
  );
}

export function FieldError({ id, message }: { id: string; message: string | undefined }) {
  return (
    <div id={id} className="text-body-sm text-danger">
      {message && (
        <p className="field-error flex items-start gap-1.5 pt-1.5">
          <CircleAlert aria-hidden="true" size={16} className="mt-0.5 shrink-0" />
          {message}
        </p>
      )}
    </div>
  );
}
