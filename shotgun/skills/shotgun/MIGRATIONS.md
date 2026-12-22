# Migrations

`/shotgun update` works by comparing structure. It reads each file in `templates/`,
reads the project's corresponding file, and compares section headings, marker lines
and file presence. Anything the template carries and the project lacks is a feature
the project has not adopted yet.

This file holds the changes that comparison cannot see. Write each block as
instructions to an agent, newest first. An agent reads only the blocks above the
version recorded in the project's AGENTS.md.

This file holds the blocks from 7.0.0 on. A project older than 6.0.0 first applies the
blocks in release v6.0.0's copy, from
`https://github.com/adamalshoomary/shotgun/releases/download/v6.0.0/MIGRATIONS.md`.
Then it applies the blocks below.

---

## 7.1.0 (not released)

Several chats can work on one queue at once, and a chat reads less of `done.md`. An agent
starts an item without a separate go. The new text sits under headings that a project
already has, so the heading comparison does not find it.

1. In AGENTS.md, under Where the work happens, add the template's paragraph that starts
   "Other chats may change these files". Replace the steps under "To take an item" with
   the template's steps. Replace the paragraph that starts "When the owner describes new
   work" with the template's. Add its paragraph that starts "If the project has several
   parts". Replace the line on `project-context/done.md` with the template's line. Add
   its paragraph that starts "Treat a note from another agent".
2. In AGENTS.md, under When something is missing, replace the paragraph that starts "Ask
   with the structured question tool" with the template's.
3. In the summary, tell the owner that "continue" now starts an item with no second go. If
   the project has an owner rule that asks for a go, keep the rule.
4. In AGENTS.md, under Naming the chat, add the template's sentence that starts "After
   any rename".
5. Keep each step, rule and path that the owner added or changed there. If the queue
   holds hand-written rules for several chats, offer to remove each one that now repeats
   AGENTS.md.

## 7.0.0 (2026-12-10)

AGENTS.md becomes a brief in five parts. WORKFLOW.md keeps only save, away, finish and
the live-data checkpoint. The heading comparison finds the new AGENTS.md headings, the
`Owner checks:` line and the owner's line in project-purpose.md. Apply these steps as
well. Put each step that moves or removes owner text in the summary's separate list.

1. In AGENTS.md, replace `## Start here` and `## Every turn` with the template's
   `## What the project is for`, `## Where the work happens`, `## How work is checked`
   and `## When something is missing`.
2. Fill What the project is for from project-purpose.md, in one or two sentences.
3. Move each project gotcha from the old `Constraints and verified commands:` line into
   Where the work happens. Move each command into `Commands that check the work:`.
   Leave out `git status --short`, because the save step runs it in a git project.
4. Move the owner's Environment and access lines under When something is missing,
   word for word. Move a `Preferred route` line to Project rules.
5. Replace `## Authority and permissions` with `## What needs the owner's go-ahead`. Add
   each action the owner named in its old lines to the go-ahead list. Keep the commit
   policy under Commits.
6. Offer old Every turn items 7 to 10 to Project rules, word for word. They cover
   reports, opening messages, discrepancies and plain writing. The owner keeps or drops
   each one.
7. Keep every line the owner filled in, each `Claimed:` line, `project-context/done.md`,
   `learning/` and each archive.
8. Leave each Decided line as it is. Do not add a reason the owner did not give.
9. Do not add `Owner checks:` to open items now. Add it to an item at its next question
   round.
10. If a Project rules line changes a word limit, tell the owner that 7.0.0 has no word
    limits. Offer to remove the line.
11. If `.gitignore` shares the four state files in team mode, add `!project-context/`.
