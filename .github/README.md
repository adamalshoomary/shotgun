<div align="center">

# shotgun

**Your agent interviews you, plans the project, and proves every item done.**

Any agent, in any new chat, picks up where the last one stopped.

[![Release](https://img.shields.io/github/v/release/adamalshoomary/shotgun?label=release&color=2f6b4f)](https://github.com/adamalshoomary/shotgun/releases/latest)
[![Tests](https://img.shields.io/github/actions/workflow/status/adamalshoomary/shotgun/test.yml?label=tests)](https://github.com/adamalshoomary/shotgun/actions/workflows/test.yml)
[![Licence](https://img.shields.io/badge/licence-MIT-718096)](/shotgun/LICENSE)

<a href="https://adamalshoomary.github.io/shotgun/"><img src="/shotgun/site/install-button.svg" alt="Install in Claude Code" height="44"></a>

</div>

```
your-project/
├── AGENTS.md             the rules every agent follows
├── project-purpose.md    what you are building and for whom
├── current-state.md      what works now
└── improvement-plan.md   the task queue
```

## Install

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

## Use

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
<summary>For agents</summary>

If a user asks you to install shotgun from this page, follow these steps.

1. On macOS or Linux, run `curl -fsSL https://github.com/adamalshoomary/shotgun/releases/latest/download/install.sh | sh`.
2. On Windows, run `powershell -NoProfile -Command "irm https://github.com/adamalshoomary/shotgun/releases/latest/download/install.ps1 | iex"`.
3. Tell the user to restart their agent and open a new chat in their project folder.
4. Tell them to type `/shotgun setup`, or `$shotgun setup` in Codex.

</details>

MIT licence.
