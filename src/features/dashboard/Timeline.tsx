import {
  type CSSProperties,
  type KeyboardEvent,
  type MouseEvent,
  type PointerEvent,
  useLayoutEffect,
  useRef,
  useState,
} from 'react';
import { addDays, type CivilDate } from '../../domain/billing/renewal';
import type { RenewalDay } from '../../domain/subscription/overview';
import type { Subscription } from '../../domain/subscription/schema';
import { useI18n } from '../../i18n/I18nProvider';
import { useMoney } from '../../i18n/useMoney';
import { formatCivilDate } from '../../lib/dates';
import { LAST_DAY, layoutMarks } from './timeline-layout';

type TimelineProps = {
  /** Jours où au moins un prélèvement est prévu, dans une seule devise. */
  days: readonly RenewalDay[];
  currency: string;
  today: CivilDate;
  onOpen: (subscription: Subscription) => void;
};

/** Échéances des 30 prochains jours. Le pointeur ou les flèches choisissent un jour. */
export function Timeline({ days, currency, today, onOpen }: TimelineProps) {
  const { locale, messages } = useI18n();
  const texts = messages.dashboard;
  const money = useMoney();
  const plotRef = useRef<HTMLDivElement>(null);
  const width = useWidth(plotRef);
  const [picked, setPicked] = useState(0);

  const index = Math.min(picked, days.length - 1);
  const day = days[index];
  const marks = layoutMarks(days, width);
  const tickStep = width < 640 ? 7 : 5;
  const ticks = Array.from({ length: Math.floor(LAST_DAY / tickStep) + 1 }, (_, i) => i * tickStep);

  function pickNearest(event: PointerEvent<HTMLElement>) {
    const box = plotRef.current?.getBoundingClientRect();
    if (!box?.width) return;
    const pointed = ((event.clientX - box.left) / box.width) * LAST_DAY;
    const distances = days.map(({ daysLeft }) => Math.abs(daysLeft - pointed));
    setPicked(distances.indexOf(Math.min(...distances)));
  }

  function pickWithKeyboard(event: KeyboardEvent) {
    const targets: Record<string, number> = {
      ArrowRight: index + 1,
      ArrowUp: index + 1,
      ArrowLeft: index - 1,
      ArrowDown: index - 1,
      Home: 0,
      End: days.length - 1,
    };
    const target = targets[event.key];
    if (target === undefined) return;
    event.preventDefault();
    setPicked(Math.min(Math.max(target, 0), days.length - 1));
  }

  function openPicked(event: MouseEvent) {
    // Au doigt, un appui sert d'abord à choisir le jour.
    const isMouse = (event.nativeEvent as globalThis.PointerEvent).pointerType === 'mouse';
    const [only, ...others] = day?.subscriptions ?? [];
    if (isMouse && only && others.length === 0) onOpen(only);
  }

  const names = new Intl.ListFormat(locale).formatToParts(
    day?.subscriptions.map(({ name }) => name) ?? [],
  );
  const when =
    day &&
    `${formatCivilDate(day.date, locale, { weekday: 'long', day: 'numeric', month: 'long' })}, ${texts.inDays(day.daysLeft)}`;
  const amount = day && money(day.amountMinor, currency);

  const plot = (
    <>
      <div className="absolute inset-x-0 bottom-6.5 h-px bg-border" />
      <div ref={plotRef} className="absolute inset-x-4.5 inset-y-0">
        {width > 0 &&
          ticks.map((tick) => (
            <span
              key={tick}
              className="timeline-tick"
              style={{ left: `${(tick / LAST_DAY) * 100}%` }}
            >
              {tick === 0
                ? texts.timelineToday
                : formatCivilDate(addDays(today, tick), locale, { day: 'numeric', month: 'short' })}
            </span>
          ))}
        {width > 0 &&
          marks.map(({ position, height, hasCap }, order) => (
            <div
              // Chaque repère glisse vers sa nouvelle place quand la devise change.
              key={order}
              className="timeline-mark"
              data-picked={order === index ? '' : undefined}
              data-crowded={hasCap ? undefined : ''}
              style={
                { '--x': `${position * 100}%`, '--h': height, '--order': order } as CSSProperties
              }
            >
              <span className="timeline-stem" />
              <span className="timeline-cap">
                <span className="timeline-disc">{capText(days[order])}</span>
              </span>
            </div>
          ))}
      </div>
    </>
  );

  if (!day) {
    return (
      <>
        <div aria-hidden="true" className="relative mt-5 h-44">
          {plot}
        </div>
        <p className="mt-4.5 border-border border-t pt-4 text-text-muted">{texts.timelineEmpty}</p>
      </>
    );
  }
  return (
    <>
      <div
        role="slider"
        tabIndex={0}
        aria-label={texts.timeline}
        aria-valuemin={1}
        aria-valuemax={days.length}
        aria-valuenow={index + 1}
        aria-valuetext={`${names.map(({ value }) => value).join('')}, ${when}, ${amount}`}
        onPointerMove={pickNearest}
        onPointerDown={pickNearest}
        onClick={openPicked}
        onKeyDown={pickWithKeyboard}
        className="relative mt-5 h-44 cursor-pointer touch-pan-y select-none rounded-md"
      >
        {plot}
      </div>
      <div
        key={day.date}
        data-testid="timeline-reading"
        className="timeline-reading mt-4.5 grid grid-cols-[minmax(0,1fr)_auto] items-baseline gap-x-4 border-border border-t pt-4"
      >
        <p className="wrap-anywhere">
          {names.map(({ type, value }, part) => {
            const subscription = type === 'element' && day.subscriptions[Math.floor(part / 2)];
            return subscription ? (
              <button
                key={subscription.id}
                type="button"
                onClick={() => onOpen(subscription)}
                className="rounded-sm text-left font-semibold underline decoration-border-strong underline-offset-4 transition-colors duration-press can-hover:hover:decoration-text"
              >
                {value}
              </button>
            ) : (
              value
            );
          })}{' '}
          <span className="text-text-muted max-md:hidden">{when}</span>
        </p>
        <p className="whitespace-nowrap font-semibold tabular-nums">{amount}</p>
        <p className="col-span-2 text-text-muted md:hidden">{when}</p>
      </div>
    </>
  );
}

/** Initiale du service, ou nombre de prélèvements du jour. */
function capText(day: RenewalDay | undefined) {
  const [first, ...others] = day?.subscriptions ?? [];
  return others.length > 0 ? others.length + 1 : [...(first?.name ?? '')][0]?.toUpperCase();
}

function useWidth(ref: React.RefObject<HTMLElement | null>) {
  const [width, setWidth] = useState(0);
  useLayoutEffect(() => {
    const element = ref.current;
    if (!element) return;
    setWidth(element.clientWidth);
    const observer = new ResizeObserver(() => setWidth(element.clientWidth));
    observer.observe(element);
    return () => observer.disconnect();
  }, [ref]);
  return width;
}
