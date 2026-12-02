import { useQuery } from '@tanstack/react-query';
import { ArrowRight, BookOpen, Check, Clock, Code2, Flame, Target, TrendingUp } from 'lucide-react';
import { Link } from 'react-router-dom';

import { LearningTimeChart } from '@/components/charts/LearningTimeChart';
import { MasteryTrendChart } from '@/components/charts/MasteryTrendChart';
import { PracticeActivityChart } from '@/components/charts/PracticeActivityChart';
import { DemoDataNotice } from '@/components/common/Feedback';
import { Badge } from '@/components/ui/Badge';
import { buttonStyles } from '@/components/ui/Button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/Card';
import { ErrorState, ProgressBar, SkeletonCard, Spinner } from '@/components/ui/States';
import { PageHeader } from '@/components/ui/PageHeader';
import { StatCard } from '@/components/ui/StatCard';
import { useAuth } from '@/features/auth/AuthContext';
import { useDocumentTitle } from '@/hooks/use-document-title';
import { masteryBand, MASTERY_BAND_BADGE_CLASSES, MASTERY_BAND_LABELS } from '@/lib/mastery';
import { queryKeys } from '@/lib/query-keys';
import { submissionStatusVariant } from '@/lib/submission-status';
import { cn, formatNumber, formatPercent, formatRelativeTime } from '@/lib/utils';
import { api, toApiError } from '@/services';
import { SUBMISSION_STATUS_LABELS } from '@/types/domain';

