import { ChevronLeft, ChevronRight } from 'lucide-react';
import { type MouseEvent, useId, useState, useSyncExternalStore } from 'react';
import { IconButton } from '../../components/ui/Button';
import { SegmentedControl } from '../../components/ui/SegmentedControl';
import type { CivilDate } from '../../domain/billing/renewal';
import { monthOf, renewalsOfMonth, shiftMonth } from '../../domain/calendar/month';
import { countedSubscriptions, type RenewalDay } from '../../domain/subscription/overview';
import type { Subscription } from '../../domain/subscription/schema';
import { useI18n } from '../../i18n/I18nProvider';
import { useMoney } from '../../i18n/useMoney';
import { formatCivilDate } from '../../lib/dates';
import { useToday } from '../../lib/useToday';
import { DayRenewals } from './DayRenewals';
import { ExportSection } from './ExportSection';
import { MonthGrid } from './MonthGrid';

export type CalendarPageProps = {
  subscriptions: readonly Subscription[];
  onOpen: (subscription: Subscription) => void;
};

type ViewMode = 'month' | 'agenda';
/** Côté d'où arrive le nouveau contenu. Absent : changement immédiat. */
type Side = 'left' | 'right' | undefined;

/** Au clavier, le changement est immédiat (DESIGN_SYSTEM §5). */
const sideFor = (event: MouseEvent, side: Side): Side => (event.detail === 0 ? undefined : side);

/** Échéances mois par mois, en grille ou en liste. Le titre de la page est affiché par App. */
export function CalendarPage({ subscriptions, onOpen }: CalendarPageProps) {
  const { locale, messages } = useI18n();
  const texts = messages.calendar;
  const today = useToday();
  const isWide = useIsWide();
  const monthId = useId();
  const [chosenMonth, setChosenMonth] = useState<CivilDate>();
  const [chosenMode, setChosenMode] = useState<ViewMode>();
  const [side, setSide] = useState<Side>();

  const currentMonth = monthOf(today);
  // Une application restée ouverte peut changer de mois.
  const month = chosenMonth && chosenMonth > currentMonth ? chosenMonth : currentMonth;
  const mode = chosenMode ?? (isWide ? 'month' : 'agenda');
  const isFirst = month === currentMonth;

  const days = renewalsOfMonth(countedSubscriptions(subscriptions), month, today, locale);
  const count = days.reduce((sum, day) => sum + day.subscriptions.length, 0);
  const monthName = formatCivilDate(month, locale, { month: 'long', year: 'numeric' });

  function changeMonth(offset: 1 | -1, event: MouseEvent) {
    setSide(sideFor(event, offset > 0 ? 'right' : 'left'));
    setChosenMonth(shiftMonth(month, offset));
  }

  return (
    <>
      <p role="status" className="mb-6 text-text-muted">
        {texts.summary(count, monthName)}
      </p>
      <div className="mb-5 flex flex-wrap items-center justify-between gap-x-4 gap-y-3">
        <div className="-mx-2.5 flex items-center justify-between max-md:w-[calc(100%+1.25rem)]">
          <IconButton
            aria-label={texts.previousMonth}
            // Un bouton « disabled » perdrait le focus en arrivant au mois en cours.
            aria-disabled={isFirst}
            onClick={(event) => !isFirst && changeMonth(-1, event)}
            className="aria-disabled:cursor-default aria-disabled:opacity-35"
          >
            <ChevronLeft aria-hidden="true" size={22} />
          </IconButton>
          <h2
            id={monthId}
            className="min-w-34 text-center text-h2 first-letter:uppercase md:min-w-40"
          >
            {monthName}
          </h2>
          <IconButton aria-label={texts.nextMonth} onClick={(event) => changeMonth(1, event)}>
            <ChevronRight aria-hidden="true" size={22} />
          </IconButton>
        </div>
        <SegmentedControl
          label={texts.view.label}
          options={[
            { value: 'month', label: texts.view.month },
            { value: 'agenda', label: texts.view.agenda },
          ]}
          value={mode}
          fullWidth={!isWide}
          onChange={(next, event) => {
            setSide(sideFor(event, next === 'agenda' ? 'right' : 'left'));
            setChosenMode(next);
          }}
        />
      </div>
      <div className="-mx-3 overflow-x-clip px-3">
        <div key={`${mode} ${month}`} className="calendar-view" data-from={side}>
          {mode === 'agenda' ? (
            <>
              <DayRenewals days={days} onOpen={onOpen} />
              {count === 0 && <p className="py-3 text-text-muted">{texts.empty}</p>}
            </>
          ) : (
            <Month
              days={days}
              month={month}
              today={today}
              labelledBy={monthId}
              isWide={isWide}
              onOpen={onOpen}
            />
          )}
        </div>
      </div>
      <ExportSection subscriptions={subscriptions} />
    </>
  );
}

type MonthProps = {
  days: readonly RenewalDay[];
  month: CivilDate;
  today: CivilDate;
  labelledBy: string;
  isWide: boolean;
  onOpen: (subscription: Subscription) => void;
};

function Month({ days, isWide, onOpen, ...grid }: MonthProps) {
  const { locale, messages } = useI18n();
  const money = useMoney();
  const [picked, setPicked] = useState<CivilDate>();
  const byDate = new Map(days.map((day) => [day.date, day]));

  if (isWide) {
    return (
      <MonthGrid {...grid}>
        {(date) =>
          byDate.get(date)?.subscriptions.map((subscription) => (
            <button
              key={subscription.id}
              type="button"
              aria-label={`${subscription.name}, ${money(subscription.amountMinor, subscription.currency)}`}
              onClick={() => onOpen(subscription)}
              className="calendar-event mt-1 block w-full truncate rounded-sm px-1.5 py-0.5 lg:px-2 text-left font-medium text-body-sm"
            >
              {subscription.name}
            </button>
          ))
        }
      </MonthGrid>
    );
  }

  // Sur un écran étroit, une case ne peut pas porter de nom : le jour choisi est détaillé dessous.
  const pickedDay = days.find(({ date }) => date === picked) ?? days[0];
  return (
    <>
      <MonthGrid {...grid}>
        {(date) => {
          const count = byDate.get(date)?.subscriptions.length ?? 0;
          const longDate = { weekday: 'long', day: 'numeric', month: 'long' } as const;
          return (
            count > 0 && (
              <button
                type="button"
                aria-label={messages.calendar.day(formatCivilDate(date, locale, longDate), count)}
                aria-pressed={date === pickedDay?.date}
                onClick={() => setPicked(date)}
                className="calendar-day absolute inset-0 flex items-end justify-center gap-0.75 rounded-md pb-2"
              >
                {count > 3 ? (
                  <span className="calendar-count">{count}</span>
                ) : (
                  Array.from({ length: count }, (_, dot) => (
                    <span key={dot} className="calendar-dot" />
                  ))
                )}
              </button>
            )
          );
        }}
      </MonthGrid>
      {pickedDay && (
        <div key={pickedDay.date} className="calendar-picked mt-5 border-border border-t pt-5">
          <DayRenewals days={[pickedDay]} onOpen={onOpen} />
        </div>
      )}
    </>
  );
}

const wide = () => matchMedia('(width >= 768px)');

function subscribeToWidth(onChange: () => void) {
  const query = wide();
  query.addEventListener('change', onChange);
  return () => query.removeEventListener('change', onChange);
}

const useIsWide = () => useSyncExternalStore(subscribeToWidth, () => wide().matches);
