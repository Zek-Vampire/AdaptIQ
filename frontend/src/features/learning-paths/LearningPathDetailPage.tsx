import { ArrowLeft, ArrowRight, Check, Clock, Code2, Lock } from 'lucide-react';
import { Link, useParams } from 'react-router-dom';

import { DemoDataNotice } from '@/components/common/Feedback';
import { Badge } from '@/components/ui/Badge';
import { buttonStyles } from '@/components/ui/Button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/Card';
import { EmptyState, ErrorState, LoadingPanel, ProgressBar } from '@/components/ui/States';
import { PageHeader } from '@/components/ui/PageHeader';
import { useDocumentTitle } from '@/hooks/use-document-title';
import {
  formatEstimatedHours,
  PATH_COMPLETION_BADGE_VARIANTS,
  PATH_COMPLETION_LABELS,
  pathCompletionState,
} from '@/lib/learning-paths';
import { cn, formatPercent } from '@/lib/utils';
import { toApiError } from '@/services';
import { DIFFICULTY_LABELS } from '@/types/domain';
import type { LearningPathItem, LearningPathItemStatus } from '@/types/domain';

import { useLearningPath } from './useLearningPaths';
import { useSkills } from '../skills/useSkills';

const STATUS_LABEL: Record<LearningPathItemStatus, string> = {
  completed: 'Completed',
  in_progress: 'In progress',
  available: 'Available',
  locked: 'Locked',
};

function ItemMarker({ item }: { item: LearningPathItem }) {
  return (
    <span
      aria-hidden="true"
      className={cn(
        'mt-0.5 flex size-7 shrink-0 items-center justify-center rounded-full border font-mono text-2xs',
        item.status === 'completed'
          ? 'border-brand bg-brand text-void'
          : item.status === 'in_progress'
            ? 'border-brand-line bg-brand-soft text-brand'
            : item.status === 'locked'
              ? 'border-line bg-surface text-muted-dim'
              : 'border-line-strong bg-surface text-muted',
      )}
    >
      {item.status === 'completed' ? (
        <Check className="size-3.5" />
      ) : item.status === 'locked' ? (
        <Lock className="size-3" />
      ) : (
        String(item.position).padStart(2, '0')
      )}
    </span>
  );
}

