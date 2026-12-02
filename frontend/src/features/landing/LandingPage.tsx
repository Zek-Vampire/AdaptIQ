import {
  ArrowRight,
  BarChart3,
  BookOpen,
  CheckCircle2,
  Code2,
  Compass,
  Gauge,
  Layers,
  LayoutDashboard,
  MessageSquare,
  Network,
  Route,
  ShieldCheck,
  Sparkles,
  Target,
  Terminal,
  TrendingUp,
} from 'lucide-react';
import { useEffect } from 'react';
import type { ReactNode } from 'react';
import { Link, useLocation } from 'react-router-dom';

import { Badge } from '@/components/ui/Badge';
import { buttonStyles } from '@/components/ui/Button';
import { useDocumentTitle } from '@/hooks/use-document-title';
import { cn } from '@/lib/utils';

/* ------------------------------------------------------------------ */
/* Illustrative product previews                                       */
/*                                                                     */
/* Static markup, not screenshots: the surfaces use the real tokens and */
/* layout language, and every preview is labelled as sample data.      */
/* ------------------------------------------------------------------ */

function PreviewFrame({ title, children }: { title: string; children: ReactNode }) {
  return (
    <div className="overflow-hidden rounded-md border border-line bg-void/70">
      <div className="flex items-center gap-2 border-b border-line/70 px-2.5 py-1.5">
        <span aria-hidden="true" className="flex gap-1">
          <span className="size-1.5 rounded-full bg-line-strong" />
          <span className="size-1.5 rounded-full bg-line-strong" />
          <span className="size-1.5 rounded-full bg-line-strong" />
        </span>
        <span className="truncate font-mono text-2xs uppercase tracking-[0.1em] text-muted-dim">{title}</span>
      </div>
      <div className="p-2.5">{children}</div>
    </div>
  );
}

function MiniBar({ value, tone = 'brand' }: { value: number; tone?: 'brand' | 'muted' }) {
  return (
    <span aria-hidden="true" className="block h-1 w-full overflow-hidden rounded-full bg-surface-raised">
      <span
        className={cn('block h-full rounded-full', tone === 'brand' ? 'bg-brand' : 'bg-line-strong')}
        style={{ width: `${value}%` }}
      />
    </span>
  );
}

function DashboardPreview() {
  return (
    <PreviewFrame title="Dashboard · sample data">
      <div className="grid grid-cols-3 gap-1.5">
        {[
          ['Solved', '48'],
          ['Accuracy', '71%'],
          ['Streak', '6d'],
        ].map(([label, value]) => (
          <div key={label} className="rounded-sm border border-line bg-surface px-2 py-1.5">
            <p className="text-[10px] uppercase tracking-[0.08em] text-muted-dim">{label}</p>
            <p className="mt-0.5 font-mono text-sm text-ice">{value}</p>
          </div>
        ))}
      </div>

      <div className="mt-2.5 space-y-1.5">
        {[
          ['Arrays & strings', 82],
          ['Trees', 54],
          ['Graphs', 31],
        ].map(([label, value]) => (
          <div key={label as string} className="space-y-1">
            <div className="flex items-center justify-between gap-2">
              <span className="text-[10px] text-muted">{label}</span>
              <span className="font-mono text-[10px] text-ice">{value}%</span>
            </div>
            <MiniBar value={value as number} />
          </div>
        ))}
      </div>

      <div className="mt-2.5 rounded-sm border border-brand-line/60 bg-brand-soft px-2 py-1.5">
        <p className="text-[10px] font-medium text-brand">Next: Recursion</p>
        <p className="mt-0.5 text-[10px] text-muted">Weak prerequisite · call-stack tracing</p>
      </div>
    </PreviewFrame>
  );
}

