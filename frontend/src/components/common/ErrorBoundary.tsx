import { Component } from 'react';
import type { ErrorInfo, ReactNode } from 'react';

import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';

interface ErrorBoundaryProps {
  children: ReactNode;
}

interface ErrorBoundaryState {
  error: Error | null;
}

/**
 * Catches render-time failures so a single broken screen does not blank the app.
 * Error details stay in the console; the UI never echoes a stack trace or
 * potentially sensitive request payload.
 */
export class ErrorBoundary extends Component<ErrorBoundaryProps, ErrorBoundaryState> {
  state: ErrorBoundaryState = { error: null };

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return { error };
  }

  componentDidCatch(error: Error, info: ErrorInfo): void {
    console.error('[ADAPTIQ] Unhandled UI error', error, info.componentStack);
  }

  render() {
    const { error } = this.state;

    if (!error) return this.props.children;

    return (
      <div className="flex min-h-dvh items-center justify-center bg-void px-4">
        <Card variant="elevated" className="w-full max-w-md p-6">
          <p className="text-2xs font-semibold uppercase tracking-[0.14em] text-danger-text">Interface error</p>
          <h1 className="mt-2 text-xl font-semibold text-ice">This screen could not be rendered</h1>
          <p className="mt-2 text-sm text-muted">
            The rest of the application is unaffected. Reloading usually resolves this; if it does not, the details are in
            the browser console.
          </p>
          <div className="mt-5 flex gap-2">
            <Button onClick={() => window.location.reload()}>Reload application</Button>
            <Button variant="ghost" onClick={() => this.setState({ error: null })}>
              Try again
            </Button>
          </div>
        </Card>
      </div>
    );
  }
}
