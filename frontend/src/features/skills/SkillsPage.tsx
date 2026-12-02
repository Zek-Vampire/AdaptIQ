import { Search } from 'lucide-react';
import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';

import { DemoDataNotice } from '@/components/common/Feedback';
import { Badge } from '@/components/ui/Badge';
import { Button, buttonStyles } from '@/components/ui/Button';
import { Card, CardContent } from '@/components/ui/Card';
import { EmptyState, ErrorState, ProgressBar, SkeletonCard } from '@/components/ui/States';
import { Input } from '@/components/ui/Input';
import { PageHeader } from '@/components/ui/PageHeader';
import { Select } from '@/components/ui/Select';
import { useDocumentTitle } from '@/hooks/use-document-title';
import { masteryBand, MASTERY_BAND_LABELS, MASTERY_BAND_BADGE_CLASSES } from '@/lib/mastery';
import { cn, formatPercent } from '@/lib/utils';
import { toApiError } from '@/services';
import { DIFFICULTY_LABELS } from '@/types/domain';
import type { DifficultyLevel, MasteryBand } from '@/types/domain';

import { useMastery, useSkills } from './useSkills';

const DIFFICULTY_OPTIONS = [
  { value: 'all', label: 'All levels' },
  { value: 'beginner', label: DIFFICULTY_LABELS.beginner },
  { value: 'intermediate', label: DIFFICULTY_LABELS.intermediate },
  { value: 'advanced', label: DIFFICULTY_LABELS.advanced },
];

const MASTERY_OPTIONS = [
  { value: 'all', label: 'All mastery states' },
  { value: 'mastered', label: MASTERY_BAND_LABELS.mastered },
  { value: 'developing', label: MASTERY_BAND_LABELS.developing },
  { value: 'weak', label: MASTERY_BAND_LABELS.weak },
  { value: 'not_started', label: MASTERY_BAND_LABELS.not_started },
];

const CATEGORY_OPTIONS = [
  { value: 'all', label: 'All categories' },
  { value: 'Foundations', label: 'Foundations' },
  { value: 'Linear Structures', label: 'Linear Structures' },
  { value: 'Non-linear Structures', label: 'Non-linear Structures' },
  { value: 'Algorithms', label: 'Algorithms' },
  { value: 'Problem Solving', label: 'Problem Solving' },
];

