# Contributing to ADAPTIQ

Thank you for your interest in ADAPTIQ. This document describes how work is proposed, built, and
merged. ADAPTIQ is currently in **Phase 0 (repository foundation)**; the application code does not
exist yet, so contributions at this stage are primarily around documentation, repository standards,
and the approved roadmap milestones.

## Ground rules

- Read the specification set in [`Documents/`](Documents/) before proposing a change. Those documents
  are the source of truth for scope, architecture, schema, and API behaviour.
- Do not invent requirements or silently change documented decisions. If a requirement is ambiguous
  or two documents disagree, raise the question before implementing.
- Keep changes small, focused, and independently reviewable. One concern per pull request.
- Never commit credentials, secrets, private learner data, sensitive datasets, or hidden test cases.
- Do not claim something is implemented, tested, or passing unless you verified it.

## Branching strategy

| Branch | Purpose |
| --- | --- |
| `main` | Stable project foundation. Always in a known-good state. |
| `develop` | Integration branch for the next milestone. |
| `feature/<short-slug>` | New functionality, branched from `develop`. |
| `fix/<short-slug>` | Bug fixes, branched from `develop` (or `main` for a hotfix). |
| `docs/<short-slug>` | Documentation-only changes. |

Guidelines:

- Use lowercase, hyphen-separated slugs: `feature/coding-lab-editor`, `fix/cors-origin-check`,
  `docs/api-contract-clarification`.
- Keep branches short-lived; rebase on the target branch before opening a pull request.
- Do not force-push shared branches or rewrite history that others may have based work on.
- Delete branches after merge.

## Commit messages

Commits follow [Conventional Commits](https://www.conventionalcommits.org/en/v1.0.0/):

```text
<type>(<optional scope>): <short imperative summary>

<optional body explaining why, not just what>

<optional footer, e.g. Refs #12>
```

Common types:

| Type | Use for |
| --- | --- |
| `feat` | A new capability |
| `fix` | A bug fix |
| `docs` | Documentation only |
| `chore` | Repository housekeeping, tooling, config |
| `refactor` | Internal restructuring with no behaviour change |
| `test` | Adding or correcting tests |
| `perf` | Performance improvement |
| `build` / `ci` | Build system or CI changes |

Rules:

- Write the summary in the imperative mood, lower case, without a trailing period
  (`chore: establish repository structure`).
- Keep the summary under ~72 characters; put detail in the body.
- Reference the relevant document section or issue where it helps reviewers.
- Never mention secrets, tokens, or private data in a commit message.

## Workflow

1. **Sync.** Update your local `main` and `develop` from `origin`.
2. **Branch.** Create a branch from the correct base using the naming above.
3. **Understand first.** Read the relevant specification documents and existing code before editing.
4. **Plan.** For anything beyond a trivial change, state the approach and the files you intend to
   touch before implementing.
5. **Implement.** Stay inside the approved scope. Avoid unrelated refactors and drive-by formatting.
6. **Verify.** Run the checks that cover your change and record the exact commands and results.
   Include negative paths for validation and authorization changes. Never weaken a check to make it
   pass.
7. **Commit.** One logical change per commit, Conventional Commit message.
8. **Push and open a pull request.**
9. **Review.** Address feedback with additional commits; do not rewrite history under review.

## Pull requests

A pull request is ready when:

- [ ] It targets the correct branch and has a Conventional Commit style title.
- [ ] The description states **what** changed, **why**, and **how it was verified**.
- [ ] It stays within the scope of an approved roadmap milestone or a documentation fix.
- [ ] Relevant specification documents were followed, or the deviation is explained and approved.
- [ ] Tests were added or updated where behaviour changed, and the recorded commands actually ran.
- [ ] No secrets, `.env` files, generated artifacts, datasets, or model checkpoints are included.
- [ ] Any check that could not be run is reported as a limitation, not as a pass.

## Code standards

These apply once implementation begins.

**General**

- Derive identity and authorization from the authenticated principal on the server; never trust a
  client-supplied user ID, mark, ownership claim, or execution limit.
- Validate input at the boundary and return consistent error shapes
  (`{code, message, field_errors?, request_id?}`).
- Structure logs with redaction; never log credentials, cookies, authorization headers, or reset
  tokens.
- Configure behaviour through environment variables; reference the names in `.env.example`, never
  values.

**Backend (FastAPI)**

- Keep route handlers thin; business logic belongs in services, persistence in repositories.
- Change the schema only through Alembic migrations; inspect generated SQL before committing.
- Type your Pydantic schemas explicitly and keep API responses consistent with
  `Documents/05_API_Contract.docx`.

**Frontend (React + TypeScript)**

- Centralise API calls and shared types; components should not call `fetch` directly.
- Follow the design tokens and accessibility rules in `Documents/02_UI_Rulebook.docx`: semantic HTML,
  keyboard access, visible focus, and status conveyed by text or icon as well as colour.
- Handle loading, empty, error, and success states explicitly.

**ML engine**

- Separate training, evaluation, and inference code. Record model versions and parameters.
- Report metrics with the split strategy used (learner-level and chronological holdouts), and never
  evaluate on data seen in training.
- Synthetic data validates pipelines; it does not prove learning effectiveness.

**Execution**

- Arbitrary learner code runs only in the isolated worker with CPU, memory, time, filesystem, process,
  and network limits. Never execute learner code inside the API process or unrestricted on the host.

## Documentation changes

- The files in `Documents/` are preserved verbatim. Do not rename, replace, duplicate, or reformat
  them in a pull request; raise proposed content changes with the owner first.
- Record decisions that shape the codebase as ADRs in [`docs/decisions/`](docs/decisions/), following
  the numbering already in use.
- Keep `CHANGELOG.md` current for user-visible and structural changes.

## Reporting problems

- Bugs and feature requests: use the GitHub issue templates.
- Security vulnerabilities: **do not** open a public issue — follow [`SECURITY.md`](SECURITY.md).
