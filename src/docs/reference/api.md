---
title: SDK API reference
description: Find the Rust types, functions, and modules behind common Loccle operations.
---
The crate re-exports the main runtime types at the root. Use [the generated Rust reference](https://docs.rs/loccle/) for complete signatures and trait bounds.

## Runtime

| Symbol | Purpose |
| --- | --- |
| `Agent::new(config)` | Validate configuration and create an agent. |
| `Agent::run(input)` | Append input and run the agent loop. |
| `Agent::continue_run()` | Continue without adding another prompt. |
| `Agent::subscribe(listener)` | Receive events and return a subscription ID. |
| `Agent::unsubscribe(id)` | Remove a registered listener. |
| `Agent::abort_handle()` | Obtain a handle for external cancellation. |
| `Agent::steer_handle()` | Notify the runtime of queued user input. |
| `Agent::messages()` | Borrow the current transcript. |
| `Agent::restore(messages)` | Replace the transcript with saved messages. |

## Extension points

| Symbol | Purpose |
| --- | --- |
| `AgentModel` | Implement a provider stream or test double. |
| `ProviderConfig`, `create_model` | Select and construct a provider adapter. |
| `create_tool`, `try_create_tool` | Build tools with typed arguments. |
| `AgentRuntimeHooks` | Register lifecycle callbacks. |
| `ToolPolicy`, `approval_handler` | Set permissions and handle approval requests. |
| `create_plugin` | Bundle hooks and tools with one-time setup. |

## Stateful services

The `loccle::core` module requires the default `core` feature.

| Symbol | Purpose |
| --- | --- |
| `ManagedSession::create`, `ManagedSession::resume` | Create or reopen a persisted conversation. |
| `SessionStore::new` | Select a file storage directory. |
| `SessionStore::search_messages` | Search recorded messages. |
| `SessionStore::fork_session` | Copy conversation history to a new ID. |
| `checkpoint_hooks` | Capture turn-level Git checkpoints. |
| `SqliteSessionPersistence` | Store session records with the optional `sqlite` feature. |

## Examples

Run these from a checkout of the [SDK repository](https://github.com/digitalmedika/loccle) with provider credentials configured. Examples may send requests to your provider.

```bash
cargo run --example simple
cargo run --example tools
cargo run --example hooks_and_plugins
cargo run --example robustness_and_steering
```
