import { Avatar } from './Avatar';

type RenewalRowProps = {
  name: string;
  /** Date ou catégorie, selon l'écran. */
  detail: string;
  amount: string;
  delay: string;
  /** Échéance à signaler, par la couleur en plus du texte du délai (FR-40). */
  isSoon: boolean;
  onOpen: () => void;
};

/** Échéance d'un abonnement ; un appui ouvre son détail. */
export function RenewalRow({ name, detail, amount, delay, isSoon, onOpen }: RenewalRowProps) {
  return (
    <button
      type="button"
      onClick={onOpen}
      className="flex w-full items-center gap-3.5 rounded-lg px-3 py-3 text-left transition-[background-color,transform] duration-press ease-out active:scale-99 can-hover:hover:bg-hover"
    >
      <Avatar name={name} />
      <span className="min-w-0 flex-1">
        <span className="block truncate font-medium">{name}</span>
        <span className="block text-body-sm text-text-muted">{detail}</span>
      </span>
      <span className="text-right">
        <span className="block font-medium tabular-nums">{amount}</span>
        <span
          data-soon={isSoon ? '' : undefined}
          className="block text-body-sm text-text-muted data-soon:font-medium data-soon:text-warning"
        >
          {delay}
        </span>
      </span>
    </button>
  );
}
