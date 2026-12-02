import type { SkillMastery } from '@/types/domain';

import { masteryBand } from './mastery';

export interface LearningInterest {
  /** Catalogue category the learner has practice evidence in. */
  category: string;
  trackedSkills: number;
  masteredSkills: number;
}

/**
 * Derives the learner's current interest areas from the mastery record.
 *
 * Interests are not a stored profile field: the profile contract
 * (`GET/PATCH /users/me`) has no interests column, so inventing an editable
 * list would create a setting that cannot persist. Instead this reads the
 * categories of the concepts the learner has actually practised, which is data
 * the backend already returns from `GET /mastery`.
 */
export function deriveLearningInterests(rows: SkillMastery[]): LearningInterest[] {
  const byCategory = new Map<string, LearningInterest>();

  for (const row of rows) {
    if (row.evidenceCount <= 0) continue;

    const entry = byCategory.get(row.category) ?? {
      category: row.category,
      trackedSkills: 0,
      masteredSkills: 0,
    };

    entry.trackedSkills += 1;
    if (masteryBand(row) === 'mastered') entry.masteredSkills += 1;
    byCategory.set(row.category, entry);
  }

  return [...byCategory.values()].sort(
    (a, b) => b.trackedSkills - a.trackedSkills || a.category.localeCompare(b.category),
  );
}