export default function DashboardPage() {
  useDocumentTitle('Dashboard');
  const { user } = useAuth();

  const analytics = useQuery({
    queryKey: queryKeys.analytics.summary,
    queryFn: () => api.analytics.summary(),
  });

  const paths = useQuery({
    queryKey: queryKeys.learningPaths.list,
    queryFn: () => api.learningPaths.list(),
  });

  const recommendations = useQuery({
    queryKey: queryKeys.recommendations.list,
    queryFn: () => api.recommendations.list(),
  });

  const mastery = useQuery({
    queryKey: queryKeys.mastery.list,
    queryFn: () => api.mastery.list(),
  });

  const submissions = useQuery({
    queryKey: queryKeys.submissions.list,
    queryFn: () => api.submissions.list({ pageSize: 4 }),
  });

  const firstName = (user?.profile.displayName ?? 'there').split(' ')[0];
  const summary = analytics.data;
  const activePath = paths.data?.find((path) => path.progress > 0 && path.progress < 1) ?? paths.data?.[0];
  const nextRecommendation = recommendations.data?.find((item) => item.status === 'pending');

  // Accuracy is derived from the practice series the backend already returns
  // (passed / submitted) rather than a new endpoint. The card states the window
  // so it is not read as an all-time figure.
  const practiceTotals = (summary?.practiceActivity ?? []).reduce(
    (totals, point) => ({ submissions: totals.submissions + point.submissions, passed: totals.passed + point.passed }),
    { submissions: 0, passed: 0 },
  );
  const accuracy = practiceTotals.submissions > 0 ? practiceTotals.passed / practiceTotals.submissions : null;

  const weakestSkills = (mastery.data ?? [])
    .filter((row) => row.evidenceCount > 0)
    .sort((a, b) => a.masteryProbability - b.masteryProbability)
    .slice(0, 4);

  return (
    <div className="space-y-5">
      <PageHeader
        eyebrow="Dashboard"
        title={`Welcome back, ${firstName}`}
        description="A snapshot of your mastery, your current path, and the next action the platform believes is most useful."
        actions={
          <Link to="/coding-lab" className={buttonStyles('primary')}>
            <Code2 aria-hidden="true" className="size-4" />
            Open Coding Lab
          </Link>
        }
      />

      <DemoDataNotice />

      {analytics.isError ? (
        <ErrorState
          message={toApiError(analytics.error).message}
          requestId={toApiError(analytics.error).requestId}
          onRetry={() => void analytics.refetch()}
        />
      ) : null}

      {/* Metrics */}
      <section aria-label="Learning metrics" className="grid grid-cols-2 gap-3 lg:grid-cols-3 2xl:grid-cols-6">
        {analytics.isLoading ? (
          Array.from({ length: 6 }).map((_, index) => <SkeletonCard key={index} />)
        ) : summary ? (
          <>
            <StatCard
              label="Problems attempted"
              value={formatNumber(summary.totals.problemsAttempted)}
              note="Questions opened for practice"
              icon={<Code2 className="size-3.5" />}
            />
            <StatCard
              label="Problems solved"
              value={formatNumber(summary.totals.problemsSolved)}
              note="At least one passing submission"
              icon={<Check className="size-3.5" />}
            />
            <StatCard
              label="Accuracy"
              value={accuracy === null ? '—' : formatPercent(accuracy)}
              note="Passed submissions · last 12 days"
              icon={<Target className="size-3.5" />}
              accent="brand"
            />
            <StatCard
              label="Current streak"
              value={`${summary.totals.currentStreakDays}d`}
              note="Consecutive practice days"
              icon={<Flame className="size-3.5" />}
            />
            <StatCard
              label="Study time"
              value={`${Math.round(summary.totals.studyMinutes / 60)}h`}
              note="Recorded practice"
              icon={<Clock className="size-3.5" />}
            />
            <StatCard
              label="Skills mastered"
              value={`${summary.totals.skillsMastered}/${summary.totals.skillsTracked}`}
              note="Tracked concepts"
              icon={<TrendingUp className="size-3.5" />}
              accent="brand"
            />
          </>
        ) : null}
      </section>

      {/* Learning goal */}
      <Card>
        <CardContent className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex min-w-0 items-start gap-3">
            <span className="flex size-8 shrink-0 items-center justify-center rounded-md border border-brand-line bg-brand-soft text-brand">
              <Target aria-hidden="true" className="size-4" />
            </span>
            <div className="min-w-0">
              <p className="text-2xs font-semibold uppercase tracking-[0.1em] text-muted">Learning goal</p>
              <p className="mt-0.5 text-sm text-ice">
                {user?.profile.learningGoal || 'No goal set yet. Add one so recommendations can explain their reason.'}
              </p>
            </div>
          </div>
          <Link to="/profile" className={buttonStyles('secondary', 'sm', 'shrink-0')}>
            Edit goal
          </Link>
        </CardContent>
      </Card>

      <div className="grid gap-4 xl:grid-cols-[minmax(0,1.6fr)_minmax(0,1fr)]">
        {/* Mastery trend */}
        <Card>
          <CardHeader actions={<Badge variant="outline">Mastery vs confidence</Badge>}>
            <CardTitle>Mastery trend</CardTitle>
            <CardDescription>Rolling estimate across tracked skills, with the confidence behind it.</CardDescription>
          </CardHeader>
          <CardContent>
            {analytics.isLoading ? (
              <div className="flex h-64 items-center justify-center">
                <Spinner label="Loading trend" />
              </div>
            ) : summary ? (
              <MasteryTrendChart data={summary.masteryTrend} />
            ) : null}
          </CardContent>
        </Card>

        {/* Next step */}
        <div className="space-y-4">
          <Card>
            <CardHeader actions={<TrendingUp aria-hidden="true" className="size-4 text-brand" />}>
              <CardTitle>Next best step</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              {recommendations.isLoading ? (
                <Spinner label="Loading recommendation" />
              ) : nextRecommendation ? (
                <>
                  <div className="flex flex-wrap items-center gap-2">
                    <Badge variant="brand">{nextRecommendation.skillName}</Badge>
                    <Badge variant="outline">{nextRecommendation.reasonCode.replace(/_/g, ' ')}</Badge>
                  </div>
                  <p className="text-sm text-muted">{nextRecommendation.reasonText}</p>
                  <Link to="/recommendations" className={buttonStyles('secondary', 'sm')}>
                    Review recommendation
                    <ArrowRight aria-hidden="true" className="size-3.5" />
                  </Link>
                </>
              ) : (
                <p className="text-sm text-muted">
                  No pending recommendations. Solve a problem or complete a path item to generate the next one.
                </p>
              )}
            </CardContent>
          </Card>

          <Card>
            <CardHeader actions={<BookOpen aria-hidden="true" className="size-4 text-muted" />}>
              <CardTitle>Continue learning</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              {paths.isLoading ? (
                <Spinner label="Loading path" />
              ) : activePath ? (
                <>
                  <p className="text-base font-medium text-ice">{activePath.title}</p>
                  <p className="text-xs text-muted">
                    {activePath.skillCount} skills · {activePath.domain}
                  </p>
                  <ProgressBar value={activePath.progress} label="Path progress" />
                  <Link
                    to={`/learning-paths/${activePath.id}`}
                    className={buttonStyles('secondary', 'sm', 'w-full justify-between')}
                  >
                    Resume path
                    <ArrowRight aria-hidden="true" className="size-3.5" />
                  </Link>
                </>
              ) : (
                <p className="text-sm text-muted">No path in progress.</p>
              )}
            </CardContent>
          </Card>
        </div>
      </div>

      {/* Practice activity and weekly study time */}
      <div className="grid gap-4 lg:grid-cols-2">
        <Card>
          <CardHeader actions={<Badge variant="outline">Last 12 days</Badge>}>
            <CardTitle>Practice activity</CardTitle>
            <CardDescription>Submissions per day, split by passing attempts.</CardDescription>
          </CardHeader>
          <CardContent>
            {analytics.isLoading ? (
              <div className="flex h-56 items-center justify-center">
                <Spinner label="Loading activity" />
              </div>
            ) : summary ? (
              <PracticeActivityChart data={summary.practiceActivity} />
            ) : null}
          </CardContent>
        </Card>

        <Card>
          <CardHeader actions={<Badge variant="outline">Last 8 weeks</Badge>}>
            <CardTitle>Weekly study time</CardTitle>
            <CardDescription>Recorded practice minutes per week.</CardDescription>
          </CardHeader>
          <CardContent>
            {analytics.isLoading ? (
              <div className="flex h-56 items-center justify-center">
                <Spinner label="Loading study time" />
              </div>
            ) : summary ? (
              <LearningTimeChart data={summary.learningTime} />
            ) : null}
          </CardContent>
        </Card>
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        {/* Weakest concepts */}
        <Card>
          <CardHeader
            actions={
              <Link
                to="/skills"
                className="inline-flex min-h-11 items-center text-xs text-brand transition-colors hover:text-brand-hover lg:min-h-0"
              >
                All skills
              </Link>
            }
          >
            <CardTitle>Needs attention</CardTitle>
            <CardDescription>Lowest mastery estimates with at least one piece of evidence.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-3">
            {mastery.isLoading ? (
              <Spinner label="Loading mastery" />
            ) : weakestSkills.length > 0 ? (
              weakestSkills.map((row) => {
                const band = masteryBand(row);
                return (
                  <div key={row.skillId} className="space-y-1.5">
                    <div className="flex items-center justify-between gap-3">
                      <Link
                        to={`/skills/${row.skillSlug}`}
                        className="inline-flex min-h-11 min-w-0 items-center truncate text-sm text-ice transition-colors hover:text-brand lg:min-h-0"
                      >
                        {row.skillName}
                      </Link>
                      <span
                        className={cn(
                          'shrink-0 rounded-sm border px-1.5 py-0.5 text-2xs',
                          MASTERY_BAND_BADGE_CLASSES[band],
                        )}
                      >
                        {MASTERY_BAND_LABELS[band]}
                      </span>
                    </div>
                    <ProgressBar
                      value={row.masteryProbability}
                      tone={band === 'weak' ? 'danger' : 'brand'}
                      size="sm"
                      label={`${formatPercent(row.masteryProbability)} mastery · ${row.evidenceCount} evidence`}
                      valueLabel={formatPercent(row.masteryProbability)}
                    />
                  </div>
                );
              })
            ) : (
              <p className="text-sm text-muted">No evidence recorded yet.</p>
            )}
          </CardContent>
        </Card>

        {/* Recent submissions */}
        <Card>
          <CardHeader
            actions={
              <Link
                to="/coding-lab"
                className="inline-flex min-h-11 items-center text-xs text-brand transition-colors hover:text-brand-hover lg:min-h-0"
              >
                Open lab
              </Link>
            }
          >
            <CardTitle>Recent submissions</CardTitle>
            <CardDescription>Latest practice attempts and their verdicts.</CardDescription>
          </CardHeader>
          <CardContent>
            {submissions.isLoading ? (
              <Spinner label="Loading submissions" />
            ) : submissions.data && submissions.data.items.length > 0 ? (
              <ul className="divide-y divide-line/70">
                {submissions.data.items.map((submission) => (
                  <li key={submission.id} className="flex items-center justify-between gap-3 py-2.5 first:pt-0 last:pb-0">
                    <div className="min-w-0">
                      <p className="truncate text-sm text-ice">{submission.questionTitle}</p>
                      <p className="text-2xs text-muted">
                        {submission.language.toUpperCase()} · {formatRelativeTime(submission.submittedAt)}
                      </p>
                    </div>
                    <Badge variant={submissionStatusVariant(submission.status)}>
                      {SUBMISSION_STATUS_LABELS[submission.status]}
                    </Badge>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="text-sm text-muted">No submissions yet.</p>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