function SkillGraphPreview() {
  return (
    <PreviewFrame title="Skill graph · sample data">
      <svg viewBox="0 0 300 138" className="h-auto w-full" aria-hidden="true" focusable="false">
        <g stroke="#2a3442" strokeWidth="1">
          <line x1="42" y1="28" x2="120" y2="52" />
          <line x1="120" y1="52" x2="196" y2="30" />
          <line x1="120" y1="52" x2="150" y2="102" />
          <line x1="196" y1="30" x2="252" y2="78" />
          <line x1="150" y1="102" x2="252" y2="78" />
          <line x1="42" y1="28" x2="58" y2="100" />
          <line x1="58" y1="100" x2="150" y2="102" />
        </g>
        <g fontFamily="ui-sans-serif, system-ui" fontSize="9">
          {[
            { x: 42, y: 28, label: 'Arrays', accent: true },
            { x: 120, y: 52, label: 'Hashing', accent: true },
            { x: 196, y: 30, label: 'Trees', accent: false },
            { x: 58, y: 100, label: 'Sorting', accent: false },
            { x: 150, y: 102, label: 'Recursion', accent: true },
            { x: 252, y: 78, label: 'Graphs', accent: false },
          ].map((node) => (
            <g key={node.label}>
              <circle
                cx={node.x}
                cy={node.y}
                r="18"
                fill="#151b24"
                stroke={node.accent ? '#168bff' : '#38424f'}
                strokeWidth={node.accent ? 1.6 : 1}
              />
              <text x={node.x} y={node.y + 3} textAnchor="middle" fill={node.accent ? '#f1f5fa' : '#8793a5'}>
                {node.label}
              </text>
            </g>
          ))}
        </g>
      </svg>
    </PreviewFrame>
  );
}

function CodingLabPreview() {
  return (
    <PreviewFrame title="Coding lab · sample data">
      <div className="grid grid-cols-[0.85fr_1.15fr] gap-2">
        <div className="space-y-1.5">
          <p className="text-[10px] font-medium text-ice">Two Sum</p>
          <span className="block h-1 w-full rounded-full bg-surface-raised" />
          <span className="block h-1 w-11/12 rounded-full bg-surface-raised" />
          <span className="block h-1 w-4/5 rounded-full bg-surface-raised" />
          <span className="mt-2 block h-1 w-2/3 rounded-full bg-surface-raised" />
          <div className="mt-2 rounded-sm border border-line bg-surface px-1.5 py-1">
            <p className="font-mono text-[9px] text-muted">Input: [2,7,11]</p>
            <p className="font-mono text-[9px] text-muted">Output: [0,1]</p>
          </div>
        </div>

        <div className="rounded-sm border border-line bg-surface-sunken px-2 py-1.5 font-mono text-[9px] leading-relaxed">
          <p>
            <span className="text-brand">def</span> <span className="text-ice">two_sum</span>
            <span className="text-muted">(nums, target):</span>
          </p>
          <p className="pl-2 text-muted">seen = {'{}'}</p>
          <p className="pl-2">
            <span className="text-brand">for</span> <span className="text-muted">i, n</span>{' '}
            <span className="text-brand">in</span> <span className="text-muted">enumerate(nums):</span>
          </p>
          <p className="pl-4 text-muted">need = target - n</p>
          <p className="pl-4">
            <span className="text-brand">if</span> <span className="text-muted">need in seen:</span>
          </p>
          <p className="pl-6 text-muted">return [seen[need], i]</p>
          <p className="pl-4 text-muted">seen[n] = i</p>
        </div>
      </div>

      <div className="mt-2 flex items-center justify-between gap-2">
        <span className="text-[10px] text-muted">3/4 sample tests</span>
        <span className="flex gap-1.5">
          <span className="rounded-sm border border-line px-2 py-0.5 text-[10px] text-muted">Run</span>
          <span className="rounded-sm bg-brand px-2 py-0.5 text-[10px] font-medium text-void">Submit</span>
        </span>
      </div>
    </PreviewFrame>
  );
}

