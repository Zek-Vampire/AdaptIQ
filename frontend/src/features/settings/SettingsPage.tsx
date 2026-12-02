import { useQuery } from '@tanstack/react-query';
import { Check, Code2, KeyRound, LogOut, Sparkles } from 'lucide-react';
import { useEffect, useState } from 'react';
import type { FormEvent } from 'react';
import { Link, useNavigate } from 'react-router-dom';

import { Badge } from '@/components/ui/Badge';
import { Button, buttonStyles } from '@/components/ui/Button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/Card';
import { ProgressBar, Spinner } from '@/components/ui/States';
import { PageHeader } from '@/components/ui/PageHeader';
import { Select } from '@/components/ui/Select';
import { Switch } from '@/components/ui/Switch';
import { Textarea } from '@/components/ui/Textarea';
import { useAuth } from '@/features/auth/AuthContext';
import { useDocumentTitle } from '@/hooks/use-document-title';
import { deriveLearningInterests } from '@/lib/learning-interests';
import { queryKeys } from '@/lib/query-keys';
import { applyUiPreferences, readUiPreferences, writeUiPreferences } from '@/lib/ui-preferences';
import type { UiPreferences } from '@/lib/ui-preferences';
import { formatDate } from '@/lib/utils';
import { api, isMockApi, toApiError } from '@/services';
import { EXPERIENCE_LEVEL_LABELS, LANGUAGE_LABELS, SUPPORTED_LANGUAGES } from '@/types/domain';
import type { ExperienceLevel, Language } from '@/types/domain';

interface LearningForm {
  preferredLanguage: Language;
  learningGoal: string;
  experienceLevel: ExperienceLevel;
}

