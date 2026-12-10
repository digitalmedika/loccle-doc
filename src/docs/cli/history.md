---
title: History and checkpoints
description: Find an earlier conversation, branch a session, or restore project files from a Git checkpoint.
---
## Find a session

Enter `/sessions` or press **Ctrl+X** then **L** to browse sessions. Use `/search authentication` to find messages with BM25 full-text search. Copy a session ID to resume from the shell.

```bash
loccle --session SESSION_ID --mode safe
```

Replace `SESSION_ID` with a saved ID. Storage follows `LOCCLE_DATA_DIR`, then the `data_dir` setting. Defaults fall under `$XDG_DATA_HOME/loccle` or `~/.local/share/loccle`.

## Fork a conversation

Enter `/fork alternative-login` to continue the conversation under a new ID. The fork has its own transcript but shares your project directory. File changes can affect both sessions.

## Restore a checkpoint

In a Git workspace the CLI can capture project state per turn. Enter `/rewind` or press **Ctrl+X** then **U** to select a checkpoint and a restore option.

- **Chat Only** rolls back the conversation and keeps current files.
- **Chat + Git Workspace Files** also restores files covered by the checkpoint.

> Check `git status` and save important edits first. A direct command such as `/rewind 2` requests workspace restoration too. Checkpoints cannot reverse changes to external services.

## Compact context

Use `/compact` when a long conversation fills the context budget. The CLI saves the compacted context in a session sidecar. Use `/new` to start an unrelated task with a fresh conversation.
