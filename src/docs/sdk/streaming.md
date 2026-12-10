---
title: Streaming and events
description: Render responses incrementally, track tool activity, and cancel a run from your application.
---
A provider emits `AgentModelEvent` values. The runtime combines these updates with agent activity and notifies your application through `AgentEvent`.

## Subscribe to updates

Add this listener after [creating an agent](/sdk/agent/). Flush stdout to display text before a line ends.

```rust
use loccle::AgentEvent;
use std::io::{self, Write};

let id = agent.subscribe(|event| match event {
    AgentEvent::AssistantTextDelta { text, .. } => {
        print!("{text}");
        let _ = io::stdout().flush();
    }
    AgentEvent::ToolStarted { tool_call, .. } => {
        eprintln!("Tool: {}", tool_call.tool_name);
    }
    AgentEvent::StatusNotice { message, .. } => eprintln!("{message}"),
    _ => {}
});

let result = agent.run("How do iterators work?").await;
agent.unsubscribe(id);
println!("\nStatus: {:?}", result.status);
```

Avoid printing `result.output_text` a second time after streaming the full answer. Keep the subscription ID so you can remove the listener when the view closes.

## Common events

| Event | Use |
| --- | --- |
| `AssistantTextDelta` | Append text to the visible answer. |
| `ToolStarted` and `ToolFinished` | Track a tool call from start to finish. |
| `MessageAdded` | Update the conversation view. |
| `StatusNotice` | Show retry and compaction notices. |
| `RunFailed` | Record the cause of failure. |

## Cancellation and steering

Capture `agent.abort_handle()` before starting a run. Send the handle to your cancel button handler and call `handle.abort()` when the user cancels.

To redirect work mid-run, provide a queue through `consume_pending_user_message`. Enqueue the new message and call `notify_pending_user_message()` on a previously captured `agent.steer_handle()`.

The [steering example](https://github.com/digitalmedika/loccle/blob/master/examples/robustness_and_steering.rs) combines that queue with context recovery.
