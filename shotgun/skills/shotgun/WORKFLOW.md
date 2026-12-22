# Workflow

AGENTS.md holds the rules for taking and checking an item. This file holds the steps
for a save, an away run, the end of a round and a live-data change. `/shotgun update`
replaces this file whole, so put your own rules in the Project rules section of
AGENTS.md.

## Save

Save at the end of every item, when you stop with work unfinished, and when the owner
asks for a save.

1. Add any new work from the chat to the queue.
2. Under an unfinished item, replace the resume note. Give the next action, judgement
   calls, dead ends, changed files, checks with their exact commands, anything waiting
   on the owner, and residue such as a running process.
3. In a git project, take the changed files from `git status --short`. Leave out files
   that another chat changed. Without git, list the files you wrote.
4. Mark an item done or rejected only when its evidence exists. Add the date to its
   status, such as `[done 2026-10-26]`. Copy each lasting decision to the Decided list
   in `project-purpose.md`. If an open item needs a fact or a step from this item, copy
   it into the open item. Then append the whole block to the end of
   `project-context/done.md`. Create the file with the heading `# Done items` if it
   does not exist. Do not rewrite or shorten `done.md`, so its earlier evidence
   survives. Then remove the block from the queue. A deferred item stays in the queue.
5. When the owner's new decision replaces an older one, move the older line to the end
   of `project-context/done.md`. Name the decision that replaced it.
6. Update `current-state.md` with present facts. Change only the facts that your work
   changed. Delete a fact that your work made untrue once its evidence sits under its
   item. Leave every other line as it is.
7. If the chat is ending, remove your claim.
8. End with one line that names the item and the step where a new chat starts, such
   as "Saved. A new chat continues from Q7, step 3."

During long work, rewrite the item's next action after each step that changes files.
An interruption then loses one step at most.

## Live-data checkpoint

Before a temporary change outside the folder or to live data, record a checkpoint in the
task's evidence: the current version, the restoration source, the temporary changes
and data ids, the missing proof, the next action and the cleanup. Record each
identifier as soon as you know it. Chat history and in-memory state disappear at an
interruption.

## Away

An away run starts when the owner says they will be away. The owner may answer from
another device. Before the run starts, even if the owner is leaving now:

1. If the owner has not named the last item of the run, ask.
2. Explain each item the run covers, and ask its costly and taste questions.
3. List each stop you can foresee, with its item. Ask the owner to approve each one.
4. Wait for the answers. Then start the run.

The run has four stops:

- an action you cannot undo, such as a deletion
- a security-sensitive action
- an action outside the project, such as a publish, a submission or a message
- a decision where every option is a guess

If the owner approved a stop for its item, go ahead. At any other stop, save as Save
describes, then ask the owner and wait. Continue when the owner answers.

During the run, take items in the order AGENTS.md describes, with no go between items.
Claim each item when you start it.

- If a choice comes up that the owner did not answer, decide it yourself, whether it
  is cheap or costly to undo. Log it under the item in `Judgement calls:`, with its
  cost to undo.
- If an item has owner checks, build its samples. Then write "Waiting on the owner:
  pick a sample" under the item, and take the next item.
- End the run after its last item. In your last message, list what waits on the owner
  first. Then list each judgement call, costliest to undo first.

## Finish

A round is the work that the queue, current-state.md and `project-context/done.md`
describe, such as one assessment. To finish a round, move it into one archive file.
Recommend finish when you judge a round finished, such as after the owner submits a
unit's last assessment.

If another chat has claimed an item, ask the owner to save and end that chat first.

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
