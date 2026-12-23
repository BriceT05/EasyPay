import type { CSSProperties, ReactNode } from 'react';
import type { CivilDate } from '../../domain/billing/renewal';
import { weeksOfMonth } from '../../domain/calendar/month';
import { useI18n } from '../../i18n/I18nProvider';
import { formatCivilDate } from '../../lib/dates';

type MonthGridProps = {
  month: CivilDate;
  today: CivilDate;
  labelledBy: string;
  /** Contenu d'un jour, sous son numéro. */
  children: (date: CivilDate) => ReactNode;
};

/** Mois en semaines du lundi au dimanche. */
export function MonthGrid({ month, today, labelledBy, children }: MonthGridProps) {
  const { locale } = useI18n();
  const weeks = weeksOfMonth(month);

  return (
    <table
      aria-labelledby={labelledBy}
      className="-mx-0.5 md:-mx-1 w-[calc(100%+4px)] table-fixed border-separate border-spacing-0.5 md:w-[calc(100%+8px)] md:border-spacing-1"
    >
      <thead>
        <tr>
          {weekdays.map((date) => (
            <th
              key={date}
              scope="col"
              abbr={formatCivilDate(date, locale, { weekday: 'long' })}
              className="pb-2 font-medium text-body-sm text-text-subtle md:pl-2.5 md:text-left"
            >
              {formatCivilDate(date, locale, { weekday: 'short' })}
            </th>
          ))}
        </tr>
      </thead>
      <tbody>
        {weeks.map((week, order) => (
          <tr key={week.find(Boolean)} style={{ '--order': order } as CSSProperties}>
            {week.map((date, weekday) =>
              date ? (
                <td
                  key={date}
                  className="relative h-14 rounded-md bg-surface p-1 text-center align-top md:h-24 md:rounded-lg md:p-2 md:text-left"
                >
                  <time
                    dateTime={date}
                    aria-current={date === today ? 'date' : undefined}
                    data-past={date < today ? '' : undefined}
                    className="inline-grid h-6.5 min-w-6.5 place-items-center rounded-full text-body-sm text-text-muted tabular-nums aria-[current]:bg-primary aria-[current]:font-semibold aria-[current]:text-on-primary data-past:text-text-subtle"
                  >
                    {Number(date.slice(8))}
                  </time>
                  {children(date)}
                </td>
              ) : (
                <td key={weekdays[weekday]} />
              ),
            )}
          </tr>
        ))}
      </tbody>
    </table>
  );
}

/** Une semaine quelconque commençant un lundi, pour nommer les colonnes. */
const weekdays = Array.from({ length: 7 }, (_, index) => `2026-12-${21 + index}`);
