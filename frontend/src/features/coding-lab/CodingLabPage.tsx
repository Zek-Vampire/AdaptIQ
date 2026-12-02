import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { GripVertical, Play, RotateCcw, Send } from 'lucide-react';
import { useEffect, useMemo, useRef, useState } from 'react';
import type {
  CSSProperties,
  KeyboardEvent as ReactKeyboardEvent,
  PointerEvent as ReactPointerEvent,
} from 'react';
import { useSearchParams } from 'react-router-dom';

import { DemoDataNotice } from '@/components/common/Feedback';
import { Button } from '@/components/ui/Button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/Card';
import { EmptyState, ErrorState } from '@/components/ui/States';
import { ConfirmDialog } from '@/components/ui/Modal';
import { PageHeader } from '@/components/ui/PageHeader';
import { SegmentedControl } from '@/components/ui/SegmentedControl';
import { Select } from '@/components/ui/Select';
import { useAuth } from '@/features/auth/AuthContext';
import { useSkills } from '@/features/skills/useSkills';
import { useDocumentTitle } from '@/hooks/use-document-title';
import { readEditorPreferences, writeEditorPreferences } from '@/lib/editor-preferences';
import type { EditorPreferences } from '@/lib/editor-preferences';
import { queryKeys } from '@/lib/query-keys';
import { cn } from '@/lib/utils';
import { api, isMockApi, toApiError } from '@/services';
import type { Language, Question, Submission } from '@/types/domain';
import { LANGUAGE_LABELS } from '@/types/domain';

import { CodeWorkspace } from './CodeWorkspace';
import { EditorSettings } from './EditorSettings';
import { ProblemPanel } from './ProblemPanel';
import { SubmissionHistory } from './SubmissionHistory';
import { SubmissionResultPanel } from './SubmissionResultPanel';

type MobilePane = 'problem' | 'code';
type AttemptKind = 'run' | 'submit';

interface Attempt {
  submission: Submission;
  kind: AttemptKind;
}

const MIN_PROBLEM_WIDTH = 300;
const MAX_PROBLEM_WIDTH = 620;
const MIN_WORKSPACE_WIDTH = 380;
// Mirrors the `.coding-split` media query in styles/index.css: below this the
// panes stack and the divider width is unused.
const COLUMN_LAYOUT_QUERY = '(min-width: 68.75rem)';

