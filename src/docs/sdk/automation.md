---
title: Automation & scheduler
description: Run one-off, cron-scheduled, and event-driven headless agent workflows with LoccleCore, durable queues, and Markdown reports.
---
The `loccle::core::automation` module runs autonomous, headless agent workflows from Markdown spec files, programmatic schedules, or normalized automation events. It mirrors Cline's `@cline/sdk` automation architecture (`ClineCore` + `CronService`) in-process on Tokio and requires the default `core` feature.

> Enable the optional `sqlite` feature (`loccle = { version = "...", features = ["sqlite"] }`) when multiple processes share a single cron store. Without `sqlite`, Loccle uses an atomic JSON file store (`FileCronStore`).

## Start with `LoccleCore`

Use `LoccleCore::create` with `AutomationConfig::Enabled` to start reconciliation, file watching, and the background runner immediately, or pass `AutomationOptions { auto_start: false, .. }` to start it later with `core.automation().start().await`.

```rust
use loccle::AgentConfig;
use loccle::core::{
    AutomationConfig, AutomationOptions, ListRunsOptions, LoccleCore, LoccleCoreOptions,
};

let core = LoccleCore::create(LoccleCoreOptions {
    client_name: Some("scheduler".into()),
    workspace_root: Some(std::env::current_dir()?),
    agent_config: Some(AgentConfig {
        provider_id: "openai".into(),
        model_id: "gpt-4o-mini".into(),
        api_key: Some(std::env::var("OPENAI_API_KEY")?),
        ..Default::default()
    }),
    automation: AutomationConfig::Enabled,
    ..Default::default()
})
.await?;

// Pass `AutomationOptions { auto_start: false, ..Default::default() }.into()`
// to start automation later via `core.automation().start().await?`.
let runs = core.automation().list_runs(&ListRunsOptions::default())?;
println!("Recorded automation runs: {}", runs.len());

core.dispose().await;
```

`core.automation()` exposes `start()`, `stop()`, `reconcile_now()`, `ingest_event()`, `list_events()`, `get_event()`, `list_specs()`, `list_runs()`, `list_active_runs()`, `list_upcoming_runs()`, and `schedules()`. Always call `core.dispose().await` on shutdown so the filesystem watcher stops and active runs cancel cleanly.

## Markdown automation specs

By default, specs are discovered under `$CLINE_DIR/cron` (or `~/.cline/cron`) for `CronScope::Global` / `CronScope::User`, `<workspace>/.cline/cron` for `CronScope::Workspace`, or an explicit `cron_specs_dir`. The trigger kind is inferred from each file's relative path:

| Relative path | Trigger kind | Behavior |
| --- | --- | --- |
| `*.md` | `one_off` | Runs once per spec revision. Editing the file bumps the revision and queues a fresh run. |
| `*.cron.md` | `schedule` | Runs on a 5-field cron expression (`minute hour dom month dow`) with optional IANA `timezone`. |
| `events/*.event.md` | `event` | Runs reactively when matching normalized events arrive via `ingest_event`. |

Example recurring schedule spec (`.cline/cron/nightly.cron.md`):

```markdown
---
id: nightly-audit
title: Nightly Audit
workspaceRoot: /path/to/repo
schedule: "0 2 * * *"
timezone: Asia/Jakarta
mode: yolo
timeoutSeconds: 300
tools:
  - read_files
  - search_codebase
notesDirectory: /path/to/repo/.notes/nightly
---
Inspect recent changes and summarize potential regressions.
```

- **Fault isolation**: a malformed spec is persisted with `parse_status = Invalid` and `parse_error` without blocking other valid specs.
- **File watching**: `CronWatcher` recursively watches the cron specs directory (ignoring `reports/`), debounces edits per path (default `250ms`), and reconciles changes automatically. Deleted files are marked `removed = true` and their queued runs are cancelled.
- **Overdue catch-up**: when a recurring schedule's `next_run_at` is in the past at startup, `CronMaterializer` queues a single catch-up run and advances `next_run_at` to the next future slot rather than flooding missed slots.

