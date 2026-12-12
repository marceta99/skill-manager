---
name: marceta-plan
description: >
  Mihail's personal implementation-plan format. Use whenever the user asks for
  an implementation plan, says "marceta-plan", "marceta plan", or invokes
  /marceta-plan. Writes a structured plan-<domain>.md in the project root, with an
  overview, a milestone table, and per-milestone changes, commits, notes and
  goal metrics, written so a fresh AI session can pick it up.
---

# Marceta Plan

When asked to create an implementation plan, write a structured document in the format below and save it to `plan-<domain>.md` in the project root, where `<domain>` is a short kebab-case name of what the plan is about (e.g. `plan-subscription-transfer.md`, `plan-app-store.md`). Never use a bare `plan.md`, so multiple plans stay easy to tell apart.

## Format

### Overview

3 simple sentences max.

- Brief, high-level explanation of what will be implemented and why.

### Milestones

Table format.

- List all milestones in order, one row per milestone.
- Columns: `Milestone Name | One-sentence explanation`

---

## For Each Milestone

A separate section per milestone, headed `Milestone: [Name]`.

### Changes

2 sentences max.

- Concise description of what changes are needed in this milestone.

### Commits (in order)

- Commit message.
- One-sentence explanation of what the commit does.

### Notes

- Context for a fresh AI model picking up this plan in a new session.
- Include any assumptions, gotchas, or references to code/design docs.

### Goal Metrics

- How to verify milestone completion (tests, manual checks, metrics, etc.).
- List specific test cases or validation steps.
- Include unit test names if applicable.

---

## Additional Notes

- Extra context for handoff between sessions.
- Architectural decisions or constraints.
- Known risks or dependencies.
