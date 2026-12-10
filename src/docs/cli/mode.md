---
title: Modes and permissions
description: Choose when an interactive agent can read code, edit files, and run shell commands.
---
## Compare modes

| Mode | Read | Edit | Shell |
| --- | --- | --- | --- |
| **PLAN** | Auto | Off | Off |
| **SAFE** | Auto | Ask | Ask |
| **VIBE** | Auto | Auto | Ask |
| **AUTO** | Auto | Auto | Auto |

**AUTO is the default.** Auto approves the action immediately. Ask prompts you for approval. Off disables the action.

Choose PLAN for exploration and SAFE to review proposed changes. PLAN can still read files and retrieve web content.

## Switch modes

```bash
loccle --mode safe
```

During a session, cycle modes with **Tab** or **Shift+Tab**. To pick a specific mode, enter `/mode plan`, `/mode safe`, `/mode vibe`, or `/mode auto` in the composer.

## Review a request

Inspect the diff or shell command in the approval panel. Check which directory and files the operation may change.

- **Y** approves this call once.
- **A** allows the tool for the rest of this session.
- **N** rejects the request and lets you provide feedback.

Session approvals cannot re-enable disabled tools in PLAN. If unsure, allow one action at a time and review the result.

> These rules apply to the interactive terminal. In [loccle run](/cli/headless/), all modes except PLAN execute as AUTO.
