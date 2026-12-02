import { ArrowRight, Info } from 'lucide-react';
import { useState } from 'react';
import type { FormEvent } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';

import { Logo } from '@/components/common/Logo';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { PasswordInput } from '@/components/ui/PasswordInput';
import { isValidEmail } from '@/lib/validation';
import { isMockApi, toApiError } from '@/services';

import { useAuth } from './AuthContext';

interface FieldErrors {
  email?: string;
  password?: string;
}

export default function LoginPage() {
  const { signIn } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [fieldErrors, setFieldErrors] = useState<FieldErrors>({});
  const [formError, setFormError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const redirectTo = (location.state as { from?: string } | null)?.from ?? '/dashboard';

  const clearFieldError = (field: keyof FieldErrors) => {
    setFieldErrors((current) => (current[field] ? { ...current, [field]: undefined } : current));
  };

  const validate = (): boolean => {
    const errors: FieldErrors = {};
    const trimmedEmail = email.trim();

    if (!trimmedEmail) errors.email = 'Enter your email address.';
    else if (!isValidEmail(trimmedEmail)) errors.email = 'Enter a valid email address.';
    if (!password) errors.password = 'Enter your password.';

    setFieldErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setFormError(null);
    if (!validate() || submitting) return;

    setSubmitting(true);
    try {
      await signIn(email.trim(), password);
      navigate(redirectTo, { replace: true });
    } catch (error) {
      // Generic wording comes from the API layer; credential details are never
      // echoed back, and the password is not read here beyond passing it on.
      setFormError(toApiError(error).message);
    } finally {
      setSubmitting(false);
    }
  };

  const handleDemoSignIn = async () => {
    setEmail('alex.rivera@example.com');
    setPassword('demo-password');
    setFieldErrors({});
    setFormError(null);
    setSubmitting(true);
    try {
      await signIn('alex.rivera@example.com', 'demo-password');
      navigate(redirectTo, { replace: true });
    } catch (error) {
      setFormError(toApiError(error).message);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="mx-auto grid w-full max-w-6xl gap-10 px-4 py-10 md:px-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,26rem)] lg:items-center lg:py-16">
      <div className="hidden lg:block">
        <p className="text-2xs font-semibold uppercase tracking-[0.16em] text-brand">Welcome back</p>
        {/* Marketing copy, not the page heading: the sign-in card owns the h1 on
            every breakpoint, so the screen never starts at an h2 once this
            column is hidden below lg. */}
        <p className="mt-3 max-w-md text-3xl font-semibold leading-tight text-ice">
          Pick up exactly where your understanding left off.
        </p>
        <p className="mt-3 max-w-md text-sm text-muted">
          ADAPTIQ keeps a concept-level model of what you have mastered, what is still fragile, and which prerequisite is
          holding the next topic back.
        </p>

        <ul className="mt-8 space-y-3 text-sm text-muted">
          {[
            'Mastery estimates with visible confidence, never a bare score.',
            'Recommendations that state their reason and can be dismissed.',
            'A skill graph that shows why a topic is not ready yet.',
          ].map((item) => (
            <li key={item} className="flex gap-2.5">
              <span aria-hidden="true" className="mt-1.5 size-1.5 shrink-0 rounded-full bg-brand" />
              <span>{item}</span>
            </li>
          ))}
        </ul>
      </div>

      <div className="mx-auto w-full max-w-lg lg:max-w-none">
        <div className="rounded-lg border border-line bg-surface p-5 shadow-raised md:p-6">
          <div className="lg:hidden">
            <Logo size="sm" />
          </div>

          <h1 className="mt-4 text-2xl font-semibold text-ice lg:mt-0">Sign in</h1>
          <p className="mt-1 text-sm text-muted">Continue to your learning workspace.</p>

          {isMockApi ? (
            <div className="mt-4 flex items-start gap-2.5 rounded-md border border-brand-line/60 bg-brand-soft px-3 py-2.5">
              <Info aria-hidden="true" className="mt-0.5 size-3.5 shrink-0 text-brand" />
              <p className="text-xs text-muted">
                <span className="font-medium text-ice">Mock sign-in.</span> Any email and password are accepted locally
                and stored as a flag in this browser. This is development scaffolding, not authentication.
              </p>
            </div>
          ) : null}

          <form className="mt-5 space-y-4" onSubmit={handleSubmit} noValidate aria-busy={submitting}>
            <Input
              label="Email"
              type="email"
              name="email"
              autoComplete="email"
              inputMode="email"
              placeholder="you@example.com"
              value={email}
              onChange={(event) => {
                setEmail(event.target.value);
                clearFieldError('email');
              }}
              error={fieldErrors.email}
              disabled={submitting}
              required
            />

            <PasswordInput
              label="Password"
              name="password"
              autoComplete="current-password"
              placeholder="Enter your password"
              value={password}
              onChange={(event) => {
                setPassword(event.target.value);
                clearFieldError('password');
              }}
              error={fieldErrors.password}
              disabled={submitting}
              required
            />

            {formError ? (
              <p
                role="alert"
                className="rounded-sm border border-danger-line bg-danger-soft px-3 py-2 text-xs text-danger-text"
              >
                {formError}
              </p>
            ) : null}

            <Button type="submit" fullWidth size="lg" loading={submitting}>
              Sign in
              <ArrowRight aria-hidden="true" className="size-4" />
            </Button>

            {isMockApi ? (
              <Button
                type="button"
                variant="secondary"
                fullWidth
                className="min-h-11"
                onClick={handleDemoSignIn}
                disabled={submitting}
              >
                Use demo account
              </Button>
            ) : null}
          </form>

          <p className="mt-5 text-center text-sm text-muted">
            No account yet?{' '}
            <Link to="/register" className="font-medium text-brand transition-colors hover:text-brand-hover">
              Create one
            </Link>
          </p>
        </div>

        <p className="mt-4 text-center text-xs text-muted">
          <Link to="/" className="transition-colors hover:text-ice">
            Back to the ADAPTIQ overview
          </Link>
        </p>
      </div>
    </div>
  );
}
