# Changelog

All notable changes to ADAPTIQ are documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [Unreleased]

### Added

- Frontend foundation in `frontend/`: React 19 + TypeScript + Vite application with Tailwind CSS v4
  design tokens derived from the brand rulebook, React Router routing for every public and
  authenticated route, TanStack Query caching, and a component library covering buttons, inputs,
  textareas, selects, cards, badges, modals, confirmation dialogs, dropdowns, tooltips, tabs,
  switches, tables, progress, and loading/empty/error states.
- Responsive public and application layouts: mobile navigation drawer, tablet icon rail, desktop
  labelled sidebar, and adaptive dashboard, chart, table, and Coding Lab layouts.
- Screens for the landing page, sign in, registration, dashboard, learning paths and path detail,
  skill catalogue and skill detail, interactive prerequisite graph (React Flow), Coding Lab (Monaco
  editor with simulated submission results), analytics (Recharts), recommendations, profile,
  settings, and 404.
- API integration layer: centralised Axios client with request IDs and normalised error handling,
  typed endpoint modules mirroring the documented contract, central query keys, and a fixture-backed
  mock API that implements the same interface behind `VITE_USE_MOCK_API`.
- Mock authentication for route previews, clearly labelled as development scaffolding in the UI and
  in code comments.

### Notes

- The backend does not exist yet, so mastery values, recommendations, and submission verdicts shown
  in the interface are sample data.

## [0.1.0] - 2026-11-29

### Added

- Repository directory foundation for `frontend/`, `backend/`, `ml_engine/`, `datasets/`,
  `database/`, `execution/`, `scripts/`, `tests/`, `docs/decisions/`, and `.github/`.
- Root `README.md` documenting the ADAPTIQ vision, problem statement, objectives, core features,
  adaptive learning concept, skill graph and mastery tracking, supported languages, technology stack,
  high-level architecture, repository structure, roadmap, prerequisites, local setup outline,
  contribution guidelines, security notes, and current status.
- `CONTRIBUTING.md` with the contribution workflow, branch naming conventions, Conventional Commits
  requirements, and pull request expectations.
- `SECURITY.md` with responsible vulnerability disclosure and secret-handling guidance.
- `.env.example` containing placeholder environment variable names only.
- GitHub issue templates for bug reports and feature requests, plus a pull request template.
- Minimal `Repository Checks` CI workflow that verifies foundation files, the ADAPTIQ reference
  document set, and the absence of tracked secret-like files.
- Architecture Decision Record 0001 recording the repository foundation decisions.
- Expanded `.gitignore` covering Python, Node/Vite build output, environment files, credentials,
  IDE configuration, logs, test coverage, temporary files, dataset artifacts, and ML checkpoints.

### Notes

- No application code, database migrations, authentication, execution engine, mastery logic, or
  recommendation algorithm is implemented in this release. Phase 0 establishes structure and
  standards only.
- The 15 ADAPTIQ specification documents in `Documents/` are preserved unchanged.

[Unreleased]: https://github.com/Zek-Vampire/AdaptIQ/compare/v0.1.0...HEAD
[0.1.0]: https://github.com/Zek-Vampire/AdaptIQ/releases/tag/v0.1.0
