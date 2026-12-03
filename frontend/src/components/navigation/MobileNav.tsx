import { LogOut, X } from 'lucide-react';
import { useEffect, useRef } from 'react';
import { NavLink } from 'react-router-dom';

import { Logo } from '@/components/common/Logo';
import { buttonStyles, IconButton } from '@/components/ui/Button';
import { useFocusTrap } from '@/hooks/use-focus-trap';
import { cn } from '@/lib/utils';

import { navGroups, navLinkStateClasses, secondaryNav } from './nav-items';

export interface MobileNavProps {
  open: boolean;
  onClose: () => void;
  onSignOut: () => void;
  userLabel: string;
}

/*
 * Drawer link: `.tap-target` keeps the 44px minimum height. The drawer only
 * renders below `md`, so releasing the minimum from `lg` changes nothing here,
 * and the active/hover treatment is shared with the desktop rail.
 */
const drawerLinkClasses = ({ isActive }: { isActive: boolean }) =>
  cn('flex tap-target items-center gap-3 rounded-md px-3 text-sm font-medium', navLinkStateClasses(isActive));

/**
 * Slide-over navigation for screens below `md`.
 *
 * Full-page overlay rather than a cramped rail: touch targets are 44px high,
 * the drawer closes on Escape, on backdrop click, and after navigation.
 */
export function MobileNav({ open, onClose, onSignOut, userLabel }: MobileNavProps) {
  const panelRef = useRef<HTMLDivElement>(null);

  // Same containment and focus restoration as the dialog primitive.
  useFocusTrap(panelRef, open, onClose);

  useEffect(() => {
    if (!open) return undefined;

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    return () => {
      document.body.style.overflow = previousOverflow;
    };
  }, [open]);

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 md:hidden">
      <div className="absolute inset-0 bg-scrim backdrop-blur-[2px]" role="presentation" onClick={onClose} />
      <div
        ref={panelRef}
        role="dialog"
        aria-modal="true"
        aria-label="Navigation"
        tabIndex={-1}
        className="absolute inset-y-0 left-0 flex w-[86%] max-w-xs flex-col border-r border-line bg-surface-sunken shadow-overlay outline-none"
      >
        <div className="flex h-16 shrink-0 items-center justify-between border-b border-line px-4">
          <Logo variant="full" size="sm" />
          <IconButton label="Close navigation" size="sm" onClick={onClose}>
            <X aria-hidden="true" className="size-4" />
          </IconButton>
        </div>

        <nav className="scrollbar-slim flex-1 overflow-y-auto px-3 py-4">
          {navGroups.map((group) => (
            <div key={group.label} className="mb-4 last:mb-0">
              <p className="mb-1.5 px-2.5 text-2xs font-semibold uppercase tracking-[0.12em] text-muted-dim">
                {group.label}
              </p>
              <ul className="space-y-1">
                {group.items.map((item) => {
                  const Icon = item.icon;
                  return (
                    <li key={item.to}>
                      <NavLink
                        to={item.to}
                        end={item.end}
                        onClick={onClose}
                        className={drawerLinkClasses}
                      >
                        {({ isActive }) => (
                          <>
                            <Icon aria-hidden="true" className={cn('size-[18px]', isActive && 'text-brand')} />
                            <span className="truncate">{item.label}</span>
                            {/* Decorative AI marker; the label names the item. */}
                            {item.aiAccent ? (
                              <span aria-hidden="true" className="ml-auto size-1.5 shrink-0 rounded-full bg-accent" />
                            ) : null}
                          </>
                        )}
                      </NavLink>
                    </li>
                  );
                })}
              </ul>
            </div>
          ))}

          <div className="border-t border-line pt-3">
            <ul className="space-y-1">
              {secondaryNav.map((item) => {
                const Icon = item.icon;
                return (
                  <li key={item.to}>
                    <NavLink to={item.to} onClick={onClose} className={drawerLinkClasses}>
                      <Icon aria-hidden="true" className="size-[18px]" />
                      <span className="truncate">{item.label}</span>
                    </NavLink>
                  </li>
                );
              })}
            </ul>
          </div>
        </nav>

        <div className="shrink-0 border-t border-line p-3">
          <p className="mb-2 truncate px-1 text-xs text-muted">{userLabel}</p>
          <button
            type="button"
            onClick={() => {
              onClose();
              onSignOut();
            }}
            className={buttonStyles('secondary', 'md', 'w-full justify-start')}
          >
            <LogOut aria-hidden="true" className="size-4" />
            Sign out
          </button>
        </div>
      </div>
    </div>
  );
}
