import { Check, Info, Loader2 } from 'lucide-react';
import type { ReactNode } from 'react';

import { cn } from '@/lib/utils';
import { isMockApi } from '@/services';

/** Full-page loading state used while a session or route resolves. */
export function LoadingScreen({ label = 'Loading ADAPTIQ' }: { label?: string }) {
  return (
    <div className="flex min-h-dvh flex-col items-center justify-center gap-4 bg-void">
      <Loader2 aria-hidden="true" className="size-6 animate-spin text-brand" />
      <p role="status" className="text-sm text-muted">
        {label}
      </p>
    </div>
  );
}

/** Suspense fallback for lazily loaded routes. */
export function RouteFallback() {
  return (
    <div className="flex min-h-[50dvh] items-center justify-center">
      <Loader2 aria-hidden="true" className="size-5 animate-spin text-brand" />
      <span className="sr-only">Loading this screen</span>
    </div>
  );
}

/** Keyboard-first skip link; visually hidden until focused. */
export function SkipLink() {
  return (
    <a
      href="#main-content"
      className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:rounded-md focus:border focus:border-brand-line focus:bg-surface focus:px-4 focus:py-2 focus:text-sm focus:text-ice"
    >
      Skip to main content
    </a>
  );
}

/**
 * In-page confirmation after a successful save.
 *
 * `role="status"` means the message is announced without stealing focus. The
 * Profile and Settings save confirmations share this one treatment so the same
 * action never looks different on two screens.
 */
export function SuccessNotice({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <p
      role="status"
      className={cn(
        'flex items-center gap-2 rounded-md border border-brand-line/60 bg-brand-soft px-3 py-2.5 text-sm text-ice',
        className,
      )}
    >
      <Check aria-hidden="true" className="size-4 text-brand" />
      {children}
    </p>
  );
}

/**
 * Marks screens served from local fixtures.
 *
 * Documents/06_AI_Guardrails.docx requires generated or sample content to be
 * labelled, so mock-backed data is never presented as a real learner record.
 */
export function DemoDataNotice({ className }: { className?: string }) {
  // Never claim fixture data when the HTTP client is the one answering.
  if (!isMockApi) return null;

  return (
    <div
      className={cn(
        'flex items-start gap-2.5 rounded-md border border-brand-line/60 bg-brand-soft px-3 py-2.5 text-xs text-muted',
        className,
      )}
    >
      <Info aria-hidden="true" className="mt-0.5 size-3.5 shrink-0 text-brand" />
      <p>
        <span className="font-medium text-ice">Sample data.</span> This screen is running on local fixtures
        (<code className="font-mono text-2xs text-muted">VITE_USE_MOCK_API=true</code>). Mastery values, recommendations,
        and submission results are invented for interface development and are not produced by the learning engine.
      </p>
    </div>
  );
}
