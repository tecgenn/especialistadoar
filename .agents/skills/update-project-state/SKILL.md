---
name: update-project-state
description: "Preserve project memory after development work. Use after /implement and /code-review, when a task completes, or when the user says 'update state'. Updates project-state.md, marks tickets done, flags review needs for architecture.md, AGENTS.md, CONTEXT.md, or ADRs."
---

# Update Project State

Maintain the operational memory of the project after validated development work.

The main objective is ensuring that a future AI agent, developer, or different model can continue the project without reconstructing previous conversations.

## Core Principle

Responsibilities are separated:

- **`/grill-with-docs`** — understanding, discovery, domain knowledge, terminology, architectural decisions
- **`/implement`** — building changes
- **`/code-review`** — validating implementation quality
- **`/update-project-state`** — preserving project memory

## When To Run

Run after:

- as the step right before `/implement`'s commit (or, when run standalone, before committing)
- completed features
- significant refactors
- before ending a long development session

## Process

### 1. Read project-state.md

Read `docs/agents/project-state.md`. If it does not exist, stop — run `/setup-matt-pocock-skills` first.

Completion criterion: Done when project-state.md has been read or the stop condition triggered.

### 2. Update project-state.md

Analyze what was just built and update the file:

**Frontier** — rewrite this section entirely. Derive it from the issue tracker per `docs/agents/issue-tracker.md`: open tickets with no open blocker and no assignee. Don't reconstruct it from memory of this session — the tracker is the source of truth for ticket status.

**Completed** — append one line at the end of the log (never edit past entries):

```
- **NN** (YYYY-MM-DD) — Ticket title: the behaviour this ticket delivered, in one sentence.
```

One sentence, in the language the log already uses. What the ticket changed in behaviour is the part that has no other home; the files it touched, the checks it ran and the discussion live in the ticket and in `git log --grep "Ticket: NN"`. A long entry is a sign the work was not understood, not a sign it was thorough.

Completion criterion: Done when Frontier rewritten and Completed entry appended.

### 3. Mark the ticket as done

In the configured tracker:

- **Local files** (`.scratch/` or `tickets/`): update the ticket's `Status:` field to `done` and mark all checkboxes as `[x]`
- **GitHub/GitLab**: tick the acceptance-criteria checkboxes the work satisfied before closing — rewrite the issue body via `gh issue edit <n> --body-file -`, flipping `- [ ]` to `- [x]` (the `gh` CLI has no per-checkbox command). Leave any genuinely unmet or unverifiable criterion unchecked and say why in the closing comment. Then close the issue following `docs/agents/issue-tracker.md`'s convention, e.g. `gh issue close <n> --comment "Done — see project-state.md entry NN"`. Don't use a `done` label — it isn't part of the triage vocabulary, and native blockers only clear when the blocking issue is closed.

Completion criterion: Done when ticket is marked done in the tracker.

### 4. Review the memory docs

Run `/review-docs` against the diff this work produced — the commit range you are about to record, or `git diff` when the work is still uncommitted. It returns, per doc, whether `architecture.md`, `AGENTS.md`, `CONTEXT.md` or the ADRs need to change, with the sentence to edit.

Put its findings in the "Review Needed" section of the final report. Do not apply them here: `architecture.md` and `AGENTS.md` wait for the user, and `CONTEXT.md` and the ADRs belong to `/grill-with-docs`.

Completion criterion: Done when `/review-docs` has run for this change and its findings are in the report, or nothing was flagged and the section is omitted.

### 5. Final Report

After analysis, produce a summary:

```markdown
## Updated

- `docs/agents/project-state.md` — Frontier rewritten, completed log appended
- Ticket marked as done in [tracker]

## Review Needed

[Only include items that actually need review — omit this section entirely if nothing was flagged]

### architecture.md
- [what changed and why it needs review]
- **Action:** Run `/grill-with-docs` to rewrite, or edit manually

### AGENTS.md
- [what new rule was detected]
- **Action:** Add the rule manually to `AGENTS.md`

### CONTEXT.md
- [what new concept or term was introduced]
- **Action:** Run `/grill-with-docs` to resolve the term

### ADR
- [what decision needs documenting]
- **Action:** Run `/grill-with-docs` to create the ADR
```

Completion criterion: Done when the final report has been produced.

## Rules

This skill must:

- preserve project continuity
- keep `project-state.md` accurate
- avoid duplicating knowledge
- suggest changes instead of making uncertain decisions
- defer to `/grill-with-docs` for terminology, domain knowledge, and documenting decisions
- flag CONTEXT.md and ADR changes for review instead of modifying them directly
- wait for user confirmation before rewriting `architecture.md` or `AGENTS.md`

This skill must not:

- make architectural decisions
