# Compliance Docs R1 Implementation Plan

**Goal:** Build Release 1 of `PRD.md`: the US truck Bill of Lading app.

**Spec:** `PRD.md` (requirements FR-1 to FR-24 are not repeated here).

**Execution:** inline in one session. The build is the gate; the repo has no test script.
Pure domain logic gets `node --test` checks under `test/`.

**Architecture:** platform-free domain logic in `src/server/domain/` (rules, freight density,
FMCSA response mapping, Code 128, PDF HTML); Glide adapters in `src/server/services/`;
Fluent metadata in `src/fluent/`; React 18.2 UI Page in `src/client/`.

## Global constraints
- Table names are at most 30 characters: `_bol`, `_bol_line`, `_finding`, `_bol_event`, `_frt_class`.
- Validation is advisory: no `mandatory` columns; findings never block save or finalize.
- Hard blocks only: editing a non-draft BOL, deleting a finalized or voided BOL, changing audit events.
- A missing or unrecognized FMCSA answer is "unable to verify", never "active".
- Build only. No deploy, no merge.

## Phases
- [x] 1. Domain logic and tests (run: `node --import ./test/resolve-ts.mjs --test test/*.test.ts`)
- [ ] 2. Done: tables, roles, ACLs, forms, properties, freight classes. Left: demo data, menu, client scripts
- [ ] 3. Services, business rules, FMCSA client, REST API, PDF
- [ ] 4. UI Page
- [ ] 5. Docs (README walkthrough, PRD deltas), PR

## Review focus
1. A carrier response with missing fields must not read as "active".
2. A finalized BOL must not be editable or deletable by any path, including line items and attachments.
3. Editing a validated draft must not leave a stale "pass".
4. A PDF failure must leave the BOL status unchanged.
5. User text in the PDF HTML must be escaped.
