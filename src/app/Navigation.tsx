import {
  CalendarDays,
  ChartBarDecreasing,
  LayoutDashboard,
  List,
  type LucideIcon,
  Settings2,
} from 'lucide-react';
import type { CSSProperties, MouseEvent } from 'react';
import { Link, useLocation, useNavigate } from 'react-router';
import logo from '../assets/logo.webp';
import { useI18n } from '../i18n/I18nProvider';
import { slideToSection } from '../lib/view-transition';
import { type SectionId, sectionAt, sections } from './sections';

const icons: Record<SectionId, LucideIcon> = {
  dashboard: LayoutDashboard,
  subscriptions: List,
  calendar: CalendarDays,
  statistics: ChartBarDecreasing,
  settings: Settings2,
};
/** Onglets de la barre du bas. Les Paramètres sont à part, dans l'en-tête sur mobile. */
const tabs = [
  'dashboard',
  'subscriptions',
  'calendar',
  'statistics',
] as const satisfies readonly SectionId[];

/** Barre latérale sur grand écran ; en-tête et barre du bas sur mobile et tablette. */
export function Navigation() {
  const { common } = useI18n().messages;
  const { pathname } = useLocation();
  const currentTab = tabs.findIndex((id) => sections[id].path === pathname);

  return (
    <header className="flex items-center gap-2.5 px-4 pt-3 md:px-6 lg:sticky lg:top-0 lg:h-dvh lg:flex-col lg:items-stretch lg:gap-0 lg:border-border lg:border-r lg:px-4 lg:pt-7 lg:pb-5">
      <div className="flex items-center gap-2.5 lg:px-3 lg:pb-7">
        <img src={logo} alt="" width={34} height={28} />
        <p className="font-semibold text-h2">{common.appName}</p>
      </div>
      <nav aria-label={common.navigation} className="contents">
        <div className="section-bar fixed inset-x-0 bottom-0 z-10 flex justify-center border-border border-t bg-surface px-2 pt-1.5 pb-[calc(0.375rem+env(safe-area-inset-bottom))] lg:static lg:block lg:border-0 lg:bg-transparent lg:p-0">
          <div
            className="section-tabs relative grid w-full auto-cols-fr grid-flow-col lg:grid-flow-row lg:gap-1"
            style={{ '--tabs': tabs.length } as CSSProperties}
          >
            <span
              aria-hidden="true"
              className="section-pill"
              data-hidden={currentTab < 0 ? '' : undefined}
              style={{ '--tab': Math.max(currentTab, 0) } as CSSProperties}
            />
            {tabs.map((id) => (
              <SectionLink key={id} id={id} />
            ))}
          </div>
        </div>
        <SectionLink id="settings" />
      </nav>
    </header>
  );
}

const tabLayout =
  'h-13 flex-col justify-center gap-0.5 text-caption lg:h-11 lg:flex-row lg:justify-start lg:gap-3 lg:px-3 lg:text-body-sm';
const settingsLayout =
  'ml-auto size-11 justify-center aria-[current]:bg-hover lg:mt-auto lg:ml-0 lg:w-full lg:justify-start lg:gap-3 lg:px-3 lg:text-body-sm';

function SectionLink({ id }: { id: SectionId }) {
  const { messages } = useI18n();
  const { pathname } = useLocation();
  const navigate = useNavigate();
  const Icon = icons[id];
  const { path } = sections[id];
  const isCurrent = pathname === path;

  function handleClick(event: MouseEvent) {
    if (isCurrent) return;
    const back = sections[id].order < sections[sectionAt(pathname) ?? 'dashboard'].order;
    if (slideToSection(event, back, () => navigate(path))) event.preventDefault();
  }

  return (
    <Link
      to={path}
      aria-current={isCurrent ? 'page' : undefined}
      onClick={handleClick}
      className={`relative flex items-center rounded-md font-medium text-text-muted transition-[color,background-color] duration-press aria-[current]:text-text can-hover:hover:text-text ${id === 'settings' ? settingsLayout : tabLayout}`}
    >
      <Icon aria-hidden="true" size={22} className="shrink-0" />
      {id === 'dashboard' ? (
        <>
          <span className="lg:hidden">{messages.dashboard.shortTitle}</span>
          <span className="max-lg:hidden">{messages.dashboard.title}</span>
        </>
      ) : (
        <span className={id === 'settings' ? 'max-lg:sr-only' : ''}>{messages[id].title}</span>
      )}
    </Link>
  );
}
