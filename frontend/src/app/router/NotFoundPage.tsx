import { ArrowRight } from 'lucide-react';
import { Link } from 'react-router-dom';

import { buttonStyles } from '@/components/ui/Button';
import { useDocumentTitle } from '@/hooks/use-document-title';
import { useAuth } from '@/features/auth/AuthContext';

export default function NotFoundPage() {
  useDocumentTitle('Page not found');
  const { isAuthenticated } = useAuth();

  return (
    <div className="mx-auto flex w-full max-w-3xl flex-col items-start gap-4 px-4 py-20 md:px-6">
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