## Event-driven automation

Create an event spec under `events/*.event.md` with `event`, optional dot-path `filters`, and rate controls (`debounceSeconds`, `dedupeWindowSeconds`, `cooldownSeconds`, `maxParallel`):

```markdown
---
id: deploy-verify
title: Verify Production Deploy
workspaceRoot: /path/to/repo
event: deploy.finished
filters:
  env: production
  service.tier: [web, api]
debounceSeconds: 15
cooldownSeconds: 60
---
Verify health checks and recent logs for this deployment.
```

Ingest normalized events directly through `core.automation().ingest_event(...)`, or clone a lightweight `AutomationEventEmitter` via `core.automation().emitter()?` to pass into [plugins](/sdk/hooks/) or webhook handlers:

```rust
use loccle::core::AutomationEventEnvelope;
use serde_json::{Map, json};

let emitter = core.automation().emitter()?;
let mut attributes = Map::new();
attributes.insert("env".into(), json!("production"));

let result = emitter.ingest_event(AutomationEventEnvelope {
    event_id: "deploy-2026-01".into(),
    event_type: "deploy.finished".into(),
    source: "ci".into(),
    subject: Some("release-v1".into()),
    occurred_at: String::new(),
    workspace_root: None,
    payload: None,
    attributes: Some(attributes),
    dedupe_key: None,
})?;
println!("Matched {} spec(s), queued {} run(s)", result.matched_spec_ids.len(), result.queued_runs.len());
```

Event acceptance and run materialization execute inside one atomic transaction. Duplicate `event_id` deliveries are suppressed cleanly (`CronEventSuppressionReason::DuplicateEvent`), and triggered prompts automatically include a `<trigger_event>` JSON block.

## Headless execution, storage, and reports

- **Durable store & leases**: `CronRunner` renews active claim leases before polling for expired leases (preventing duplicate execution after system sleep) and enforces both `global_max_concurrency` (default `10`) and per-spec `maxParallel` (default `1`). Use `SqliteCronStore` (`sqlite` feature) for SQLite WAL + `BEGIN IMMEDIATE` multi-process safety.
- **Headless tool policies**: permitted tools default to `auto_approve = true`, `ask_question` is always disabled because no human operator is attached, `submit_and_exit` is enabled in `yolo` mode, and `notesDirectory` appends a `# Notes Directory` section to the system prompt.
- **Session provenance**: pass a [SessionStore](/sdk/sessions/) in `LoccleCoreOptions::session_store` to persist each run's transcript and stamp `scheduleId`, `scheduleName`, `scheduleExecutionId`, `scheduleRunNumber`, and `sessionHistoryOrigin` onto its manifest.
- **Derived Markdown reports**: every completed or failed run writes a report with YAML frontmatter, usage totals, tool calls, and summary or error details to `<cron_specs_dir>/reports/<run_id>.md`.

## Programmatic schedules and `scheduled_task`

Use `ScheduleService` (`core.automation().schedules()?`) to manage one-time (`run_at`) or recurring (`cron_pattern` + `timezone`) schedules in code without creating Markdown files on disk. Managed schedules use virtual paths so disk reconciliation never marks them removed.

To let an agent create or manage schedules during a conversation, register the opt-in `scheduled_task_tool` [host tool](/sdk/tools/):

```rust
use loccle::{Agent, AgentConfig};
use loccle::core::scheduled_task_tool;

let schedules = core.automation().schedules()?;
let mut agent = Agent::new(AgentConfig {
    tools: vec![scheduled_task_tool(schedules, Some(std::env::current_dir()?)).arced()],
    ..Default::default()
})?;
```

`scheduled_task` supports `create`, `update`, `list`, `get`, `pause`, `resume`, `delete`, and `run_now`, does not retry on failure, and injects `<hook_context source="ToolSuccess">` on success.
