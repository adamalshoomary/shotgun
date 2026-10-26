Set up a minimal handoff system in this project's folder so different agents can
continue work across chats.

Check once whether the folder uses git, with `git rev-parse --is-inside-work-tree`.
Without git, leave out the `## Commits` section, the `Commit/push policy:` line and the
`.gitignore` offer. Say nothing about git.

Inspect the target directory and existing instructions/documentation first. Confirm
which folder is the project root. Do not overwrite an existing handoff system or
unique evidence without presenting the proposed adaptation and receiving approval.
For a new project, create the small initial set directly. Label unanswered
assumptions and invent no approvals or existing capabilities.

## Ask before you write

Setup is the single best moment to ask, because everything you learn here saves the
owner from remembering it in every session afterwards.

Ask by the rules under Every turn in the kit's `templates/AGENTS.md.template`. If the
owner says go, use the setup default for each question left unasked. Mark each default
in its file as not yet confirmed by the owner.

At setup no queue item exists yet. Record each answer in the file that owns the fact,
such as project-purpose.md for the outcome.

Cover at least: the outcome and who it serves, the rules that decide the result, what
is explicitly out of scope, permissions for commits and for delivery, the first one to three tasks, and the
environment section below.

Read each brief, rubric, client document and transcript in the project. Write each
binding rule into "Rules that decide the result", with its file and its line or
timestamp. Ask the owner for any rule that lives outside the folder.

## Environment and access

Ask what the owner has connected and what the rules are. Fill in the AGENTS.md
Environment section as the two lines at its top describe. The agent can already see
its own tools, and a written list stops being true the first time the owner connects
or removes something. Someone may clone this project without the owner's browser,
database access or design tools, and the fallback on each line lets that person work.

Where the owner has no such setup, write "none" and move on. An empty section is a
fact, and it is shorter to read than five placeholders.

## What to write

Adapt the five files in the kit's `templates/` directory, removing `.template`
from the output names. Replace every placeholder with a verified fact, an explicit
unknown, or an actionable question. Keep rules independent of a particular model
or platform; add only the actual project's technical constraints and real commands.
Take nothing from the kit except `templates/` and the supporting documents named
below. The maintainer's own copy of the shotgun source also holds an `AGENTS.md`,
`current-state.md`, `project-purpose.md` and `improvement-plan.md` at its root.
Those record the work of maintaining shotgun, and nothing in them belongs to the
target. A target project starts its four files from the
templates, filled in with facts you verified in the target.

Copy the kit's WORKFLOW.md unchanged into the target's `project-context/` directory.
Install no profiles or memory infrastructure, and change no global settings.

Ask the owner for a short name for the project, two words at most, and write it into
the `Chat prefix:` line of AGENTS.md. Every chat is titled with it, so a long one is a
long title. Suggest one from the folder name and let them correct it.

## Commits

The default is that agents never commit. Confirm it with the owner and write their
answer into the AGENTS.md Commits section.

The attribution rule in that section is fixed, so do not ask about it. Tell the owner
it exists, because most owners have watched a model sign their work without noticing.

## Repository hygiene

Add `git status --short` to the verified commands in AGENTS.md, to run at startup.
Offer the project a `.gitignore` from `templates/.gitignore.template`. Copy it when
the project has none; merge the entries when one exists, and never overwrite.

Tell the owner what it does before they agree. By default the handoff system stays on
their machine and out of the published repository, which means a collaborator cloning
the remote receives none of it, and an agent on another machine sees the current state
only once file sync has finished. Where the owner works with other people, point at
the commented team-mode lines in the template and record the choice in the AGENTS.md
Authority section.

## CLAUDE.md check

Claude Code skips AGENTS.md when a `CLAUDE.md`, `.claude/CLAUDE.md` or
`CLAUDE.local.md` sits in the project folder or in any folder above it. The file in the
home folder's `.claude/` does not count. Look for these files. If you find one, and no
`@AGENTS.md` line exists in the project folder's `CLAUDE.md`, offer this fix:

- If `CLAUDE.md` exists in the project folder, add the line `@AGENTS.md` at its top.
- Otherwise, create `CLAUDE.md` in the project folder with the single line `@AGENTS.md`.
  In a git repository, add `CLAUDE.md` to `.gitignore`.

Change no file until the owner says yes. If you find no such file, do nothing.

## Version stamp

Copy the kit's `VERSION` contents into the `Shotgun version:` line at the top of the
project's AGENTS.md. One line, and it is what lets `/shotgun update` work out later
what the project is missing.

## How to structure it

Give each fact one authoritative home. AGENTS.md holds the rules for every turn, the
reading order and the project's own rules. WORKFLOW.md holds the procedure. Project purpose defines the
outcome, the rules that decide it, the boundaries and the lasting decisions. Current state says what exists now. Improvement plan
holds task order, status, acceptance, blockers and the exact resume action for
partial work. Finished tasks move to `project-context/done.md`. Do not create that
file at setup. The first finished task creates it. Link to evidence, and do not copy
it across files. Create supporting records only when needed.

Detail the next one to three bounded tasks, and write no speculative feature
catalogue. Keep later ideas as provisional milestones. Record maintenance deadlines
where they can interrupt normal work. Do not weaken security or privacy requirements
to reduce the queue.

## Before delivery

Check links, placeholders and authority conflicts. Check each startup file against
the word limits in WORKFLOW.md. Verify the
workflow link and the pre-change checkpoint rule. Simulate partial and blocked task
handoffs. Explain the folder, the first task and how to continue with another agent.

Write the setup summary in six lines, by the reporting rules under Every turn.

Do not start the work itself or alter external services during setup. Wait for the
owner to authorize implementation unless this conversation already authorizes it.
