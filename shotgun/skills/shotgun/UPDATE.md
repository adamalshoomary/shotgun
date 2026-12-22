# Update

Bring a project set up under an older version of this system up to the current one.
Two things can be out of date, and this command handles both in order: the kit
installed on this machine, then the project.

### First, the kit

1. Read `<kit>/VERSION`, then fetch the version of the latest release:

       curl -fsSL "${SHOTGUN_FROM:-https://github.com/adamalshoomary/shotgun/releases/latest/download}/VERSION"

   When the owner typed `update`, say one of three things and nothing else. "Checking
   for updates." Then either "You're up to date." or "There's a newer version, 5.1.0.
   You're on 5.0.0." If the fetch fails: "Couldn't check for updates, carrying on with
   what you have." A failed check is never proof the kit is current. When the check
   before a command started this update, the owner has already said yes. Say nothing
   here and continue.

2. When the published version is newer and the owner typed `update`, show the install
   command for this computer and wait for a yes. When the check before a command
   started this update, run it at once. On macOS or Linux:

       curl -fsSL https://github.com/adamalshoomary/shotgun/releases/latest/download/install.sh | sh

   On Windows:

       powershell -NoProfile -Command "irm https://github.com/adamalshoomary/shotgun/releases/latest/download/install.ps1 | iex"

   Do not repeat the installer's line about restarting. If `SHOTGUN_FROM` is set, a test
   is running: fetch `install.sh` or `install.ps1` from that address in place of the
   GitHub address, and keep the variable set.

   After the install, read `<kit>/SKILL.md`, `<kit>/UPDATE.md` and `<kit>/MIGRATIONS.md`
   again from disk.
   The copies in your context are the old version. Follow the new files for the rest of
   this update and for the command the owner typed. No restart is needed.

   The owner can decline. Continue with the kit they have and say which version you
   used.

### Then, the project

3. Read `Shotgun version:` from the project's AGENTS.md and compare it to
   `<kit>/VERSION`. A project set up before 4.0.0 records it as
   `Handoff system version:` instead. Read that line the same way.

   Equal: say so and stop. When the check before a command started this update, say
   nothing and go back to the command.

   Project older: continue below. This is the normal case.

   Project newer: stop, and do not apply anything. Downgrading a project is never what
   the owner asked for. Before you report it, check whether the project folder itself
   holds `shotgun/skills/shotgun/SKILL.md`. If it does, this project is the kit's own
   source, it is meant to run ahead of any install, and there is nothing to update; say
   that and stop. Otherwise name the likely cause, which is a stale kit, and point at
   the install command above.
4. Compare structure, never content. For each file in `<kit>/templates/`, list the section
   headings and marker lines the template carries, and check the project's
   corresponding file for each one. Check file presence too:
   `project-context/WORKFLOW.md`. Ignore
   everything written underneath a heading; that is the owner's project, and none of
   it is yours to reconcile.
5. Match on meaning, and never on characters. A setup agent may have reworded a
   heading or a marker line while filling the template in, so
   `Unvalidated assumptions, each needing evidence:` is the template's
   `Unvalidated assumptions:` field and counts as present. Before you report anything
   missing, open the project's file and read around where it would sit. Report it only
   when nothing there serves the same purpose. A field the owner deliberately answered
   "none" is present. A heading whose content does not apply yet, such as a task block
   in an empty queue, is not missing either. In a project without git, the git
   sections are absent by design.
6. Read `<kit>/MIGRATIONS.md`, and only the blocks above the project's recorded version.
   Those carry the changes structure cannot show.
7. Write one summary of every change, in plain words, one line each. Do not name
   headings or marker lines the owner never wrote. Put every change that deletes or
   rewrites the owner's text in a separate list at the end, with the text it removes.
   Name anything you judged present under different wording.
   If your own memory holds rules for this project, offer to move each one into
   AGENTS.md and to delete the memory copy. Run the CLAUDE.md check in
   `<kit>/SETUP.md`, and add any fix it finds to the summary.
8. Ask once. Options: "Apply all (Recommended)",
   "Go through each change", "Not now". Ask for any value a migration block needs in
   the same round.
9. On "Apply all", apply every change. On "Go through each change", ask once for each
   change in the separate list, then apply the rest. A migration block that says to ask
   for each change is satisfied by this summary.
10. Count the bytes of AGENTS.md with `wc -c AGENTS.md`. Some tools cut the file at
    24,000 bytes, and the owner's rules sit at its end. Above 20,000 bytes, tell the
    owner the size. Offer to move long facts and steps into a file in
    `project-context/`, with one line in AGENTS.md that says when to read it. Keep each
    owner rule in AGENTS.md.
11. Set the version line to the version in `<kit>/VERSION`. Report the result in one
    sentence.

Never delete owner text that the summary did not show. Never reorder a queue. A `learning/` directory left
by an older version is the owner's history: leave it exactly as it is.

One file is the exception. `project-context/WORKFLOW.md` is kit text. Replace it whole
with `<kit>/WORKFLOW.md` on every update, and tell the owner in one line.
