import { ArrowRight, Check, Info } from 'lucide-react';
import { useState } from 'react';
import type { FormEvent } from 'react';
import { Link, useNavigate } from 'react-router-dom';

import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { PasswordInput } from '@/components/ui/PasswordInput';
import { Select } from '@/components/ui/Select';
import { useDocumentTitle } from '@/hooks/use-document-title';
import { cn } from '@/lib/utils';
import { isPasswordValid, isValidEmail, MIN_PASSWORD_LENGTH, passwordRequirements } from '@/lib/validation';
import { isMockApi, toApiError } from '@/services';
import { LANGUAGE_LABELS, SUPPORTED_LANGUAGES } from '@/types/domain';
import type { Language } from '@/types/domain';

import { AuthLayout } from './AuthLayout';
import { useAuth } from './AuthContext';

interface FieldErrors {
  displayName?: string;
  username?: string;
  email?: string;
  password?: string;
  confirmPassword?: string;
}

export default function RegisterPage() {
  useDocumentTitle('Register');
  const { signUp } = useAuth();
  const navigate = useNavigate();

  const [displayName, setDisplayName] = useState('');
  const [username, setUsername] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [preferredLanguage, setPreferredLanguage] = useState<Language>('python');
  const [fieldErrors, setFieldErrors] = useState<FieldErrors>({});
  const [formError, setFormError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const requirements = passwordRequirements(password);

  const clearFieldError = (field: keyof FieldErrors) => {
    setFieldErrors((current) => (current[field] ? { ...current, [field]: undefined } : current));
  };

  const validate = (): boolean => {
    const errors: FieldErrors = {};
    const trimmedUsername = username.trim();
    const trimmedEmail = email.trim();

    if (!displayName.trim()) errors.displayName = 'Enter the name you want to be shown.';
    if (!trimmedUsername) errors.username = 'Choose a username.';
    else if (!/^[a-zA-Z0-9_]{3,24}$/.test(trimmedUsername))
      errors.username = 'Use 3–24 letters, numbers, or underscores.';
    if (!trimmedEmail) errors.email = 'Enter your email address.';
    else if (!isValidEmail(trimmedEmail)) errors.email = 'Enter a valid email address.';
    if (!password) errors.password = 'Choose a password.';
    else if (!isPasswordValid(password)) errors.password = `Use at least ${MIN_PASSWORD_LENGTH} characters.`;
    if (!confirmPassword) errors.confirmPassword = 'Re-enter your password.';
    else if (confirmPassword !== password) errors.confirmPassword = 'Passwords do not match.';

    setFieldErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setFormError(null);
    if (!validate() || submitting) return;

    setSubmitting(true);
    try {
      // The chosen language is part of the registration payload; it seeds the
      // learner profile and the Coding Lab's default language.
      await signUp({
        email: email.trim(),
        username: username.trim(),
        password,
        displayName: displayName.trim(),
        preferredLanguage,
      });
      navigate('/dashboard', { replace: true });
    } catch (error) {
      setFormError(toApiError(error).message);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <AuthLayout
      eyebrow="Start here"
      lead="Set your starting point, then let your practice do the talking."
      description="Your first path is proposed from the evidence you produce in the Coding Lab, not from a one-off placement quiz — so every suggestion can explain itself."
      benefits={[
        'One learning record shared by the dashboard, graph and recommendations.',
        'Mastery estimates always shown with their evidence and confidence.',
        'Practice in C++, Java and Python from the first session.',
      ]}
      title="Create your learner account"
      subtitle="Set your starting point so the platform can propose a sensible first path."
      footer={
        <>
          <p className="mt-5 text-center text-sm text-muted">
            Already have an account?{' '}
            <Link to="/login" className="font-medium text-brand transition-colors hover:text-brand-hover">
              Sign in
            </Link>
          </p>

          <p className="mt-4 text-center text-xs text-muted">
            <Link to="/" className="transition-colors hover:text-ice">
              Back to the ADAPTIQ overview
            </Link>
          </p>
        </>
      }
    >
      {isMockApi ? (
        <div className="mt-4 flex items-start gap-2.5 rounded-md border border-brand-line/60 bg-brand-soft px-3 py-2.5">
          <Info aria-hidden="true" className="mt-0.5 size-3.5 shrink-0 text-brand" />
          <p className="text-xs text-muted">
            <span className="font-medium text-ice">Mock registration.</span> Nothing is sent anywhere and no credentials
            are verified or stored. Real account creation is handled by the backend.
          </p>
        </div>
      ) : null}

      <form className="mt-5 space-y-4" onSubmit={handleSubmit} noValidate aria-busy={submitting}>
        <Input
          label="Full name"
          name="displayName"
          autoComplete="name"
          placeholder="Alex Rivera"
          value={displayName}
          onChange={(event) => {
            setDisplayName(event.target.value);
            clearFieldError('displayName');
          }}
          error={fieldErrors.displayName}
          maxLength={80}
          disabled={submitting}
          required
        />

        <Input
          label="Username"
          name="username"
          autoComplete="username"
          placeholder="alexrivera"
          value={username}
          onChange={(event) => {
            setUsername(event.target.value);
            clearFieldError('username');
          }}
          error={fieldErrors.username}
          hint="3–24 letters, numbers, or underscores."
          disabled={submitting}
          required
        />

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

        <div className="grid gap-4 sm:grid-cols-2">
          <PasswordInput
            label="Password"
            name="password"
            autoComplete="new-password"
            placeholder="At least 8 characters"
            value={password}
            onChange={(event) => {
              setPassword(event.target.value);
              clearFieldError('password');
              if (fieldErrors.confirmPassword) clearFieldError('confirmPassword');
            }}
            error={fieldErrors.password}
            disabled={submitting}
            required
          />
          <PasswordInput
            label="Confirm password"
            name="confirmPassword"
            autoComplete="new-password"
            placeholder="Repeat password"
            value={confirmPassword}
            onChange={(event) => {
              setConfirmPassword(event.target.value);
              clearFieldError('confirmPassword');
            }}
            error={fieldErrors.confirmPassword}
            disabled={submitting}
            required
          />
        </div>

        <ul aria-label="Password requirements" className="space-y-1">
          {requirements.map((requirement) => (
            <li
              key={requirement.id}
              className={cn(
                'flex items-center gap-1.5 text-xs',
                requirement.met ? 'text-brand' : 'text-muted',
              )}
            >
              <Check
                aria-hidden="true"
                className={cn('size-3', requirement.met ? 'text-brand' : 'text-muted-dim')}
              />
              {requirement.label}
              <span className="sr-only">{requirement.met ? ' — met' : ' — not met yet'}</span>
            </li>
          ))}
        </ul>

        <Select
          label="Preferred language"
          value={preferredLanguage}
          onChange={(event) => setPreferredLanguage(event.target.value as Language)}
          options={SUPPORTED_LANGUAGES.map((language) => ({
            value: language,
            label: LANGUAGE_LABELS[language],
          }))}
          hint="Used for starter code and the Coding Lab default. You can change it later."
          disabled={submitting}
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
          Create account
          <ArrowRight aria-hidden="true" className="size-4" />
        </Button>
      </form>
    </AuthLayout>
  );
}
