---
title: Troubleshooting
description: Resolve common problems with installation, provider requests, tool access, and saved sessions.
---
## Command not found

The release installer writes to `~/.local/bin`. Cargo installs binaries in `~/.cargo/bin` by default. Add the appropriate directory to your shell configuration and open a new terminal.

```bash
export PATH="$HOME/.local/bin:$HOME/.cargo/bin:$PATH"
command -v loccle
loccle -v
```

If an installed binary fails to launch, check `uname -m` and `ldd --version` against the [Linux requirements](/installation/#loccle-cli).

## Provider configuration errors

For `baseUrl is required`, supply `base_url` for `openai-compatible` or select `openai` for its default endpoint. For `modelId is required`, set a nonempty model ID.

If a request returns 401, check that your key belongs to the chosen provider. For 404, verify the API prefix and model ID. Inspect [configuration precedence](/cli/configuration/) before changing files. Never print API keys in a diagnostic log.

## Tools are unavailable

In Rust, check that `core` is enabled for host tools and that you registered each tool in `AgentConfig.tools`. In the CLI, PLAN disables edits and shell execution. Switch to SAFE in an interactive session if you want to review proposed actions.

## Context is full

Use `/compact` or start a new session with `/new`. Confirm the configured context budget matches the model. Reducing unnecessary tool schemas and large attachments can free up tokens.

## Missing checkpoints

Confirm that the workspace is a Git repository with `git status`. Check that you opened the correct session and data directory. A conversation fork does not create a separate copy of the workspace. See [history and checkpoints](/cli/history/).
