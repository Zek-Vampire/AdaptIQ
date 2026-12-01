# Architecture Decision Records

This folder holds ADAPTIQ's Architecture Decision Records (ADRs): short documents that capture a
decision that shapes the codebase, the context behind it, and its consequences.

Specification content — product requirements, architecture, schema, API contract, and so on — lives in
[`Documents/`](../../Documents/) and is not duplicated here.

## Convention

- One decision per file, named `NNNN-short-slug.md` with a zero-padded sequence number.
- Start from the structure used in `0001-repository-foundation.md`: status, date, context, decision,
  consequences, and any open questions.
- Status values: `Proposed`, `Accepted`, `Superseded by ADR-NNNN`, `Deprecated`.
- Records are immutable once accepted. To change a decision, add a new ADR that supersedes the old one
  and update the old record's status.

## Index

| ADR | Title | Status |
| --- | --- | --- |
| [0001](0001-repository-foundation.md) | Repository foundation for ADAPTIQ | Proposed |
