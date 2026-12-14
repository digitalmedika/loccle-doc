---
title: Commands and shortcuts
description: Look up Loccle CLI launch flags, slash commands, and keyboard shortcuts for the full-screen terminal interface.
---
## Shell commands

```bash
loccle --help
loccle --version
loccle --mode plan "Describe this workspace"
loccle --mode plan run "List the test modules"
loccle schedule create "Health check" --cron "0 */6 * * *" --prompt "Run tests" --workspace .
loccle schedule list
loccle schedule daemon
```

| Flag | Purpose |
| --- | --- |
| `-v`, `-V`, `--version` | Show the installed version. |
| `-m`, `--model` | Set the model ID. |
| `--provider` | Select the provider ID. Defaults to `openai-compatible`. |
| `--provider-url`, `--base-url` | Override the base URL. |
| `--api-key` | Supply a key. Prefer environment variables to avoid exposing it in shell history. |
| `--mode` | Choose `vibe`, `plan`, `safe`, or `auto`. |
| `--edit-tool` | Choose `apply-patch` or `editor`. |
| `-s`, `--session` | Select a session ID. |
| `-C`, `--cwd` | Set the workspace directory. |
| `--context-window` | Set the context budget in tokens. Default 128000. |
| `--max-iterations` | Limit iterations per turn. Default 200. |
| `--inline` | Keep a compact composer in native terminal scrollback. |

## Slash commands

Type these in the full-screen composer. Brackets indicate an optional argument.

| Command | Action |
| --- | --- |
| `/mode [mode]` | Switch or cycle permission modes. |
| `/model [id]` | Open the picker or switch models. |
| `/new`, `/clear` | Start a new session. |
| `/sessions [id]` | Browse or resume sessions. |
| `/search query` | Search saved messages. |
| `/fork [name]` | Branch the current conversation. |
| `/rewind [turn]` | Pick a checkpoint. Supplying a turn also restores workspace files. |
| `/compact` | Compact the current context. |
| `/attach path`, `/paste` | Attach an image or paste from the clipboard. |
| `/term`, `/sidebar`, `/thinking` | Toggle the terminal, sidebar, or reasoning view. |
| `/copy` | Copy the most recent answer. |
| `/help`, `/quit` | Show command help or exit. |

## Keyboard shortcuts

| Keys | Action |
| --- | --- |
| Enter | Send a prompt or steer an active run. |
| Shift+Enter, Alt+Enter, Ctrl+J | Insert a newline. |
| Tab, Shift+Tab | Cycle modes. Tab also accepts a file selection. |
| Esc | Interrupt a run or close a popup. |
| Ctrl+P | Open the command palette. |
| Ctrl+V | Paste text or an image. |
| Alt+T, Ctrl+B | Toggle the terminal or sidebar, respectively. |

Press **Ctrl+X**, then a key within two seconds.

| Key | Action |
| --- | --- |
| N, L, M | New session, session list, model picker. |
| U, F, C | Rewind, fork, compact. |
| Y, T, Q | Copy the last answer, toggle reasoning, quit. |
