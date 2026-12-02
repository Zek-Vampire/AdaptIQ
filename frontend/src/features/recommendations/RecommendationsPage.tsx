import { Check, Sparkles, X } from 'lucide-react';
import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';

import { DemoDataNotice } from '@/components/common/Feedback';
import { Badge } from '@/components/ui/Badge';
import { Button, buttonStyles } from '@/components/ui/Button';
import { Card, CardContent } from '@/components/ui/Card';
import { EmptyState, ErrorState, Skeleton, Spinner } from '@/components/ui/States';
import { PageHeader } from '@/components/ui/PageHeader';
import { Tabs } from '@/components/ui/Tabs';
import { useDocumentTitle } from '@/hooks/use-document-title';
import { masteryBand, MASTERY_BAND_BADGE_CLASSES, MASTERY_BAND_LABELS } from '@/lib/mastery';
import { cn, formatPercent, formatRelativeTime } from '@/lib/utils';
import { toApiError } from '@/services';
import type { Recommendation, RecommendationReasonCode, RecommendationStatus } from '@/types/domain';
import { RECOMMENDATION_REASON_LABELS } from '@/types/domain';

import { useMastery } from '../skills/useSkills';

import { useRecommendationFeedback, useRecommendations } from './useRecommendations';

type CategoryId = 'continue' | 'strengthen' | 'review' | 'practice';

const CATEGORY_ORDER: CategoryId[] = ['continue', 'strengthen', 'review', 'practice'];

const CATEGORY_LABELS: Record<CategoryId, string> = {
  continue: 'Continue learning',
  strengthen: 'Strengthen weak skills',
  review: 'Review concepts',
  practice: 'Practice next',
};

/** Rules-based mapping of the backend's reason codes onto learner-facing groups. */
const CATEGORY_BY_REASON: Record<RecommendationReasonCode, CategoryId> = {
  next_in_path: 'continue',
  reinforce_weak_skill: 'strengthen',
  spaced_review: 'review',
  prerequisite_gap: 'review',
  unlock_dependent_skill: 'practice',
};

const STATUS_BADGE: Record<RecommendationStatus, { label: string; variant: 'brand' | 'neutral' | 'danger' | 'outline' }> =
  {
    pending: { label: 'Pending', variant: 'outline' },
    accepted: { label: 'Accepted', variant: 'brand' },
    dismissed: { label: 'Dismissed', variant: 'neutral' },
    completed: { label: 'Completed', variant: 'brand' },
  };

