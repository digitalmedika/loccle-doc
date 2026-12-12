---
title: Sub-agents
description: Delegate one-off tasks with spawn_agent, configure child permissions, and inspect results and optional child transcripts.
---
`spawn_agent` delegates one focused task to a fresh agent. Like Cline's spawn tool, it waits for the child and returns its result to the parent. Calls in the same parallel tool batch can overlap, but the parent waits for the batch before continuing.

> This SDK feature requires `core` and is currently available in the Loccle source tree. The example assumes a build that includes `spawn_agent_tool`; it is not a CLI command.

## Register the tool

Register `spawn_agent_tool` on the parent and pass a separate `AgentConfig` for the child. This example gives the child only `read_files` so it can summarize a local document without editing it.

```rust
use loccle::{Agent, AgentConfig};
use loccle::core::{SpawnAgentOptions, read_files_tool, spawn_agent_tool};

let model = AgentConfig {
    provider_id: "openai".into(),
    model_id: "gpt-4o-mini".into(),
    api_key: Some(std::env::var("OPENAI_API_KEY")?),
    cwd: Some(std::env::current_dir()?),
    ..Default::default()
};
let child = AgentConfig {
    tools: vec![read_files_tool().arced()],
    max_iterations: Some(8),
    ..model.clone()
};
let mut parent = Agent::new(AgentConfig {
    tools: vec![spawn_agent_tool(SpawnAgentOptions::new(child)).arced()],
    ..model
})?;

let result = parent.run("Use spawn_agent to read README.md and summarize its setup steps.").await;
println!("{}", result.output_text);
```

The child receives the delegated prompt and task, not the parent's conversation or tool list. The host chooses the child's model, tools, and [approval policies](/sdk/hooks/#tool-policies). Parent policies control whether `spawn_agent` can be called; child policies control what the child can call. Conversation separation does not sandbox filesystem access.

## Input and output

The model calls `spawn_agent` with two strings:

```json
{
  "systemPrompt": "Summarize only the setup steps documented in the file.",
  "task": "Read README.md and return a short checklist."
}
```

The parent receives a structured tool result:

```json
{
  "text": "1. Install Rust. 2. Configure the provider. 3. Run the example.",
  "iterations": 2,
  "finishReason": "completed",
  "usage": { "inputTokens": 420, "outputTokens": 52 }
}
```

`finishReason` is `completed`, `aborted`, or `error`. A failed child run returns `finishReason: "error"` with the error message in `text`. Setup errors and timeouts produce tool errors instead. Child token usage is reported separately and is not added to the parent's totals.

## Configure execution and history

- `SpawnAgentOptions::with_config_provider` lets the host select a child configuration per call from the input and parent tool context.
- `default_max_iterations` overrides the child's `AgentConfig::max_iterations` when set. The child run deadline defaults to 300 seconds. The spawn call is not retried, and cancelling the parent stops the child.
- `on_sub_agent_start`, `on_sub_agent_event`, and `on_sub_agent_end` let the host observe the child. The start callback exposes distinct child agent and conversation IDs and the parent agent ID.
- Set `session_store` to a [SessionStore](/sdk/sessions/) to save the child transcript and status separately. Read the transcript with `store.read_messages(&conversation_id)`. Without a store, Loccle does not persist the child transcript; the parent still receives the tool result.

## Sub-agent or teammate?

Use `spawn_agent` when a task has a clear handoff and a single result, such as summarizing one document. A teammate is a longer-lived participant that can receive follow-up assignments and coordinate with other agents. `spawn_agent` does not provide teammate messaging or a team task queue.
