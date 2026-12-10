---
title: CLI configuration
description: Set the provider, model, iteration limits, and project instructions for a single workspace or all CLI sessions.
---
## Configuration precedence

When multiple sources set the same option, the higher-priority value wins. The CLI checks the following sources in descending order of priority.

1. Command flags such as `--model` or `--mode`.
2. Environment variables, including values loaded from `.env`.
3. `.loccle.toml` in the workspace.
4. `.loccle/config.toml` in the workspace.
5. `~/.config/loccle/config.toml` or `$XDG_CONFIG_HOME/loccle/config.toml`.
6. Built-in defaults.

## Environment variables

Use a secret manager or a Git-ignored `.env` file for credentials. Replace the placeholder with your key.

```bash
PROVIDER_ID=openai-compatible
PROVIDER_MODEL=gpt-4.1
PROVIDER_BASE_URL=https://api.openai.com/v1
PROVIDER_API_KEY=your_api_key_here
LOCCLE_MODE=safe
LOCCLE_EDIT_TOOL=apply_patch
LOCCLE_MAX_ITERATIONS=20
```

The CLI also checks `OPENAI_MODEL`, `OPENAI_BASE_URL`, and `OPENAI_API_KEY` when the corresponding `PROVIDER_` values are absent. If you switch protocols, set a base URL that matches the selected [provider adapter](/sdk/provider/).

## TOML settings

Use a project file to share team defaults without credentials. Add model presets with `[[models]]`.

```toml
provider_id = "openai-compatible"
model_id = "gpt-4.1"
base_url = "https://api.openai.com/v1"
mode = "safe"
edit_tool = "apply_patch"
context_window = 128000
max_iterations = 20
supports_images = false

[[models]]
name = "Local model"
model_id = "qwen2.5-coder:32b"
base_url = "http://127.0.0.1:11434/v1"
context_window = 32768
```

Open `/model` to select a preset. The second example assumes a running local server with that model installed.

## Project instructions

The CLI reads `AGENTS.md`, `CLAUDE.md`, and `.loccle/instructions.md` in the working directory. Use them to describe test commands, sensitive areas, and style conventions. Review these files before opening unfamiliar projects.
