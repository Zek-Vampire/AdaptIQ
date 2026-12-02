import { useQuery } from '@tanstack/react-query';
import { Check, Clock, Target, TrendingUp } from 'lucide-react';
import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';

import { AcceptanceTrendChart } from '@/components/charts/AcceptanceTrendChart';
import { LearningTimeChart } from '@/components/charts/LearningTimeChart';
import { MasteryTrendChart } from '@/components/charts/MasteryTrendChart';
import { PracticeActivityChart } from '@/components/charts/PracticeActivityChart';
import { WeaknessDistributionChart } from '@/components/charts/WeaknessDistributionChart';
import { DemoDataNotice } from '@/components/common/Feedback';
import { Badge } from '@/components/ui/Badge';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/Card';
import { EmptyState, ErrorState, ProgressBar, Skeleton, SkeletonCard } from '@/components/ui/States';
import { PageHeader } from '@/components/ui/PageHeader';
import { StatCard } from '@/components/ui/StatCard';
import { TBody, Table, Td, Th, THead, Tr } from '@/components/ui/Table';
import { Tabs } from '@/components/ui/Tabs';
import { useDocumentTitle } from '@/hooks/use-document-title';
import { confidenceLabel, masteryBand, MASTERY_BAND_BADGE_CLASSES, MASTERY_BAND_LABELS } from '@/lib/mastery';
import { queryKeys } from '@/lib/query-keys';
import { submissionStatusVariant } from '@/lib/submission-status';
import { cn, formatDateTime, formatNumber, formatPercent } from '@/lib/utils';
import { api, toApiError } from '@/services';
import type { SkillMastery } from '@/types/domain';
import { SUBMISSION_STATUS_LABELS } from '@/types/domain';

import { useAnalyticsSummary } from './useAnalytics';

const RANGE_OPTIONS = [
  { id: '7d', label: '7 days', days: 7 },
  { id: '30d', label: '30 days', days: 30 },
  { id: '90d', label: '90 days', days: 90 },
] as const;

type RangeId = (typeof RANGE_OPTIONS)[number]['id'];

function SkillBreakdownTable({ rows }: { rows: SkillMastery[] }) {
  if (rows.length === 0) {
    return <p className="px-3 py-6 text-sm text-muted">No mastery records yet.</p>;
  }

  return (
    <Table>
      <THead>
        <tr>
          <Th>Skill</Th>
          <Th>State</Th>
          <Th className="text-right">Mastery</Th>
          <Th className="text-right">Confidence</Th>
          <Th className="text-right">Evidence</Th>
        </tr>
      </THead>
      <TBody>
        {rows.map((row) => {
          const band = masteryBand(row);
          return (
            <Tr key={row.skillId}>
              <Td>
                <Link to={`/skills/${row.skillSlug}`} className="text-sm text-ice transition-colors hover:text-brand">
                  {row.skillName}
                </Link>
                <p className="text-2xs text-muted">{row.category}</p>
              </Td>
              <Td>
                <span className={cn('rounded-sm border px-1.5 py-0.5 text-2xs', MASTERY_BAND_BADGE_CLASSES[band])}>
                  {MASTERY_BAND_LABELS[band]}
                </span>
              </Td>
              <Td className="text-right font-mono text-xs">{formatPercent(row.masteryProbability)}</Td>
              <Td className="text-right font-mono text-xs text-muted">
                {formatPercent(row.confidence)}
                <span className="ml-1 font-sans text-2xs">({confidenceLabel(row.confidence)})</span>
              </Td>
              <Td className="text-right font-mono text-xs text-muted">{row.evidenceCount}</Td>
            </Tr>
          );
        })}
      </TBody>
    </Table>
  );
}

