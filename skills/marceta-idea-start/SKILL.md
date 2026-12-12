---
name: marceta-idea-start
description: Start or restart Mihail's IdeaGenerator series (nightly app-idea research posted to Discord) from its config.md. Use when the user says /marceta-idea-start, "idea-start", "pokreni IdeaGenerator", "zakaži ideje za <grupu>", or wants to change the IdeaGenerator target group. Works from any folder.
---

# marceta-idea-start

The project ALWAYS lives at `C:\Users\mihai\OneDrive\Desktop\Projects\IdeaGenerator`, no matter which folder or repository this session is in. Use only absolute paths under that root; never look for config.md in the current folder. Logic overview: `<root>\CLAUDE.md`.

Day-limit guards live inside `<root>\prompts\judge.md` and `<root>\scripts\send-discord.ps1` (judge exits outside the series; send posts "series finished" on day start+days, then stays silent). This skill needs no guard logic.

## 0. Optional config change

If the user named a group, subsegment, focus (a theme or solution idea they have in mind), start date or number of days in their request, edit `<root>\config.md` accordingly first (keep the other fields). Move the old group into the backlog if it is not there and not listed under `## Done`. If the user says a group is finished, move it from the backlog to `## Done` with its series dates.

## 1. Validate

Read `<root>\config.md` (`key: value` lines). Check:
- `group` non-empty; `subsegment` and `focus` may be empty or missing
- `start` is `YYYY-MM-DD` and a real date
- `days` integer >= 1
- `analysis_time`, `send_time` match `HH:MM` (00:00-23:59)
- `ideas`, `candidates`, `advocates` integers >= 1; `candidates_round2` integer >= 0

Check `<root>\.env` exists and contains a `DISCORD_WEBHOOK_URL=` line. NEVER print its value. If missing, tell the user: in Discord open the channel's Edit Channel > Integrations > Webhooks > New Webhook, Copy Webhook URL, then put `DISCORD_WEBHOOK_URL=<url>` in `<root>\.env`. Then stop.

On any invalid field, list the problems and stop.

## 2. Confirm

Show a short summary: group, subsegment, focus, start, days (and last morning = start + days - 1), analysis_time, send_time, ideas, candidates, candidates_round2, advocates. Ask the user to confirm before creating anything.

## 3. Create or update tasks

Call `mcp__scheduled-tasks__list_scheduled_tasks` first. For each task below, use `mcp__scheduled-tasks__update_scheduled_task` if the taskId exists (never create a duplicate), else `mcp__scheduled-tasks__create_scheduled_task`. Cron is local time, daily: `"MM HH * * *"` (e.g. 02:00 -> `"0 2 * * *"`).

- `idea-nightly`, cron from `analysis_time`, prompt:
  `Working directory: C:\Users\mihai\OneDrive\Desktop\Projects\IdeaGenerator. Read prompts/judge.md there and execute it exactly. Use absolute paths. Do not send anything to Discord and do not use git.`
- `idea-send`, cron from `send_time`, prompt:
  `Run: powershell -NoProfile -ExecutionPolicy Bypass -File C:\Users\mihai\OneDrive\Desktop\Projects\IdeaGenerator\scripts\send-discord.ps1 and report its output. Do nothing else.`

Tasks run daily forever; the guards make days outside the series no-ops.

Tell the user:
- Tasks only run while the Claude desktop app is open and the PC is on; missed runs fire at the next app launch.
- Cron dispatch adds a few minutes of delay, which is why analysis (night) and sending (morning) are separate tasks.
- They can delete both tasks under "Scheduled" in the sidebar when they no longer want ideas.

## 4. Optional immediate brief

Offer to produce a brief right now. Only on an explicit yes: execute `<root>\prompts\judge.md` in this session (with today's date inside the series), then run the send script.
