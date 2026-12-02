import { Check, Loader2, X } from 'lucide-react';

import { Badge } from '@/components/ui/Badge';
import { Tabs } from '@/components/ui/Tabs';
import { submissionStatusVariant } from '@/lib/submission-status';
import { cn } from '@/lib/utils';
import type { Submission } from '@/types/domain';
import { SUBMISSION_STATUS_LABELS } from '@/types/domain';

import { ExecutionStatusStrip } from './ExecutionStatusStrip';

export interface SubmissionResultPanelProps {
  submission: Submission | null;
  /** True while the run/submission mutation is in flight. */
  running?: boolean;
  /** True when results came from fixtures rather than the execution worker. */
  simulated: boolean;
  /** True for the sample-test preview; such a run is never recorded. */
  isRun?: boolean;
}

function OutputBlock({ text, placeholder }: { text: string | undefined; placeholder: string }) {
  const content = text?.trim();

  return (
    <pre className="max-h-48 overflow-auto scrollbar-slim rounded-md border border-line bg-void px-3 py-2.5 font-mono text-xs leading-relaxed text-ice">
      {content ? content : <span className="text-muted-dim">{placeholder}</span>}
    </pre>
  );
}

export function SubmissionResultPanel({ submission, running = false, simulated, isRun = false }: SubmissionResultPanelProps) {
  if (!submission && !running) {
    return (
      <div className="flex h-full min-h-32 flex-col items-center justify-center gap-1 px-4 py-6 text-center">
        <p className="text-sm text-muted">No run yet.</p>
        <p className="text-xs text-muted-dim">
          Submit a solution to see test results. Execution runs in an isolated worker, never in the API process.
        </p>
      </div>
    );
  }

  const result = submission?.result;
  const status = running ? 'running' : (submission?.status ?? 'idle');

  const testsTab = result && result.tests.length > 0 ? (
    <ul className="divide-y divide-line/70 rounded-md border border-line">
      {result.tests.map((test) => (
        <li key={test.testCaseId} className="flex items-start gap-2.5 px-3 py-2">
          <span
            aria-hidden="true"
            className={cn(
              'mt-0.5 flex size-4 shrink-0 items-center justify-center rounded-full',
              test.passed ? 'bg-brand/15 text-brand' : 'bg-danger/15 text-danger',
            )}
          >
            {test.passed ? <Check className="size-2.5" /> : <X className="size-2.5" />}
          </span>
          <div className="min-w-0 flex-1">
            <p className="text-xs text-ice">
              {test.isHidden ? 'Hidden test' : `Sample test ${test.testCaseId}`}
              <span className="ml-2 text-muted-dim">{test.passed ? 'passed' : 'failed'}</span>
            </p>
            {test.safeMessage ? <p className="mt-0.5 text-2xs text-muted">{test.safeMessage}</p> : null}
          </div>
          <span className="shrink-0 font-mono text-2xs text-muted">{test.executionTimeMs} ms</span>
        </li>
      ))}
    </ul>
  ) : (
    <p className="px-1 py-3 text-xs text-muted">No per-test results were returned for this submission.</p>
  );

  return (
    <div className="space-y-3 p-3">
      <ExecutionStatusStrip status={status} />

      <div className="flex flex-wrap items-center gap-2">
        {running ? (
          <Badge variant="outline" dot>
            <Loader2 aria-hidden="true" className="size-3 animate-spin" />
            Running
          </Badge>
        ) : submission ? (
          <Badge variant={submissionStatusVariant(submission.status)} dot>
            {SUBMISSION_STATUS_LABELS[submission.status]}
          </Badge>
        ) : null}
        {isRun && !running ? <Badge variant="outline">Run · not recorded</Badge> : null}

        {result ? (
          <span className="font-mono text-xs text-muted">
            {result.passedCount}/{result.totalCount} tests
          </span>
        ) : null}
        {typeof submission?.executionTimeMs === 'number' ? (
          <span className="font-mono text-xs text-muted">{submission.executionTimeMs} ms</span>
        ) : null}
        {submission ? <span className="ml-auto font-mono text-2xs text-muted-dim">{submission.id}</span> : null}
      </div>

      {result ? <p className="text-sm text-muted">{result.verdictMessage}</p> : null}

      <Tabs
        label="Submission details"
        items={[
          {
            id: 'tests',
            label: 'Tests',
            badge: result ? String(result.tests.length) : undefined,
            content: testsTab,
          },
          {
            id: 'output',
            label: 'Output',
            content: (
              <OutputBlock
                text={result?.output?.stdout}
                placeholder="No standard output was captured by the worker."
              />
            ),
          },
          {
            id: 'errors',
            label: 'Errors',
            content: (
              <OutputBlock text={result?.output?.stderr} placeholder="No runtime or compile errors were reported." />
            ),
          },
        ]}
      />

      <p className="text-2xs text-muted-dim">
        {isRun
          ? 'Run preview: sample tests only, nothing is recorded, and mastery is unchanged.'
          : simulated
            ? 'Simulated verdict: no code was executed. Real results come from the execution worker.'
            : 'Hidden test inputs and expected outputs are never sent to the browser.'}
      </p>
    </div>
  );
}
