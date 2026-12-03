import { Suspense } from 'react';
import type { ReactNode } from 'react';
import { Link, Outlet } from 'react-router-dom';

import { Logo } from '@/components/common/Logo';
import { RouteFallback, SkipLink } from '@/components/common/Feedback';
import { PublicHeader } from '@/components/navigation/PublicHeader';

const footerGroups = [
  {
    label: 'Platform',
    links: [
      { to: '/#product', label: 'Platform overview' },
      { to: '/#how-it-works', label: 'How it works' },
      { to: '/#features', label: 'Core features' },
      { to: '/#languages', label: 'Practice languages' },
      { to: '/#approach', label: 'Adaptive approach' },
    ],
  },
  {
    label: 'Workspace',
    links: [
      { to: '/dashboard', label: 'Dashboard' },
      { to: '/skill-graph', label: 'Skill graph' },
      { to: '/coding-lab', label: 'Coding lab' },
      { to: '/analytics', label: 'Analytics' },
    ],
  },
  {
    label: 'Account',
    links: [
      { to: '/login', label: 'Sign in' },
      { to: '/register', label: 'Create account' },
      { to: '/profile', label: 'Profile' },
      { to: '/settings', label: 'Settings' },
    ],
  },
];

export interface PublicLayoutProps {
  /** Rendered instead of the route's `<Outlet />` (used by the not-found shell). */
  children?: ReactNode;
}

export function PublicLayout({ children }: PublicLayoutProps = {}) {
  return (
    <div className="flex min-h-dvh flex-col bg-void">
      <SkipLink />
      <PublicHeader />

      <main id="main-content" className="flex-1">
        <Suspense fallback={<RouteFallback />}>{children ?? <Outlet />}</Suspense>
      </main>

      <footer className="border-t border-line bg-surface-sunken">
        <div className="mx-auto w-full max-w-6xl px-4 py-10 md:px-6 md:py-12">
          <div className="grid gap-8 md:grid-cols-[minmax(0,1.3fr)_repeat(3,minmax(0,1fr))]">
            <div className="max-w-xs space-y-3">
              <Logo variant="full" size="sm" />
              <p className="text-sm text-muted">
                An adaptive learning platform for programming and data structures &amp; algorithms. Learn. Adapt.
                Master.
              </p>
              <p className="text-xs text-muted-dim">
                Practice in C++, Java and Python, with mastery and recommendations built on real attempts.
              </p>
            </div>

            {footerGroups.map((group) => (
              <nav key={group.label} aria-label={`${group.label} links`} className="space-y-2.5">
                <h2 className="text-2xs font-semibold uppercase tracking-[0.12em] text-ice">{group.label}</h2>
                <ul className="space-y-1.5">
                  {group.links.map((link) => (
                    <li key={link.to}>
                      <Link
                        to={link.to}
                        className="inline-flex min-h-11 items-center text-sm text-muted transition-colors hover:text-ice focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand focus-visible:ring-offset-2 focus-visible:ring-offset-void"
                      >
                        {link.label}
                      </Link>
                    </li>
                  ))}
                </ul>
              </nav>
            ))}
          </div>
        </div>

        <div className="mx-auto w-full max-w-6xl border-t border-line/70 px-4 py-4 md:px-6">
          <div className="flex flex-col gap-2 text-2xs text-muted-dim md:flex-row md:items-center md:justify-between">
            <p>© 2026 ADAPTIQ · Learn. Adapt. Master.</p>
            <p>
              Interface preview runs on labelled sample data in local development. Mastery estimates, recommendations
              and code execution are provided by the platform backend.
            </p>
          </div>
        </div>
      </footer>
    </div>
  );
}
