# Migrations

`/shotgun update` works by comparing structure. It reads each file in `templates/`,
reads the project's corresponding file, and compares section headings, marker lines
and file presence. Anything the template carries and the project lacks is a feature
the project has not adopted yet.

That comparison stays correct without anybody maintaining it, because the templates
are the specification. Editing a template updates the check.

This file exists for the changes that comparison cannot see: a changed default, a
reordered reading list, a rewritten table, a rule whose wording matters. Most releases
add nothing here. Add a block only when you have asked yourself whether the heading
comparison would catch the change and the answer is no.

Human-facing release notes belong in the GitHub release, not here. Write these blocks
as instructions to an agent.

Format: one block per version, newest first. An agent reads only the blocks above the
version recorded in the project's AGENTS.md.

Blocks for 4.0.0 and older were removed on 26 October 2026. Release v5.1.0 holds their
text. A project on one of those versions gets the blocks below and the heading
comparison.

---

## 6.0.0 (2026-10-26)

**Each rule has one home.** The rules for asking, reporting, naming the chat and plain
writing now live in AGENTS.md only. `project-context/WORKFLOW.md` no longer holds them,
and this update replaces that file whole. The heading comparison cannot see the new
wording inside existing AGENTS.md sections.

If the 5.0.0 block in this same update replaced these sections with the template's
text, skip this block. Otherwise propose these edits to AGENTS.md:

1. In `## Every turn`, find the item that ends "Give every option a consequence."
   Replace that sentence with "Describe each option and its consequence in the owner's
   terms. When you stop asking, say what you still do not know."
2. In `## Every turn`, find the item that starts "Write plainly". Insert ", in every
   file and message you write" after "Write plainly".
3. In `## Environment and access`, add "Read this section before you use a browser, a
   database or an outside service." after the line about fallbacks. Add "If the owner
   says their setup changed, update this section and nothing else." after the line
   about absent capabilities.
4. In `## Naming the chat`, add "Set the name with the platform's rename tool, such as
   `set_session_title` in the Claude desktop app. If the tool is listed but not loaded,
   load it first." after "Use the prefix exactly as written above." Replace "If the
   platform cannot set a title" with "If the platform has no rename tool".

Match each sentence on meaning. If the owner reworded a sentence, show the proposed
change beside their text. Keep every line the owner filled in, such as the
`Chat prefix:` line and each Environment entry.

**Finished items leave the queue completely.** The queue template lost its `## Done`
section. Finished items live only in `project-context/done.md`, and
`project-context/WORKFLOW.md` carries the rule for moving them. The heading comparison
cannot see what to move.

If the 5.0.0 block runs in this same update, skip its step 6. Then:

1. If the queue still holds a block whose status starts with done or rejected, move it
   by steps 1 to 5 of the 5.0.0 block.
2. Read the `## Done` section of improvement-plan.md. Find each line whose item has a
   block in `done.md`. Copy any date on the line into that block's heading, right after
   the status word. Then drop the line.
3. If lines or owner text remain in the Done section, move them to `done.md`. Create
   that file if it does not exist. If it has no `# Done items` title, add one at the
   top.
4. Put the moved text directly under that title, in a section headed
   `## Moved from the queue's Done list`. Keep its words and its order.
5. Remove the `## Done` section. Its two kit paragraphs start "Finished tasks, one line
   each" and "Write each line as".
6. Remove the kit paragraphs that start "When a task reaches done or rejected" and "If
   interrupted, record here", wherever they sit in the queue. `WORKFLOW.md` carries
   both rules now.
7. Check that each item id from the old Done list appears in `done.md`. If one is
   missing, put both files back and stop.
8. In AGENTS.md, in `## Start here`, end the sentence about `done.md` with ", such as
   the owner asking what is finished".

**Agents save where they stopped, and record new work at once.** `/shotgun save` and
the Handoff section of `project-context/WORKFLOW.md` write the next step into the item.
The heading comparison cannot see two new items in an existing list. In AGENTS.md, add
these two items at the end of `## Every turn`, numbered after the last item:

- "When the owner describes new work, add it to the queue at once as a ready item.
  Include the facts the next agent cannot find itself: decisions with reasons, numbers,
  links and owner preferences. If the order is unclear, ask where it goes. If you cannot
  tell whether the owner wants it done, ask."
- "When the owner says they are stopping or moving to a new chat, save as Handoff in
  `project-context/WORKFLOW.md` describes."