function RecommendationsPreview() {
  return (
    <PreviewFrame title="Recommendations · sample data">
      <div className="space-y-1.5">
        {[
          {
            title: 'Rebuild recursion basics',
            reason: 'Prerequisite gap',
            body: 'Trees depends on call-stack tracing, which is still weak.',
          },
          {
            title: 'Review hashing with 2 problems',
            reason: 'Spaced review',
            body: 'Confidence dropped since your last session on maps.',
          },
        ].map((item) => (
          <div key={item.title} className="rounded-sm border border-line bg-surface px-2 py-1.5">
            <div className="flex items-center justify-between gap-2">
              <p className="truncate text-[10px] font-medium text-ice">{item.title}</p>
              <span className="shrink-0 rounded-sm border border-brand-line bg-brand-soft px-1 py-0.5 text-[9px] text-brand">
                {item.reason}
              </span>
            </div>
            <p className="mt-0.5 text-[9px] text-muted">{item.body}</p>
            <div className="mt-1 flex gap-1.5">
              <span className="rounded-sm bg-brand px-1.5 py-0.5 text-[9px] font-medium text-void">Accept</span>
              <span className="rounded-sm border border-line px-1.5 py-0.5 text-[9px] text-muted">Dismiss</span>
            </div>
          </div>
        ))}
      </div>
    </PreviewFrame>
  );
}

function AnalyticsPreview() {
  const bars = [38, 52, 44, 68, 61, 76, 84, 72, 88, 95];
  return (
    <PreviewFrame title="Analytics · sample data">
      <div className="flex items-end justify-between gap-1" aria-hidden="true">
        {bars.map((height, index) => (
          <span
            key={index}
            className={cn('w-full rounded-t-[2px]', index > 6 ? 'bg-brand' : 'bg-brand/45')}
            style={{ height: `${Math.round(height * 0.55)}px` }}
          />
        ))}
      </div>
      <div className="mt-2 grid grid-cols-3 gap-1.5">
        {[
          ['Mastered', '9'],
          ['Developing', '7'],
          ['Weak', '4'],
        ].map(([label, value]) => (
          <div key={label}>
            <p className="text-[9px] uppercase tracking-[0.08em] text-muted-dim">{label}</p>
            <p className="font-mono text-xs text-ice">{value}</p>
          </div>
        ))}
      </div>
      <p className="mt-2 text-[9px] text-muted">Mastery trend · last 30 days</p>
    </PreviewFrame>
  );
}

/* ------------------------------------------------------------------ */
/* Content                                                             */
/* ------------------------------------------------------------------ */

const journeys = [
  {
    icon: Compass,
    title: 'Assess',
    body: 'Start from the skill catalogue and real practice attempts. Nothing is assumed mastered because a page was opened.',
  },
  {
    icon: Network,
    title: 'Analyse',
    body: 'Concept-level estimates and prerequisite edges reveal which foundation is fragile and what it is blocking.',
  },
  {
    icon: Route,
    title: 'Adapt',
    body: 'The next activity is chosen from your evidence: a prerequisite gap, a weak concept, a review, or the next item in a path.',
  },
  {
    icon: TrendingUp,
    title: 'Improve',
    body: 'Each submission updates the estimate. Progress reflects completed activity, then the cycle repeats.',
  },
];

const features = [
  {
    icon: Network,
    title: 'Prerequisite-aware skill graph',
    body: 'Concepts are nodes and prerequisites are edges, so a gap is visible before it blocks the next topic.',
  },
  {
    icon: Target,
    title: 'Concept-level mastery',
    body: 'A probability per skill, always shown with its confidence and evidence count — never a bare score.',
  },
  {
    icon: MessageSquare,
    title: 'Explainable next step',
    body: 'Recommendations carry a reason in plain language and can be accepted, dismissed or completed.',
  },
  {
    icon: Code2,
    title: 'Practice in three languages',
    body: 'C++, Java and Python problems with starter code, sample tests and a full verdict on submit.',
  },
  {
    icon: ShieldCheck,
    title: 'Execution outside the browser',
    body: 'Submissions are designed to run in an isolated worker with time, memory and filesystem limits.',
  },
  {
    icon: BarChart3,
    title: 'Progress, not page views',
    body: 'Mastery trends, practice consistency, weakest concepts and recorded study time in one place.',
  },
];

