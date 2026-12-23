import type { ReactNode } from 'react';

/** Zone qui se déplie. Fermée, son contenu est masqué au clavier et aux lecteurs d'écran. */
export function Collapse({
  id,
  open,
  children,
}: {
  id: string;
  open: boolean;
  children: ReactNode;
}) {
  return (
    <div id={id} className="collapse-area" data-open={open || undefined}>
      <div>{children}</div>
    </div>
  );
}
