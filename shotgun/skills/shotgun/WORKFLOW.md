# Workflow

AGENTS.md holds the rules for every turn. This file holds the rest. `/shotgun update`
replaces this file whole, so put your own rules in the Project rules section of
AGENTS.md.

## Authority

Record each accepted change of scope or policy in the file that owns it. The work and
its checks establish what is done. Check each claim you act on against the source and the
evidence. A live observation is true only for the version you tested. If two sources
disagree and you cannot settle it, record the contradiction.

## Work

1. Resume in-progress work first.
2. Otherwise, check due maintenance before normal work.
3. Then take the first ready item whose dependencies are met.
4. If no item is ready, ask the owner what comes next.
5. Claim the item you selected, as Claims describes.
6. Explain the item's outcome, purpose and scope simply.
7. Ask about its open decisions, as Every turn in AGENTS.md describes.
8. Wait for the owner to authorize it, unless they already did.
9. Then continue through acceptance without asking again for permission.

If an item is blocked, record who must clear it and the unblock action. Write each
action that only the owner can take on its own line under the item. Start the line
with `Waiting on the owner:`. Remove the line once the owner has done the action. Do
not invent work.
Do not waive a requirement silently. If work is unnecessary, contradictory or rests on
a weak assumption, say so before you start it. Propose a change before you weaken an
acceptance check.

Prefer deletion, then simplification, then optimization, then automation.

Work slowly and at maximum quality. A correct result three turns later beats a fast
result the owner has to send back. Nothing here is a race.

## Claims

Another chat may work in this project at the same time. Claim each item as soon as you
select it, before you explain it:

1. Read the item again from the file.
2. If the item has a `Claimed:` line that is not yours, select the next item instead.
   Tell the owner in one line which chat holds the claim, and since when.
3. Add the line `Claimed: <date and time to the second>, <chat name>, <code>` under the
   item heading. Make the code four random letters.
4. Wait ten seconds, then read the item again. If it holds two claims, the earlier
   time wins. If the times match, the code that comes first in the alphabet wins.
5. If your claim lost, remove your line. Go back to step 1 with the next item.

Before your first change for the item, read the claims again. If your claim lost,
stop and tell the owner. A claim stays until a chat removes it. If the owner declines the item, remove your
claim. When you save because the chat is ending, remove your claim. If the owner says
that the holding chat has closed, replace its claim with yours.

## Status

Report status when the owner asks for it, or asks in plain words what is done, next or
left. Read improvement-plan.md and current-state.md. Read only the `###` headings in
`project-context/done.md`, if the file exists. Write nothing.

Report in three parts, in this order. Write each entry on one line. Name each item by
its id and title, such as "Q7: final review".

1. Waiting on you: each action that only the owner can take, with the item it blocks.
   Include each `Waiting on the owner:` line, each blocker that the owner must clear
   and each due maintenance task that names the owner. In older records, find these by
   meaning.
2. Done last session: each item in `done.md` whose status carries the date on the
   `Updated:` line of current-state.md. If no item carries that date, say that nothing
   is marked done on that date. Leave out items with no date.
3. Still open: every item in the queue, in queue order. List due maintenance that an
   agent owns first. Give each item its status, unless the status is ready. Add the
   next action to an item in progress, and the blocker to a blocked item. If the queue
   holds more than 15 items, show the first 15 and the count of the rest.

Keep the report to one screen.

## Execution

Use one agent by default. Delegate when work has a large input and a small output:
searching many files, checking many places against one rule, or an independent review.
State the return format before you start a subagent. Keep decisions in the main
session. A subagent cannot ask the owner anything. Ask in the main session, then pass
the answers to the subagent. If the owner named a model or an effort level, use it.

Models, delegation and review are defaults, and none of them is a mandatory stage.
Choose the simplest route that meets the authorized outcome, the constraints and the
acceptance evidence.

## Handoff

Save at the end of every item, when you stop with work unfinished, and when the owner
asks for a save. To save:

1. Add any work from the conversation that the queue does not hold yet, as Every turn
   in AGENTS.md describes.
2. Mark an item done only when acceptance evidence exists.
3. Record detailed evidence once, and link it under the task.
4. When an item reaches done or rejected, copy each of its decisions that outlasts the
   item to the Decided list in project-purpose.md, one line each, with its date and
   reason. Add the date to its status, such as `[done 2026-10-26]`. Move its whole block unchanged, evidence included, to the end
   of `project-context/done.md`. Create that file with the heading `# Done items` if
   needed. A deferred item stays in the queue, and so does an item whose status says
   part of the work is still open.