**Agents keep working while the owner is away.** The Away section of
`project-context/WORKFLOW.md` holds the rule. The heading comparison cannot see a new
item in an existing list. In AGENTS.md, add this item at the end of `## Every turn`,
numbered after the last item:

- "When the owner says they will be away, work as Away in
  `project-context/WORKFLOW.md` describes."

**Items are ready once their dependencies are done.** The status "planned" is gone,
because no rule moved a planned item to ready. The heading comparison cannot see a
changed word inside a line. Make these edits:

1. In improvement-plan.md, remove "planned" from the status vocabulary line. After it,
   add "An agent takes a ready item once its dependencies are done."
2. Change each item marked planned to ready. Keep any words after the status word,
   such as a date or a reason. List each item you change in the summary.
3. In AGENTS.md, in the `## Every turn` item about new work, change "as a planned
   item" to "as a ready item". Skip this step if the save block above added the item.

**Rules and decisions live in the purpose file.** The heading comparison sees the new
`Decided:` field. It cannot see a renamed field, moved text or a changed sentence.
Propose these edits:

1. In project-purpose.md, rename "Hard constraints" to "Rules that decide the result".
   Where a rule came from a file in the project, add that file and its line.
2. Find each decisions list the project keeps elsewhere, such as "Standing decisions"
   in current-state.md. Move each decision in force to the Decided list, one line each,
   with its date. Move the full wording to the end of `project-context/done.md`.
3. In AGENTS.md, in `## Project rules`, replace the sentence that starts "Move any other
   section over" with "Write each rule the owner gives as one line here, or in the
   Decided list of project-purpose.md. Never create a file or a memory entry for it."
4. In AGENTS.md, in `## Every turn`, add "Never propose an idea that the Decided list in
   project-purpose.md rejects." to the item that starts "Never ask what the files
   already answer".

List each moved decision in the summary.

If the owner already has a rule that does the same job, show it beside these items and
ask which to keep.

**Status answers in plain words.** `/shotgun status` and a plain question such as
"what is left?" follow Status in `project-context/WORKFLOW.md`. The heading comparison
cannot see a new item in an existing list. In AGENTS.md, add this item at the end of
`## Every turn`, numbered after the last item:

- "When the owner asks what is done, next or left, report as Status in
  `project-context/WORKFLOW.md` describes."

Leave each existing note about an owner action as it is. Status reads older wording by
meaning.

**Shotgun fits projects without git.** The heading comparison cannot see that a project
has no git. If `git rev-parse --is-inside-work-tree` fails in the project, propose
removing the `## Commits` section and the `Commit/push policy:` line from AGENTS.md.
Move any owner text in them to `## Project rules` first.

**Startup files have word limits.** `project-context/WORKFLOW.md` now sets a limit for
each startup file, and each save trims a file that is over. The heading comparison
cannot see a file that is too long. Do these steps after every other step of this
update:

1. Count the words in each startup file, and in the decisions list on its own.
2. For each file over its limit, follow the trim steps under Word limits in
   `<kit>/WORKFLOW.md`. Treat each status note, result and dated narrative in the state
   file as history unless it is still true today.
3. List each move in the summary's separate list, with the text it moves. List each
   decision with its one-line form beside the full wording.
4. Report the word count of each file before and after.

---

## 5.1.0 (2026-10-15)

**No project file changes.** The kit now checks for updates on the first `/shotgun`
command in each chat, and `/shotgun update` asks once for all changes. Set the version
line. Tell the owner in one sentence that the first command in each chat now checks
for updates.

---

## 5.0.0 (2026-10-15)

**Finished items leave the queue.** A done or rejected item moves, word for word, to
`project-context/done.md`. The queue keeps one line for it in a new `## Done` section
at the bottom. The heading comparison reports the missing `## Done` section. It cannot
see the items that must move, or the two AGENTS.md sentences below.

Move the items in this order:

1. List every task in improvement-plan.md whose status starts with done or rejected.
   A reason or a date after the status still moves, such as "rejected: merged into
   Q31". A status that says part of the work is still open stays, such as "done in
   software; hardware is Adam's". A deferred task stays.
2. Show the owner the list with each item's word count, and ask once before you move
   anything.
3. Count the words in improvement-plan.md before you change it.
4. Move each listed block unchanged to the end of `project-context/done.md`, in queue
   order. A block runs from its task heading to the next heading at the same level or
   higher. If no heading follows the last task, end its block before any paragraph
   that speaks about the whole queue. If the end is unclear, ask the owner. Create the
   file with the heading `# Done items` if it does not exist.
