---
title: Headless mode
description: Run a single prompt without a terminal interface and inspect its exit status from scripts or CI.
---
The `loccle run` subcommand sends one prompt and exits when the agent finishes. Inject credentials through the process environment, for example with your CI secret manager.

## Read-only tasks

```bash
loccle --mode plan --max-iterations 8 run "Summarize the project and locate the tests."
```

PLAN omits editing and shell tools. The process can still read the project and contact the provider.

> **PLAN is the only mode preserved in headless runs.** SAFE and VIBE are mapped to AUTO. Use an isolated workspace with minimal permissions for tasks that require writes or shell access.

## Separate output streams

```bash
loccle --mode plan run "Find undocumented functions." \
  > report.txt 2> activity.log
```

Answer text goes to `stdout`. Tool activity, status notices, and errors go to `stderr`. Review both before sharing logs.

## Exit codes

| Code | Meaning |
| --- | --- |
| `0` | The agent completed the task. |
| `1` | The run failed or did not reach completion. |
| `130` | The agent run was aborted. |

The runner registers `submit_and_exit` with `CompletionPolicy::require_tool()`. A text response alone does not signal completion. Run your project tests separately to verify the outcome in CI.
