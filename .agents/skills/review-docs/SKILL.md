---
name: review-docs
description: "Decide whether the project memory docs (architecture.md, AGENTS.md, CONTEXT.md, ADRs) need to change, using a diff as input. Reports the doc, the section and the exact edit to make — never edits them. Use at the end of a phase, or when a change touched structure, standards, domain terms or a real trade-off."
disable-model-invocation: true
---

# Review Docs

The four memory docs drift silently: the code changes, the doc keeps describing the old
shape, and the next agent reads the doc as truth. This skill reads a diff and answers one
question per doc — **does this change make the doc wrong or incomplete?** — with the sentence
to edit and what it should say.

It reports. It never edits `architecture.md`, `AGENTS.md`, `CONTEXT.md` or an ADR:
`/grill-with-docs` owns the last two, and the first two wait for the user.

## Process

### 1. Pin the diff

Use the fixed point the user passed (a commit, `HEAD~3`, a branch). With no argument, use
`HEAD~1`; with uncommitted work in play, use `git diff` plus `git status --short` and say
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
| `CONTEXT.md` | a new domain term, a renamed concept, or a changed domain rule the code now encodes |
| `docs/adr/` | a decision that is hard to reverse, surprising without context, and the result of a real trade-off |

Not triggers: a one-off implementation choice, a local pattern, a temporary workaround, a
bug fix that restores documented behaviour, a comment or doc typo (report those under "Not
doc" and stop).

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
| `architecture.md` | needs update | "shell global" | ... |
| `AGENTS.md` | ok | — | — |
| `CONTEXT.md` | needs update | verbete "Oferta" | ... |
| ADR | new | — | ADR sobre ... |

### architecture.md
> <current sentence>

Should say: <one or two sentences, in the doc's own voice>.

### ADR
- Decision: <what was decided>
- Trade-off: <what it costs>
- Action: run `/grill-with-docs` to write the ADR.
```

When nothing triggers, say so in one line ("nenhum doc precisa mudar para este diff") and
stop — an empty report is a valid result, not a prompt to invent work.

Done when the table is complete and every "needs update" carries the sentence and its
replacement.

## Rules

- Prefer deleting a stale sentence over appending a correction; a doc with two contradictory
  paragraphs is worse than a short one.
- Never write a changelog line ("ticket 123 changed X"). Describe the system as it is now.
- Never edit the ADRs. A reversal is a new dated note or a new ADR, never a rewrite of the
  original decision.
- Skip anything an existing test already enforces; the doc should carry what tooling cannot.
