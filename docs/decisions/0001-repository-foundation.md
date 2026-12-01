# ADR-0001: Repository foundation for ADAPTIQ

- **Status:** Proposed (pending owner approval of the documentation folder naming, see below)
- **Date:** 2026-11-29
- **Phase:** 0 — repository foundation
- **Related:** `Documents/03_Architecture.docx`, `Documents/08_Implementation_Roadmap.docx`

## Context

ADAPTIQ is starting implementation with a complete specification set and no application code. The
architecture document defines a modular monolith with separate frontend, API, ML, and execution
boundaries, and the implementation roadmap starts at M0 with repository structure, ignore rules,
environment template, and a health endpoint.

Before any feature work, the repository needs a layout and a set of standards that later milestones
can grow into without moving files or changing conventions. Two facts constrained this phase:

1. The specification set already exists in the repository as fifteen `.docx` documents in
   `Documents/`, and must be preserved verbatim.
2. The architecture document's repository map refers to a `docs/` folder, while the files actually
   live in `Documents/`.

## Decision

1. **Keep the documented modular-monolith layout** as top-level directories: `frontend/`, `backend/`,
   `ml_engine/`, `datasets/`, `database/`, `execution/`, `scripts/`, and `tests/`. No microservices,
   no per-service repositories.
2. **Preserve `Documents/` exactly as-is.** The fifteen reference documents are the source of truth
   and are not renamed, moved, duplicated, or reformatted.
3. **Use `docs/decisions/` for Architecture Decision Records only.** Specification content stays in
   `Documents/`; decisions that shape the codebase are recorded here as numbered ADRs.
4. **Empty directories carry `.gitkeep` placeholders** so the intended structure is visible without
   committing placeholder code.
5. **CI stays minimal in Phase 0.** The workflow verifies foundation files, the presence of the
   fifteen reference documents, and that no secret-like files are tracked. Build, lint, and test jobs
   are added as each application becomes real, rather than stubbing pipelines that verify nothing.
6. **`develop` is the integration branch; `main` holds the stable foundation.** Feature, fix, and
   documentation work happens on short-lived branches with Conventional Commit messages.

## Consequences

- The structure matches the documented architecture, so M1–M4 can add code directly into the existing
  directories without a migration step.
- Two documentation locations exist: `Documents/` for specifications and `docs/decisions/` for
  decisions. This is intentional and must be explained in onboarding material.
- The `docs/` reference in `Documents/03_Architecture.docx` is currently inconsistent with the real
  folder name. Resolving it requires a rename of `Documents/` to `docs/`, which changes the
  specification path and is therefore deferred to the owner.
- Phase 0 adds no dependencies and no application code, so nothing in the repository can build or run
  yet. The README states this explicitly.

## Open question for the owner

Rename `Documents/` to `docs/` so the repository matches the architecture document and the ADR
location, or keep `Documents/` and note the deviation permanently? No rename will be performed without
explicit approval.
