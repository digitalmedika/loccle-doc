---
title: Sessions and storage
description: Persist conversations across processes, search old messages, and manage workspace checkpoints separately from chat history.
---
With `core` enabled, `ManagedSession` manages one agent and saves its conversation through `SessionStore`. Give each session a stable, unique ID.

## Create a session

Prepare `config` as shown in [Agents](/sdk/agent/) and pass it to the session.

```rust
use loccle::core::{ManagedSession, SessionStore, SessionSearchInput};

let store = SessionStore::new("agent-sessions");
let mut session = ManagedSession::create(store.clone(), "learn", config)?;
let result = session.run("Explain Rust ownership.").await?;
println!("{:?}", result.status);

let hits = store.search_messages(&SessionSearchInput::new("ownership"))?;
println!("{} matching messages", hits.len());
```

`Ok(result)` means persistence succeeded. Check `result.status` for the task outcome. A `SessionSaveError` retains the original result. Retry `session.save()` before rerunning tools with side effects.

## Resume and fork

When reopening the application, rebuild the model and tool configuration. Use the same storage directory and session ID.

```rust
let store = SessionStore::new("agent-sessions");
let mut session = ManagedSession::resume(store, "learn", config)?;
let next = session.run("Show me an example of that.").await?;
```

To branch, call `store.fork_session(ForkSessionInput::new("learn", "alternative"))` before resuming the new ID. A fork copies conversation history and leaves workspace files in place.

## Storage and display

- `read_messages` returns canonical messages for model replay.
- `read_display_messages` projects model tool activity into blocks for a user interface.
- `read_live_messages` on a managed session prefers active messages when available.
- `search_messages` uses BM25-style ranking to find relevant messages.

The `SqliteSessionPersistence` adapter stores session records in SQLite. Transcripts and compaction sidecars remain on disk. Selecting the adapter does not migrate existing manifests.

## Checkpoints and compaction

Register `checkpoint_hooks` with `CheckpointOptions` to capture the Git workspace per turn. Use `SessionManifestStore::from_store(&store)` to keep checkpoints on the same backend.

Compaction reduces the context sent to the model. Basic compaction selects which messages to retain. Agentic compaction uses a model to summarize. A persisted sidecar makes the compacted context available across runs.