export default function CodingLabPage() {
  useDocumentTitle('Coding Lab');
  const queryClient = useQueryClient();
  const { user } = useAuth();
  const [searchParams, setSearchParams] = useSearchParams();

  const [mobilePane, setMobilePane] = useState<MobilePane>('problem');
  const [language, setLanguage] = useState<Language>(user?.profile.preferredLanguage ?? 'python');
  const [code, setCode] = useState('');
  const [localError, setLocalError] = useState<string | null>(null);
  const [attempt, setAttempt] = useState<Attempt | null>(null);
  const [pendingLanguage, setPendingLanguage] = useState<Language | null>(null);
  // Browser-local editor preferences: applied immediately and restored on reload.
  const [editorPreferences, setEditorPreferences] = useState<EditorPreferences>(() => readEditorPreferences());

  const updateEditorPreferences = (next: EditorPreferences) => {
    setEditorPreferences(next);
    writeEditorPreferences(next);
  };

  const [problemWidth, setProblemWidth] = useState(400);
  const [dragging, setDragging] = useState(false);
  const splitRef = useRef<HTMLDivElement>(null);

  const questions = useQuery({
    queryKey: queryKeys.questions.list({ scope: 'coding-lab' }),
    queryFn: () => api.questions.list({ pageSize: 20 }),
  });

  const skills = useSkills();

  const requestedSlug = searchParams.get('question');
  const requestedSkill = searchParams.get('skill');

  const question: Question | undefined = useMemo(() => {
    const items = questions.data?.items ?? [];
    if (requestedSlug) return items.find((item) => item.slug === requestedSlug || item.id === requestedSlug);
    if (requestedSkill) return items.find((item) => item.skillIds.includes(requestedSkill));
    return items[0];
  }, [questions.data, requestedSlug, requestedSkill]);

  const starterCode = question?.starterCode[language] ?? '';
  const isDirty = question !== undefined && code !== starterCode;

  // Reset the buffer when the selected question changes identity or the language
  // changes. Keyed on the id so a background refetch never overwrites edits.
  const questionId = question?.id;
  useEffect(() => {
    if (!question) return;
    setCode(question.starterCode[language] ?? '');
    setLocalError(null);
    setAttempt(null);
    // Deliberately keyed on question id: a refetch of the same question must not
    // discard the learner's edits.
  }, [questionId, language]);

  const history = useQuery({
    queryKey: [...queryKeys.submissions.list, 'by-question', questionId ?? ''],
    queryFn: () => api.submissions.list({ questionId: questionId as string, pageSize: 8 }),
    enabled: Boolean(questionId),
  });

  const run = useMutation({
    mutationFn: (payload: { questionId: string; language: Language; sourceCode: string }) =>
      api.submissions.run(payload),
    onSuccess: (created) => setAttempt({ submission: created, kind: 'run' }),
  });

  const submit = useMutation({
    mutationFn: (payload: { questionId: string; language: Language; sourceCode: string }) =>
      api.submissions.create(payload),
    onSuccess: (created) => {
      setAttempt({ submission: created, kind: 'submit' });
      void queryClient.invalidateQueries({ queryKey: queryKeys.submissions.all });
    },
  });

  const busy = run.isPending || submit.isPending;

  // POST /submissions answers 202 with status "queued"; the isolated worker
  // finishes later. Poll the detail endpoint until the status is terminal.
  const isTerminalStatus = (status: Submission['status']) =>
    status === 'passed' || status === 'failed' || status === 'error' || status === 'timeout';

  const awaitingWorker = attempt !== null && !isMockApi && !isTerminalStatus(attempt.submission.status);

  const liveAttempt = useQuery({
    queryKey: [...queryKeys.submissions.list, 'detail', attempt?.submission.id ?? 'none'],
    queryFn: () => api.submissions.detail(attempt?.submission.id as string),
    enabled: awaitingWorker,
    // Stop polling after a failed status check instead of retrying forever.
    refetchInterval: (query) =>
      query.state.status === 'error' ? false : awaitingWorker ? 2000 : false,
  });

  useEffect(() => {
    const settled = liveAttempt.data;
    if (!settled) return;
    setAttempt((previous) =>
      previous && previous.submission.id === settled.id ? { ...previous, submission: settled } : previous,
    );
  }, [liveAttempt.data]);

  const validate = (verb: string): boolean => {
    if (!question) return false;
    if (code.trim().length === 0) {
      setLocalError(`Write a solution before you ${verb}.`);
      return false;
    }
    setLocalError(null);
    return true;
  };

  const handleRun = () => {
    if (!validate('run it') || !question) return;
    run.mutate({ questionId: question.id, language, sourceCode: code });
  };

  const handleSubmit = () => {
    if (!validate('submit it') || !question) return;
    submit.mutate({ questionId: question.id, language, sourceCode: code });
  };

  const handleLanguageChange = (next: Language) => {
    if (next === language) return;
    if (isDirty) {
      setPendingLanguage(next);
      return;
    }
    setLanguage(next);
  };

  const handleQuestionChange = (slug: string) => {
    setSearchParams({ question: slug }, { replace: true });
  };

  // --- Split handle ------------------------------------------------------
  const clampProblemWidth = (value: number): number => {
    const containerWidth = splitRef.current?.clientWidth ?? 1024;
    const upper = Math.min(MAX_PROBLEM_WIDTH, containerWidth - MIN_WORKSPACE_WIDTH);
    return Math.round(Math.min(Math.max(value, MIN_PROBLEM_WIDTH), Math.max(MIN_PROBLEM_WIDTH, upper)));
  };

  const startDrag = (event: ReactPointerEvent<HTMLButtonElement>) => {
    // preventDefault stops text selection while dragging but also suppresses
    // the default focus, so focus the handle explicitly for keyboard users.
    event.preventDefault();
    event.currentTarget.focus();
    setDragging(true);
  };

  useEffect(() => {
    if (!dragging) return undefined;

    const onMove = (event: PointerEvent) => {
      const rect = splitRef.current?.getBoundingClientRect();
      if (!rect) return;
      setProblemWidth(clampProblemWidth(event.clientX - rect.left));
    };
    const stop = () => setDragging(false);

    window.addEventListener('pointermove', onMove);
    window.addEventListener('pointerup', stop);
    window.addEventListener('pointercancel', stop);
    const previousUserSelect = document.body.style.userSelect;
    document.body.style.userSelect = 'none';

    return () => {
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerup', stop);
      window.removeEventListener('pointercancel', stop);
      document.body.style.userSelect = previousUserSelect;
    };
    // clampProblemWidth reads the live container width; including it would
    // re-bind the listeners on every render.
  }, [dragging]);

  // Once the column layout appears, keep the divider inside the space the
  // container actually has; a window narrowed onto the breakpoint must not
  // leave the editor below MIN_WORKSPACE_WIDTH.
  useEffect(() => {
    const columnLayout = window.matchMedia(COLUMN_LAYOUT_QUERY);

    const clampToContainer = () => {
      // The split only exists once a question has loaded.
      if (!columnLayout.matches || !splitRef.current) return;
      setProblemWidth((width) => clampProblemWidth(width));
    };

    clampToContainer();
    window.addEventListener('resize', clampToContainer);
    columnLayout.addEventListener('change', clampToContainer);

    return () => {
      window.removeEventListener('resize', clampToContainer);
      columnLayout.removeEventListener('change', clampToContainer);
    };
    // clampProblemWidth reads the live container width; re-binding on every
    // render would be wasteful. The question id re-runs it once the split exists.
  }, [questionId]);

  const onHandleKeyDown = (event: ReactKeyboardEvent<HTMLButtonElement>) => {
    if (event.key === 'ArrowLeft') {
      event.preventDefault();
      setProblemWidth((width) => clampProblemWidth(width - 24));
    } else if (event.key === 'ArrowRight') {
      event.preventDefault();
      setProblemWidth((width) => clampProblemWidth(width + 24));
    } else if (event.key === 'Home') {
      event.preventDefault();
      setProblemWidth(400);
    }
  };

  const questionError = questions.isError ? toApiError(questions.error) : null;
  const runError = run.isError ? toApiError(run.error) : null;
  const submitError = submit.isError ? toApiError(submit.error) : null;

  return (
    <div className="space-y-5">
      <PageHeader
        eyebrow="Practice"
        title="Coding Lab"
        description="Write a solution, run the sample tests, then submit for the full verdict. Execution always happens outside the browser."
        actions={
          <Select
            aria-label="Programming language"
            value={language}
            onChange={(event) => handleLanguageChange(event.target.value as Language)}
            options={(question?.supportedLanguages ?? ['cpp', 'java', 'python']).map((item) => ({
              value: item,
              label: LANGUAGE_LABELS[item],
            }))}
            containerClassName="w-40"
          />
        }
      />

      <DemoDataNotice />

      {questionError ? (
        <ErrorState
          message={questionError.message}
          requestId={questionError.requestId}
          onRetry={() => void questions.refetch()}
        />
      ) : null}

      {!questions.isLoading && !question ? (
        <EmptyState
          title="No practice question selected"
          description="Open a question from the skill catalogue to start practising."
        />
      ) : null}

      {question ? (
        <>
          {/* Pane switcher below 1100px, where the split would squeeze the
              editor. 44px targets; both panes stay mounted so editor state
              survives switching. */}
          <SegmentedControl
            label="Coding lab panes"
            value={mobilePane}
            onChange={(id) => setMobilePane(id as MobilePane)}
            items={[
              { id: 'problem', label: 'Problem' },
              { id: 'code', label: 'Code & results' },
            ]}
            className="w-full min-[1100px]:hidden"
          />

          <div
            ref={splitRef}
            className="coding-split"
            style={{ '--problem-width': `${problemWidth}px` } as CSSProperties}
          >
            <ProblemPanel
              question={question}
              questions={questions.data?.items ?? []}
              skills={skills.data ?? []}
              onQuestionChange={handleQuestionChange}
              className={cn(mobilePane === 'problem' ? 'block' : 'hidden', 'min-[1100px]:block')}
            />

            <button
              type="button"
              role="separator"
              aria-orientation="vertical"
              aria-label="Resize problem panel"
              aria-valuemin={MIN_PROBLEM_WIDTH}
              aria-valuemax={MAX_PROBLEM_WIDTH}
              aria-valuenow={problemWidth}
              tabIndex={0}
              onPointerDown={startDrag}
              onKeyDown={onHandleKeyDown}
              className={cn(
                'group relative hidden cursor-col-resize touch-none items-center justify-center rounded-sm min-[1100px]:flex',
                'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand focus-visible:ring-offset-2 focus-visible:ring-offset-void',
                dragging && 'bg-brand-soft',
              )}
            >
              <span aria-hidden="true" className="h-full w-px bg-line transition-colors group-hover:bg-brand-line" />
              <span
                aria-hidden="true"
                className={cn(
                  'absolute top-1/2 flex size-6 -translate-y-1/2 items-center justify-center rounded-sm border border-line bg-surface text-muted',
                  'transition-colors group-hover:border-brand-line group-hover:text-brand',
                )}
              >
                <GripVertical className="size-3" />
              </span>
            </button>

            <div className={cn('min-w-0 space-y-4', mobilePane === 'code' ? 'block' : 'hidden', 'min-[1100px]:block')}>
              <Card className="overflow-hidden">
                <CardHeader
                  actions={
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => setCode(starterCode)}
                      disabled={!isDirty || busy}
                      leadingIcon={<RotateCcw className="size-3.5" />}
                    >
                      Reset code
                    </Button>
                  }
                >
                  <CardTitle>Solution</CardTitle>
                  <CardDescription>
                    {LANGUAGE_LABELS[language]} · starter code provided for this question
                  </CardDescription>
                </CardHeader>

                <EditorSettings preferences={editorPreferences} onChange={updateEditorPreferences} />

                <div className="h-[46dvh] min-h-[320px] w-full bg-surface-sunken lg:h-[52dvh]">
                  <CodeWorkspace
                    language={language}
                    value={code}
                    preferences={editorPreferences}
                    onChange={(next) => {
                      setCode(next);
                      if (localError) setLocalError(null);
                    }}
                  />
                </div>

                <div className="flex flex-col gap-3 border-t border-line px-4 py-3 md:flex-row md:items-center md:justify-between">
                  <div className="min-w-0">
                    {localError ? (
                      <p role="alert" className="text-xs text-danger-text">
                        {localError}
                      </p>
                    ) : runError ? (
                      <p role="alert" className="text-xs text-danger-text">
                        {runError.message}
                      </p>
                    ) : submitError ? (
                      <p role="alert" className="text-xs text-danger-text">
                        {submitError.message}
                      </p>
                    ) : (
                      <p className="text-2xs text-muted">
                        {isMockApi
                          ? 'Mock runner: Run checks the sample tests only; Submit records a simulated verdict. No code is executed.'
                          : 'Run-only execution is not yet exposed by the API; Submit sends the solution to the isolated worker.'}
                      </p>
                    )}
                  </div>

                  <div className="flex flex-wrap gap-2 md:justify-end">
                    <Button
                      variant="secondary"
                      onClick={handleRun}
                      loading={run.isPending}
                      disabled={!isMockApi || busy}
                      className="min-h-11"
                      title={
                        isMockApi
                          ? 'Run the sample tests without recording a submission'
                          : 'Requires a run-only execution endpoint (pending backend)'
                      }
                      leadingIcon={<Play className="size-3.5" />}
                    >
                      Run
                    </Button>
                    <Button
                      onClick={handleSubmit}
                      loading={submit.isPending}
                      disabled={busy}
                      className="min-h-11"
                      leadingIcon={<Send className="size-3.5" />}
                    >
                      Submit solution
                    </Button>
                  </div>
                </div>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle>{attempt?.kind === 'run' ? 'Run result' : 'Result'}</CardTitle>
                  <CardDescription>
                    {attempt?.kind === 'run'
                      ? 'Sample-test preview. This attempt is not stored and does not affect mastery.'
                      : 'Execution status, tests, output, and errors for the selected attempt.'}
                  </CardDescription>
                </CardHeader>
                <CardContent className="p-0">
                  <SubmissionResultPanel
                    submission={attempt?.submission ?? null}
                    running={busy}
                    simulated={isMockApi}
                    isRun={attempt?.kind === 'run'}
                  />
                  {liveAttempt.isError ? (
                    <p role="alert" className="px-4 pb-4 text-xs text-danger-text">
                      Could not refresh the submission status. Submit again or reload to check the latest verdict.
                    </p>
                  ) : null}
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle>Submission history</CardTitle>
                  <CardDescription>Previous submitted attempts for this question. Select one to review its verdict.</CardDescription>
                </CardHeader>
                <CardContent>
                  <SubmissionHistory
                    items={history.data?.items ?? []}
                    isLoading={history.isLoading}
                    activeId={attempt?.submission.id}
                    onSelect={(item) => setAttempt({ submission: item, kind: 'submit' })}
                  />
                </CardContent>
              </Card>
            </div>
          </div>
        </>
      ) : null}

      <ConfirmDialog
        open={pendingLanguage !== null}
        title="Change language?"
        description="Switching language replaces your current code with that language's starter template. Your edits will be lost."
        confirmLabel="Switch language"
        onConfirm={() => {
          if (pendingLanguage) setLanguage(pendingLanguage);
          setPendingLanguage(null);
        }}
        onCancel={() => setPendingLanguage(null)}
      />
    </div>
  );
}
