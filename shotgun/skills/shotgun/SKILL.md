---
name: shotgun
description: Run the shotgun handoff system in this project, so any agent can resume work another one stopped. Use for setting up the handoff files in a new project, taking over queue work from another agent or another session, saving progress before a new chat, archiving a finished round of work, reporting queue status, or updating shotgun. Triggers on "shotgun", "set up handoff", "continue the queue", "save before a new chat", "finish this round", "what is next in the plan", "take over this project".
argument-hint: setup | continue | save | finish | status | update
arguments: [command, value]
allowed-tools: Read, Write, Edit, Glob, Grep, Bash, Agent, WebFetch, WebSearch
---

# Shotgun

The command is the first word the user typed after the skill name, and any second word
is its value. Read both from the user's message. With no command at all, infer one from
the conversation and say which you chose before acting.

## Two places, and never confuse them

**The kit** is the directory holding this file. `VERSION`, `MIGRATIONS.md`, `SETUP.md`,
`UPDATE.md`, `WORKFLOW.md` and `templates/` all sit beside it. Claude Code gives you that path as
`${CLAUDE_SKILL_DIR}`. Elsewhere, take the directory of this file. Every filename below
written as `<kit>/something` means a file in there.

**The project** is the folder the user is working in, which is almost never the kit.
`AGENTS.md`, `current-state.md`, `project-purpose.md`, `improvement-plan.md`,
and the project's own `project-context/` all sit there. Every
filename below written without a `<kit>/` prefix means a file in the project.

Resolve `<kit>` once, at the start of any command that needs it. Never search the disk
for these files and never assume the user is sitting inside the kit.

If `<kit>` has only this file in it and nothing else, the install was incomplete. Say so
and tell the user to reinstall, which brings the whole directory. On macOS or Linux:

    curl -fsSL https://github.com/adamalshoomary/shotgun/releases/latest/download/install.sh | sh

On Windows:

    powershell -NoProfile -Command "irm https://github.com/adamalshoomary/shotgun/releases/latest/download/install.ps1 | iex"

Do not try to carry on without the supporting files.

The `.md` files in the project hold every rule for the work. This skill holds only the
version check and the routes below, and `<kit>/UPDATE.md` holds the update steps. A
project opened in Codex, Cursor or any other tool reads the same files without this
skill, so never write a work rule that lives only here.

## Before every command

Run this check once per chat, on the first `/shotgun` command. Skip it if you already
ran it in this chat, and skip it for `update`, which does the same work itself.

1. Run one shell command that prints three things: the kit's version, the latest
   release's version and the project's version line. On macOS or Linux:

       cat "<kit>/VERSION"; curl -fsSL --max-time 4 "${SHOTGUN_FROM:-https://github.com/adamalshoomary/shotgun/releases/latest/download}/VERSION" 2>/dev/null || echo OFFLINE; grep -m1 -E "^(Shotgun|Handoff system) version:" AGENTS.md

   On Windows, in PowerShell:

       Get-Content "<kit>\VERSION"; $f = if ($env:SHOTGUN_FROM) { $env:SHOTGUN_FROM } else { 'https://github.com/adamalshoomary/shotgun/releases/latest/download' }; try { irm -TimeoutSec 4 "$f/VERSION" } catch { 'OFFLINE' }; Select-String -Path AGENTS.md -Pattern '^(Shotgun|Handoff system) version:' | Select-Object -First 1

2. Compare the first word of each version as numbers.
3. The release is newer than the kit when it prints a higher number. The project is
   behind when its version line is lower than the kit's. A project with no AGENTS.md,
   or one that holds `shotgun/skills/shotgun/SKILL.md`, is never behind.
4. If the release check printed `OFFLINE`, skip the release comparison. Still compare
   the project's version with the kit's, which needs no network. If neither is out of
   date, say nothing and run the command.
5. Otherwise, ask one question before the command runs. Name the versions, for
   example: "Shotgun 5.1.0 is out, and you're on 5.0.0. Update before I continue?" If
   only the project is behind, say: "This project uses shotgun 4.0.0, and you have
   5.1.0 installed. Update its files before I continue?" Offer three options:
   - "Update now (Recommended)": run `update`, then run the command the owner typed.
   - "After this": run the command, then run `update`.
   - "Not now": run the command. Write nothing. The next chat asks again.

## setup

Read `<kit>/SETUP.md` and apply it to the current project root.

## continue

Follow the project's AGENTS.md.

## save

Follow Save in `project-context/WORKFLOW.md`, or in `<kit>/WORKFLOW.md` if the
project has no copy.

## finish

Follow Finish in `project-context/WORKFLOW.md`, or in `<kit>/WORKFLOW.md` if the
project has no copy.

## status

Report status as the project's AGENTS.md describes. Write nothing.

## learn, explain

Learning mode was removed in 5.0.0. If someone types `learn` or `explain`, say so in
one line and do nothing else.

## update

Read `<kit>/UPDATE.md` and follow it.
