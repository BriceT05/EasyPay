import { X } from 'lucide-react';
import { type PointerEvent, type ReactNode, useEffect, useId, useRef } from 'react';
import { useI18n } from '../../i18n/I18nProvider';
import { focusPageTitle } from '../../lib/focus';
import { easing, prefersReducedMotion } from '../../lib/motion';
import { IconButton } from './Button';

type PanelProps = {
  open: boolean;
  onClose: () => void;
  title: string;
  /** Change quand un contenu en remplace un autre dans le panneau déjà ouvert. */
  contentKey: string;
  children: ReactNode;
};

/** Panneau latéral, ou feuille qui se glisse vers le bas sur mobile (DESIGN_SYSTEM §6.5). */
export function Panel({ open, onClose, title, contentKey, children }: PanelProps) {
  const { common } = useI18n().messages;
  const titleId = useId();
  const dialogRef = useRef<HTMLDialogElement>(null);
  const bodyRef = useRef<HTMLDivElement>(null);
  const shownKey = useRef(contentKey);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (!open) {
      dialog.close();
      return;
    }
    if (!dialog.open) {
      dialog.showModal();
    } else if (shownKey.current !== contentKey && !prefersReducedMotion()) {
      bodyRef.current?.animate(
        [
          { transform: 'translateX(24px)', opacity: 0 },
          { transform: 'none', opacity: 1 },
        ],
        { duration: 260, easing: easing('out') },
      );
    }
    shownKey.current = contentKey;
    dialog.scrollTop = 0;
    // Sur mobile, viser un champ ouvrirait le clavier par-dessus le formulaire.
    const field = matchMedia('(width >= 768px)').matches
      ? dialog.querySelector<HTMLElement>('[data-initial-focus]')
      : null;
    (field ?? dialog.querySelector('h2'))?.focus({ preventScroll: true });
  }, [open, contentKey]);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    let pressedOutside = false;
    // Une sélection de texte qui se termine hors du panneau ne doit pas le fermer.
    const onPress = (event: Event) => {
      pressedOutside = event.target === dialog;
    };
    const onClick = (event: Event) => {
      if (pressedOutside && event.target === dialog) onClose();
    };
    const onClosed = () => {
      onClose();
      // L'élément qui avait ouvert le panneau peut avoir disparu : le focus reste alors
      // dans le panneau, encore affiché le temps de sa sortie.
      const { activeElement } = document;
      if (activeElement === document.body || dialog.contains(activeElement)) focusPageTitle();
    };
    dialog.addEventListener('pointerdown', onPress);
    dialog.addEventListener('click', onClick);
    dialog.addEventListener('close', onClosed);
    return () => {
      dialog.removeEventListener('pointerdown', onPress);
      dialog.removeEventListener('click', onClick);
      dialog.removeEventListener('close', onClosed);
    };
  }, [onClose]);

  return (
    <dialog ref={dialogRef} aria-labelledby={titleId} className="panel">
      <div className="min-h-full px-5 pb-[calc(1.5rem+env(safe-area-inset-bottom))] md:px-6 md:pt-5 md:pb-8">
        <DragHandle dialogRef={dialogRef} onClose={onClose} />
        <div ref={bodyRef}>
          <div className="mb-5 flex items-center gap-2">
            <h2
              id={titleId}
              tabIndex={-1}
              className="wrap-anywhere min-w-0 flex-1 text-h2 outline-none"
            >
              {title}
            </h2>
            <IconButton aria-label={common.close} onClick={onClose} className="-mr-2">
              <X aria-hidden="true" size={20} />
            </IconButton>
          </div>
          {children}
        </div>
      </div>
    </dialog>
  );
}

type DragHandleProps = {
  dialogRef: React.RefObject<HTMLDialogElement | null>;
  onClose: () => void;
};

/** Facultatif : le bouton « Fermer » et Échap font la même chose. */
function DragHandle({ dialogRef, onClose }: DragHandleProps) {
  const drag = useRef<{ startY: number; startedAt: number; distance: number }>(null);

  function start(event: PointerEvent) {
    if (drag.current || !dialogRef.current) return;
    drag.current = { startY: event.clientY, startedAt: event.timeStamp, distance: 0 };
    event.currentTarget.setPointerCapture(event.pointerId);
    dialogRef.current.style.transition = 'none';
  }

  function move(event: PointerEvent) {
    if (!drag.current || !dialogRef.current) return;
    const pulled = event.clientY - drag.current.startY;
    // Vers le haut, la feuille résiste au lieu de suivre le doigt.
    drag.current.distance = pulled > 0 ? pulled : -Math.sqrt(-pulled);
    dialogRef.current.style.transform = `translateY(${drag.current.distance}px)`;
  }

  function end(event: PointerEvent) {
    const dialog = dialogRef.current;
    if (!drag.current || !dialog) return;
    const { distance, startedAt } = drag.current;
    const speed = distance / Math.max(event.timeStamp - startedAt, 1);
    drag.current = null;
    dialog.style.transition = '';
    // Fixe la position actuelle comme départ de l'animation de retour ou de fermeture.
    dialog.getBoundingClientRect();
    dialog.style.transform = '';
    if (event.type === 'pointerup' && (distance > 120 || speed > 0.5)) onClose();
  }

  return (
    <div
      aria-hidden="true"
      className="-mx-5 sticky top-0 z-10 flex h-7 touch-none cursor-grab items-center justify-center bg-surface md:hidden"
      // Sinon, Safari sélectionne le texte voisin puis le déplace à la place de la feuille.
      onMouseDown={(event) => event.preventDefault()}
      onPointerDown={start}
      onPointerMove={move}
      onPointerUp={end}
      onPointerCancel={end}
    >
      <span className="h-1.25 w-10 rounded-full bg-border-strong" />
    </div>
  );
}
