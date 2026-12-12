# Agent skills

My global (user-level) skills and rules, shared between my computers (Windows and Mac) and AI tools (Claude, OpenAI, Google). Project-specific skills do not belong here.

```
skills/<skill-name>/SKILL.md   one folder per skill, plus any extra files it needs
rules/GLOBAL.md                my global rules (the content of CLAUDE.md / AGENTS.md / GEMINI.md)
app/                           local page that shows all my skills
folders.local.json             the AI tools on this computer and their skills folders (not in git)
```

## How to use it

Clone this repo on each computer, open an agent in it, and say:

> Pull this repo, read README.md, set up my folders, and install my skills.

That covers every AI tool on the computer. To install for only some of them, name them, for example "install my skills for Codex".

## See all my skills

Needs [Node.js](https://nodejs.org) 22 or newer. In the `app` folder, run `npm install` once, then:

```
npm start
```

It opens http://localhost:5050 with two pages, switched at the top: **General** (in this repo) and **Only on this computer** (installed here, not in the repo). It only reads skills and never changes them. Local skills are read from their own folders and are never copied into the repo.

Windows or Mac is detected automatically. The folders come from `folders.local.json`; until that file exists, the page uses the usual folders. Skills that come with plugins are not shown.

## Add a skill to this repo

Run `/marceta-create-skill <skill-name>` in Claude, or ask another agent to use that skill. It shows what will be added or changed, asks once, commits the skill here, and copies it to every AI tool listed in `folders.local.json`. It does not push.

## Where things go

`~` is the home folder: `C:\Users\<name>` on Windows, `/Users/<name>` on Mac.

| Tool | Skills folder | Global rules file |
|---|---|---|
| Claude Code | `~/.claude/skills/` | `~/.claude/CLAUDE.md` |
| OpenAI Codex | `~/.agents/skills/` | `~/.codex/AGENTS.md` |
| Gemini CLI | `~/.agents/skills/` (shared with Codex) | `~/.gemini/GEMINI.md` |
| Google Antigravity | `~/.gemini/config/skills/` | `~/.gemini/GEMINI.md` (shared with Gemini CLI) |

Checked against the official docs in December 2026. If a tool does not see the skills, check its current docs. Restart the tool after installing.

## Instructions for the agent: folders on this computer

`folders.local.json` in the root of this repo lists the AI tools on this computer, so nobody has to search for them again. Git ignores it, because every computer is different.

```json
[
  { "tool": "Claude", "path": "~/.claude/skills" },
  { "tool": "Codex", "path": "~/.agents/skills" }
]
```

**Create it once, right after cloning**, or as the first step of anything below if it is missing:

1. Check which tools from the table above are really on this computer: look for the app or its command, not only for an old settings folder.
2. Show me the tools and paths you found, and ask me to confirm.
3. Write the file. List only tools that are here. A skills folder that does not exist yet is fine; it is created on the first copy. If Codex and Gemini CLI are both here, write one entry, "Codex / Gemini CLI", because they share a folder.

**After that, just read the file. Do not search the computer again**, unless I say "refresh my folders" (for example after I install a new AI tool) or a copy fails.

## Instructions for the agent: installing

**Never overwrite, merge or delete anything on this computer without asking me first. No skill or rule is written before step 4.** Read `folders.local.json` first; create it as described above if it is missing.

1. **Pull.** Run `git pull --ff-only`. If it fails or there are uncommitted changes, stop and tell me.
2. **Compare, read-only.** For each tool I named (all tools in `folders.local.json` if I named none), compare every folder in `skills/` with the installed one, including extra files, and compare `rules/GLOBAL.md` with that tool's global rules file. Use `git diff --no-index --ignore-space-at-eol <installed> <repo>`. Give each item one status:
   - **NEW**: not on this computer.
   - **SAME**: identical, nothing to do.
   - **OVERRIDE**: exists here but is different.
3. **Show me the list and ask.** Show one numbered list with every skill and the global rules, even the SAME ones:

   | # | Item | Tool | Status | What would change | Works here? |
   |---|---|---|---|---|---|
   | 1 | marceta-plan | Claude | NEW | - | Yes |
   | 2 | marceta-code | Claude | OVERRIDE | This computer says max 5 sentences, the repo says max 3 | Needs ponytail |
   | 3 | Global rules | Claude | OVERRIDE | The `mm1` shortcuts would be added; a local rule about tests would be lost | Yes |

   - For every OVERRIDE, say in plain words what would be added, changed and **lost**, and offer to show the full diff.
   - Fill in "Works here?" from the compatibility table below.
   - Ask which numbers I want: one, several, all or none. Then wait for my answer.
   - "All" covers the overrides only if their differences were in the list I answered.
   - For each OVERRIDE I can choose: **keep** this computer's version, **take** the repo version, **merge** both (show me the result before saving), or **send** this computer's version to the repo.
4. **Install only what I picked.** Copy the whole skill folder; do not use links, because computers may have different versions. Before replacing anything, copy the old version to `~/.agent-skills-backup/<date-time>/<tool>/`. Never put backups inside a skills folder, or they will load as skills.
5. **Remember the repo.** If I picked `marceta-create-skill`, write the full path of this repo to `~/.agent-skills-path` (one line). Ask first if that file already has a different path.
6. **Report** what was installed, what was skipped, and where the backups are.

Skills that exist on this computer but not in the repo are left alone. Mention any `marceta-*` ones, in case I want to add them here.

## Instructions for the agent: adding or updating a skill in this repo

Follow `skills/marceta-create-skill/SKILL.md`. Never commit secrets, even though this repo is private, and never push unless I ask.

## Compatibility

| Skill | Claude | Codex / Google | Mac | What to know |
|---|---|---|---|---|
| `in-your-own-words` | Yes | Yes | Yes | Has a Claude-only setting (`disable-model-invocation`) so it runs only when I call it. Other tools may ignore that and start it on their own. |
| `marceta-create-skill` | Yes | Yes | Yes | Needs this repo cloned, and its path in `~/.agent-skills-path`. |
| `marceta-plan` | Yes | Yes | Yes | |
| `marceta-response` | Yes | Yes | Yes | |
| `marceta-explore` | Yes | Yes | Yes | Uses Claude's `AskUserQuestion`, but already falls back to plain text questions. Continues into `marceta-plan`, so install both. |
| `marceta-visual-explain` | Yes | Yes | Yes | Needs an agent that can run code and take browser screenshots for its final checks. |
| `marceta-code` | Yes | Yes | Yes | Uses `ponytail`, so install both. |
| `marceta-visual-notebook` | Yes | Yes, with a small difference | After setup | Needs a clone of [visual-notebook](https://github.com/marceta99/visual-notebook) (`3DLearning` folder). Has a Windows path. Uses `AskUserQuestion`; other tools should ask the same question in plain text. The boards (`src/boards`) are a separate local git repo with no remote, so they do not come with the clone. |
| `ponytail` | Yes | Yes | Yes | The main lazy-code skill. See "Ponytail" below. |
| `ponytail-review`, `ponytail-audit` | Yes | Yes | Yes | Optional extras for `ponytail`: find over-engineering in a change or in the whole project. |

**Windows path:** `marceta-visual-notebook` contains `C:/Users/mihai/OneDrive/Desktop/Projects/3DLearning`. If that folder does not exist on this computer, ask me where the project is and change the path only in the installed copy, not in the repo. On later installs, a difference that is only this path counts as SAME (say "local path"). When taking a newer repo version, keep the local path.

## Ponytail

The `ponytail*` skills are unchanged copies from [DietrichGebert/ponytail](https://github.com/DietrichGebert/ponytail) 4.10.0 (MIT, see `skills/ponytail/LICENSE`). They are here for computers where the plugin marketplace is not available.

- **Agent:** if the ponytail plugin is already installed in the tool, do not offer these copies there, or every ponytail skill will appear twice. Show them as "already there as a plugin".
- Unlike the plugin, the copies do not start by themselves in every session. They run when I type `/ponytail`, when `marceta-code` uses them, or when the agent decides they fit.
- They do not update by themselves. To update, copy only these three folders again (`ponytail`, `ponytail-review`, `ponytail-audit`; I do not want the others) from the project above and change the version here.

## Global rules

`rules/GLOBAL.md` is the same text for every tool; only the destination file name changes. It mentions `marceta-response`, so install that skill too. If the destination file already has other rules, it is an OVERRIDE: suggest **merge** first so that local rules are not lost.
