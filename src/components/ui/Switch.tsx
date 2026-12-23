type SwitchProps = { label: string; checked: boolean; onChange: (checked: boolean) => void };

export function Switch({ label, checked, onChange }: SwitchProps) {
  return (
    <button
      type="button"
      role="switch"
      aria-label={label}
      aria-checked={checked}
      onClick={() => onChange(!checked)}
      className="before:-inset-1.5 relative h-8 w-13 shrink-0 rounded-full bg-border-strong transition-colors duration-press before:absolute aria-checked:bg-primary"
    >
      <span
        aria-hidden="true"
        className={`absolute top-1 left-1 size-6 rounded-full border border-transparent bg-on-primary transition-transform duration-base ease-out ${checked ? 'translate-x-5' : ''}`}
      />
    </button>
  );
}
