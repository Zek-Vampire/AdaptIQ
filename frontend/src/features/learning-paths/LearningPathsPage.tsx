import { ArrowRight, BookOpen, Clock } from 'lucide-react';
import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';

import { DemoDataNotice } from '@/components/common/Feedback';
import { Badge } from '@/components/ui/Badge';
import { Button, buttonStyles } from '@/components/ui/Button';
import { Card, CardContent } from '@/components/ui/Card';
import { EmptyState, ErrorState, ProgressBar, SkeletonCard } from '@/components/ui/States';
import { PageHeader } from '@/components/ui/PageHeader';
import { Select } from '@/components/ui/Select';
import { useDocumentTitle } from '@/hooks/use-document-title';
import {
  formatEstimatedHours,
  PATH_COMPLETION_BADGE_VARIANTS,
  PATH_COMPLETION_LABELS,
  pathCompletionState,
} from '@/lib/learning-paths';
import type { PathCompletionState } from '@/lib/learning-paths';
import { formatPercent } from '@/lib/utils';
import { toApiError } from '@/services';
import { DIFFICULTY_LABELS } from '@/types/domain';

import { useLearningPaths } from './useLearningPaths';

const COMPLETION_OPTIONS = [
  { value: 'all', label: 'All statuses' },
  { value: 'not_started', label: PATH_COMPLETION_LABELS.not_started },
  { value: 'in_progress', label: PATH_COMPLETION_LABELS.in_progress },
  { value: 'completed', label: PATH_COMPLETION_LABELS.completed },
];

