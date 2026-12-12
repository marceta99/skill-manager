---
name: marceta-create-skill
description: Add or update one of Mihail's user-wide skills in the general part of the agent-skills repo, commit it there without pushing, and copy it to every AI tool on this computer (Claude, Codex, Gemini, Antigravity). Use when the user says "marceta-create-skill", "add this skill to general", or "save this skill to my skills repo". Works from any folder.
---

# Marceta Create Skill

Copies one skill from this computer into the shared `agent-skills` repo, commits it, and copies it to the other AI tools on this computer. Never push.

## 1. Find the repo and the folders

Read the repo path from `~/.agent-skills-path` (one line). If the file is missing or the path is wrong, ask the user where the `agent-skills` repo is and save the path in that file. Below, `<repo>` is that path.

Then read `<repo>/folders.local.json`: the AI tools on this computer and their skills folders. Trust it and do not search the computer for tools. Only if the file is missing, create it by following "folders on this computer" in `<repo>/README.md`.

## 2. Find the skill

- Use the skill the user named. If they named none, list the user-wide skills on this computer that are not in `<repo>/skills/` or differ from it, and ask which one.
- Look in the folders from `folders.local.json`. If several different versions exist, show how they differ and ask which to use.
- Only user-wide skills belong here. If the skill comes from a project folder, say so and ask before continuing.

## 3. Check it

- `SKILL.md` starts with `name` (same as the folder) and `description`, and is UTF-8 without BOM.
- No passwords, tokens, webhook URLs or other secrets in any of its files. If there are, stop and tell the user where, without printing the value.
- Note anything that ties it to one tool or computer: absolute paths, Claude-only tools, Windows-only or Mac-only commands, other skills or projects it needs.

## 4. Show and ask once

Compare the skill with the repo and with every folder from `folders.local.json`. Give each place a status: **NEW**, **SAME** or **OVERRIDE** (there, but different). Show one short table with the repo and every tool, list the skill's files, and say what you found in step 3.

- For each OVERRIDE, say in plain words what would be added, changed and lost, and offer the full diff.
- If the skill does not work in some tool, or that tool already has it from a plugin, mark it "skip" and say why.
- If everything is SAME or skipped, say so and stop.

Then ask once for confirmation and wait. The user may pick only some places. Change nothing before a clear yes, and replace an OVERRIDE only if it was in the table they confirmed.

## 5. Commit to the repo

Skip this step if the repo is SAME or the user did not pick it.

1. Copy the whole skill folder to `<repo>/skills/<skill-name>/`. If the repo copy had a general path and the local one has only a local path in its place, keep the repo's path.
2. Add or update its row in the Compatibility table in `<repo>/README.md`.
3. Stage only those two paths and commit only them, leaving other changes in the repo alone:
   `git -C <repo> add -- skills/<skill-name> README.md`
   `git -C <repo> commit -m "Add <skill-name> skill" -- skills/<skill-name> README.md` (use "Update" for an OVERRIDE).
   If `README.md` already had uncommitted changes, tell the user before committing.
4. Do not push.

## 6. Copy to the other AI tools

For each confirmed tool that is NEW or OVERRIDE, copy the whole skill folder to `<path>/<skill-name>/`, using this computer's version of the skill, with its local paths. Create the skills folder if it does not exist. Before replacing anything, copy the old version to `~/.agent-skills-backup/<date-time>/<tool>/`, never inside a skills folder.

## 7. Report

Say what was committed, which tools got the skill, what was skipped and why, and where any backups are. Remind the user that other computers get it only after they push, and that a tool may need a restart to see it.
