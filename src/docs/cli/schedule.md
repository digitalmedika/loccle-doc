---
title: Scheduled runs
description: Create, manage, and execute recurring or one-time agent tasks from the command line with loccle schedule.
---
The `loccle schedule` subcommand creates, inspects, pauses, triggers, and executes recurring or one-time agent tasks using the SDK's [automation engine](/sdk/automation/). Schedules, run history, and Markdown reports are stored under `<data_dir>/cron` (override with `--cron-dir` or `LOCCLE_CRON_DIR`).

## Create schedules

Pass a schedule name, a 5-field `--cron` expression (or `--run-at` for a one-time RFC3339 timestamp), `--prompt`, and `--workspace`:

```bash
# Daily at 9 AM on weekdays
loccle schedule create "PR summary" \
  --cron "0 9 * * MON-FRI" \
  --prompt "List all open PRs, their review status, and any that have been open more than 3 days" \
  --workspace /path/to/repo

# Every 6 hours
loccle schedule create "Health check" \
  --cron "0 */6 * * *" \
  --prompt "Run the test suite and report any failures" \
  --workspace /path/to/project

# Monday mornings
loccle schedule create "Weekly digest" \
  --cron "0 8 * * MON" \
  --prompt "Summarize last week's commits, PRs merged, and issues closed" \
  --workspace /path/to/repo
```

Optional creation flags include `--timezone` (IANA name such as `Asia/Jakarta` or `UTC`), `--schedule-mode` (`yolo`, `act`, or `plan`), `--timeout`, `--max-parallel`, `--tags`, `--disabled`, `--system-prompt`, `--metadata-json`, and `--json`. Global `--provider`, `--model`, `--provider-url`, and `--max-iterations` flags apply when supplied.

## Manage schedules and runs

| Command | Action |
| --- | --- |
| `loccle schedule list [--enabled \| --disabled] [--tags a,b]` | List configured schedules. |
| `loccle schedule get <id>` | Show full details for one schedule. |
| `loccle schedule update <id> [--cron ...] [--prompt ...]` | Modify an existing schedule. |
| `loccle schedule pause <id>` / `resume <id>` | Pause or resume a schedule. |
| `loccle schedule delete <id>` | Remove a schedule and its run history. |
| `loccle schedule trigger <id> [--execute]` | Queue a manual run, or execute it immediately in-process with `--execute`. |
| `loccle schedule history <id> [--limit 20] [--status done]` | Inspect previous runs and report paths. |
| `loccle schedule active` / `upcoming` | Show currently running or queued executions. |

Add `--json` to any subcommand for machine-readable output.

## Run the scheduler daemon

Start the background scheduler loop to execute due schedules and any Markdown specs placed in `<cron_dir>/`:

```bash
# Run continuously until Ctrl+C
loccle schedule daemon --poll-interval-ms 15000 --max-concurrency 4

# Or run a single reconcile + dispatch pass (useful with system cron or CI)
loccle schedule daemon --once
```

Each executed run saves its session transcript in the CLI's [session store](/cli/history/) with schedule provenance metadata and writes a derived Markdown report to `<cron_dir>/reports/<run_id>.md`.
