import { NavLink } from 'react-router-dom';

import { Logo } from '@/components/common/Logo';
import { cn } from '@/lib/utils';

import { navGroups, navLinkStateClasses, secondaryNav } from './nav-items';
import type { NavItem } from './nav-items';

/*
 * Rail link: a 44px minimum height so every navigation target meets the touch
 * target policy at 768px, 1024px and desktop widths, without changing the
 * 76px/256px sidebar widths. Only the height and padding live here; the
 * active/hover treatment is shared with the mobile drawer through
 * `navLinkStateClasses`.
 */
const railLinkClasses = ({ isActive }: { isActive: boolean }) =>
  cn(
    'group relative flex min-h-11 items-center gap-3 rounded-md px-2.5 py-2 text-sm font-medium',
    navLinkStateClasses(isActive),
  );

/**
 * Application sidebar.
 *
 * - `md` (768px+): icon rail with the label hidden, tooltip via `title`.
 * - `lg` (1024px+): full navigation with group headings.
 * - below `md`: not rendered; the mobile drawer takes over.
 */
export function AppSidebar() {
  return (
    <aside
      aria-label="Main navigation"
      className="fixed inset-y-0 left-0 z-30 hidden w-[76px] flex-col border-r border-line bg-surface-sunken md:flex lg:w-64"
    >
      <div className="flex h-16 shrink-0 items-center border-b border-line px-2.5 md:justify-center lg:justify-start lg:px-5">
        <span className="lg:hidden">
          <Logo variant="icon" size="sm" />
        </span>
        <span className="hidden lg:inline">
          <Logo variant="compact" size="sm" />
        </span>
      </div>

      <nav className="scrollbar-slim flex-1 overflow-y-auto px-2.5 py-4 lg:px-3">
        {navGroups.map((group) => (
          <div key={group.label} className="mb-4 last:mb-0">
            <p className="mb-1.5 hidden px-2.5 text-2xs font-semibold uppercase tracking-[0.12em] text-muted-dim lg:block">
              {group.label}
            </p>
            <ul className="space-y-1">
              {group.items.map((item) => (
                <li key={item.to}>
                  <SidebarLink item={item} />
                </li>
              ))}
            </ul>
          </div>
        ))}
      </nav>

      <div className="shrink-0 border-t border-line px-2.5 py-3 lg:px-3">
        <ul className="space-y-1">
          {secondaryNav.map((item) => (
            <li key={item.to}>
              <SidebarLink item={item} />
            </li>
          ))}
        </ul>
      </div>
    </aside>
  );
}

function SidebarLink({ item }: { item: NavItem }) {
  const Icon = item.icon;

  return (
    <NavLink
      to={item.to}
      end={item.end}
      // The label is display:none on the icon-only rail, so the link needs an
      // explicit accessible name there; `title` alone is only a fallback.
      aria-label={item.label}
      title={item.label}
      className={railLinkClasses}
    >
      {({ isActive }) => (
        <>
          <span
            aria-hidden="true"
            className={cn(
              'absolute left-0 top-1/2 hidden h-5 w-0.5 -translate-y-1/2 rounded-full bg-brand transition-opacity lg:block',
              isActive ? 'opacity-100' : 'opacity-0',
            )}
          />
          <Icon aria-hidden="true" className={cn('size-[18px] shrink-0', isActive ? 'text-brand' : 'text-current')} />
          <span className="hidden truncate lg:inline">{item.label}</span>
          {/* Orange AI marker; the label already names the destination, so the
              dot is decorative and hidden from assistive technology. */}
          {item.aiAccent ? (
            <span aria-hidden="true" className="ml-auto size-1.5 shrink-0 rounded-full bg-accent" />
          ) : null}
        </>
      )}
    </NavLink>
  );
}
