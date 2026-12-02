import { useQuery } from '@tanstack/react-query';
import { Check, Pencil, Settings, Sparkles } from 'lucide-react';
import { useEffect, useState } from 'react';
import type { FormEvent } from 'react';
import { Link } from 'react-router-dom';

import { DemoDataNotice } from '@/components/common/Feedback';
import { Badge } from '@/components/ui/Badge';
import { Button, buttonStyles } from '@/components/ui/Button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/Card';
import { EmptyState, ErrorState, ProgressBar, Spinner } from '@/components/ui/States';
import { Input } from '@/components/ui/Input';
import { ConfirmDialog, Modal } from '@/components/ui/Modal';
import { PageHeader } from '@/components/ui/PageHeader';
import { Select } from '@/components/ui/Select';
import { Textarea } from '@/components/ui/Textarea';
import { useAuth } from '@/features/auth/AuthContext';
import { useDocumentTitle } from '@/hooks/use-document-title';
import { deriveLearningInterests } from '@/lib/learning-interests';
import { queryKeys } from '@/lib/query-keys';
import { formatDate, formatNumber, initials } from '@/lib/utils';
import { api, toApiError } from '@/services';
import {
  EXPERIENCE_LEVEL_LABELS,
  LANGUAGE_LABELS,
  SUPPORTED_LANGUAGES,
} from '@/types/domain';
import type { ExperienceLevel, Language } from '@/types/domain';

interface ProfileForm {
  displayName: string;
  learningGoal: string;
  preferredLanguage: Language;
  experienceLevel: ExperienceLevel;
}

