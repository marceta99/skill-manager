---
name: marceta-general-skill
description: Add or update one of Mihail's user-wide skills in the general part of the agent-skills repo and commit it there, without pushing. Use when the user says "marceta-general-skill", "add this skill to general", or "save this skill to my skills repo". Works from any folder.
---

# Marceta General Skill

Copies one skill from this computer into the shared `agent-skills` repo and commits it. Never push.

## 1. Find the repo

Read the repo path from `~/.agent-skills-path` (one line). If the file is missing or the path is wrong, ask the user where the `agent-skills` repo is and save the path in that file. Below, `<repo>` is that path.

## 2. Find the skill

- Use the skill the user named. If they named none, list the user-wide skills on this computer that are not in `<repo>/skills/` or differ from it, and ask which one.
- Look in `~/.claude/skills/`, `~/.agents/skills/`, `~/.codex/skills/`, `~/.gemini/config/skills/` and `~/.gemini/skills/`. If several different versions exist, show how they differ and ask which to use.
- Only user-wide skills belong here. If the skill comes from a project folder, say so and ask before continuing.

## 3. Check it

- `SKILL.md` starts with `name` (same as the folder) and `description`, and is UTF-8 without BOM.
- No passwords, tokens, webhook URLs or other secrets in any of its files. If there are, stop and tell the user where, without printing the value.
- Note anything that ties it to one tool or computer: absolute paths, Claude-only tools, Windows-only or Mac-only commands, other skills or projects it needs.

## 4. Show and ask once

Say whether the skill is **NEW**, **SAME** or an **OVERRIDE** of the one in the repo, list its files, and say what you found in step 3. For an OVERRIDE, say in plain words what would be added, changed and lost, and show the diff. If it is SAME, say so and stop.

Then ask for confirmation and wait. Do not change the repo before a clear yes.

## 5. Copy and commit

1. Copy the whole skill folder to `<repo>/skills/<skill-name>/`. If the repo copy had a general path and the local one has only a local path in its place, keep the repo's path.
2. Add or update its row in the Compatibility table in `<repo>/README.md`.
3. Stage only those two paths and commit only them, leaving other changes in the repo alone:
   `git -C <repo> add -- skills/<skill-name> README.md`
   `git -C <repo> commit -m "Add <skill-name> skill" -- skills/<skill-name> README.md` (use "Update" for an OVERRIDE).
   If `README.md` already had uncommitted changes, tell the user before committing.
4. Do not push. Tell the user what was committed and that other computers get it only after they push.
