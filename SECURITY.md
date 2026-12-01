# Security Policy

ADAPTIQ handles learner accounts, code submissions, and learning records, so security defects are
treated as high priority. This project is currently in **Phase 0 (repository foundation)** and has no
runnable application yet; the policy below applies from the first commit forward.

## Supported versions

| Version | Supported |
| --- | --- |
| 0.1.x | Yes — documentation and repository foundation |
| < 0.1 | No |

Once the platform ships a hosted deployment, this table will be updated with the supported release
lines.

## Reporting a vulnerability

**Do not open a public GitHub issue for a security vulnerability.**

Please report privately through GitHub's [Security Advisories](https://github.com/Zek-Vampire/AdaptIQ/security/advisories/new)
("Report a vulnerability" on the repository's **Security** tab). This keeps the report confidential
while it is investigated.

A useful report includes:

- The affected component (frontend, API, database, ML engine, execution worker) and version or commit.
- A clear description of the issue and its potential impact.
- Reproduction steps or a minimal proof of concept.
- Any conditions required (authentication state, configuration, browser, OS).
- A suggested fix or mitigation, if you have one.

Please do **not** include real credentials, other people's data, or hidden test cases in the report.
Use synthetic examples.

### What to expect

- Acknowledgement of the report.
- An assessment of severity and reproducibility, and a decision on the fix.
- Notification when a fix is released, and credit in the advisory if you would like it.

Please give reasonable time to investigate and ship a fix before any public disclosure.

## Scope

In scope once implemented:

- Authentication, session handling, and authorization bypass
- Cross-user data access (learners reaching another learner's profile, submissions, events, mastery,
  or recommendations)
- Exposure of hidden test cases or expected outputs
- Sandbox escape, resource exhaustion, or network/filesystem access from the execution worker
- Injection (SQL, template, command), insecure deserialization, and unsafe file handling
- Secret leakage in source, logs, build output, or API responses
- CORS/CSRF misconfiguration and missing rate limits on authentication endpoints

Out of scope:

- Denial of service from unrealistic traffic volumes against a local development instance
- Vulnerabilities in third-party dependencies that have no reachable impact here (report upstream, and
  tell us if ADAPTIQ is affected)
- Findings that require a compromised developer machine or physical access

## Security practices for contributors

**Never commit**

- `.env` files or any local environment configuration
- API keys, provider tokens, or service credentials
- Database passwords or connection strings containing real credentials
- Authentication secrets, signing keys, or session tokens
- Private learner information or any personal data
- Sensitive or non-licensed datasets
- Hidden test cases, expected outputs, or grading logic intended to stay private

`.gitignore` covers the common cases and `.env.example` holds placeholder names only. If you
accidentally commit a secret, treat it as compromised: rotate it immediately, then remove it from the
working tree. Deleting the file in a later commit does not remove it from history.

**Handle secrets correctly**

- Supply configuration through environment variables; keep provider keys server-side only.
- Never expose a provider key, database URL, or signing secret to the frontend bundle.
- Never log credentials, cookies, authorization headers, reset tokens, or submission source code at
  log levels that reach shared storage.
- Store passwords only as modern hashes (Argon2id preferred), never plaintext or reversible
  encryption.

**Enforce authorization server-side**

- Derive the user identity from the authenticated principal on every protected request.
- Never trust client-supplied user IDs, marks, ownership claims, or execution limits.
- UI route guards are convenience only and are never a security boundary.
- Keep hidden test cases out of every learner-facing response.

**Execute code safely**

- Arbitrary learner code must run only in the isolated execution worker with CPU, memory, time,
  filesystem, process, and network limits.
- Never execute learner code inside the FastAPI process or unrestricted on the host.
- Do not enable arbitrary execution in any environment until the isolation design has been tested.

**Handle AI guidance carefully**

- Send the minimum necessary learner data to any AI provider.
- Never send passwords, tokens, hidden test cases, or unrelated personal data.
- Keep provider credentials server-side and define retention and logging rules.

## Repository hygiene

- Inspect `git diff` and `git status` before every commit; this repository is public.
- The CI workflow rejects tracked secret-like files as a safety net, not as a substitute for review.
- Report a suspected leak privately using the process above rather than in a public issue.