const languages = [
  {
    name: 'C++',
    detail: 'STL containers and manual memory reasoning for interview-style problems.',
    snippet: 'vector<int> solve(const vector<int>& nums)',
  },
  {
    name: 'Java',
    detail: 'Collections, generics and object-oriented problem decomposition.',
    snippet: 'public static int[] solve(int[] nums)',
  },
  {
    name: 'Python',
    detail: 'Concise reference solutions and fast iteration while learning a concept.',
    snippet: 'def solve(nums: list[int]) -> list[int]:',
  },
];

const showcases = [
  {
    id: 'dashboard',
    title: 'Adaptive dashboard',
    to: '/dashboard',
    icon: LayoutDashboard,
    body: 'One place for your current path, mastery snapshot, practice streak and the single next action worth taking.',
    preview: <DashboardPreview />,
    span: 'lg:col-span-3',
  },
  {
    id: 'skill-graph',
    title: 'Interactive skill graph',
    to: '/skill-graph',
    icon: Network,
    body: 'Explore how concepts depend on each other. Select a node to see its evidence, or search to find the concept you need.',
    preview: <SkillGraphPreview />,
    span: 'lg:col-span-3',
  },
  {
    id: 'coding-lab',
    title: 'Coding lab',
    to: '/coding-lab',
    icon: Terminal,
    body: 'Read the problem, edit starter code, run the sample tests, then submit for the isolated verdict.',
    preview: <CodingLabPreview />,
    span: 'lg:col-span-2',
  },
  {
    id: 'recommendations',
    title: 'Personalised recommendations',
    to: '/recommendations',
    icon: Sparkles,
    body: 'Every suggestion explains why it appeared and what it unlocks. You stay in control of what to accept.',
    preview: <RecommendationsPreview />,
    span: 'lg:col-span-2',
  },
  {
    id: 'analytics',
    title: 'Learning analytics',
    to: '/analytics',
    icon: Gauge,
    body: 'Track mastery over time, compare practice consistency and see which concepts are weakest right now.',
    preview: <AnalyticsPreview />,
    span: 'lg:col-span-2',
  },
];

const PREVIEW_NOTE = 'Interface previews use sample data. Live figures come from the platform backend.';

