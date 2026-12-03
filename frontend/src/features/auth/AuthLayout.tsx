import type { ReactNode } from 'react';

import { Logo } from '@/components/common/Logo';
import { Card } from '@/components/ui/Card';

export interface AuthLayoutProps {
  /** Small brand label above the marketing lead. */
  eyebrow: string;
  /**
   * Marketing lead. A paragraph, not the page heading: the form card owns the
   * h1 on every breakpoint, so a page never starts at an h2 once the marketing
   * column is hidden below `lg`.
   */
  lead: string;
  description: string;
  /** Short, factual benefits. Never a promise about learning outcomes. */
  benefits: string[];
  /** The form card's h1. */
  title: string;
  subtitle: string;
  /** The page's form and any page-specific notices. */
  children: ReactNode;
  /** Links below the card; the page owns their spacing. */
  footer?: ReactNode;
}

/**
 * Shared shell for sign in and register.
 *
 * Above `lg`: the marketing column on the left and a 26rem form column on the
 * right, so both pages share one composition. Below `lg`: a single column with
 * the brand mark at the top of the card — the marketing column is hidden
 * rather than stacked, so the form is the first thing on a phone.
 *
 * The card keeps the raised elevation and `p-5 md:p-6` padding the auth pages
 * already used, and the h1 lives here so the two pages cannot drift apart.
 */
export function AuthLayout({
  eyebrow,
  lead,
  description,
  benefits,
  title,
  subtitle,
  children,
  footer,
}: AuthLayoutProps) {
  return (
    <div className="mx-auto grid w-full max-w-6xl gap-10 px-4 py-10 md:px-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,26rem)] lg:items-center lg:py-16">
      <div className="hidden lg:block">
        <p className="text-2xs font-semibold uppercase tracking-[0.16em] text-brand">{eyebrow}</p>
        <p className="mt-3 max-w-md text-3xl font-semibold leading-tight text-ice">{lead}</p>
        <p className="mt-3 max-w-md text-sm text-muted">{description}</p>

        <ul className="mt-8 space-y-3 text-sm text-muted">
          {benefits.map((benefit) => (
            <li key={benefit} className="flex gap-2.5">
              <span aria-hidden="true" className="mt-1.5 size-1.5 shrink-0 rounded-full bg-brand" />
              <span>{benefit}</span>
            </li>
          ))}
        </ul>
      </div>

      <div className="mx-auto w-full max-w-lg lg:max-w-none">
        <Card variant="elevated" className="p-5 md:p-6">
          <div className="lg:hidden">
            <Logo variant="full" size="sm" />
          </div>

          <h1 className="mt-4 text-2xl font-semibold text-ice lg:mt-0">{title}</h1>
          <p className="mt-1 text-sm text-muted">{subtitle}</p>

          {children}
        </Card>

        {footer}
      </div>
    </div>
  );
}
