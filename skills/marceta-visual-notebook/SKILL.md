---
name: marceta-visual-notebook
description: Add a visual explanation (3D animation, 2D diagram, chart, markdown plan) to Mihail's Visual Notebook app, from any folder. Use when the user says "marceta-visual-notebook", "visual notebook", "nacrtaj u notebook", "add this to my notebook/board", or wants a step-by-step visual of how something works in the project they are in, or of a concept they are learning.
---

# Marceta Visual Notebook

The Visual Notebook is a separate app (tldraw whiteboard + react-three-fiber) at:

`NOTEBOOK = C:/Users/mihai/OneDrive/Desktop/Projects/3DLearning`

You are usually invoked from ANOTHER project (the "source project"). The source project is where the knowledge is; NOTEBOOK is where the visual is written. Never write notebook files into the source project.

## Source of truth

Before writing anything, read `NOTEBOOK/AGENTS.md`. It holds the real rules: folder layout, `meta.ts`, scene/diagram format, docs cards, style table, kit, icons, `board:read` / `board:note`. Do not rely on memory for them. Then read the matching example in `NOTEBOOK/examples/<style>/` for the style you pick. If NOTEBOOK is missing, tell the user and stop.

## Workflow

1. **Understand the subject.** From the user's context and the current conversation, figure out what to explain. If it is about the source project, read the relevant code there (trace the real flow end to end) so the visual is technically correct, not generic.
2. **Pick the board key.**
   - Project process/feature: `<project>/<feature>`. Project = kebab-case name of the source project (folder name or repo name). Reuse an existing project folder if one fits: check `NOTEBOOK/src/boards/*/meta.ts`.
   - Pure concept: `learning/<topic>`.
   - If the feature board already exists, add to it (read it first with `npm run board:read <key>` in NOTEBOOK) instead of making a new one.
3. **Ask for the style, then wait.** Unless the user already named it, ask which visual they want (AskUserQuestion) before writing anything. Options, recommended first:
   - **Plain 2D** (Mermaid flowchart/sequence): the default recommendation.
   - **Plain 2D with Custom Claude SVG** (`src/diagram.tsx`, drawn by hand): when no library can draw it, e.g. a B-tree, memory/disk pages, a custom layout. Example: `NOTEBOOK/src/boards/databases/indexes/scenes/`.
   - **2D with icons** (React Flow): architecture, service maps.
   - **Data chart** (Recharts) when there are numbers.
   - **3D** (kit, packets, models): only when the user asks for it.
   AskUserQuestion takes at most 4 options: leave out the one that fits the subject least (usually 3D, or Data chart when there are no numbers); the user can still pick it via "Other".
   In the same question, ask **static or step player**: static (no steps, just the picture, nodes draggable in React Flow) is the default for "show me how X is wired"; a step player only when the user wants a walkthrough. Also say the board key in one line.
4. **Write the files** in `NOTEBOOK/src/boards/...`:
   - new project → `meta.ts` `{ title, description }`
   - new feature → `meta.ts` `{ title, description, created: '<today YYYY-MM-DD>' }`
   - `scenes/1-<name>.tsx` (one scene per file, steps that teach the why) and/or `docs/<name>.md` (how it works in this project: files, functions, decisions, with paths into the source project)
5. **Check:** run `npm run typecheck` in NOTEBOOK. Fix errors.
6. **Tell the user the URL:** `http://localhost:5000/<project>/<feature>`. If the dev server is not running, tell them to run `npm run dev` in NOTEBOOK.

## Rules

- Never commit. `src/boards/` is its own git repo; commit there only when asked (`git -C NOTEBOOK/src/boards ...`).
- Never edit `board.json` by hand; use `npm run board:note <key> "text"` for agent stickies.
- Do not change NOTEBOOK platform code (`src/*.tsx`, `scripts/`) unless the user asks.
- Labels and step text in English.
