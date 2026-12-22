<div align="center">

<a href="https://adamalshoomary.github.io/shotgun/#gh-light-mode-only"><picture><source media="(prefers-reduced-motion: reduce)" srcset="/.github/readme/still.png"><img src="/.github/readme/logo.webp" alt="shotgun. A small green car carries the whole name on its roof. One person drives, and the passenger holds the name on with one arm out of the window." width="838"></picture></a><a href="https://adamalshoomary.github.io/shotgun/#gh-dark-mode-only"><picture><source media="(prefers-reduced-motion: reduce)" srcset="/.github/readme/still-dark.png"><img src="/.github/readme/logo-dark.webp" alt="shotgun. A small green car carries the whole name on its roof. One person drives, and the passenger holds the name on with one arm out of the window." width="838"></picture></a>

**Your agent interviews you, plans the project, and proves every item done.**

<a href="https://adamalshoomary.github.io/shotgun/"><img src="/shotgun/site/install-button.svg" alt="Install in Claude Code" height="44"></a>

</div>

<a href="https://adamalshoomary.github.io/shotgun/#gh-light-mode-only"><picture><source media="(prefers-reduced-motion: reduce) and (max-width: 600px)" srcset="/.github/readme/plan-phone.png"><source media="(prefers-reduced-motion: reduce)" srcset="/.github/readme/plan.png"><source media="(max-width: 600px)" srcset="/.github/readme/plan-phone.webp"><img src="/.github/readme/plan.webp" alt="Two chats beside one plan file. In the first chat, in Claude Code, shotgun asks which page comes first, writes a plan of three items, starts the first one and saves. A second chat, in Codex, reads the plan, finishes the item, writes down the proof and starts the next one." width="838"></picture></a><a href="https://adamalshoomary.github.io/shotgun/#gh-dark-mode-only"><picture><source media="(prefers-reduced-motion: reduce) and (max-width: 600px)" srcset="/.github/readme/plan-phone-dark.png"><source media="(prefers-reduced-motion: reduce)" srcset="/.github/readme/plan-dark.png"><source media="(max-width: 600px)" srcset="/.github/readme/plan-phone-dark.webp"><img src="/.github/readme/plan-dark.webp" alt="Two chats beside one plan file. In the first chat, in Claude Code, shotgun asks which page comes first, writes a plan of three items, starts the first one and saves. A second chat, in Codex, reads the plan, finishes the item, writes down the proof and starts the next one." width="838"></picture></a>

The plan sits in four files in your project. Any agent, in any new chat, picks up where the last one stopped.

### Install

Paste this into Claude Code or Codex:

```
Install shotgun from https://github.com/adamalshoomary/shotgun.
```

<details>
<summary>Other ways to install</summary>

On macOS or Linux, in Terminal:

```bash
curl -fsSL https://github.com/adamalshoomary/shotgun/releases/latest/download/install.sh | sh
```

On Windows, in PowerShell:

```powershell
irm https://github.com/adamalshoomary/shotgun/releases/latest/download/install.ps1 | iex
```

With Node.js, on any system:

```bash
npx skills add adamalshoomary/shotgun -g
```

</details>

### Use

| Command | When |
|---|---|
| `/shotgun setup` | once, in your project folder |
| `/shotgun continue` | at the start of every chat |
| `/shotgun save` | before you stop |
| `/shotgun status` | to see what is left |
| `/shotgun finish` | when a round of work is over |
| `/shotgun update` | when a new version is out |

In Codex, type `$shotgun`.

<details>
<summary>The four files</summary>

```
your-project/
├── AGENTS.md             the rules every agent follows
├── project-purpose.md    what you are building and for whom
├── current-state.md      what works now
└── improvement-plan.md   the task queue
```

</details>

<details>
<summary>For agents</summary>

If a user asks you to install shotgun from this page, follow these steps.

1. On macOS or Linux, run `curl -fsSL https://github.com/adamalshoomary/shotgun/releases/latest/download/install.sh | sh`.
2. On Windows, run `powershell -NoProfile -Command "irm https://github.com/adamalshoomary/shotgun/releases/latest/download/install.ps1 | iex"`.
3. Tell the user to restart their agent and open a new chat in their project folder.
4. Tell them to type `/shotgun setup`, or `$shotgun setup` in Codex.

</details>

MIT licence. See [LICENSE](/shotgun/LICENSE).
