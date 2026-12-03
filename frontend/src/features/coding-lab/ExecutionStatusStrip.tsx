import { cn } from '@/lib/utils';
import type { SubmissionStatus } from '@/types/domain';

const STEPS = ['Queued', 'Running', 'Completed'] as const;

export interface ExecutionStatusStripProps {
  status: SubmissionStatus | 'idle';
  className?: string;
}

/**
 * Visualises the asynchronous job lifecycle from Documents/05_API_Contract.docx:
 * `POST /submissions` answers 202 Accepted, the job runs in an isolated worker,
 * and the UI polls until a terminal status arrives.
 */
export function ExecutionStatusStrip({ status, className }: ExecutionStatusStripProps) {
  const activeIndex =
    status === 'idle' ? -1 : status === 'queued' ? 0 : status === 'running' ? 1 : 2;

  const isFailed = status === 'failed' || status === 'error' || status === 'timeout';

  return (
    <ol className={cn('flex items-center gap-2', className)} aria-label="Execution status">
      {STEPS.map((step, index) => {
        const reached = index <= activeIndex;
        const current = index === activeIndex;

        return (
          <li key={step} className="flex min-w-0 flex-1 items-center gap-2">
            <span
              aria-hidden="true"
              className={cn(
                'flex size-4 shrink-0 items-center justify-center rounded-full border text-2xs',
                current
                  ? isFailed
                    ? 'border-danger bg-danger-soft text-danger'
                    : 'border-accent bg-accent-soft text-accent'
                  : reached
                    ? 'border-brand-line bg-brand/15 text-brand'
                    : 'border-line bg-surface text-muted-dim',
              )}
            >
              {reached ? '•' : index + 1}
            </span>
            <span
              className={cn(
                'truncate text-2xs',
                current ? 'text-ice' : reached ? 'text-muted' : 'text-muted-dim',
              )}
            >
              {step}
            </span>
            {index < STEPS.length - 1 ? (
              <span
                aria-hidden="true"
                className={cn('h-px min-w-2 flex-1', reached ? 'bg-brand-line' : 'bg-line')}
              />
            ) : null}
          </li>
        );
      })}
    </ol>
  );
}