function SkillBreakdownCards({ rows }: { rows: SkillMastery[] }) {
  if (rows.length === 0) {
    return <p className="text-sm text-muted">No mastery records yet.</p>;
  }

  return (
    <ul className="space-y-2">
      {rows.map((row) => {
        const band = masteryBand(row);
        return (
          <li key={row.skillId} className="rounded-md border border-line bg-surface-sunken p-3">
            <div className="flex items-start justify-between gap-3">
              <Link
                to={`/skills/${row.skillSlug}`}
                className="inline-flex min-h-11 min-w-0 items-center text-sm font-medium text-ice lg:min-h-0"
              >
                {row.skillName}
              </Link>
              <span
                className={cn('shrink-0 rounded-sm border px-1.5 py-0.5 text-2xs', MASTERY_BAND_BADGE_CLASSES[band])}
              >
                {MASTERY_BAND_LABELS[band]}
              </span>
            </div>
            <div className="mt-2">
              <ProgressBar
                value={row.masteryProbability}
                size="sm"
                tone={band === 'weak' ? 'danger' : 'brand'}
                valueLabel={formatPercent(row.masteryProbability)}
                label={`${row.evidenceCount} evidence · ${confidenceLabel(row.confidence)} confidence`}
              />
            </div>
          </li>
        );
      })}
    </ul>
  );
}

