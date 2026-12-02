import { ArrowRight } from 'lucide-react';
import { Link } from 'react-router-dom';

import { AppLayout } from '@/app/layouts/AppLayout';
import { PublicLayout } from '@/app/layouts/PublicLayout';
import { LoadingScreen } from '@/components/common/Feedback';
import { buttonStyles } from '@/components/ui/Button';
import { useAuth } from '@/features/auth/AuthContext';
import { useDocumentTitle } from '@/hooks/use-document-title';
import { cn } from '@/lib/utils';

/**
 * 404 content. `embedded` drops the page padding when it sits inside a layout
 * that already applies its own content gutters.
 */
export default function NotFoundPage({ embedded = false }: { embedded?: boolean } = {}) {
  useDocumentTitle('Page not found');
  const { isAuthenticated } = useAuth();

  return (
    <div
      className={cn(
        'mx-auto flex w-full max-w-3xl flex-col items-start gap-4 py-20',
        !embedded && 'px-4 md:px-6',
      )}
    >
      <p className="font-mono text-2xs uppercase tracking-[0.16em] text-brand">404</p>
      <h1 className="text-3xl font-semibold text-ice">This route does not exist</h1>
      <p className="max-w-lg text-sm text-muted">
        The address you opened is not part of ADAPTIQ. Check the link, or continue from a known screen.
      </p>
      <div className="mt-2 flex flex-wrap gap-2">
        <Link to={isAuthenticated ? '/dashboard' : '/'} className={buttonStyles('primary')}>
          {isAuthenticated ? 'Go to dashboard' : 'Back to home'}
          <ArrowRight aria-hidden="true" className="size-4" />
        </Link>
        {!isAuthenticated ? (
          <Link to="/login" className={buttonStyles('secondary')}>
            Sign in
          </Link>
        ) : null}
      </div>
    </div>
  );
}

/**
 * Catch-all route.
 *
 * A signed-in learner should not be dropped into the public marketing chrome by
 * a mistyped URL, so the same 404 content renders inside whichever shell the
 * session belongs to. Both layouts are the real ones — no copy of the header,
 * sidebar or footer lives here — and the route itself stays public, so the
 * workspace guard is untouched.
 */
export function NotFoundRoute() {
  const { isAuthenticated, status } = useAuth();

  if (status === 'loading') return <LoadingScreen label="Checking session" />;

  return isAuthenticated ? (
    <AppLayout>
      <NotFoundPage embedded />
    </AppLayout>
  ) : (
    <PublicLayout>
      <NotFoundPage />
    </PublicLayout>
  );
}
