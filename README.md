# ADAPTIQ

**Learn. Adapt. Master.**

ADAPTIQ (Adaptive Intelligence Quotient) is an AI-powered adaptive learning platform for technical
skills. It begins with programming and data structures & algorithms (DSA), analyses learning outcomes
and behaviour, estimates concept mastery, identifies recurring mistakes and prerequisite gaps, and
recommends what to learn or practise next.

> **Project status: Phase 1 — frontend foundation.**
> The repository contains the ADAPTIQ specification set, the repository standards, and a React/TypeScript
> frontend: routing, design system, responsive layouts, and a typed API integration layer running on
> local fixtures. The backend — authentication, database, execution engine, and learning engine — does
> not exist yet. See [Current project status](#current-project-status).

---

## Table of contents

- [Vision](#vision)
- [Problem statement](#problem-statement)
- [Objectives](#objectives)
- [Core features](#core-features)
- [The adaptive learning concept](#the-adaptive-learning-concept)
- [Skill graph and mastery tracking](#skill-graph-and-mastery-tracking)
- [Supported programming languages](#supported-programming-languages)
- [Technology stack](#technology-stack)
- [High-level architecture](#high-level-architecture)
- [Repository structure](#repository-structure)
- [Documentation](#documentation)
- [Development roadmap](#development-roadmap)
- [Prerequisites](#prerequisites)
- [Local setup](#local-setup)
- [Contribution guidelines](#contribution-guidelines)
- [Security](#security)
- [Current project status](#current-project-status)

---

## Vision

ADAPTIQ aims to be a premium technical-learning platform that treats learning as a measurable,
personalised journey rather than a sequence of scored exercises. Every learner should always know
three things:

1. **Where they are** — which concepts they have genuinely mastered, which are developing, and which
   are weak.
2. **Why they are stuck** — which prerequisite concept or recurring mistake is holding them back.
3. **What to do next** — a concrete, explainable next step, not a generic suggestion.

The long-term goal is a foundation that extends beyond programming to other technical domains while
keeping recommendations transparent and revisable.

## Problem statement

Learners working on programming and DSA frequently receive a score with no actionable diagnosis. A
failed submission, a half-solved problem, or a lucky pass all look alike in a gradebook. Without a
concept-level model of what a learner actually understands, practice becomes trial and error:

- Scores do not reveal *why* a learner is struggling (a missing prerequisite, a fragile mental model,
  or an unfamiliar problem pattern).
- Prerequisite gaps compound silently — learners attempt advanced topics before the foundations are
  secure.
- Recommendations are generic ("try more array problems") instead of specific and justified.
- Progress is measured by activity (pages opened, problems attempted) rather than demonstrated
  mastery.

Primary users are students and self-learners studying programming, DSA, and technical subjects.

## Objectives

- Provide structured learning paths from fundamentals upward.
- Provide a coding practice environment with a real submission workflow.
- Estimate **concept-level mastery**, separated from the confidence and evidence behind it.
- Model prerequisites as an explicit, validated **skill graph**.
- Produce **explainable recommendations** with a stated reason.
- Provide progress analytics and submission history.
- Keep the platform extensible to additional technical domains.

## Core features

The MVP scope defined by the product requirements:

| Area | Feature |
| --- | --- |
| Accounts | Registration, login, logout, and learner profile |
| Catalogue | Skills catalogue, prerequisite graph, learning paths, curated questions |
| Practice | Coding Lab UI and submission workflow with asynchronous execution jobs |
| Tracking | Learning event capture (question opened, submission, failed tests, hint requested, completion) |
| Insight | Baseline concept mastery estimates and prerequisite-aware recommendations |
| Reporting | Dashboard, mastery views, and learner history |

**Explicitly out of scope for the MVP:** social networking, live classes, payments, institution
administration, native mobile apps, unrestricted autonomous agents, and support for every programming
language.

## The adaptive learning concept

Adaptive learning in ADAPTIQ is a closed loop rather than a static difficulty slider:

1. The learner **studies a concept** inside an ordered learning path.
2. The learner **solves a problem** in the Coding Lab and submits code.
3. The submission is executed by an **isolated worker**, and results plus learning events are stored.
4. A **knowledge-tracing model** updates the learner's mastery estimate for every skill attached to
   the question, together with an evidence count and confidence value.
5. The **recommendation service** uses mastery, prerequisites, difficulty, and history to propose the
   next concept or question, and states why.
6. The learner can **accept, dismiss, or give feedback** on a recommendation, which feeds the next
   iteration.

Design principles that follow from this loop:

- Time-on-task is **not** treated as proof of understanding.
- Mastery values are always shown with their confidence and evidence, never as a bare percentage.
- Recommendations must be explainable and revisable; a recommendation the learner rejects is
  evidence, not noise.
- Guidance produced by the AI assistant is labelled as generated content and grounded in the current
  question and approved content.
- Sample or synthetic metrics are labelled as sample data, and synthetic data validates pipelines but
  never proves learning efficacy.

## Skill graph and mastery tracking

**Skill graph.** Skills are nodes; prerequisites are directed edges with a relationship type. The
graph is validated (acyclic, no dangling prerequisites, consistent ordering) before it is used for
recommendations, and learning paths reference skills rather than duplicating curriculum logic.

**Mastery tracking.** Mastery is stored per learner per skill as a probability in the range 0–1,
alongside a confidence value, an evidence count, and the governing model version. The MVP starts with
transparent Bayesian Knowledge Tracing (BKT); any claim about model effectiveness is deferred until
the model has been evaluated on real, consented data. A learner's skill state is presented as
mastered / developing / weak / not started, using text and icons as well as colour.

## Supported programming languages

The initial language set is **C++, Java, and Python**.

Additional languages are out of scope until the execution boundary, question catalogue, and content
authoring workflow are proven with this initial set.

## Technology stack

The stack below is the documented decision for the platform. It is a plan, not a claim of
implementation — none of these components are wired up yet.

| Layer | Technology |
| --- | --- |
| Frontend | React, TypeScript, Vite, Tailwind CSS |
| Frontend tooling | Monaco Editor, React Flow, Recharts, React Router, optional TanStack Query |
| Backend | FastAPI, Pydantic, SQLAlchemy, Alembic |
| Database | PostgreSQL (Alembic migrations are the schema source of truth) |
| ML and graph | NumPy, Pandas, scikit-learn, NetworkX; Bayesian Knowledge Tracing for baseline mastery |
| Execution | Separate isolated worker/sandbox — never inside the API process |
| Testing | Pytest (backend), Vitest (frontend), Playwright (end-to-end) |

## High-level architecture

ADAPTIQ starts as a **modular monolith** with clear internal boundaries, deliberately avoiding
premature microservices.

```text
Browser (React + TypeScript)
        │
        ▼
FastAPI  ── validation ── auth ── services ── repositories ──▶ PostgreSQL
        │
        ├──▶ Submission queue ──▶ Isolated execution worker ──▶ results & events
        │
        └──▶ ML engine (BKT mastery, graph validation, recommendations)
```

Boundaries that hold from day one:

- **Frontend** owns presentation and API access only; it holds no business rules and no secrets.
- **API** keeps route handlers thin; business logic lives in services.
- **ML engine** is a separate module with its own data, training, and evaluation code.
- **Execution** is an isolated worker. Arbitrary learner code must never run inside the FastAPI
  process or unrestricted on the host.
- **Database** changes only through Alembic migrations.
- Identity is always derived from the authenticated principal — never from a client-supplied user ID.

Operations baseline: environment-variable configuration, structured logs with secret redaction,
`/health` and `/ready` endpoints, and request/job identifiers for traceability.

## Repository structure

```text
AdaptIQ/
│
├── .github/
│   ├── ISSUE_TEMPLATE/           # Bug report and feature request forms
│   ├── workflows/                # CI workflows
│   └── PULL_REQUEST_TEMPLATE.md
│
├── Documents/                    # ADAPTIQ specification set (15 reference documents)
│
├── docs/
│   └── decisions/                # Architecture Decision Records
│
├── frontend/                     # React + TypeScript + Vite application
├── backend/                      # FastAPI application, services, and Alembic migrations
├── ml_engine/                    # Mastery models, graph validation, recommendations, training
├── datasets/                     # Curated data (raw, processed, training, evaluation)
├── database/                     # Schema and seed assets
├── execution/                    # Isolated runner configuration
├── scripts/                      # Developer and maintenance scripts
├── tests/                        # Cross-cutting and end-to-end tests
│
├── README.md
├── CHANGELOG.md
├── CONTRIBUTING.md
├── SECURITY.md
├── .env.example
├── .gitignore
└── LICENSE                       # MIT
```

Application directories are intentionally empty in Phase 0 apart from `.gitkeep` placeholders.

## Documentation

The specification set lives in [`Documents/`](Documents/) and is the source of truth for ADAPTIQ. It
is preserved verbatim; do not rename, replace, or duplicate these files.

| # | Document | Covers |
| --- | --- | --- |
| 01 | `01_PRD.docx` | Product vision, users, MVP scope, requirements |
| 02 | `02_UI_Rulebook.docx` | Brand, palette, typography, components, accessibility |
| 03 | `03_Architecture.docx` | Modular monolith architecture and technology stack |
| 04 | `04_Database_Schema.docx` | Tables, relationships, indexes, migration order |
| 05 | `05_API_Contract.docx` | Endpoints, conventions, status codes, security rules |
| 06 | `06_AI_Guardrails.docx` | Coding-agent process and in-product AI guardrails |
| 07 | `07_README_Guide.docx` | Stack summary, repository map, setup outline |
| 08 | `08_Implementation_Roadmap.docx` | M0–M9 milestones and acceptance criteria |
| 09 | `09_Local_Setup.docx` | Prerequisites, local setup, troubleshooting |
| 10 | `10_Feature_Specs.docx` | Per-feature specifications and acceptance |
| 11 | `11_Authentication_Authorization.docx` | Identity, sessions, roles, protection |
| 12 | `12_MCP_Strategy.docx` | Model Context Protocol stance (deferred) |
| 13 | `13_Integrations.docx` | AI provider, execution, storage, email, monitoring |
| 14 | `14_Testing_Strategy.docx` | Unit, integration, E2E, security, ML evaluation |
| 15 | `15_Debugging_Playbook.docx` | Debugging loop and bug-report standard |

Architecture decisions that shape the codebase are recorded as ADRs in
[`docs/decisions/`](docs/decisions/).

## Development roadmap

Milestones are taken from the implementation roadmap. Each milestone is independently verifiable and
has its own acceptance criteria.

| Milestone | Scope | Status |
| --- | --- | --- |
| M0 | Repository structure, skeletons, lint/format, `.env.example`, `.gitignore`, health endpoint | **In progress** — repository foundation complete; application skeletons pending |
| M1 | PostgreSQL, SQLAlchemy, Alembic, users/profiles, register/login/logout, current user | Not started |
| M2 | Skills, prerequisites, paths, questions, test cases, seed content | Not started |
| M3 | Frontend shell: design tokens, navigation, dashboard, skills, graph, paths | Not started |
| M4 | Coding Lab: editor, languages, run/submit, async jobs, mock runner | Not started |
| M5 | Learning event capture and validation | Not started |
| M6 | Baseline BKT mastery and graph validation | Not started |
| M7 | Rule-based, explainable recommendations | Not started |
| M8 | Evaluated ML (clustering, weakness prediction) — only with real labelled data | Not started |
| M9 | Secure pilot: sandbox selection, limits, audit, backups, security tests | Not started |

## Prerequisites

- **Operating system:** Windows 11 (primary development environment) or a comparable supported OS
- **Python 3.12** (recommended baseline)
- **Node.js LTS with npm**
- **PostgreSQL** (local instance)
- **Git**

Docker is **not** assumed to be installed, and no container-based workflow is configured yet. A secure
execution sandbox must be selected and tested before any learner code is executed.

## Local setup

> The **frontend is runnable now**. The **backend does not exist yet**, so the API steps below describe
> the intended flow rather than runnable commands. Refer to `Documents/09_Local_Setup.docx` for the
> authoritative guide.

### Frontend (available now)

```bash
cd frontend
npm install
npm run dev          # dev server on http://127.0.0.1:5173
npm run typecheck    # TypeScript project build, no emit
npm run build        # type-check + production build to dist/
```

The interface runs against local fixtures by default (`VITE_USE_MOCK_API=true`). Copy
`frontend/.env.example` to `frontend/.env.local` and set `VITE_USE_MOCK_API=false` to call a real API at
`VITE_API_BASE_URL` instead — no feature code changes.

### Backend (planned)

1. **Create the database** — create a local PostgreSQL database (suggested name: `adaptiq`) using
   `psql` or pgAdmin. Keep the password private.
2. **Configure the backend environment** — create a virtual environment in `backend/`, activate it,
   and install the backend requirements file.
3. **Create the environment file** — copy `.env.example` to `.env` and set `DATABASE_URL` and
   `FRONTEND_ORIGIN`. Confirm `.env` is not tracked by Git.
4. **Apply migrations** — run the configured Alembic upgrade command once migrations exist.
5. **Start the API** — run the FastAPI app with Uvicorn and verify `/health` and `/docs`.
6. **Start the frontend** — install dependencies in `frontend/` and run the Vite dev server; confirm
   the API base URL and CORS origin match.

**Environment variables** (names only — never commit values):

| Variable | Purpose |
| --- | --- |
| `DATABASE_URL` | PostgreSQL connection string for local development |
| `FRONTEND_ORIGIN` | Origin allowed by CORS (commonly the Vite dev URL) |
| `SECRET_KEY` | Local signing/session secret |
| `ACCESS_TOKEN_EXPIRE_MINUTES` | Token lifetime, if token-based sessions are selected |
| `AI_PROVIDER_API_KEY` | Optional; server-side only, for AI-assisted guidance |

Copy `.env.example` to `.env` to get started. `.env` is gitignored and must never be committed.

## Contribution guidelines

Work is organised around small, reviewable changes:

- `main` holds the stable project foundation; `develop` is the integration branch.
- Feature work uses `feature/<short-slug>`, fixes use `fix/<short-slug>`, documentation uses
  `docs/<short-slug>`.
- Commits follow [Conventional Commits](https://www.conventionalcommits.org/) (`docs:`, `chore:`,
  `feat:`, `fix:`, `test:`, `refactor:`).
- Pull requests target `develop` (or `main` for documentation and repository-standard changes) and
  must state what changed, why, how it was verified, and what remains unverified.

Full details — including the pull request checklist and code standards — are in
[`CONTRIBUTING.md`](CONTRIBUTING.md).

Never commit credentials, `.env` files, API keys, database passwords, authentication secrets, private
learner information, sensitive datasets, or hidden test cases.

## Security

ADAPTIQ handles learner accounts and code submissions, so security is a first-class requirement:

- Passwords are stored only as modern hashes (Argon2id preferred); never plaintext.
- Authorization is enforced server-side on every protected operation; UI guards are convenience only.
- Hidden test cases are never exposed to learners through any API.
- Arbitrary learner code runs only inside an isolated worker with CPU, memory, time, filesystem,
  process, and network limits — never inside the API process and never unrestricted on the host.
- Logs are structured and redacted; credentials, cookies, authorization headers, and reset tokens are
  never logged.
- Secrets are supplied through environment variables and kept out of version control.

To report a vulnerability, do **not** open a public issue. Follow the responsible disclosure process
in [`SECURITY.md`](SECURITY.md).

## Current project status

**Phase 1 — frontend foundation.** The interface exists and runs; the platform behind it does not.

### Implemented

- The 15-document ADAPTIQ specification set in `Documents/` (preserved unchanged).
- Repository directory structure and standards: `README.md`, `CHANGELOG.md`, `CONTRIBUTING.md`,
  `SECURITY.md`, `.gitignore`, `.env.example`, issue/PR templates, and a repository-checks workflow.
- **Frontend application** (`frontend/`): React 19 + TypeScript + Vite, Tailwind CSS v4 design tokens
  from the brand rulebook, routing for all public and authenticated routes, responsive public and
  application layouts (mobile drawer, tablet icon rail, desktop sidebar), and a component library
  (buttons, inputs, selects, cards, badges, modals, confirms, dropdowns, tooltips, tabs, switches,
  tables, loading/empty/error states, progress).
- **Screens**: landing, sign in, register, dashboard, learning paths (+ detail), skill catalogue
  (+ detail), interactive prerequisite graph, Coding Lab (Monaco + submission results), analytics,
  recommendations, profile, settings, and a 404.
- **API integration layer**: central Axios client with request IDs, cookie-based session support,
  normalised `{code, message, field_errors, request_id}` errors, typed endpoint modules for the
  documented contract, TanStack Query keys, and a fixture-backed mock API implementing the same
  interface.
- **Mock authentication** for route previews, labelled throughout the UI as development scaffolding.

### Not implemented

- Any backend: FastAPI, PostgreSQL, SQLAlchemy, Alembic, authentication, execution worker, mastery
  model, recommendation engine. The frontend therefore runs on fixtures.
- Real code execution, real mastery values, real recommendations, or real learner accounts. Every
  mock-backed screen says so.

### Planned

- Everything else in the roadmap: backend and frontend skeletons, database and authentication,
  catalogue and skill graph, Coding Lab with isolated execution, event tracking, mastery modelling,
  recommendations, evaluated ML, and the secure pilot.

Nothing in this repository should be read as a working product. Features are described as planned
until they exist in code and are verified.

## License

Released under the MIT License. See [`LICENSE`](LICENSE).
