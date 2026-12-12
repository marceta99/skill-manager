---
name: marceta-explore
description: >
  Mihail's pre-plan exploration, based on Matt Pocock's "grilling" skill.
  Interviews the user in numbered rounds, each question with a recommended
  answer, until every design decision is settled. Use automatically at the
  start of any medium or large task (new feature, new flow, multi-file change,
  architecture or data-model decision, unclear requirements) before writing a
  plan or code. Also use when the user says "marceta-explore", "grill me",
  "drill me", or invokes /marceta-explore. Skip for small, clear tasks (bug
  fix, copy change, one widget, one-file tweak).
---

# Marceta Explore

Exploration step before planning. Nothing gets planned or coded until it is done.

## When

- **Run** at the start of a medium or large task: a new feature or flow, a change across several files or layers, a decision about architecture, data model or API, or requirements that are only half-defined.
- **Skip** small, clear tasks: a bug fix with an obvious cause, a text change, one widget, a one-file tweak. Just do them.
- Unsure? Say in one line that the task looks medium-sized and ask whether to explore first or go straight to work.

## How

Interview the user until you reach a shared understanding. Map the task as a **design tree**: every decision branches into the decisions that hang off it.

Work the tree in **rounds**. The **frontier** is every decision whose prerequisites are already settled: the questions you can ask _now_ without guessing at answers you haven't heard yet. Ask the whole frontier in one round, number each question, give your recommended answer, then wait.

```
❓ **Q1** - **<question title>**: <question body, options if there are any>

➡️ <your recommended answer>

---

❓ **Q2** - **<question title>**: <question body>

➡️ <your recommended answer>
```

- **Ask with the `AskUserQuestion` tool, not plain text**, so the user can click an answer instead of typing. One call per round, max 4 questions per call (more than 4 in the frontier → split into consecutive calls of the same round).
  - Yes/no questions: two options, `Da (Recommended)` / `Ne` (or the reverse if "no" is your recommendation; recommended option always first). Multi-choice: 2-4 options, recommended first with "(Recommended)" in the label, each with a short description of the trade-off.
  - Do not add an "Other" option: the tool adds a free-text "Other" automatically, which is where the user writes a different answer.
  - Put the question title in `header` (max 12 chars) and the full question in `question`. If the answer needs more context, put it in the option `description`.
  - If `AskUserQuestion` is unavailable, fall back to the numbered text format above.
- Word each question so the first option accepts your recommendation.
- Each round of answers reshapes the tree. Recompute the frontier and ask the next round. A question that depends on another question still open in this round belongs to a later round.
- Write the questions in the language the user writes in.

## Facts vs decisions

Finding **facts** is your job, never the user's. Read the code, the project `CLAUDE.md`, configs and git history yourself; never ask the user something you could look up. Do the lookup before the round that needs it, and ask the questions that don't depend on it right away.

**Decisions** are the user's: product behaviour, trade-offs, scope, naming that shows up in the UI. Put each one to them and wait.

## Done

The exploration is done when the frontier is empty: every branch visited, nothing silently assumed. Then:

1. Summarise the settled decisions in a short list.
2. Ask the user to confirm the shared understanding.
3. Only after confirmation, continue to the plan (`/marceta-plan` if a plan was asked for) or to the implementation.
