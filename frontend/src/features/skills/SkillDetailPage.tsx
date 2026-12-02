import { useQuery } from '@tanstack/react-query';
import { ArrowLeft, ArrowRight, Code2, Info } from 'lucide-react';
import { Link, useParams } from 'react-router-dom';

import { DemoDataNotice } from '@/components/common/Feedback';
import { Badge } from '@/components/ui/Badge';
import { buttonStyles } from '@/components/ui/Button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/Card';
import { EmptyState, ErrorState, LoadingPanel, ProgressBar } from '@/components/ui/States';
import { MasteryBadge } from '@/components/ui/MasteryBadge';
import { PageHeader } from '@/components/ui/PageHeader';
import { TextLink } from '@/components/ui/TextLink';
import { useDocumentTitle } from '@/hooks/use-document-title';
import { confidenceLabel, masteryBand, masteryCaveat } from '@/lib/mastery';
import { queryKeys } from '@/lib/query-keys';
import { formatPercent, formatRelativeTime } from '@/lib/utils';
import { api, toApiError } from '@/services';
import { DIFFICULTY_LABELS } from '@/types/domain';

import { useMastery, useSkill, useSkills } from './useSkills';

export default function SkillDetailPage() {
  const { id } = useParams<{ id: string }>();

  const skill = useSkill(id);
  const skillError = skill.isError ? toApiError(skill.error) : null;
  // The loaded skill names the tab; the fallbacks describe the state while it
  // is loading, missing, or unavailable, so the title is never left blank.
  useDocumentTitle(
    skill.data?.name ?? (skillError ? (skillError.status === 404 ? 'Skill not found' : 'Skill unavailable') : 'Skill'),
  );
  const allSkills = useSkills();
  const mastery = useMastery();

  // The route param is a slug, while question filters use the skill id. Resolve
  // the loaded skill first so the request is keyed by the canonical identifier.
  const skillId = skill.data?.id;
  const questions = useQuery({
    queryKey: queryKeys.questions.list({ skillId: skillId ?? '' }),
    queryFn: () => api.questions.list({ skillId: skillId as string, pageSize: 6 }),
    enabled: Boolean(skillId),
  });

  if (skill.isLoading) {
    return <LoadingPanel label="Loading skill" className="mt-2" />;
  }

  if (skillError) {
    // A 404 cannot resolve on a retry: the slug does not exist. Point at the
    // catalogue instead. Transient failures keep their retry action.
    if (skillError.status === 404) {
      return (
        <EmptyState
          className="mt-2"
          title="Skill not found"
          description={`No skill matches “${id}”. It may have been renamed or removed from the catalogue.`}
          action={<Link to="/skills" className={buttonStyles('secondary', 'sm')}>Browse all skills</Link>}
        />
      );
    }

    return (
      <ErrorState
        className="mt-2"
        title="Skill unavailable"
        message={skillError.message}
        requestId={skillError.requestId}
        onRetry={() => void skill.refetch()}
      />
    );
  }

  if (!skill.data) {
    return (
      <EmptyState
        className="mt-2"
        title="Skill not found"
        description="This skill is not in the catalogue."
        action={<Link to="/skills" className={buttonStyles('secondary', 'sm')}>Browse all skills</Link>}
      />
    );
  }

  const current = skill.data;
  const masteryRow = (mastery.data ?? []).find((row) => row.skillId === current.id);
  const band = masteryRow ? masteryBand(masteryRow) : 'not_started';
  const prerequisites = (allSkills.data ?? []).filter((candidate) => current.prerequisiteIds.includes(candidate.id));
  const dependents = (allSkills.data ?? []).filter((candidate) => candidate.prerequisiteIds.includes(current.id));

  return (
    <div className="space-y-5">
      <div>
        <TextLink
          to="/skills"
          tone="muted"
          leadingIcon={<ArrowLeft aria-hidden="true" className="size-3.5" />}
        >
          Skill catalogue
        </TextLink>
      </div>

      <PageHeader
        eyebrow={current.category}
        title={current.name}
        description={current.description}
        actions={
          <Link to={`/coding-lab?skill=${encodeURIComponent(current.id)}`} className={buttonStyles('primary')}>
            <Code2 aria-hidden="true" className="size-4" />
            Practise this skill
          </Link>
        }
      />

      <DemoDataNotice />

      <div className="grid gap-4 lg:grid-cols-[minmax(0,1.4fr)_minmax(0,1fr)]">
        {/* Mastery */}
        <Card>
          <CardHeader
            actions={
              <MasteryBadge band={band} size="md" />
            }
          >
            <CardTitle>Mastery estimate</CardTitle>
            <CardDescription>
              Produced by the knowledge-tracing model from your submission evidence. Confidence is separate from the
              estimate itself.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-5">
            {masteryRow ? (
              <>
                <div className="flex flex-wrap items-end gap-x-8 gap-y-4">
                  <div>
                    <p className="text-2xs uppercase tracking-[0.08em] text-muted">Mastery</p>
                    <p className="mt-1 font-mono text-4xl text-ice">{formatPercent(masteryRow.masteryProbability)}</p>
                  </div>
                  <div>
                    <p className="text-2xs uppercase tracking-[0.08em] text-muted">Confidence</p>
                    <p className="mt-1 font-mono text-xl text-ice">
                      {formatPercent(masteryRow.confidence)}{' '}
                      <span className="font-sans text-xs text-muted">({confidenceLabel(masteryRow.confidence)})</span>
                    </p>
                  </div>
                  <div>
                    <p className="text-2xs uppercase tracking-[0.08em] text-muted">Evidence</p>
                    <p className="mt-1 font-mono text-xl text-ice">{masteryRow.evidenceCount}</p>
                  </div>
                </div>

                <ProgressBar
                  value={masteryRow.masteryProbability}
                  tone={band === 'weak' ? 'danger' : 'brand'}
                  label="Mastery"
                  valueLabel={formatPercent(masteryRow.masteryProbability)}
                />

                <p className="flex gap-2 text-xs text-muted">
                  <Info aria-hidden="true" className="mt-0.5 size-3.5 shrink-0" />
                  {masteryCaveat(masteryRow)}
                </p>

                <dl className="grid grid-cols-2 gap-3 border-t border-line pt-4 text-xs">
                  <div>
                    <dt className="text-muted">Model version</dt>
                    <dd className="mt-0.5 font-mono text-ice">{masteryRow.modelVersion}</dd>
                  </div>
                  <div>
                    <dt className="text-muted">Last updated</dt>
                    <dd className="mt-0.5 text-ice">{formatRelativeTime(masteryRow.updatedAt)}</dd>
                  </div>
                </dl>
              </>
            ) : (
              <p className="text-sm text-muted">No mastery record for this skill yet.</p>
            )}
          </CardContent>
        </Card>

        {/* Graph position */}
        <Card>
          <CardHeader>
            <CardTitle>Position in the graph</CardTitle>
            <CardDescription>What this concept depends on, and what it unlocks.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-5">
            <div>
              <p className="text-2xs font-semibold uppercase tracking-[0.1em] text-muted">Prerequisites</p>
              {prerequisites.length === 0 ? (
                <p className="mt-2 text-sm text-muted">None — this is an entry concept.</p>
              ) : (
                <ul className="mt-2 space-y-1.5">
                  {prerequisites.map((prerequisite) => (
                    <li key={prerequisite.id}>
                      <Link
                        to={`/skills/${prerequisite.slug}`}
                        className="flex items-center justify-between gap-3 rounded-sm border border-line bg-surface-sunken px-3 py-2 text-sm text-ice transition-colors hover:border-brand-line"
                      >
                        <span className="truncate">{prerequisite.name}</span>
                        <ArrowRight aria-hidden="true" className="size-3.5 shrink-0 text-muted" />
                      </Link>
                    </li>
                  ))}
                </ul>
              )}
            </div>

            <div>
              <p className="text-2xs font-semibold uppercase tracking-[0.1em] text-muted">Unlocks</p>
              {dependents.length === 0 ? (
                <p className="mt-2 text-sm text-muted">No dependent concepts yet.</p>
              ) : (
                <ul className="mt-2 flex flex-wrap gap-1.5">
                  {dependents.map((dependent) => (
                    <li key={dependent.id}>
                      <Link
                        to={`/skills/${dependent.slug}`}
                        className="inline-flex rounded-sm border border-line bg-surface-sunken px-2 py-1 text-xs text-muted transition-colors hover:border-brand-line hover:text-ice"
                      >
                        {dependent.name}
                      </Link>
                    </li>
                  ))}
                </ul>
              )}
            </div>

            <div className="flex flex-wrap gap-1.5 border-t border-line pt-4">
              <Badge variant="outline">{DIFFICULTY_LABELS[current.difficultyLevel]}</Badge>
              <Badge variant="outline">
                {current.prerequisiteIds.length} prerequisite{current.prerequisiteIds.length === 1 ? '' : 's'}
              </Badge>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Related questions */}
      <Card>
        <CardHeader
          actions={
            <TextLink to={`/coding-lab?skill=${encodeURIComponent(current.id)}`}>Open Coding Lab</TextLink>
          }
        >
          <CardTitle>Practice for this skill</CardTitle>
          <CardDescription>Questions that contribute evidence to this concept.</CardDescription>
        </CardHeader>
        <CardContent>
          {questions.isLoading ? (
            <p className="text-sm text-muted">Loading questions…</p>
          ) : questions.data && questions.data.items.length > 0 ? (
            <ul className="divide-y divide-line/70">
              {questions.data.items.map((question) => (
                <li key={question.id} className="flex flex-wrap items-center justify-between gap-3 py-2.5 first:pt-0 last:pb-0">
                  <div className="min-w-0">
                    <p className="truncate text-sm text-ice">{question.title}</p>
                    <p className="text-2xs text-muted">
                      {question.topic} · {question.supportedLanguages.join(', ').toUpperCase()}
                    </p>
                  </div>
                  <Link
                    to={`/coding-lab?question=${encodeURIComponent(question.slug)}`}
                    className={buttonStyles('secondary', 'sm')}
                  >
                    Solve
                  </Link>
                </li>
              ))}
            </ul>
          ) : (
            <p className="text-sm text-muted">No practice questions are attached to this skill yet.</p>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