export default function RecommendationsPage() {
  useDocumentTitle('Recommendations');
  const recommendations = useRecommendations();
  const mastery = useMastery();
  const feedback = useRecommendationFeedback();
  const [actionError, setActionError] = useState<string | null>(null);
  const [announcement, setAnnouncement] = useState('');

  const masteryBySkill = useMemo(
    () => new Map((mastery.data ?? []).map((row) => [row.skillId, row])),
    [mastery.data],
  );

  const all = recommendations.data ?? [];
  const byStatus = (status: RecommendationStatus) => all.filter((item) => item.status === status);
  const pending = byStatus('pending');

  const groupedPending = CATEGORY_ORDER.map((category) => ({
    category,
    items: pending.filter((item) => CATEGORY_BY_REASON[item.reasonCode] === category),
  })).filter((group) => group.items.length > 0);

  const act = (item: Recommendation, status: 'accepted' | 'dismissed' | 'completed') => {
    setActionError(null);
    feedback.mutate(
      { id: item.id, feedback: status },
      {
        onSuccess: () => setAnnouncement(`Recommendation for ${item.skillName} marked ${status}.`),
        onError: (error) => setActionError(toApiError(error).message),
      },
    );
  };

  const renderCard = (item: Recommendation) => {
    const badge = STATUS_BADGE[item.status];
    const busy = feedback.isPending && feedback.variables?.id === item.id;
    const category = CATEGORY_BY_REASON[item.reasonCode];
    const masteryRow = masteryBySkill.get(item.skillId);
    const band = masteryRow ? masteryBand(masteryRow) : 'not_started';
    const hasEvidence = (masteryRow?.evidenceCount ?? 0) > 0;

    return (
      <Card key={item.id}>
        <CardContent className="space-y-3">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <Link
                  to={`/skills/${item.skillSlug}`}
                  className="inline-flex min-h-11 items-center text-md font-semibold text-ice transition-colors hover:text-brand lg:min-h-0"
                >
                  {item.skillName}
                </Link>
                <Badge variant="outline">{CATEGORY_LABELS[category]}</Badge>
                <Badge variant="brand">{RECOMMENDATION_REASON_LABELS[item.reasonCode]}</Badge>
                <Badge variant={badge.variant}>{badge.label}</Badge>
              </div>

              <div className="mt-2 flex flex-wrap items-center gap-2 text-xs text-muted">
                <span
                  className={cn('rounded-sm border px-1.5 py-0.5 text-2xs', MASTERY_BAND_BADGE_CLASSES[band])}
                >
                  Mastery: {MASTERY_BAND_LABELS[band]}
                </span>
                {hasEvidence && masteryRow ? (
                  <span className="font-mono text-2xs">{formatPercent(masteryRow.masteryProbability)}</span>
                ) : (
                  <span className="text-2xs">No evidence recorded yet</span>
                )}
                {mastery.isError ? <span className="text-2xs">Mastery state unavailable</span> : null}
              </div>

              <p className="mt-2 text-sm text-muted">{item.reasonText}</p>
            </div>

            <div className="shrink-0 text-left sm:text-right">
              <p className="text-2xs uppercase tracking-[0.08em] text-muted">Priority</p>
              <p className="font-mono text-md text-ice">{formatPercent(item.score)}</p>
              <p className="mt-0.5 text-2xs text-muted-dim">ranking value</p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2 border-t border-line/70 pt-3">
            {item.status === 'pending' ? (
              <>
                <Button
                  size="sm"
                  onClick={() => act(item, 'accepted')}
                  loading={busy}
                  disabled={feedback.isPending && !busy}
                  className="min-h-11"
                  leadingIcon={<Check className="size-3.5" />}
                >
                  Accept
                </Button>
                <Button
                  size="sm"
                  variant="secondary"
                  onClick={() => act(item, 'dismissed')}
                  disabled={feedback.isPending}
                  className="min-h-11"
                  leadingIcon={<X className="size-3.5" />}
                >
                  Dismiss
                </Button>
              </>
            ) : null}

            {item.status === 'accepted' ? (
              <Button
                size="sm"
                variant="secondary"
                onClick={() => act(item, 'completed')}
                loading={busy}
                disabled={feedback.isPending && !busy}
                className="min-h-11"
              >
                Mark completed
              </Button>
            ) : null}

            <Link to={`/skills/${item.skillSlug}`} className={buttonStyles('ghost', 'sm')}>
              View skill
            </Link>

            {item.questionId ? (
              <Link
                to={`/coding-lab?question=${encodeURIComponent(item.questionId)}`}
                className={buttonStyles('ghost', 'sm')}
              >
                Open question
              </Link>
            ) : null}

            {category === 'continue' ? (
              <Link to="/learning-paths" className={buttonStyles('ghost', 'sm')}>
                Learning paths
              </Link>
            ) : null}

            <span className="ml-auto text-2xs text-muted">{formatRelativeTime(item.createdAt)}</span>
          </div>
        </CardContent>
      </Card>
    );
  };

  const flatList = (items: Recommendation[], emptyTitle: string, emptyBody: string) => {
    if (recommendations.isLoading) {
      return (
        <div className="space-y-3">
          {Array.from({ length: 2 }).map((_, index) => (
            <Skeleton key={index} className="h-40 w-full" />
          ))}
        </div>
      );
    }

    if (items.length === 0) {
      return <EmptyState title={emptyTitle} description={emptyBody} icon={<Sparkles className="size-5" />} />;
    }

    return <ul className="space-y-3">{items.map((item) => <li key={item.id}>{renderCard(item)}</li>)}</ul>;
  };

  const pendingContent = () => {
    if (recommendations.isLoading) {
      return (
        <div className="space-y-3">
          {Array.from({ length: 2 }).map((_, index) => (
            <Skeleton key={index} className="h-40 w-full" />
          ))}
        </div>
      );
    }

    if (pending.length === 0) {
      return (
        <EmptyState
          title="Nothing waiting"
          description="There are no pending recommendations. Practise a skill or complete a path item to generate the next one."
          icon={<Sparkles className="size-5" />}
        />
      );
    }

    return (
      <div className="space-y-5">
        {groupedPending.map((group) => (
          <section key={group.category} aria-labelledby={`recommendation-group-${group.category}`}>
            <div className="mb-2 flex items-center gap-2">
              <h2 id={`recommendation-group-${group.category}`} className="text-sm font-semibold text-ice">
                {CATEGORY_LABELS[group.category]}
              </h2>
              <span className="rounded-sm border border-line-strong bg-surface-raised px-1.5 text-2xs text-muted">
                {group.items.length}
              </span>
            </div>
            <ul className="space-y-3">
              {group.items.map((item) => (
                <li key={item.id}>{renderCard(item)}</li>
              ))}
            </ul>
          </section>
        ))}
      </div>
    );
  };

  return (
    <div className="space-y-5">
      <PageHeader
        eyebrow="Guidance"
        title="Recommendations"
        description="Each suggestion names the concept, states its reason, and shows the score used to rank it. You can accept, dismiss, or complete it — the learner stays in control."
      />

      <DemoDataNotice />

      {recommendations.isError ? (
        <ErrorState
          message={toApiError(recommendations.error).message}
          requestId={toApiError(recommendations.error).requestId}
          onRetry={() => void recommendations.refetch()}
        />
      ) : null}

      {actionError ? (
        <p role="alert" className="rounded-md border border-danger-line bg-danger-soft px-3 py-2 text-xs text-danger-text">
          {actionError}
        </p>
      ) : null}

      <p role="status" className="sr-only">
        {announcement}
      </p>

      {recommendations.isLoading ? (
        <Spinner label="Loading recommendations" />
      ) : (
        <Tabs
          label="Recommendation status"
          items={[
            {
              id: 'pending',
              label: 'Pending',
              badge: String(pending.length),
              content: pendingContent(),
            },
            {
              id: 'accepted',
              label: 'Accepted',
              badge: String(byStatus('accepted').length),
              content: flatList(byStatus('accepted'), 'No accepted items', 'Recommendations you accept appear here.'),
            },
            {
              id: 'dismissed',
              label: 'Dismissed',
              badge: String(byStatus('dismissed').length),
              content: flatList(
                byStatus('dismissed'),
                'No dismissed items',
                'Dismissed suggestions appear here and stay revisitable.',
              ),
            },
            {
              id: 'completed',
              label: 'Completed',
              badge: String(byStatus('completed').length),
              content: flatList(byStatus('completed'), 'No completed items', 'Completed suggestions appear here.'),
            },
          ]}
        />
      )}

      <Card>
        <CardContent>
          <p className="text-xs text-muted">
            Recommendations currently come from transparent rules over mastery, prerequisites, difficulty, and history —
            not a trained model. A prerequisite-invalid suggestion is never shown: the backend validates it against the
            skill graph.
          </p>
        </CardContent>
      </Card>
    </div>
  );
}
