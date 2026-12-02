import { Link } from 'react-router-dom';

import { Badge } from '@/components/ui/Badge';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/Card';
import { Select } from '@/components/ui/Select';
import { cn } from '@/lib/utils';
import type { Question, Skill } from '@/types/domain';
import { QUESTION_DIFFICULTY_LABELS } from '@/types/domain';

export interface ProblemPanelProps {
  question: Question;
  questions: Question[];
  /** Catalogue rows used to turn linked skill ids into readable names. */
  skills: Skill[];
  onQuestionChange: (slug: string) => void;
  className?: string;
}

/** Problem statement, constraints, examples, related concepts, and the question selector. */
export function ProblemPanel({ question, questions, skills, onQuestionChange, className }: ProblemPanelProps) {
  const skillById = new Map(skills.map((skill) => [skill.id, skill]));

  return (
    <Card className={cn('lg:sticky lg:top-20 lg:self-start', className)}>
      <CardHeader
        actions={
          <Badge variant={question.difficulty === 'hard' ? 'danger' : 'outline'}>
            {QUESTION_DIFFICULTY_LABELS[question.difficulty]}
          </Badge>
        }
      >
        <CardTitle>{question.title}</CardTitle>
        <CardDescription>
          {question.topic} · {question.skillIds.length} related concept{question.skillIds.length === 1 ? '' : 's'}
        </CardDescription>
      </CardHeader>

      <CardContent className="scrollbar-slim max-h-[62dvh] space-y-4 overflow-y-auto lg:max-h-[calc(100dvh-13rem)]">
        <Select
          label="Question"
          value={question.slug}
          onChange={(event) => onQuestionChange(event.target.value)}
          options={questions.map((item) => ({
            value: item.slug,
            label: `${item.title} · ${QUESTION_DIFFICULTY_LABELS[item.difficulty]}`,
          }))}
        />

        <div className="space-y-2.5 text-sm text-muted">
          {question.statement.split('\n\n').map((paragraph) => (
            <p key={paragraph.slice(0, 24)}>{paragraph}</p>
          ))}
        </div>

        <div>
          <p className="text-2xs font-semibold uppercase tracking-[0.1em] text-muted">Constraints</p>
          <ul className="mt-1.5 space-y-1">
            {question.constraints.map((constraint) => (
              <li key={constraint} className="font-mono text-xs text-ice">
                {constraint}
              </li>
            ))}
          </ul>
        </div>

        <div>
          <p className="text-2xs font-semibold uppercase tracking-[0.1em] text-muted">Examples</p>
          <ul className="mt-1.5 space-y-2">
            {question.examples.map((example) => (
              <li key={example.input} className="rounded-md border border-line bg-surface-sunken p-2.5">
                <p className="font-mono text-xs text-ice">Input: {example.input}</p>
                <p className="mt-1 font-mono text-xs text-brand">Output: {example.output}</p>
                {example.explanation ? <p className="mt-1 text-2xs text-muted">{example.explanation}</p> : null}
              </li>
            ))}
          </ul>
        </div>

        <div className="border-t border-line pt-3">
          <p className="text-2xs font-semibold uppercase tracking-[0.1em] text-muted">Related concepts</p>
          <ul className="mt-2 flex flex-wrap gap-1.5">
            {question.skillIds.map((skillId) => {
              const skill = skillById.get(skillId);

              return (
                <li key={skillId}>
                  {skill ? (
                    <Link
                      to={`/skills/${skill.slug}`}
                      className="inline-flex min-h-11 items-center rounded-sm border border-line bg-transparent px-2 py-1 text-xs text-muted transition-colors hover:border-brand-line hover:text-ice focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand focus-visible:ring-offset-2 focus-visible:ring-offset-void lg:min-h-0"
                    >
                      {skill.name}
                    </Link>
                  ) : (
                    // Fallback only while the catalogue is unavailable; ids are
                    // never the preferred label.
                    <Badge variant="outline" title="Skill name unavailable">
                      Unlinked concept
                    </Badge>
                  )}
                </li>
              );
            })}
          </ul>
        </div>
      </CardContent>
    </Card>
  );
}
