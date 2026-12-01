## Summary

<!-- What does this pull request change, and why? -->

## Related issue or milestone

<!-- e.g. Refs #12, or M1 (database and authentication) -->

## Type of change

- [ ] `feat` — new capability
- [ ] `fix` — bug fix
- [ ] `docs` — documentation only
- [ ] `chore` / `ci` — tooling, repository standards, or CI
- [ ] `refactor` — internal restructuring with no behaviour change
- [ ] `test` — tests only

## What changed

<!-- A short, concrete list of the files or areas touched and the behaviour that changed. -->

## How it was verified

<!--
Exact commands run and their results. Do not claim a check passed unless you ran it.
List anything you could not run and why.
-->

```text

```

## Security checklist

- [ ] No `.env` files, API keys, tokens, passwords, or other credentials are included.
- [ ] No private learner data, sensitive datasets, or hidden test cases are included.
- [ ] Authorization is enforced server-side; no client-supplied user ID or ownership claim is trusted.
- [ ] No secret or personal data is written to logs.
- [ ] Learner code is not executed inside the API process or unrestricted on the host.

## Review checklist

- [ ] The change stays within an approved milestone or documentation fix; no unrelated refactors.
- [ ] Follows the specification documents in `Documents/` (or the deviation is explained above).
- [ ] Validation, empty, error, and permission paths are handled where relevant.
- [ ] Tests added or updated for behaviour changes.
- [ ] `CHANGELOG.md` updated for user-visible or structural changes.
- [ ] Documentation or ADRs updated where a decision was made.
