import { Link } from 'react-router-dom';

import { Logo } from '@/components/common/Logo';
import { buttonStyles } from '@/components/ui/Button';

const sectionLinks = [
  { href: '/#product', label: 'Platform' },
  { href: '/#how-it-works', label: 'How it works' },
  { href: '/#features', label: 'Features' },
  { href: '/#languages', label: 'Languages' },
  { href: '/#approach', label: 'Adaptive approach' },
];

export function PublicHeader() {
  return (
    <header className="sticky top-0 z-30 border-b border-line/80 bg-scrim-strong backdrop-blur-md">
      <div className="mx-auto flex h-16 w-full max-w-6xl items-center justify-between gap-3 px-4 md:px-6">
        <Link
          to="/"
          className="inline-flex min-h-11 items-center rounded-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand focus-visible:ring-offset-2 focus-visible:ring-offset-void"
          aria-label="ADAPTIQ home"
        >
          <Logo variant="full" size="sm" />
        </Link>

        <nav aria-label="Public navigation" className="hidden items-center gap-6 md:flex">
          {sectionLinks.slice(0, 4).map((link) => (
            <Link
              key={link.href}
              to={link.href}
              className="inline-flex min-h-11 items-center text-sm text-muted transition-colors hover:text-ice"
            >
              {link.label}
            </Link>
          ))}
        </nav>

        <div className="flex items-center gap-2">
          {/* The wrapper hides the action on phones; `hidden` on the link
              itself would lose to the button's base `inline-flex`. */}
          <span className="hidden sm:inline-flex">
            <Link to="/login" className={buttonStyles('ghost', 'md', 'min-h-11')}>
              Sign in
            </Link>
          </span>
          <Link to="/register" className={buttonStyles('primary', 'md', 'min-h-11')}>
            Get Started
          </Link>
        </div>
      </div>
    </header>
  );
}