export default function LandingPage() {
  useDocumentTitle('Learn. Adapt. Master.');
  const location = useLocation();

  // Section links work from any public page: `/` + hash mounts this screen and
  // then scrolls. The motion preference is honoured instead of forcing smooth
  // scrolling on learners who disabled it.
  useEffect(() => {
    if (!location.hash) return;
    const target = document.getElementById(location.hash.slice(1));
    if (!target) return;

    const prefersReducedMotion =
      window.matchMedia('(prefers-reduced-motion: reduce)').matches ||
      document.documentElement.dataset.reduceMotion === 'true';

    target.scrollIntoView({ behavior: prefersReducedMotion ? 'auto' : 'smooth', block: 'start' });
  }, [location.hash]);

  return (
    <div>
      {/* Hero ---------------------------------------------------------- */}
      <section className="relative overflow-hidden border-b border-line">
        <div aria-hidden="true" className="grid-surface pointer-events-none absolute inset-0 opacity-60" />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-40 left-1/2 h-80 w-[46rem] -translate-x-1/2 rounded-full bg-brand/10 blur-[120px]"
        />

        <div className="relative mx-auto grid w-full max-w-6xl items-center gap-10 px-4 py-14 md:px-6 md:py-20 lg:grid-cols-[minmax(0,1fr)_minmax(0,30rem)] lg:gap-14 lg:py-24">
          <div>
            <Badge variant="outline" className="border-brand-line bg-brand-soft text-brand">
              Adaptive learning for programming
            </Badge>

            <p className="mt-5 text-2xs font-semibold uppercase tracking-[0.24em] text-muted">
              Learn. Adapt. Master.
            </p>

            <h1 className="mt-3 max-w-xl text-4xl font-semibold leading-[1.06] tracking-[-0.02em] text-ice sm:text-5xl">
              Learning that understands <span className="text-brand">how you think</span>.
            </h1>

            <p className="mt-5 max-w-xl text-base text-muted md:text-lg">
              ADAPTIQ analyses your learning behaviour and concept-level mastery, then shows you the weakest
              prerequisite behind the topic you are stuck on. Practice becomes evidence, and the evidence chooses what
              you do next.
            </p>

            <div className="mt-7 flex flex-wrap items-center gap-3">
              <Link to="/register" className={buttonStyles('primary', 'lg')}>
                Get Started
                <ArrowRight aria-hidden="true" className="size-4" />
              </Link>
              <Link to="/#product" className={buttonStyles('secondary', 'lg')}>
                Explore Platform
              </Link>
            </div>

            <p className="mt-4 max-w-lg text-xs text-muted">
              No claim of perfect prediction: every estimate is shown with its confidence and evidence behind it.
            </p>

            <dl className="mt-10 grid max-w-xl grid-cols-2 gap-x-6 gap-y-5 sm:grid-cols-3">
              {[
                { label: 'Languages', value: 'C++ · Java · Python' },
                { label: 'Mastery model', value: 'Per concept' },
                { label: 'Next step', value: 'Always explained' },
              ].map((item) => (
                <div key={item.label} className="border-l border-line pl-4">
                  <dt className="text-2xs uppercase tracking-[0.08em] text-muted">{item.label}</dt>
                  <dd className="mt-1 text-sm text-ice">{item.value}</dd>
                </div>
              ))}
            </dl>
          </div>

          <figure className="min-w-0">
            <div aria-hidden="true">
              <DashboardPreview />
            </div>
            <figcaption className="mt-2 text-2xs text-muted-dim">{PREVIEW_NOTE}</figcaption>
          </figure>
        </div>
      </section>

      {/* Product showcase --------------------------------------------- */}
      <section id="product" className="scroll-mt-20">
        <div className="mx-auto w-full max-w-6xl px-4 py-14 md:px-6 md:py-20">
          <div className="max-w-2xl">
            <p className="text-2xs font-semibold uppercase tracking-[0.16em] text-brand">The platform</p>
            <h2 className="mt-3 text-3xl font-semibold text-ice md:text-[2.1rem]">
              Five surfaces, one learning model.
            </h2>
            <p className="mt-3 text-sm text-muted md:text-base">
              Diagnosis, practice and progress are separate screens — but they read the same mastery record, so what you
              see in the graph is what the recommendation is based on.
            </p>
          </div>

          <div className="mt-9 grid gap-4 lg:grid-cols-6">
            {showcases.map((surface) => {
              const Icon = surface.icon;
              return (
                <article
                  key={surface.id}
                  className={cn(
                    'flex flex-col rounded-lg border border-line bg-surface p-4 transition-colors duration-150 hover:border-line-strong',
                    surface.span,
                  )}
                >
                  <div aria-hidden="true" className="pointer-events-none">
                    {surface.preview}
                  </div>

                  <div className="mt-4 flex items-start gap-2.5">
                    <span className="mt-0.5 flex size-8 shrink-0 items-center justify-center rounded-md border border-brand-line bg-brand-soft text-brand">
                      <Icon aria-hidden="true" className="size-4" />
                    </span>
                    <div className="min-w-0">
                      <h3 className="text-base font-semibold text-ice">{surface.title}</h3>
                      <p className="mt-1 text-sm text-muted">{surface.body}</p>
                    </div>
                  </div>

                  <Link
                    to={surface.to}
                    className="mt-4 inline-flex min-h-11 items-center gap-1.5 self-start text-sm font-medium text-brand transition-colors hover:text-brand-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand focus-visible:ring-offset-2 focus-visible:ring-offset-void"
                  >
                    Open {surface.title.toLowerCase()}
                    <ArrowRight aria-hidden="true" className="size-3.5" />
                  </Link>
                </article>
              );
            })}
          </div>

          <p className="mt-4 text-xs text-muted">
            Preview illustrations only. The live screens require an account and read data through the API layer.
          </p>
        </div>
      </section>

      {/* How it works -------------------------------------------------- */}
      <section id="how-it-works" className="scroll-mt-20 border-y border-line bg-surface-sunken">
        <div className="mx-auto w-full max-w-6xl px-4 py-14 md:px-6 md:py-20">
          <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
            <div className="max-w-2xl">
              <p className="text-2xs font-semibold uppercase tracking-[0.16em] text-brand">How it works</p>
              <h2 className="mt-3 text-3xl font-semibold text-ice md:text-[2.1rem]">
                Assess, analyse, adapt, improve.
              </h2>
              <p className="mt-3 text-sm text-muted md:text-base">
                A conventional platform stops at pass or fail. ADAPTIQ closes the loop, so each attempt changes the model
                of your understanding — and the model decides what comes next.
              </p>
            </div>
            <p className="max-w-xs text-xs text-muted">
              Four steps, repeated as you practise. No step depends on a hidden “AI knows best” claim.
            </p>
          </div>

          <ol className="mt-9 grid gap-3 md:grid-cols-2 lg:grid-cols-4">
            {journeys.map((step, index) => {
              const Icon = step.icon;
              return (
                <li key={step.title} className="rounded-lg border border-line bg-surface p-5">
                  <div className="flex items-center justify-between gap-3">
                    <span className="flex size-9 items-center justify-center rounded-md border border-brand-line bg-brand-soft text-brand">
                      <Icon aria-hidden="true" className="size-4" />
                    </span>
                    <span className="font-mono text-2xs text-muted-dim">{String(index + 1).padStart(2, '0')}</span>
                  </div>
                  <h3 className="mt-4 text-lg font-semibold text-ice">{step.title}</h3>
                  <p className="mt-1.5 text-sm text-muted">{step.body}</p>
                </li>
              );
            })}
          </ol>
        </div>
      </section>

      {/* Core features ------------------------------------------------- */}
      <section id="features" className="scroll-mt-20">
        <div className="mx-auto w-full max-w-6xl px-4 py-14 md:px-6 md:py-20">
          <div className="max-w-2xl">
            <p className="text-2xs font-semibold uppercase tracking-[0.16em] text-brand">Core features</p>
            <h2 className="mt-3 text-3xl font-semibold text-ice md:text-[2.1rem]">
              Built around diagnosis, not content volume.
            </h2>
            <p className="mt-3 text-sm text-muted md:text-base">
              Each capability below exists to answer one question: what is the most useful thing to learn next, and why?
            </p>
          </div>

          <div className="mt-9 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {features.map((feature) => {
              const Icon = feature.icon;
              return (
                <article key={feature.title} className="rounded-lg border border-line bg-surface p-5">
                  <span className="flex size-9 items-center justify-center rounded-md border border-line bg-surface-raised text-brand">
                    <Icon aria-hidden="true" className="size-4" />
                  </span>
                  <h3 className="mt-4 text-base font-semibold text-ice">{feature.title}</h3>
                  <p className="mt-1.5 text-sm text-muted">{feature.body}</p>
                </article>
              );
            })}
          </div>
        </div>
      </section>

      {/* Languages ----------------------------------------------------- */}
      <section id="languages" className="scroll-mt-20 border-y border-line bg-surface-sunken">
        <div className="mx-auto w-full max-w-6xl px-4 py-14 md:px-6 md:py-20">
          <div className="grid gap-8 lg:grid-cols-[minmax(0,22rem)_minmax(0,1fr)] lg:gap-12">
            <div>
              <p className="text-2xs font-semibold uppercase tracking-[0.16em] text-brand">Practice languages</p>
              <h2 className="mt-3 text-3xl font-semibold text-ice">Three languages, one prerequisite spine.</h2>
              <p className="mt-3 text-sm text-muted">
                Practice starts with the languages most used to teach fundamentals and prepare for interviews.
                Additional languages are deliberately out of scope until the execution boundary is proven.
              </p>
              <div className="mt-6 flex flex-wrap gap-2">
                {['Arrays', 'Strings', 'Hashing', 'Recursion', 'Trees', 'Graphs', 'Dynamic Programming'].map((topic) => (
                  <span key={topic} className="rounded-sm border border-line bg-surface px-2.5 py-1 text-xs text-muted">
                    {topic}
                  </span>
                ))}
              </div>
            </div>

            <div className="grid gap-3 sm:grid-cols-3">
              {languages.map((language) => (
                <article key={language.name} className="flex flex-col rounded-lg border border-line bg-surface p-4">
                  <div className="flex items-center gap-2">
                    <Code2 aria-hidden="true" className="size-4 text-brand" />
                    <h3 className="text-base font-semibold text-ice">{language.name}</h3>
                  </div>
                  <p className="mt-2 flex-1 text-sm text-muted">{language.detail}</p>
                  <code className="mt-3 block overflow-hidden rounded-sm border border-line bg-surface-sunken px-2 py-1.5 font-mono text-2xs text-muted">
                    {language.snippet}
                  </code>
                </article>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Adaptive approach -------------------------------------------- */}
      <section id="approach" className="scroll-mt-20">
        <div className="mx-auto w-full max-w-6xl px-4 py-14 md:px-6 md:py-20">
          <div className="grid gap-8 lg:grid-cols-2 lg:gap-12">
            <div>
              <p className="text-2xs font-semibold uppercase tracking-[0.16em] text-brand">The adaptive approach</p>
              <h2 className="mt-3 text-3xl font-semibold text-ice">Adaptive, not automatic.</h2>
              <div className="mt-4 space-y-4 text-sm text-muted md:text-base">
                <p>
                  ADAPTIQ separates three things a simpler platform conflates: what you attempted, what the learning
                  model estimates you understand, and how confident it is in that estimate. A concept you passed once is
                  not treated the same as a concept you have applied repeatedly.
                </p>
                <p>
                  Mastery is represented as a probability per skill with an evidence count, then presented as a band —
                  mastered, developing, weak, or not started. Prerequisites form a directed graph, so the platform can
                  explain that a topic is not ready because the concept underneath it is fragile.
                </p>
                <p>
                  Recommendations are ranked from that same record and always state a reason code in plain language.
                  Accept, dismiss or complete them; the next suggestion changes with your response.
                </p>
              </div>
            </div>

            <div className="rounded-lg border border-line bg-surface p-6">
              <div className="flex items-center gap-2">
                <BookOpen aria-hidden="true" className="size-4 text-brand" />
                <h3 className="text-lg font-semibold text-ice">Where the line is</h3>
              </div>
              <ul className="mt-4 space-y-3 text-sm text-muted">
                {[
                  'No guarantee of learning outcomes, and no claim that the model is always right.',
                  'Sample and generated data are labelled wherever they appear.',
                  'Hidden test cases are never returned to the browser.',
                  'Execution is designed to happen outside the browser, in a limited worker.',
                  'The learner stays in control: recommendations can be dismissed.',
                ].map((item) => (
                  <li key={item} className="flex gap-2.5">
                    <CheckCircle2 aria-hidden="true" className="mt-0.5 size-4 shrink-0 text-brand" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      </section>

      {/* CTA ----------------------------------------------------------- */}
      <section className="border-t border-line bg-surface-sunken">
        <div className="mx-auto w-full max-w-6xl px-4 py-14 md:px-6 md:py-16">
          <div className="flex flex-col gap-6 md:flex-row md:items-center md:justify-between">
            <div className="max-w-2xl">
              <div className="flex items-center gap-2">
                <Layers aria-hidden="true" className="size-4 text-brand" />
                <p className="text-2xs font-semibold uppercase tracking-[0.16em] text-brand">Start here</p>
              </div>
              <h2 className="mt-3 text-2xl font-semibold text-ice md:text-3xl">
                Find the concept that is actually holding you back.
              </h2>
              <p className="mt-2 max-w-xl text-sm text-muted">
                Create an account, set your starting language, and open the workspace. This build runs on local sample
                data while the learning backend is developed separately.
              </p>
            </div>

            <div className="flex flex-wrap gap-3">
              <Link to="/register" className={buttonStyles('primary', 'lg')}>
                Get Started
                <ArrowRight aria-hidden="true" className="size-4" />
              </Link>
              <Link to="/login" className={buttonStyles('secondary', 'lg')}>
                Sign in
              </Link>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
