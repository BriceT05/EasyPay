import {
  createContext,
  type ReactNode,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
} from 'react';
import type { Messages } from '../../i18n/fr';
import { useI18n } from '../../i18n/I18nProvider';
import { focusPageTitle } from '../../lib/focus';

const VISIBLE_MS = 5000;
const EXIT_MS = 260;

type ToastOptions = {
  /** Fonction si la langue peut changer au moment même de l'affichage. */
  message: string | ((messages: Messages) => string);
  onUndo?: () => void;
  /** Retire les « Annuler » encore affichés : ils ramèneraient des données remplacées ou effacées. */
  clearsUndo?: boolean;
};
type ToastItem = ToastOptions & { id: number };

const ToastContext = createContext<((toast: ToastOptions) => void) | null>(null);

export function useToast() {
  const show = useContext(ToastContext);
  if (!show) throw new Error('useToast doit être utilisé dans ToastProvider.');
  return show;
}

/** Notifications en bas d'écran. Elles s'empilent : chaque « Annuler » garde ses 5 secondes. */
export function ToastProvider({ children }: { children: ReactNode }) {
  const [toasts, setToasts] = useState<ToastItem[]>([]);
  const nextId = useRef(0);

  const show = useCallback((toast: ToastOptions) => {
    const id = nextId.current++;
    // Un simple message remplace le précédent ; une suppression annulable reste affichée.
    setToasts((current) => [
      ...current.filter(({ onUndo }) => onUndo && !toast.clearsUndo),
      { ...toast, id },
    ]);
  }, []);
  const remove = useCallback(
    (id: number) => setToasts((current) => current.filter((toast) => toast.id !== id)),
    [],
  );

  return (
    <ToastContext value={show}>
      {children}
      <div
        role="status"
        aria-atomic="false"
        className="toaster pointer-events-none fixed inset-x-4 bottom-[calc(5.5rem+env(safe-area-inset-bottom))] z-20 flex flex-col lg:bottom-7 items-center gap-2"
      >
        {toasts.map((toast) => (
          <Toast key={toast.id} toast={toast} onRemove={remove} />
        ))}
      </div>
    </ToastContext>
  );
}

function Toast({ toast, onRemove }: { toast: ToastItem; onRemove: (id: number) => void }) {
  const { messages } = useI18n();
  const { id, message, onUndo } = toast;
  const [leaving, setLeaving] = useState(false);
  const undoRef = useRef<HTMLButtonElement>(null);

  const leave = useCallback(() => {
    // Avant de désactiver le bouton : Safari lui retire aussitôt le focus.
    if (document.activeElement === undoRef.current) focusPageTitle();
    setLeaving(true);
  }, []);

  useEffect(() => {
    // En 5 secondes, un utilisateur au clavier n'aurait pas le temps d'atteindre le bouton.
    undoRef.current?.focus({ preventScroll: true });
    const timer = setTimeout(leave, VISIBLE_MS);
    return () => clearTimeout(timer);
  }, [leave]);

  useEffect(() => {
    if (!leaving) return;
    const timer = setTimeout(() => onRemove(id), EXIT_MS);
    return () => clearTimeout(timer);
  }, [leaving, id, onRemove]);

  return (
    // Fond sombre dans les deux thèmes, comme dans la maquette.
    <div
      data-theme="dark"
      data-leaving={leaving || undefined}
      className="toast flex max-w-full items-center gap-3 rounded-lg border border-transparent bg-surface-raised py-1.5 pr-1.5 pl-4.5 text-text shadow-lg"
    >
      <span className="wrap-anywhere min-w-0 py-2">
        {typeof message === 'string' ? message : message(messages)}
      </span>
      {onUndo ? (
        <>
          <svg viewBox="0 0 22 22" aria-hidden="true" className="toast-ring">
            <circle cx="11" cy="11" r="9" />
            <circle cx="11" cy="11" r="9" />
          </svg>
          <button
            ref={undoRef}
            type="button"
            disabled={leaving}
            onClick={() => {
              leave();
              onUndo();
            }}
            className="h-11 rounded-md px-3 font-semibold text-primary transition-transform duration-press ease-out active:scale-97"
          >
            {messages.common.undo}
          </button>
        </>
      ) : (
        <span className="w-3" />
      )}
    </div>
  );
}
