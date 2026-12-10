---
title: Agents
description: Configure a Rust agent, send follow-up messages, and check the outcome of each run.
---
An `Agent` keeps one conversation in memory. Create a separate instance for each independent conversation. These snippets use the environment variables from the [quickstart](/quickstart/).

## Create an agent

```rust
use loccle::{Agent, AgentConfig, AgentRunStatus};

let mut agent = Agent::new(AgentConfig {
    provider_id: "openai".into(),
    model_id: std::env::var("PROVIDER_MODEL")?,
    api_key: Some(std::env::var("PROVIDER_API_KEY")?),
    system_prompt: Some("Keep your answers concise.".into()),
    max_iterations: Some(6),
    ..Default::default()
})?;
```

Place these snippets in an async `main` function returning `Result`. The constructor can return an `AgentError` for invalid provider configuration.

## Send a follow-up

```rust
let first = agent.run("What is a trait in Rust?").await;
if first.status == AgentRunStatus::Completed {
    let next = agent.run("Show me one implementation.").await;
    println!("{:?}: {}", next.status, next.output_text);
}
```

The second prompt can refer to the first response because both calls share the same message history. Use `agent.continue_run().await` to resume without appending a new user message.

## Inspect the result

`run` returns an `AgentRunResult` even when execution fails or stops early. Check `status` before using `output_text`.

| Status | How to handle it |
| --- | --- |
| `Completed` | Display the answer or pass it to the next step. |
| `Aborted` | Mark the task as canceled and keep the history if needed. |
| `Failed` | Inspect `result.error` before retrying. |

`result.usage` records token usage reported by the provider. Read the history with `agent.messages()` and restore a saved transcript with `agent.restore(messages)`.