export default function AnalyticsPage() {
  useDocumentTitle('Analytics');
  const analytics = useAnalyticsSummary();
  const [range, setRange] = useState<RangeId>('30d');

  const history = useQuery({
    queryKey: [...queryKeys.submissions.list, 'analytics-history'],
    queryFn: () => api.submissions.list({ pageSize: 25 }),
  });

  const summary = analytics.data;
  const rangeDays = RANGE_OPTIONS.find((option) => option.id === range)?.days ?? 30;

  // The summary endpoint does not accept a range, so this is a clearly labelled
  // client-side window over the returned practice series.
  const practiceSeries = useMemo(
    () => (summary ? summary.practiceActivity.slice(-rangeDays) : []),
    [summary, rangeDays],
  );

  const practiceTotals = practiceSeries.reduce(
    (totals, point) => ({ submissions: totals.submissions + point.submissions, passed: totals.passed + point.passed }),
    { submissions: 0, passed: 0 },
  );
  const accuracy = practiceTotals.submissions > 0 ? practiceTotals.passed / practiceTotals.submissions : null;

  const historyCutoff = Date.now() - rangeDays * 24 * 60 * 60 * 1000;
  const historyItems = (history.data?.items ?? []).filter(
    (submission) => new Date(submission.submittedAt).getTime() >= historyCutoff,
  );

  const sortedRows = useMemo(
    () => [...(summary?.skillBreakdown ?? [])].sort((a, b) => b.masteryProbability - a.masteryProbability),
    [summary?.skillBreakdown],
  );

  const weakest = useMemo(
    () =>
      [...(summary?.skillBreakdown ?? [])]
        .filter((row) => row.evidenceCount > 0)
        .sort((a, b) => a.masteryProbability - b.masteryProbability)
        .slice(0, 6),
    [summary?.skillBreakdown],
  );

  return (
    <div className="space-y-5">
      <PageHeader
        eyebrow="Insight"
        title="Analytics"
        description="How your mastery is changing, how consistently you practise, and where the evidence is thinnest."
      />

      <DemoDataNotice />

      {analytics.isError ? (
        <ErrorState
          message={toApiError(analytics.error).message}
          requestId={toApiError(analytics.error).requestId}
          onRetry={() => void analytics.refetch()}
        />
      ) : null}

      <div className="flex flex-col gap-3 lg:flex-row lg:items-start lg:justify-between">
        <div
          role="group"
          aria-label="Date range"
          className="inline-flex w-fit shrink-0 gap-1 rounded-md border border-line bg-surface p-1"
        >
          {RANGE_OPTIONS.map((option) => (
            <button
              key={option.id}
              type="button"
              aria-pressed={range === option.id}
              onClick={() => setRange(option.id)}
              className={cn(
                'min-h-11 rounded-sm px-4 text-sm font-medium transition-colors duration-150',
                'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand focus-visible:ring-offset-2 focus-visible:ring-offset-void',
                range === option.id ? 'bg-surface-raised text-ice' : 'text-muted hover:text-ice',
              )}
            >
              {option.label}
            </button>
          ))}
        </div>
        <p className="max-w-2xl text-xs text-muted">
          Range filters the returned practice series, accuracy and activity history. The API currently returns 12
          practice days and 8 weekly points, so 30 and 90 days show everything available; mastery and study-time charts
          keep the full returned window.
        </p>
      </div>

      <section aria-label="Summary metrics" className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        {analytics.isLoading ? (
          Array.from({ length: 4 }).map((_, index) => <SkeletonCard key={index} />)
        ) : summary ? (
          <>
            <StatCard
              label="Skills mastered"
              value={`${summary.totals.skillsMastered}/${summary.totals.skillsTracked}`}
              note="Above the mastery threshold"
              icon={<Target className="size-3.5" />}
              accent="brand"
            />
            <StatCard
              label="Accuracy"
              value={accuracy === null ? '—' : formatPercent(accuracy)}
              note={`Passed submissions · ${range}`}
              icon={<Check className="size-3.5" />}
            />
            <StatCard
              label="Submissions"
              value={formatNumber(practiceTotals.submissions)}
              note={`In the returned series · ${range}`}
              icon={<TrendingUp className="size-3.5" />}
            />
            <StatCard
              label="Learning time"
              value={`${Math.round(summary.totals.studyMinutes / 60)}h`}
              note={`${formatNumber(summary.totals.studyMinutes)} minutes recorded`}
              icon={<Clock className="size-3.5" />}
            />
          </>
        ) : null}
      </section>

      <div className="grid gap-4 xl:grid-cols-2">
        <Card>
          <CardHeader
            actions={
              summary ? (
                <div className="flex flex-wrap gap-1.5">
                  <Badge variant="outline">8-week window</Badge>
                  <Badge variant="outline">Goal {formatPercent(summary.masteryGoal)}</Badge>
                </div>
              ) : null
            }
          >
            <CardTitle>Mastery trend</CardTitle>
            <CardDescription>Skill-weighted mastery over the returned weekly points, with confidence.</CardDescription>
          </CardHeader>
          <CardContent>
            {analytics.isLoading ? (
              <Skeleton className="h-64 w-full" />
            ) : summary ? (
              <MasteryTrendChart data={summary.masteryTrend} />
            ) : null}
          </CardContent>
        </Card>

        <Card>
          <CardHeader actions={<Badge variant="outline">Last {practiceSeries.length} practice days</Badge>}>
            <CardTitle>Practice activity</CardTitle>
            <CardDescription>Submissions per day, split by passing attempts.</CardDescription>
          </CardHeader>
          <CardContent>
            {analytics.isLoading ? (
              <Skeleton className="h-56 w-full" />
            ) : summary ? (
              <PracticeActivityChart data={practiceSeries} />
            ) : null}
          </CardContent>
        </Card>

        <Card>
          <CardHeader actions={<Badge variant="outline">Pass rate</Badge>}>
            <CardTitle>Accuracy trend</CardTitle>
            <CardDescription>
              Share of submissions that passed, per practice day. Days with no attempts are omitted.
            </CardDescription>
          </CardHeader>
          <CardContent>
            {analytics.isLoading ? (
              <Skeleton className="h-56 w-full" />
            ) : summary ? (
              <AcceptanceTrendChart data={practiceSeries} />
            ) : null}
          </CardContent>
        </Card>

        <Card>
          <CardHeader actions={<Badge variant="outline">Weekly</Badge>}>
            <CardTitle>Learning time</CardTitle>
            <CardDescription>Recorded study minutes per week, from practice activity.</CardDescription>
          </CardHeader>
          <CardContent>
            {analytics.isLoading ? (
              <Skeleton className="h-56 w-full" />
            ) : summary ? (
              <LearningTimeChart data={summary.learningTime} />
            ) : null}
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader
          actions={
            <Link
              to="/coding-lab"
              className="inline-flex min-h-11 items-center text-xs text-brand transition-colors hover:text-brand-hover lg:min-h-0"
            >
              Open Coding Lab
            </Link>
          }
        >
          <CardTitle>Learning activity history</CardTitle>
          <CardDescription>
            Submitted attempts in the selected range, newest first. A run preview is never recorded here.
          </CardDescription>
        </CardHeader>
        <CardContent>
          {history.isLoading ? (
            <div className="space-y-2">
              {Array.from({ length: 4 }).map((_, index) => (
                <Skeleton key={index} className="h-12 w-full" />
              ))}
            </div>
          ) : history.isError ? (
            <p className="text-sm text-muted">
              Submission history could not be loaded. {toApiError(history.error).message}
            </p>
          ) : historyItems.length === 0 ? (
            <EmptyState
              title="No activity in this range"
              description="Submitted attempts appear here once you practise. Try a wider range, or open the Coding Lab."
              action={
                range !== '90d' ? (
                  <button
                    type="button"
                    onClick={() => setRange('90d')}
                    className="rounded-md border border-line-strong bg-surface px-3 py-2 text-xs text-ice transition-colors hover:border-brand-line"
                  >
                    Show 90 days
                  </button>
                ) : undefined
              }
            />
          ) : (
            <ul className="divide-y divide-line/70">
              {historyItems.map((submission) => (
                <li
                  key={submission.id}
                  className="flex flex-wrap items-start justify-between gap-3 py-2.5 first:pt-0 last:pb-0"
                >
                  <div className="min-w-0">
                    <Link
                      to={`/coding-lab?question=${encodeURIComponent(submission.questionId)}`}
                      className="truncate text-sm text-ice transition-colors hover:text-brand"
                    >
                      {submission.questionTitle}
                    </Link>
                    <p className="mt-0.5 text-2xs text-muted">
                      {submission.language.toUpperCase()} · {formatDateTime(submission.submittedAt)}
                      {typeof submission.executionTimeMs === 'number' ? ` · ${submission.executionTimeMs} ms` : ''}
                    </p>
                  </div>
                  <Badge variant={submissionStatusVariant(submission.status)}>
                    {SUBMISSION_STATUS_LABELS[submission.status]}
                  </Badge>
                </li>
              ))}
            </ul>
          )}
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Weakness distribution</CardTitle>
          <CardDescription>
            Average mastery per category, lowest first — a view of existing estimates, not a separate prediction.
          </CardDescription>
        </CardHeader>
        <CardContent>
          {analytics.isLoading ? (
            <Skeleton className="h-64 w-full" />
          ) : summary ? (
            <WeaknessDistributionChart rows={summary.skillBreakdown} height={260} />
          ) : null}
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Mastery breakdown</CardTitle>
          <CardDescription>
            Estimates are model output; confidence and evidence are shown so a low-evidence value is not read as fact.
          </CardDescription>
        </CardHeader>
        <CardContent>
          {analytics.isLoading ? (
            <Skeleton className="h-48 w-full" />
          ) : (
            <Tabs
              label="Mastery breakdown views"
              items={[
                {
                  id: 'weakest',
                  label: 'Needs attention',
                  badge: String(weakest.length),
                  content: (
                    <>
                      <div className="hidden md:block">
                        <SkillBreakdownTable rows={weakest} />
                      </div>
                      <div className="md:hidden">
                        <SkillBreakdownCards rows={weakest} />
                      </div>
                    </>
                  ),
                },
                {
                  id: 'all',
                  label: 'All skills',
                  badge: String(sortedRows.length),
                  content: (
                    <>
                      <div className="hidden md:block">
                        <SkillBreakdownTable rows={sortedRows} />
                      </div>
                      <div className="md:hidden">
                        <SkillBreakdownCards rows={sortedRows} />
                      </div>
                    </>
                  ),
                },
              ]}
            />
          )}
        </CardContent>
      </Card>
    </div>
  );
}