export default function LearningPathsPage() {
  useDocumentTitle('Learning Paths');
  const paths = useLearningPaths();

  const [completion, setCompletion] = useState<'all' | PathCompletionState>('all');
  const [domain, setDomain] = useState('all');

  const domains = useMemo(() => {
    const values = new Set((paths.data ?? []).map((path) => path.domain));
    return [{ value: 'all', label: 'All categories' }, ...[...values].sort().map((value) => ({ value, label: value }))];
  }, [paths.data]);

  const visiblePaths = useMemo(
    () =>
      (paths.data ?? [])
        .filter((path) => (completion === 'all' ? true : pathCompletionState(path.progress) === completion))
        .filter((path) => (domain === 'all' ? true : path.domain === domain)),
    [paths.data, completion, domain],
  );

  const hasFilters = completion !== 'all' || domain !== 'all';

  const clearFilters = () => {
    setCompletion('all');
    setDomain('all');
  };

  return (
    <div className="space-y-5">
      <PageHeader
        eyebrow="Curriculum"
        title="Learning paths"
        description="Ordered sequences of concepts. Each path follows the prerequisite graph, so nothing appears before it can be understood."
        actions={
          <Link to="/skill-graph" className={buttonStyles('secondary')}>
            Inspect prerequisites
          </Link>
        }
      />

      <DemoDataNotice />

      {paths.isError ? (
        <ErrorState
          message={toApiError(paths.error).message}
          requestId={toApiError(paths.error).requestId}
          onRetry={() => void paths.refetch()}
        />
      ) : null}

      <Card>
        <CardContent className="grid gap-3 md:grid-cols-2">
          <Select
            label="Completion status"
            value={completion}
            onChange={(event) => setCompletion(event.target.value as 'all' | PathCompletionState)}
            options={COMPLETION_OPTIONS}
          />
          <Select
            label="Learning category"
            value={domain}
            onChange={(event) => setDomain(event.target.value)}
            options={domains}
          />
        </CardContent>
      </Card>

      <div className="flex items-center justify-between gap-3">
        <p className="text-xs text-muted" role="status">
          {paths.isLoading
            ? 'Loading paths…'
            : `${visiblePaths.length} of ${paths.data?.length ?? 0} path${(paths.data?.length ?? 0) === 1 ? '' : 's'}`}
        </p>
        {hasFilters ? (
          <Button variant="ghost" size="sm" onClick={clearFilters}>
            Clear filters
          </Button>
        ) : null}
      </div>

      {paths.isLoading ? (
        <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-3">
          {Array.from({ length: 3 }).map((_, index) => (
            <SkeletonCard key={index} />
          ))}
        </div>
      ) : visiblePaths.length === 0 ? (
        <EmptyState
          title="No paths match these filters"
          description="Try a different completion status or learning category."
          action={
            <Button variant="secondary" size="sm" onClick={clearFilters}>
              Reset filters
            </Button>
          }
        />
      ) : (
        <ul className="grid gap-3 md:grid-cols-2 xl:grid-cols-3">
          {visiblePaths.map((path) => {
            const state = pathCompletionState(path.progress);
            const duration = formatEstimatedHours(path.estimatedHours);

            return (
              <li key={path.id}>
                <Link
                  to={`/learning-paths/${path.id}`}
                  className="group flex h-full flex-col rounded-lg border border-line bg-surface transition-colors duration-150 hover:border-line-strong focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand focus-visible:ring-offset-2 focus-visible:ring-offset-void"
                >
                  <div className="flex items-start justify-between gap-3 border-b border-line/70 px-4 py-3.5">
                    <span className="flex size-8 items-center justify-center rounded-md border border-brand-line bg-brand-soft text-brand">
                      <BookOpen aria-hidden="true" className="size-4" />
                    </span>
                    <div className="flex flex-wrap justify-end gap-1.5">
                      <Badge variant={PATH_COMPLETION_BADGE_VARIANTS[state]}>{PATH_COMPLETION_LABELS[state]}</Badge>
                      <Badge variant="outline">{DIFFICULTY_LABELS[path.difficultyLevel]}</Badge>
                    </div>
                  </div>

                  <div className="flex flex-1 flex-col px-4 py-4">
                    <h2 className="text-md font-semibold text-ice group-hover:text-brand">{path.title}</h2>
                    <p className="mt-1 text-2xs uppercase tracking-[0.08em] text-muted">{path.domain}</p>
                    <p className="mt-2 line-clamp-3 flex-1 text-sm text-muted">{path.description}</p>

                    <dl className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-muted">
                      <div className="flex items-center gap-1.5">
                        <BookOpen aria-hidden="true" className="size-3.5" />
                        <dt className="sr-only">Concepts</dt>
                        <dd>{path.skillCount} concepts</dd>
                      </div>
                      {duration ? (
                        <div className="flex items-center gap-1.5">
                          <Clock aria-hidden="true" className="size-3.5" />
                          <dt className="sr-only">Estimated duration</dt>
                          <dd>{duration} estimated</dd>
                        </div>
                      ) : null}
                    </dl>

                    <div className="mt-4 space-y-2">
                      <ProgressBar
                        value={path.progress}
                        size="sm"
                        tone={state === 'not_started' ? 'neutral' : 'brand'}
                        label={`${path.skillCount} skills`}
                        valueLabel={formatPercent(path.progress)}
                      />
                      <span className="inline-flex items-center gap-1 text-xs text-brand">
                        {state === 'completed' ? 'Review path' : state === 'in_progress' ? 'Continue path' : 'Start path'}
                        <ArrowRight aria-hidden="true" className="size-3.5" />
                      </span>
                    </div>
                  </div>
                </Link>
              </li>
            );
          })}
        </ul>
      )}

      <Card>
        <CardContent className="flex flex-col gap-2 md:flex-row md:items-center md:justify-between">
          <div>
            <p className="text-sm font-medium text-ice">Progress follows evidence, not page visits.</p>
            <p className="mt-0.5 text-xs text-muted">
              A path item is only marked complete when the backend records enough learning evidence for its skill.
            </p>
          </div>
          <Link to="/coding-lab" className={buttonStyles('primary', 'sm')}>
            Practice now
          </Link>
        </CardContent>
      </Card>
    </div>
  );
}
