import { Badge } from '@/components/ui/Badge';
import { EmptyState, Spinner } from '@/components/ui/States';
import { submissionStatusVariant } from '@/lib/submission-status';
import { cn, formatRelativeTime } from '@/lib/utils';
import type { Submission } from '@/types/domain';
import { SUBMISSION_STATUS_LABELS } from '@/types/domain';

export interface SubmissionHistoryProps {
  items: Submission[];
  isLoading: boolean;
  activeId?: string;
  onSelect: (submission: Submission) => void;
}

/**
 * Past attempts for the current question.
 *
 * Selecting an entry loads its stored verdict without re-running anything —
 * results are immutable records, not recomputed in the browser.
 */
export function SubmissionHistory({ items, isLoading, activeId, onSelect }: SubmissionHistoryProps) {
  if (isLoading) {
    return (
      <div className="px-1 py-3">
        <Spinner label="Loading history" />
      </div>
    );
  }

  if (items.length === 0) {
    return (
      <div className="px-1 py-2">
        <EmptyState
          title="No attempts yet"
          description="Your submissions for this question will be listed here."
          className="border-0 bg-transparent px-0 py-4"
        />
      </div>
    );
  }

  return (
    <ul className="divide-y divide-line/70">
      {items.map((submission) => (
        <li key={submission.id}>
          <button
            type="button"
            onClick={() => onSelect(submission)}
            aria-current={submission.id === activeId ? 'true' : undefined}
            className={cn(
              'flex w-full items-center justify-between gap-3 rounded-sm px-1.5 py-2 text-left transition-colors duration-150',
              'hover:bg-surface-raised focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand focus-visible:ring-offset-2 focus-visible:ring-offset-void',
              submission.id === activeId && 'bg-surface-raised',
            )}
          >
            <span className="min-w-0">
              <span className="block truncate font-mono text-2xs text-muted">{submission.id}</span>
              <span className="block text-2xs text-muted-dim">
                {submission.language.toUpperCase()} · {formatRelativeTime(submission.submittedAt)}
              </span>
            </span>
            <Badge variant={submissionStatusVariant(submission.status)}>{SUBMISSION_STATUS_LABELS[submission.status]}</Badge>
          </button>
        </li>
      ))}
    </ul>
  );
}
