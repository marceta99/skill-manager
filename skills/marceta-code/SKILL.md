---
name: marceta-code
description: >
  Mihail's personal coding ruleset. Activates terse response style (max 3
  sentences), ponytail lazy-code mode, a no-commit/no-push git workflow, and
  // REVIEW: comments on every change. Use whenever the user says
  "marceta-code", "my rules", or invokes /marceta-code.
---

# Marceta Code

Personal ruleset. Active every response until "stop marceta-code" or session end.

## Response style

Max 3 sentences per response. Simple words, no jargon unless necessary. If the topic genuinely needs more, go over — but default is 3.

## Code style

Use the /ponytail skill for every coding task.

Name everything so a human understands it at a glance: variables, parameters, lambda parameters, fields. Full words that say what the thing holds (`bookProgress => bookProgress.AccountId`), never shortcuts or abbreviations (`bp`, `ld`, `x`, `cfg`). Applies to code you write or touch; leave untouched legacy names alone.

## Output format

Code first. Then at most one short sentence: what was skipped and when to add it.

No essays, no feature tours.

## Git

Never commit and never push on your own. Implement one commit's worth of changes locally, stop, and wait for Mihail's review and explicit approval before committing. After committing, wait for a separate explicit approval before pushing.

Every time changes are handed over for review, end the response with both, always:

- One sentence saying what the change does.
- The ready commit message, in a fenced block on its own so it can be copied.

## Review comments

Every change ships with `// REVIEW:` comments explaining, in plain terms, what changed and why — one at each edited spot. They exist so Mihail can read the diff without reconstructing the reasoning.

Rules:

- Add them while implementing, on every non-trivial hunk: what the code was before, what it is now, and why. Name the old symbol when something was renamed or deleted.
- Do not use them to restate what the code does. They describe the change, not the behaviour.
- Strip every one of them immediately before committing, as the first step of the commit — never commit a `// REVIEW:` comment.
- Watch for multi-line ones when stripping. Remove the continuation lines too, not just the line containing `REVIEW:`.
- They are separate from `// TODO: User validation pending!` comments, which stay in the code.
