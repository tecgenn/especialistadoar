---
name: review-docs
description: "Find which project memory docs a diff made stale — `architecture.md`, `AGENTS.md`, `CONTEXT.md`, an ADR — and report the sentence to replace. Use at the end of a phase, after a ticket lands, or when a change moved the structure, a rule, a term or a decision."
---

# Review Docs

The memory docs go stale silently: the code changes, the doc keeps describing the old shape,
and the next agent reads the doc as truth. This skill reads a diff and answers one question
per doc — **did this change make this doc stale?** — with the sentence to replace and what it
should say.

It reports. The writing belongs elsewhere: `/grill-with-docs` owns `CONTEXT.md` and the ADRs,
and `architecture.md` and `AGENTS.md` wait for the user.

## Process

### 1. Pin the diff

Use the fixed point the user passed (a commit, `HEAD~3`, a branch). With no argument, use
`HEAD~1`; with uncommitted work in play, use `git diff` plus `git status --short`, and say
which one you used.

Read the *shape* of the change first, not the patch: `git diff --stat <point>...HEAD` and
`git diff --name-status <point>...HEAD`. Open a hunk only when a path alone is ambiguous.

Done when you can list the areas the change touches (module added or moved, dependency,
data flow, infra, platform, command, domain term, decision) and the paths that prove each.

### 2. Apply the triggers

| Doc | Triggers |
| --- | --- |
| `docs/agents/architecture.md` | a new or removed module, package, dependency, data flow, infrastructure piece or platform boundary; a component that changed owner or shape |
| `AGENTS.md` | a rule that is now mandatory for every future change: testing, linting, build, commit, deploy, naming |
| `CONTEXT.md` (or each context's `CONTEXT.md` via `CONTEXT-MAP.md`) | a new domain term, a renamed concept, or a changed domain rule the code now encodes |
| `docs/adr/` | a decision that is hard to reverse, surprising without context, and the result of a real trade-off |

Not triggers: a one-off implementation choice, a local pattern, a temporary workaround, a
bug fix that restores documented behaviour, a comment or doc typo (report those under
"Not doc" and stop).

Done when every changed area has been matched against the table, or dismissed with a reason.

### 3. Read only the section at risk

For each triggered doc, find the section that describes the changed area (grep the module
name, the token, the term, the ticket number) and read that section, not the whole file.
Compare it to the code: what the doc says that is now false, and what it omits that the
change made true.

Done when each triggered doc has either a quoted sentence that no longer holds or a missing
statement that the change requires.

### 4. Report

One table, then the proposed wording. Quote the current sentence so the user can find it.

```markdown
## Docs review (diff: HEAD~1)

| Doc | Status | Where | Proposed change |
| --- | --- | --- | --- |
| `architecture.md` | stale | section "Shell" | one sentence |
| `AGENTS.md` | ok | — | — |
| `CONTEXT.md` | stale | entry for the new term | definition |
| ADR | new | — | decision to record |

### architecture.md
> <current sentence>

Should say: <one or two sentences, in the doc's own voice>.

### ADR
- Decision: <what was decided>
- Trade-off: <what it costs>
- Action: run `/grill-with-docs` to write the ADR.
```

When nothing triggers, say so in one line — "no doc went stale for this diff" — and stop. An
empty report is a valid result, not a prompt to invent work.

Done when the table is complete and every stale doc carries the sentence and its replacement.

## Rules

- Replace the stale sentence rather than append a correction; a doc with two contradictory
  paragraphs is worse than a short one.
- Describe the system as it is now, not what changed — the changelog is git's job.
- A reversal becomes a new dated note or a new ADR beside the original decision.
- Leave to the tests what the tests enforce; carry what tooling cannot.