5. Count again. The words removed from the queue must equal the words in the moved
   blocks in `done.md`. If the counts differ, put the queue back and stop.
6. Add the `## Done` section from the template at the end of improvement-plan.md. Add
   one line for each moved item, oldest first by queue id.
7. Search the queue for links into a moved block, such as `#q12`. Point each one at
   `project-context/done.md`.

Leave everything else in the queue as it is, including preamble text the owner wrote
about finished items.

In AGENTS.md, two sentences are new. Show the owner the current paragraph and the
proposed paragraph side by side, then ask before you change either:

- After the startup reading paragraph: "Finished queue items live in
  `project-context/done.md`. Read it only for a concrete reason, such as a dependency
  on a finished item."
- In the Handoff section, after "link it under the task": "When an item reaches done
  or rejected, move it to `project-context/done.md` as the queue describes."

If you apply the AGENTS.md change below in the same update, skip these two sentences.
The new AGENTS.md and WORKFLOW.md already carry both.

**AGENTS.md is short, and the procedure moved to `project-context/WORKFLOW.md`.**
Claude Code and Codex load AGENTS.md into every session, and Claude Code's docs advise
under 200 lines. The heading comparison sees the new `## Start here`, `## Every turn`
and `## Project rules` headings. It cannot see which old text to remove.

1. Copy `<kit>/WORKFLOW.md` to `project-context/WORKFLOW.md` unchanged.
2. Count the lines of AGENTS.md.
3. Find the shotgun sections that WORKFLOW.md and the new template now cover: the
   unheaded paragraphs under the version line, including any `done.md` sentence that the
   queue part added, and `## Work`, `## Asking`,
   `## Writing`, `## Reporting to the owner`, `## Execution` and `## Handoff`. An
   owner may have renamed one, for example "Reporting to Adam". Match on meaning.
4. Read each of those sections sentence by sentence. A sentence is shotgun text when
   its rule appears in WORKFLOW.md or in the new template. Any other sentence is owner
   text.
5. Propose to replace those sections with the template's `## Start here` and
   `## Every turn` sections. Carry the owner text word for word into
   `## Project rules`.
6. In the version-line paragraph, `## Authority and permissions`,
   `## Environment and access`,
   `## Naming the chat` and `## Commits`, propose the template's shorter shotgun
   paragraphs. Keep every line the owner filled in, such as each Environment entry and
   the `Chat prefix:` line.
7. Add `## Project rules` at the end if the file has none.
8. Show the owner each section's current text and proposed text side by side. Ask once
   for each section.
9. Then list each owner section of about 20 lines or 300 words or more. Count words
   too, because some owners write a whole section on one line. Keep the Authority and
   Environment entries in their sections, however long they are. For each one, offer to move
   it word for word to its own file in `project-context/`, such as
   `project-context/publishing.md`, and leave a one-line link where it was. Ask once
   for each section.
10. Count the lines again. Report the count before and after, and whether the file is
    under 200 lines.

Never delete owner text. If a sentence could be either shotgun text or owner text,
treat it as owner text.

**Answers are recorded, and agents ask about every open decision.** The agent asks
about every decision still open, with the recommended option first and marked. Each
answer goes under its queue item in a "Decided with the owner" list,
with the date. The new AGENTS.md and WORKFLOW.md carry both rules. The queue template
gains a `Decided with the owner:` line in each task block. Do not add the line to
existing tasks during the update. The next question round on a task adds it.

**Learning mode is removed.** The `learn` and `explain` commands are gone, and so are
the kit's `LEARNING.md` and `ORCHESTRATION.md`. The heading comparison cannot report a
removal, so apply each step below. Show the owner each change and ask once for each.

1. In AGENTS.md, delete the `## Learning mode` section and its `Learning mode:` line.
2. In current-state.md, show the owner the "What just changed and why" section. It may
   hold text they want to keep. If they say yes, delete it.
3. In improvement-plan.md, delete the paragraph that begins "When the task reaches done
   and learning mode is on".
4. Delete `project-context/LEARNING.md` and `project-context/ORCHESTRATION.md`. If the
   owner edited `ORCHESTRATION.md`, for example with their own model choices, offer to
   move those lines word for word into `## Project rules` in AGENTS.md first.
5. Search AGENTS.md for links to either file, and for "learning mode". Propose a
   change for each line found.

Leave any `learning/` folder exactly as it is. It is the owner's history.