export default function SkillsPage() {
  useDocumentTitle('Skills');

  const skills = useSkills();
  const mastery = useMastery();

  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('all');
  const [difficulty, setDifficulty] = useState<'all' | DifficultyLevel>('all');
  const [masteryState, setMasteryState] = useState<'all' | MasteryBand>('all');

  const masteryBySkill = useMemo(
    () => new Map((mastery.data ?? []).map((row) => [row.skillId, row])),
    [mastery.data],
  );

  // A skill without a mastery row has no evidence, so it is "not started".
  const bandForSkill = (skillId: string): MasteryBand => {
    const row = masteryBySkill.get(skillId);
    return row ? masteryBand(row) : 'not_started';
  };

  const visibleSkills = useMemo(() => {
    const needle = search.trim().toLowerCase();
    return (skills.data ?? [])
      .filter((skill) => (category === 'all' ? true : skill.category === category))
      .filter((skill) => (difficulty === 'all' ? true : skill.difficultyLevel === difficulty))
      .filter((skill) => (masteryState === 'all' ? true : bandForSkill(skill.id) === masteryState))
      .filter((skill) =>
        needle === ''
          ? true
          : skill.name.toLowerCase().includes(needle) || skill.description.toLowerCase().includes(needle),
      )
      .sort((a, b) => a.category.localeCompare(b.category) || a.name.localeCompare(b.name));
    // `bandForSkill` reads only `masteryBySkill`, which is the last dependency.
  }, [skills.data, search, category, difficulty, masteryState, masteryBySkill]);

  const hasFilters =
    search.trim() !== '' || category !== 'all' || difficulty !== 'all' || masteryState !== 'all';

  const clearFilters = () => {
    setSearch('');
    setCategory('all');
    setDifficulty('all');
    setMasteryState('all');
  };

  return (
    <div className="space-y-5">
      <PageHeader
        eyebrow="Explore"
        title="Skill catalogue"
        description="Every concept ADAPTIQ tracks, grouped by the structure it belongs to. Open a skill to see its prerequisites, evidence, and practice."
        actions={
          <Link to="/skill-graph" className={buttonStyles('secondary')}>
            View skill graph
          </Link>
        }
      />

      <DemoDataNotice />

      <Card>
        <CardContent className="grid gap-3 md:grid-cols-2 xl:grid-cols-[minmax(0,1fr)_minmax(0,13rem)_minmax(0,11rem)_minmax(0,12rem)]">
          <Input
            label="Search skills"
            placeholder="Search by name or description"
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            leadingIcon={<Search className="size-4" />}
          />
          <Select
            label="Category"
            value={category}
            onChange={(event) => setCategory(event.target.value)}
            options={CATEGORY_OPTIONS}
          />
          <Select
            label="Difficulty"
            value={difficulty}
            onChange={(event) => setDifficulty(event.target.value as 'all' | DifficultyLevel)}
            options={DIFFICULTY_OPTIONS}
          />
          <Select
            label="Mastery state"
            value={masteryState}
            onChange={(event) => setMasteryState(event.target.value as 'all' | MasteryBand)}
            options={MASTERY_OPTIONS}
            disabled={mastery.isLoading}
            hint={mastery.isLoading ? 'Loading mastery states…' : undefined}
          />
        </CardContent>
      </Card>

      {mastery.isError ? (
        <p role="status" className="text-xs text-muted">
          Mastery states could not be loaded, so the mastery filter is unavailable. The catalogue is unaffected.
        </p>
      ) : null}

      {skills.isError ? (
        <ErrorState
          message={toApiError(skills.error).message}
          requestId={toApiError(skills.error).requestId}
          onRetry={() => void skills.refetch()}
        />
      ) : null}

      <div className="flex items-center justify-between gap-3">
        <p className="text-xs text-muted">
          {skills.isLoading ? 'Loading skills…' : `${visibleSkills.length} of ${skills.data?.length ?? 0} skills`}
        </p>
        {hasFilters ? (
          <Button variant="ghost" size="sm" onClick={clearFilters}>
            Clear filters
          </Button>
        ) : null}
      </div>

      {skills.isLoading ? (
        <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
          {Array.from({ length: 6 }).map((_, index) => (
            <SkeletonCard key={index} />
          ))}
        </div>
      ) : visibleSkills.length === 0 ? (
        <EmptyState
          title="No skills match these filters"
          description="Try a different search term, category, or difficulty level."
          action={
            <Button variant="secondary" size="sm" onClick={clearFilters}>
              Reset filters
            </Button>
          }
        />
      ) : (
        <ul className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
          {visibleSkills.map((skill) => {
            const masteryRow = masteryBySkill.get(skill.id);
            const band = bandForSkill(skill.id);

            return (
              <li key={skill.id}>
                <Link
                  to={`/skills/${skill.slug}`}
                  className="group flex h-full flex-col rounded-lg border border-line bg-surface p-4 transition-colors duration-150 ease-standard hover:border-line-strong focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand focus-visible:ring-offset-2 focus-visible:ring-offset-void"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <p className="text-2xs uppercase tracking-[0.08em] text-muted">{skill.category}</p>
                      <h2 className="mt-1 truncate text-md font-semibold text-ice group-hover:text-brand">
                        {skill.name}
                      </h2>
                    </div>
                    <Badge variant="outline" className="shrink-0">
                      {DIFFICULTY_LABELS[skill.difficultyLevel]}
                    </Badge>
                  </div>

                  <p className="mt-2 line-clamp-2 flex-1 text-sm text-muted">{skill.description}</p>

                  <div className="mt-4 space-y-2">
                    <div className="flex items-center justify-between gap-3">
                      <span
                        className={cn(
                          'rounded-sm border px-1.5 py-0.5 text-2xs',
                          MASTERY_BAND_BADGE_CLASSES[band],
                        )}
                      >
                        {MASTERY_BAND_LABELS[band]}
                      </span>
                      <span className="font-mono text-2xs text-muted">
                        {masteryRow ? formatPercent(masteryRow.masteryProbability) : '—'}
                      </span>
                    </div>
                    <ProgressBar
                      value={masteryRow?.masteryProbability ?? 0}
                      tone={band === 'weak' ? 'danger' : 'brand'}
                      size="sm"
                      valueLabel={masteryRow ? formatPercent(masteryRow.masteryProbability) : '0%'}
                      label={`${skill.prerequisiteIds.length} prerequisite${skill.prerequisiteIds.length === 1 ? '' : 's'}`}
                    />
                  </div>
                </Link>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