export default function ProfilePage() {
  useDocumentTitle('Profile');
  const { user, updateProfile, isMockSession } = useAuth();

  const analytics = useQuery({
    queryKey: queryKeys.analytics.summary,
    queryFn: () => api.analytics.summary(),
  });

  const mastery = useQuery({
    queryKey: queryKeys.mastery.list,
    queryFn: () => api.mastery.list(),
  });

  const [editing, setEditing] = useState(false);
  const [form, setForm] = useState<ProfileForm>({
    displayName: '',
    learningGoal: '',
    preferredLanguage: 'python',
    experienceLevel: 'beginner',
  });
  const [saving, setSaving] = useState(false);
  const [saveError, setSaveError] = useState<string | null>(null);
  const [nameError, setNameError] = useState<string | null>(null);
  const [savedMessage, setSavedMessage] = useState<string | null>(null);
  const [discardOpen, setDiscardOpen] = useState(false);

  const interests = deriveLearningInterests(mastery.data ?? []);
  const totals = analytics.data?.totals;

  // The modal is only opened through openEditor, but a session refresh can
  // replace the user while it is closed; keep the saved confirmation honest.
  useEffect(() => {
    if (!savedMessage) return undefined;
    const timer = window.setTimeout(() => setSavedMessage(null), 6000);
    return () => window.clearTimeout(timer);
  }, [savedMessage]);

  if (!user) {
    return <Spinner label="Loading profile" />;
  }

  const dirty =
    editing &&
    (form.displayName !== user.profile.displayName ||
      form.learningGoal !== user.profile.learningGoal ||
      form.preferredLanguage !== user.profile.preferredLanguage ||
      form.experienceLevel !== user.profile.experienceLevel);

  const openEditor = () => {
    setForm({
      displayName: user.profile.displayName,
      learningGoal: user.profile.learningGoal,
      preferredLanguage: user.profile.preferredLanguage,
      experienceLevel: user.profile.experienceLevel,
    });
    setSaveError(null);
    setNameError(null);
    setEditing(true);
  };

  const requestClose = () => {
    if (saving) return;
    if (dirty) {
      setDiscardOpen(true);
      return;
    }
    setEditing(false);
  };

  const handleSave = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setSaveError(null);

    const nextName = form.displayName.trim();
    if (!nextName) {
      setNameError('Enter the name you want to be shown.');
      return;
    }
    setNameError(null);

    setSaving(true);
    try {
      await updateProfile({
        displayName: nextName,
        learningGoal: form.learningGoal.trim(),
        preferredLanguage: form.preferredLanguage,
        experienceLevel: form.experienceLevel,
      });
      setEditing(false);
      setSavedMessage('Profile updated.');
    } catch (error) {
      setSaveError(toApiError(error).message);
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-5">
      <PageHeader
        eyebrow="Account"
        title="Profile"
        description="Your learner record: who you are, what you are working towards, and the language you practise in."
        actions={
          <Button
            variant="secondary"
            onClick={openEditor}
            className="min-h-11"
            leadingIcon={<Pencil className="size-3.5" />}
          >
            Edit profile
          </Button>
        }
      />

      <DemoDataNotice />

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

      {analytics.isError ? (
        <ErrorState message={toApiError(analytics.error).message} onRetry={() => void analytics.refetch()} />
      ) : null}

      <div className="grid gap-4 lg:grid-cols-[minmax(0,1fr)_20rem]">
        <div className="space-y-4">
          <Card>
            <CardContent className="space-y-5">
              <div className="flex flex-wrap items-center gap-4">
                <span className="flex size-14 items-center justify-center rounded-full border border-line-strong bg-surface-raised text-lg font-semibold text-ice">
                  {initials(user.profile.displayName)}
                </span>
                <div className="min-w-0">
                  <h2 className="truncate text-xl font-semibold text-ice">{user.profile.displayName}</h2>
                  <p className="truncate text-sm text-muted">
                    @{user.username} · {user.email}
                  </p>
                  <div className="mt-2 flex flex-wrap gap-1.5">
                    <Badge variant="outline">{EXPERIENCE_LEVEL_LABELS[user.profile.experienceLevel]}</Badge>
                    <Badge variant="outline">{LANGUAGE_LABELS[user.profile.preferredLanguage]}</Badge>
                    {isMockSession ? <Badge variant="outline">Mock session</Badge> : null}
                  </div>
                </div>
              </div>

              <dl className="grid gap-4 border-t border-line pt-4 sm:grid-cols-2">
                <div>
                  <dt className="text-2xs uppercase tracking-[0.08em] text-muted">Email</dt>
                  <dd className="mt-1 break-all text-sm text-ice">{user.email}</dd>
                </div>
                <div>
                  <dt className="text-2xs uppercase tracking-[0.08em] text-muted">Username</dt>
                  <dd className="mt-1 break-all text-sm text-ice">@{user.username}</dd>
                </div>
                <div>
                  <dt className="text-2xs uppercase tracking-[0.08em] text-muted">Member since</dt>
                  <dd className="mt-1 text-sm text-ice">{formatDate(user.createdAt)}</dd>
                </div>
                <div>
                  <dt className="text-2xs uppercase tracking-[0.08em] text-muted">Account status</dt>
                  <dd className="mt-1 text-sm text-ice">{user.isActive ? 'Active' : 'Inactive'}</dd>
                </div>
              </dl>
            </CardContent>
          </Card>

          <Card>
            <CardHeader
              actions={
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={openEditor}
                  className="min-h-11"
                  leadingIcon={<Pencil className="size-3.5" />}
                >
                  Edit
                </Button>
              }
            >
              <CardTitle>Learning goals</CardTitle>
              <CardDescription>What you are working towards and how you prefer to practise.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <p className="text-2xs uppercase tracking-[0.08em] text-muted">Current learning goal</p>
                <p className="mt-1 text-sm text-ice">
                  {user.profile.learningGoal || 'No goal set yet — add one so recommendations can reference it.'}
                </p>
              </div>
              <div className="grid gap-4 border-t border-line pt-4 sm:grid-cols-2">
                <div>
                  <p className="text-2xs uppercase tracking-[0.08em] text-muted">Preferred practice language</p>
                  <p className="mt-1 text-sm text-ice">{LANGUAGE_LABELS[user.profile.preferredLanguage]}</p>
                </div>
                <div>
                  <p className="text-2xs uppercase tracking-[0.08em] text-muted">Experience level</p>
                  <p className="mt-1 text-sm text-ice">{EXPERIENCE_LEVEL_LABELS[user.profile.experienceLevel]}</p>
                </div>
              </div>

              {analytics.data ? (
                <div className="border-t border-line pt-4">
                  <ProgressBar
                    label="Weekly mastery target reported by analytics"
                    value={analytics.data.masteryGoal}
                  />
                  <p className="mt-2 text-2xs text-muted-dim">
                    The target is reported by the analytics service. Changing it needs a profile/settings field that the
                    current API does not expose, so it is shown read-only rather than as a control that would not save.
                  </p>
                </div>
              ) : null}
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Learning interests</CardTitle>
              <CardDescription>
                The areas you are currently building evidence in, derived from your mastery record.
              </CardDescription>
            </CardHeader>
            <CardContent>
              {mastery.isLoading ? (
                <Spinner label="Loading interests" />
              ) : interests.length > 0 ? (
                <ul className="space-y-2">
                  {interests.map((interest) => (
                    <li
                      key={interest.category}
                      className="flex flex-wrap items-center justify-between gap-2 rounded-md border border-line bg-surface-sunken px-3 py-2.5"
                    >
                      <span className="flex items-center gap-2 text-sm text-ice">
                        <Sparkles aria-hidden="true" className="size-3.5 text-brand" />
                        {interest.category}
                      </span>
                      <span className="text-2xs text-muted">
                        {formatNumber(interest.trackedSkills)} tracked · {formatNumber(interest.masteredSkills)} mastered
                      </span>
                    </li>
                  ))}
                </ul>
              ) : (
                <EmptyState
                  title="No interests inferred yet"
                  description="Practice a concept and the categories you work in will appear here."
                  icon={<Sparkles aria-hidden="true" className="size-5" />}
                />
              )}

              <p className="mt-3 text-2xs text-muted-dim">
                Interests are inferred, not stored: <code className="font-mono">PATCH /users/me</code> has no interests
                field, so there is no editable list until the backend adds one.
              </p>
            </CardContent>
          </Card>
        </div>

        <div className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Learning record</CardTitle>
              <CardDescription>Aggregated from your practice history.</CardDescription>
            </CardHeader>
            <CardContent>
              {analytics.isLoading ? (
                <Spinner label="Loading record" />
              ) : totals ? (
                <dl className="space-y-3">
                  {[
                    ['Problems attempted', formatNumber(totals.problemsAttempted)],
                    ['Problems solved', formatNumber(totals.problemsSolved)],
                    ['Submissions', formatNumber(totals.submissions)],
                    ['Skills tracked', formatNumber(totals.skillsTracked)],
                    ['Skills mastered', formatNumber(totals.skillsMastered)],
                    ['Current streak', `${totals.currentStreakDays} days`],
                  ].map(([label, value]) => (
                    <div
                      key={label}
                      className="flex items-center justify-between gap-3 border-b border-line/60 pb-2 last:border-0"
                    >
                      <dt className="text-xs text-muted">{label}</dt>
                      <dd className="font-mono text-sm text-ice">{value}</dd>
                    </div>
                  ))}
                </dl>
              ) : null}
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Account & preferences</CardTitle>
              <CardDescription>Session details and where to change settings.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <dl className="space-y-3">
                <div className="flex items-center justify-between gap-3">
                  <dt className="text-xs text-muted">Session</dt>
                  <dd className="text-xs text-ice">{isMockSession ? 'Mock (local flag)' : 'API session'}</dd>
                </div>
                <div className="flex items-center justify-between gap-3">
                  <dt className="text-xs text-muted">Last profile change</dt>
                  <dd className="text-xs text-ice">{savedMessage ? 'Just now' : '—'}</dd>
                </div>
              </dl>
              <Link to="/settings" className={buttonStyles('secondary', 'sm', 'min-h-11 w-full justify-between')}>
                Manage preferences
                <Settings aria-hidden="true" className="size-3.5" />
              </Link>
            </CardContent>
          </Card>
        </div>
      </div>

      <Modal
        open={editing}
        onClose={requestClose}
        title="Edit profile"
        description="Name, goal, language and experience level are saved through the profile API."
        footer={
          <>
            <Button variant="ghost" onClick={requestClose} disabled={saving} className="min-h-11">
              Cancel
            </Button>
            <Button type="submit" form="profile-form" loading={saving} disabled={!dirty} className="min-h-11">
              Save changes
            </Button>
          </>
        }
      >
        <form id="profile-form" className="space-y-4" onSubmit={handleSave} noValidate aria-busy={saving}>
          <Input
            label="Full name"
            value={form.displayName}
            onChange={(event) => {
              setForm((current) => ({ ...current, displayName: event.target.value }));
              if (nameError) setNameError(null);
            }}
            error={nameError ?? undefined}
            maxLength={80}
            disabled={saving}
            required
          />
          <Textarea
            label="Learning goal"
            value={form.learningGoal}
            onChange={(event) => setForm((current) => ({ ...current, learningGoal: event.target.value }))}
            maxLength={240}
            rows={3}
            hint="Shown on your dashboard and used when a recommendation explains its reason."
            disabled={saving}
          />
          <div className="grid gap-4 sm:grid-cols-2">
            <Select
              label="Preferred practice language"
              value={form.preferredLanguage}
              onChange={(event) =>
                setForm((current) => ({ ...current, preferredLanguage: event.target.value as Language }))
              }
              options={SUPPORTED_LANGUAGES.map((language) => ({
                value: language,
                label: LANGUAGE_LABELS[language],
              }))}
              disabled={saving}
            />
            <Select
              label="Experience level"
              value={form.experienceLevel}
              onChange={(event) =>
                setForm((current) => ({ ...current, experienceLevel: event.target.value as ExperienceLevel }))
              }
              options={(Object.keys(EXPERIENCE_LEVEL_LABELS) as ExperienceLevel[]).map((level) => ({
                value: level,
                label: EXPERIENCE_LEVEL_LABELS[level],
              }))}
              disabled={saving}
            />
          </div>

          {dirty ? (
            <p className="text-xs text-muted">Unsaved changes — cancel discards them.</p>
          ) : null}

          {saveError ? (
            <p
              role="alert"
              className="rounded-sm border border-danger-line bg-danger-soft px-3 py-2 text-xs text-danger-text"
            >
              {saveError}
            </p>
          ) : null}
        </form>
      </Modal>

      <ConfirmDialog
        open={discardOpen}
        title="Discard changes?"
        description="Your profile edits have not been saved. Closing the editor will discard them."
        confirmLabel="Discard changes"
        cancelLabel="Keep editing"
        destructive
        onConfirm={() => {
          setDiscardOpen(false);
          setEditing(false);
        }}
        onCancel={() => setDiscardOpen(false)}
      />
    </div>
  );
}