export default function LearningPathDetailPage() {
  const { id } = useParams<{ id: string }>();
  useDocumentTitle('Learning Path');
  const path = useLearningPath(id);
  const skills = useSkills();

  if (path.isLoading) return <LoadingPanel label="Loading path" className="mt-2" />;

  if (path.isError) {
    return (
      <ErrorState
        className="mt-2"
        title="Path unavailable"
        message={toApiError(path.error).message}
        requestId={toApiError(path.error).requestId}
        onRetry={() => void path.refetch()}
      />
    );
  }

  if (!path.data) {
    return <EmptyState className="mt-2" title="Path not found" description="This learning path does not exist." />;
  }

  const current = path.data;
  const nextItem = current.items.find((item) => item.status === 'in_progress' || item.status === 'available');
  const completion = pathCompletionState(current.progress);
  const duration = formatEstimatedHours(current.estimatedHours);

  const skillNames = new Map((skills.data ?? []).map((skill) => [skill.id, skill.name]));
  const completedCount = current.items.filter((item) => item.status === 'completed').length;

  return (
    <div className="space-y-5">
      <div>
        <Link
          to="/learning-paths"
          className="inline-flex items-center gap-1.5 text-xs text-muted transition-colors hover:text-ice"
        >
          <ArrowLeft aria-hidden="true" className="size-3.5" />
          All learning paths
        </Link>
      </div>

      <PageHeader
        eyebrow={current.domain}
        title={current.title}
        description={current.description}
        actions={
          nextItem ? (
            <Link to={`/skills/${nextItem.skill.slug}`} className={buttonStyles('primary')}>
              <Code2 aria-hidden="true" className="size-4" />
              Continue with {nextItem.skill.name}
            </Link>
          ) : undefined
        }
      />

      <DemoDataNotice />

      <div className="grid gap-4 lg:grid-cols-[minmax(0,1fr)_18rem]">
        <Card>
          <CardHeader
            actions={
              <div className="flex flex-wrap gap-1.5">
                <Badge variant={PATH_COMPLETION_BADGE_VARIANTS[completion]}>
                  {PATH_COMPLETION_LABELS[completion]}
                </Badge>
                <Badge variant="outline">{DIFFICULTY_LABELS[current.difficultyLevel]}</Badge>
              </div>
            }
          >
            <CardTitle>Path contents</CardTitle>
            <CardDescription>
              {current.items.length} concepts in prerequisite order. Locked items depend on skills that are not secure
              yet.
            </CardDescription>
          </CardHeader>

          <CardContent>
            <ol className="space-y-2">
              {current.items.map((item) => {
                const locked = item.status === 'locked';
                const prerequisiteNames = item.skill.prerequisiteIds
                  .map((prerequisiteId) => skillNames.get(prerequisiteId))
                  .filter((name): name is string => Boolean(name));
                const requirement = prerequisiteNames.length > 0 ? prerequisiteNames.join(', ') : null;

                const content = (
                  <>
                    <ItemMarker item={item} />

                    <span className="min-w-0 flex-1">
                      <span className="flex flex-wrap items-center gap-2">
                        <span className={cn('text-sm font-medium', locked ? 'text-muted' : 'text-ice')}>
                          {item.skill.name}
                        </span>
                        {!item.isRequired ? <Badge variant="outline">Optional</Badge> : null}
                        <span className="text-2xs text-muted">{STATUS_LABEL[item.status]}</span>
                      </span>
                      <span className="mt-0.5 block line-clamp-1 text-xs text-muted">
                        {locked
                          ? requirement
                            ? `Requires ${requirement} to be secure first.`
                            : 'Requires its prerequisites to be secure first.'
                          : item.skill.description}
                      </span>
                    </span>

                    {locked ? (
                      <Lock aria-hidden="true" className="mt-1 size-3.5 shrink-0 text-muted-dim" />
                    ) : (
                      <ArrowRight aria-hidden="true" className="mt-1 size-3.5 shrink-0 text-muted" />
                    )}
                  </>
                );

                return (
                  <li key={item.id}>
                    {locked ? (
                      // Locked items are intentionally not links: navigating to
                      // the skill must not imply the prerequisite is satisfied.
                      <div
                        aria-disabled="true"
                        className="flex items-start gap-3 rounded-md border border-line/70 bg-surface-sunken/60 px-3 py-3"
                      >
                        {content}
                      </div>
                    ) : (
                      <Link
                        to={`/skills/${item.skill.slug}`}
                        className="flex items-start gap-3 rounded-md border border-line bg-surface-sunken px-3 py-3 transition-colors duration-150 hover:border-brand-line focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand focus-visible:ring-offset-2 focus-visible:ring-offset-void"
                      >
                        {content}
                      </Link>
                    )}
                  </li>
                );
              })}
            </ol>
          </CardContent>
        </Card>

        <div className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Progress</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <p className="font-mono text-3xl text-ice">{formatPercent(current.progress)}</p>
                <Badge variant={PATH_COMPLETION_BADGE_VARIANTS[completion]}>
                  {PATH_COMPLETION_LABELS[completion]}
                </Badge>
              </div>
              <ProgressBar value={current.progress} label="Path completion" />
              <p className="text-xs text-muted">
                {completedCount} of {current.items.length} concepts completed
                {current.items.length - completedCount > 0
                  ? ` · ${current.items.length - completedCount} remaining`
                  : ''}
                .
              </p>

              <dl className="grid grid-cols-2 gap-3 border-t border-line pt-3 text-xs">
                <div>
                  <dt className="text-muted">Concepts</dt>
                  <dd className="mt-0.5 font-mono text-ice">{current.items.length}</dd>
                </div>
                <div>
                  <dt className="text-muted">Estimated time</dt>
                  <dd className="mt-0.5 flex items-center gap-1.5 font-mono text-ice">
                    <Clock aria-hidden="true" className="size-3.5 text-muted" />
                    {duration ?? '—'}
                  </dd>
                </div>
              </dl>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>How progress is counted</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-xs text-muted">
                Completion is derived from demonstrated mastery on each skill, not from opening a page. A concept with
                thin evidence stays in progress deliberately, and an item stays locked until its prerequisites are
                secure.
              </p>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