5. Rewrite current-state.md so it holds present facts only. Move the rest to
   `project-context/done.md`.
6. Move a replaced decision to `project-context/done.md`, and name the decision that
   replaced it. Keep unique historical proof.
7. Check the word limits below. Trim each file that is over before you end.
8. If the round looks finished, recommend finish, as Finish below describes.
9. End with one line that names the item and the step a new chat starts at, such as
   "Saved. A new chat continues from Q7, step 3."

For unfinished work, record these under the item: the exact next action, decisions with
their reasons, dead ends and why they failed, the changed files, the
failed and unrun checks, the blockers, anything waiting on the owner, and any running
process or other external residue. Replace old resume notes when work continues. After
each step that changes files, rewrite the item's next action. An optional progress file
is a short historical index. Never make it a second status dashboard.

Before a temporary change outside the folder or to live data, record a checkpoint in the
task's evidence: the current version, the restoration source, the temporary changes
and data ids, the missing proof, the next action and the cleanup. Record each
identifier as soon as you know it. Chat history and in-memory state disappear at an
interruption.

## Away

An away run starts when the owner says they will be away. Ask first, even if the owner
says they are leaving now. The owner may answer from another device. Before you change
any file:

1. If the owner has not named the last item of the run, ask.
2. Explain each item the run covers.
3. Ask about each item's open decisions, as Every turn in AGENTS.md describes.
4. List each stop you can foresee, with its item. Ask the owner to approve each one.
5. Wait for the answers. Then start the run.

The run has four stops:

- an action you cannot undo, such as a deletion
- a security-sensitive action
- an action outside the project, such as a publish, a submission or a message
- a decision where every option is a guess

If the owner approved a stop for its item before the run, go ahead. At any other stop,
save as Handoff describes. Then ask the owner and wait. When the owner answers,
continue the run.

During the run, take items in the order Work describes. Do not wait for a go between
items.

1. If a decision comes up that the owner did not answer, decide it yourself, unless
   every option is a guess.
2. Record it in a `Judgement calls` list under the item: what you decided, why, and
   what it costs if wrong.
3. End the run after its last item.
4. In your last message, list each judgement call of the run.

## Finish

A round is the work that the queue, current-state.md and `project-context/done.md`
describe, such as one assessment. To finish a round, move it into one archive file.
Recommend finish when you judge a round finished, such as after the owner submits a
unit's last assessment.

Before you change any file, ask the owner in one round:

1. For each open item in the queue, ask: carry it into the new queue, or archive it?
2. List each rule and decision in the Project rules of AGENTS.md and in
   project-purpose.md. Mark each one keep or archive, with a reason. Ask the owner
   to correct the marks.
3. Ask whether the goal and the successful outcome in project-purpose.md still hold.

After the answers:

1. Create `project-context/archive-<date>-<round>.md`, such as
   `archive-2026-10-26-assessment-2.md`.
2. Copy into it, word for word: each archived item, current-state.md,
   `project-context/done.md`, each archived rule and decision, and the goal and outcome
   if they no longer hold.
3. In the archive, list each other file of the round with its path, such as plans and
   drafts. Leave those files where they are.
4. Check that the archive holds every text from step 2. Then remove each archived text
   from its old place, and delete `project-context/done.md`.
5. If the goal no longer holds, write "Not set. Ask the owner." in place of the goal
   and the outcome.
6. Rewrite current-state.md: the date, and one line that names the round and links its
   archive.
7. End with one line, such as "Finished assessment 2. A new chat asks what comes next."

Do not edit or delete an archive file.

## Word limits

Count each startup file with `wc -w`, or by reading. A line in the Project rules of
AGENTS.md can change a limit for one project.

| File | Limit in words |
|---|---|
| AGENTS.md | 1,500 |
| current-state.md | 500 |
| The Decided list in project-purpose.md | 500 |
| project-purpose.md, without its rules and its Decided list | 400 |
| improvement-plan.md, without the item in progress | 600 |

To trim a file that is over its limit:

1. Move its history word for word to the end of `project-context/done.md`, under a
   heading such as `### History from current-state.md, 2026-10-26`. History is any
   text that is no longer a present fact, an open item or a decision in force.
2. Cut each decision to one line. Move its full wording to `done.md` in the same way.
3. If the Decided list is still over, propose which decisions no longer apply. Move
   each one after the owner says yes.
4. If AGENTS.md is still over, list the owner rules that repeat the kit, the owner's
   global instructions or each other. List dated notes that are no longer in force.
   Propose each cut, and move only the cuts the owner approves.

Never cut an open item or a decision in force to meet a limit. If a file is still over,
tell the owner its count.
