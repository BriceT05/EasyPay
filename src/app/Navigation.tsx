import { List, type LucideIcon, Settings2 } from 'lucide-react';
import type { MouseEvent } from 'react';
import { Link, useLocation, useNavigate } from 'react-router';
import logo from '../assets/logo.webp';
import { useI18n } from '../i18n/I18nProvider';
import { slideToSection } from '../lib/view-transition';
import { type SectionId, sections } from './sections';

const icons: Record<SectionId, LucideIcon> = { subscriptions: List, settings: Settings2 };

/** Barre latérale sur grand écran ; en-tête et barre du bas sur mobile et tablette. */
export function Navigation() {
  const { common } = useI18n().messages;

  return (
    <header className="flex items-center gap-2.5 px-4 pt-3 md:px-6 lg:sticky lg:top-0 lg:h-dvh lg:flex-col lg:items-stretch lg:gap-0 lg:border-border lg:border-r lg:px-4 lg:pt-7 lg:pb-5">
      <div className="flex items-center gap-2.5 lg:px-3 lg:pb-7">
        <img src={logo} alt="" width={34} height={28} />
        <p className="font-semibold text-h2">{common.appName}</p>
      </div>
      <nav aria-label={common.navigation} className="contents">
        <div className="section-bar fixed inset-x-0 bottom-0 z-10 flex justify-center border-border border-t bg-surface px-2 pt-1.5 pb-[calc(0.375rem+env(safe-area-inset-bottom))] lg:static lg:block lg:border-0 lg:bg-transparent lg:p-0">
          <SectionLink id="subscriptions" />
        </div>
        <SectionLink id="settings" />
      </nav>
    </header>
  );
}

const layouts: Record<SectionId, { link: string; label: string }> = {
  subscriptions: {
    link: 'before:-top-1.5 h-13 w-35 flex-col justify-center gap-0.5 text-caption before:left-[calc(50%-12px)] before:h-0.75 before:w-6 lg:h-11 lg:w-full lg:flex-row lg:justify-start lg:gap-3 lg:px-3 lg:text-body-sm lg:before:top-3 lg:before:left-0 lg:before:h-5 lg:before:w-0.75',
    label: '',
  },
  settings: {
    link: 'ml-auto size-11 justify-center before:hidden aria-[current]:bg-hover lg:mt-auto lg:ml-0 lg:w-full lg:justify-start lg:gap-3 lg:px-3 lg:text-body-sm',
    label: 'max-lg:sr-only',
  },
};

function SectionLink({ id }: { id: SectionId }) {
  const { messages } = useI18n();
  const { pathname } = useLocation();
  const navigate = useNavigate();
  const Icon = icons[id];
  const { path } = sections[id];
  const isCurrent = pathname === path;

  function handleClick(event: MouseEvent) {
    if (isCurrent) return;
    const back = sections[id].order < (sectionOrder(pathname) ?? 0);
    if (slideToSection(event, back, () => navigate(path))) event.preventDefault();
  }

  return (
    <Link
      to={path}
      aria-current={isCurrent ? 'page' : undefined}
      onClick={handleClick}
      className={`relative flex items-center rounded-md font-medium text-text-muted transition-[color,background-color] duration-press before:absolute before:rounded-full before:bg-primary before:opacity-0 before:transition-opacity before:duration-press aria-[current]:text-text aria-[current]:before:opacity-100 can-hover:hover:text-text lg:aria-[current]:bg-hover ${layouts[id].link}`}
    >
      <Icon aria-hidden="true" size={22} className="shrink-0" />
      <span className={layouts[id].label}>{messages[id].title}</span>
    </Link>
  );
}

const sectionOrder = (pathname: string) =>
  Object.values(sections).find(({ path }) => path === pathname)?.order;