export default function SettingsPage() {
  useDocumentTitle('Settings');
  const { user, updateProfile, signOut, isMockSession } = useAuth();
  const navigate = useNavigate();

  const [preferences, setPreferences] = useState<UiPreferences>(readUiPreferences);
  const [learning, setLearning] = useState<LearningForm>({
    preferredLanguage: user?.profile.preferredLanguage ?? 'python',
    learningGoal: user?.profile.learningGoal ?? '',
    experienceLevel: user?.profile.experienceLevel ?? 'beginner',
  });
  const [savingLearning, setSavingLearning] = useState(false);
  const [learningError, setLearningError] = useState<string | null>(null);
  const [savedMessage, setSavedMessage] = useState<string | null>(null);
  const [signingOut, setSigningOut] = useState(false);

  const analytics = useQuery({
    queryKey: queryKeys.analytics.summary,
    queryFn: () => api.analytics.summary(),
  });

  const mastery = useQuery({
    queryKey: queryKeys.mastery.list,
    queryFn: () => api.mastery.list(),
  });

  // Browser-local preference: applied immediately and restored on start-up.
  useEffect(() => {
    applyUiPreferences(preferences);
    writeUiPreferences(preferences);
  }, [preferences]);

  useEffect(() => {
    if (!savedMessage) return undefined;
    const timer = window.setTimeout(() => setSavedMessage(null), 6000);
    return () => window.clearTimeout(timer);
  }, [savedMessage]);

  const interests = deriveLearningInterests(mastery.data ?? []);

  const learningDirty =
    user !== null &&
    (learning.preferredLanguage !== user.profile.preferredLanguage ||
      learning.learningGoal !== user.profile.learningGoal ||
      learning.experienceLevel !== user.profile.experienceLevel);

  const handleLearningSave = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!user || !learningDirty || savingLearning) return;

    setLearningError(null);
    setSavingLearning(true);
    try {
      await updateProfile({
        preferredLanguage: learning.preferredLanguage,
        learningGoal: learning.learningGoal.trim(),
        experienceLevel: learning.experienceLevel,
      });
      setSavedMessage(
        isMockApi
          ? 'Preferences updated for this session. Mock mode does not write them to a backend.'
          : 'Preferences saved to your learner profile.',
      );
    } catch (error) {
      setLearningError(toApiError(error).message);
    } finally {
      setSavingLearning(false);
    }
  };

  const handleSignOut = async () => {
    setSigningOut(true);
    try {
      await signOut();
      navigate('/login', { replace: true });
    } finally {
      setSigningOut(false);
    }
  };

  return (
    <div className="space-y-5">
      <PageHeader
        eyebrow="Preferences"
        title="Settings"
        description="Every control on this page does something. Preferences that need a backend field are described as unavailable instead of being shown as toggles that would not save."
      />

      <div aria-live="polite">
        {savedMessage ? (
          <p
            role="status"
            className="flex items-center gap-2 rounded-md border border-brand-line/60 bg-brand-soft px-3 py-2.5 text-sm text-ice"
          >
            <Check aria-hidden="true" className="size-4 text-brand" />
            {savedMessage}
          </p>
        ) : null}
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        {/* Appearance -------------------------------------------------- */}
        <Card>
          <CardHeader>
            <CardTitle>Appearance</CardTitle>
            <CardDescription>ADAPTIQ ships a single dark theme by design.</CardDescription>
          </CardHeader>
          <CardContent className="divide-y divide-line/70">
            <div className="flex items-center justify-between gap-4 pb-3">
              <div>
                <p className="text-base font-medium text-ice">Theme</p>
                <p className="mt-0.5 text-sm text-muted">
                  Dark surfaces are part of the brand system. A light theme is not planned.
                </p>
              </div>
              <Badge variant="outline">Dark</Badge>
            </div>

            <Switch
              label="Reduce motion"
              description="Disables transitions and animations across the app, on top of the operating-system setting. Stored in this browser."
              checked={preferences.reduceMotion}
              onChange={(checked) => setPreferences((current) => ({ ...current, reduceMotion: checked }))}
            />
          </CardContent>
        </Card>

        {/* Learning preferences ---------------------------------------- */}
        <Card>
          <CardHeader>
            <CardTitle>Learning preferences</CardTitle>
            <CardDescription>
              Saved through <code className="font-mono text-2xs">PATCH /users/me</code>. In mock mode they last for the
              current session only.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <form className="space-y-4" onSubmit={handleLearningSave} noValidate aria-busy={savingLearning}>
              <Select
                label="Preferred programming language"
                value={learning.preferredLanguage}
                onChange={(event) =>
                  setLearning((current) => ({ ...current, preferredLanguage: event.target.value as Language }))
                }
                options={SUPPORTED_LANGUAGES.map((language) => ({
                  value: language,
                  label: LANGUAGE_LABELS[language],
                }))}
                hint="Also becomes the default language in the Coding Lab."
                disabled={savingLearning}
              />

              <Select
                label="Experience level"
                value={learning.experienceLevel}
                onChange={(event) =>
                  setLearning((current) => ({ ...current, experienceLevel: event.target.value as ExperienceLevel }))
                }
                options={(Object.keys(EXPERIENCE_LEVEL_LABELS) as ExperienceLevel[]).map((level) => ({
                  value: level,
                  label: EXPERIENCE_LEVEL_LABELS[level],
                }))}
                disabled={savingLearning}
              />

              <Textarea
                label="Learning goal"
                value={learning.learningGoal}
                onChange={(event) => setLearning((current) => ({ ...current, learningGoal: event.target.value }))}
                maxLength={240}
                rows={3}
                hint="Shown on your dashboard and referenced when a recommendation explains itself."
                disabled={savingLearning}
              />

              {analytics.data ? (
                <div className="rounded-md border border-line bg-surface-sunken px-3 py-3">
                  <ProgressBar
                    label="Weekly mastery target (reported by analytics)"
                    value={analytics.data.masteryGoal}
                  />
                  <p className="mt-2 text-2xs text-muted-dim">
                    Read-only: the target comes from the analytics summary and no endpoint currently accepts a new
                    value. A weekly-target field is required in the profile or settings API before it can be edited.
                  </p>
                </div>
              ) : null}

              {learningError ? (
                <p
                  role="alert"
                  className="rounded-sm border border-danger-line bg-danger-soft px-3 py-2 text-xs text-danger-text"
                >
                  {learningError}
                </p>
              ) : null}

              <div className="flex flex-wrap items-center gap-3">
                <Button type="submit" loading={savingLearning} disabled={!learningDirty}>
                  Save learning preferences
                </Button>
                {learningDirty ? <span className="text-xs text-muted">Unsaved changes</span> : null}
              </div>
            </form>
          </CardContent>
        </Card>

        {/* Learning interests ------------------------------------------ */}
        <Card>
          <CardHeader>
            <CardTitle>Learning interests</CardTitle>
            <CardDescription>Areas where your practice has produced evidence.</CardDescription>
          </CardHeader>
          <CardContent>
            {mastery.isLoading ? (
              <Spinner label="Loading interests" />
            ) : interests.length > 0 ? (
              <ul className="flex flex-wrap gap-1.5">
                {interests.map((interest) => (
                  <li key={interest.category}>
                    <Badge variant="outline">
                      <Sparkles aria-hidden="true" className="size-3 text-brand" />
                      {interest.category}
                      <span className="text-muted-dim">{interest.trackedSkills}</span>
                    </Badge>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="text-sm text-muted">
                No interests inferred yet. They appear once you have practised a concept.
              </p>
            )}

            <p className="mt-3 text-2xs text-muted-dim">
              Interests are inferred from your mastery record. Choosing interests explicitly needs an interests field on
              the profile API, which does not exist yet.
            </p>
          </CardContent>
        </Card>

        {/* Editor ------------------------------------------------------- */}
        <Card>
          <CardHeader>
            <CardTitle>Editor</CardTitle>
            <CardDescription>How the Coding Lab opens a problem.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-3">
            <div className="flex items-center justify-between gap-4">
              <div>
                <p className="text-base font-medium text-ice">Default editor language</p>
                <p className="mt-0.5 text-sm text-muted">
                  Follows your preferred programming language, so changing it above also changes the Coding Lab default.
                </p>
              </div>
              <Badge variant="outline">
                <Code2 aria-hidden="true" className="size-3" />
                {LANGUAGE_LABELS[learning.preferredLanguage]}
              </Badge>
            </div>

            <p className="text-2xs text-muted-dim">
              Font size, word wrap and tab size are set inside the Coding Lab&apos;s &ldquo;Editor settings&rdquo; disclosure
              and stored in this browser, so they apply to every problem without a backend round trip. The editor theme
              is fixed by the brand system.
            </p>

            <Link to="/coding-lab" className={buttonStyles('secondary', 'sm', 'min-h-11')}>
              Open Coding Lab
            </Link>
          </CardContent>
        </Card>

        {/* Account and security ---------------------------------------- */}
        <Card>
          <CardHeader>
            <CardTitle>Account</CardTitle>
            <CardDescription>Details tied to the signed-in learner.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <dl className="space-y-2.5">
              {[
                ['Name', user?.profile.displayName ?? '—'],
                ['Email', user?.email ?? '—'],
                ['Username', user ? `@${user.username}` : '—'],
                ['Member since', user ? formatDate(user.createdAt) : '—'],
                ['Session', isMockSession ? 'Mock (local flag)' : 'API session'],
              ].map(([label, value]) => (
                <div key={label} className="flex items-start justify-between gap-4 border-b border-line/60 pb-2 last:border-0">
                  <dt className="text-xs text-muted">{label}</dt>
                  <dd className="min-w-0 break-all text-right text-sm text-ice">{value}</dd>
                </div>
              ))}
            </dl>

            <div className="flex flex-wrap gap-2">
              <Link to="/profile" className={buttonStyles('secondary', 'sm', 'min-h-11')}>
                View profile
              </Link>
              <Button
                variant="secondary"
                size="sm"
                className="min-h-11"
                onClick={() => void handleSignOut()}
                loading={signingOut}
                leadingIcon={<LogOut className="size-4" />}
              >
                Sign out
              </Button>
            </div>
          </CardContent>
        </Card>

        {/* Security ----------------------------------------------------- */}
        <Card>
          <CardHeader>
            <CardTitle>Security</CardTitle>
            <CardDescription>Password and deletion controls require backend support.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex gap-3 rounded-md border border-line bg-surface-sunken px-3 py-3">
              <KeyRound aria-hidden="true" className="mt-0.5 size-4 shrink-0 text-muted" />
              <div>
                <p className="text-sm font-medium text-ice">Change password</p>
                <p className="mt-0.5 text-2xs text-muted">
                  Not available. The authentication contract does not define a password-change or reset endpoint, and
                  password handling belongs to the backend. No password field is shown here so a form cannot pretend to
                  change credentials.
                </p>
              </div>
            </div>

            <div>
              <Button variant="danger" disabled>
                Delete account
              </Button>
              <p className="mt-2 text-2xs text-muted-dim">
                Deletion needs re-authentication, a retention policy and an audit trail on the server. It stays disabled
                until those exist.
              </p>
            </div>
          </CardContent>
        </Card>
      </div>

      <p className="text-xs text-muted">
        Reduce-motion is stored in this browser (<code className="font-mono text-2xs">localStorage</code>). Learning
        preferences are sent to <code className="font-mono text-2xs">PATCH /users/me</code>; in mock mode they are kept in
        memory for the current session only.
      </p>
    </div>
  );
}
