<div align="center">

# shotgun

**Your agent interviews you, plans the project, and proves every item done.**

Start a new project or bring one you've begun. The agent asks you only what it cannot undo cheaply or what comes down to your taste, and shows you samples of anything you judge by eye. Then it works through the plan one item at a time and shows proof before it moves on. Any agent, in any new chat, picks up where the last one stopped.

[![Release](https://img.shields.io/github/v/release/adamalshoomary/shotgun?label=release&color=2f6b4f)](https://github.com/adamalshoomary/shotgun/releases/latest)
[![Tests](https://img.shields.io/github/actions/workflow/status/adamalshoomary/shotgun/test.yml?label=tests)](https://github.com/adamalshoomary/shotgun/actions/workflows/test.yml)
[![Licence](https://img.shields.io/badge/licence-MIT-718096)](/shotgun/LICENSE)

<a href="https://adamalshoomary.github.io/shotgun/"><img src="/shotgun/site/install-button.svg" alt="Install in Claude Code" height="44"></a>

</div>

```
your-project/
├── AGENTS.md             the rules every agent follows
├── project-purpose.md    what you are building and for whom
├── current-state.md      what works now, and what does not yet
└── improvement-plan.md   the task queue
```

You need Claude Code, Codex or another agent that reads Agent Skills.

## Install

**1. Paste this into Claude Code.** This is the easiest way.

```
Install shotgun from https://github.com/adamalshoomary/shotgun.
```

Claude installs shotgun. Then follow [Use](#use) in a new chat.

**2. Or run one command.** On macOS or Linux, in Terminal:

```bash
curl -fsSL https://github.com/adamalshoomary/shotgun/releases/latest/download/install.sh | sh
```

On Windows, in PowerShell:

```powershell
irm https://github.com/adamalshoomary/shotgun/releases/latest/download/install.ps1 | iex
```

Then go to [Use](#use).

<details>
<summary>Other ways to install</summary>

**With Node.js**, on any system:

```bash
npx skills add adamalshoomary/shotgun -g
```

</details>

## Use

Open a new chat in your project folder. Then run this command:

```
/shotgun setup
```

The agent asks you about the project in a few rounds, then writes the four files. Start every later session with this command:

```
/shotgun continue
```

The agent reads the four files, finishes any task it left half done, and explains the next task. It waits for your go before it starts. In Codex, type `$shotgun` in place of `/shotgun`.

Other commands:

- `/shotgun save` writes down where the agent stopped, so a new chat continues from there.
- `/shotgun finish` archives a finished round of work, such as a submitted assessment. The next chat starts on the next round.
- `/shotgun status` shows on one screen what waits on you, what finished last session and what is still open. Ask "what is left?" in any chat for the same list.
- `/shotgun update` installs a newer shotgun and adds anything new to your project's files. It asks before it changes anything.

## Limits

- With git, the four files stay out of your published repository by default. They reach your other computers only by iCloud, Dropbox or whatever syncs the folder.
- The agent makes small choices itself and lists each one under its item, so you can reverse it.
- Agents never commit for you, and never sign your commits with a model's name.

## For agents

If a user asks you to install shotgun from this page, follow these steps.

1. On macOS or Linux, run `curl -fsSL https://github.com/adamalshoomary/shotgun/releases/latest/download/install.sh | sh`.
2. On Windows, run `powershell -NoProfile -Command "irm https://github.com/adamalshoomary/shotgun/releases/latest/download/install.ps1 | iex"`.
3. Tell the user to restart their agent and open a new chat in their project folder.
4. Tell them to type `/shotgun setup`, or `$shotgun setup` in Codex.

## Licence

MIT. See [LICENSE](/shotgun/LICENSE).
