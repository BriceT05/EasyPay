/** Initiale du service : les logos des marques ne sont pas utilisés (DESIGN_SYSTEM §7). */
export function Avatar({ name, large = false }: { name: string; large?: boolean }) {
  const size = large ? 'size-14 rounded-lg text-h2' : 'size-10 rounded-md';
  return (
    <span
      aria-hidden="true"
      className={`grid shrink-0 place-items-center bg-hover font-semibold text-text-muted ${size}`}
    >
      {[...name][0]?.toUpperCase()}
    </span>
  );
}
