---
title: Tools
description: Connect Rust functions to a model through JSON schemas and control which files and commands an agent can access.
---
A tool is a function the model can request. Your application supplies the name, description, input schema, and implementation.

## Create a typed tool

Add `serde` with the `derive` feature and `serde_json` as shown in [installation](/installation/#rust-sdk). This function counts Unicode scalar values in a string.

```rust
use loccle::create_tool;
use serde::Deserialize;
use serde_json::json;
use std::convert::Infallible;

#[derive(Deserialize)]
struct Input { text: String }

let count = create_tool(
    "count_chars",
    "Count the characters in a string.",
    json!({
        "type": "object",
        "properties": { "text": { "type": "string" } },
        "required": ["text"]
    }),
    |input: Input, _ctx| async move {
        Ok::<_, Infallible>(json!({ "count": input.text.chars().count() }))
    },
).arced();

agent.register_tool(count)?;
let result = agent.run("Use count_chars on the word Rust.").await;
```

Place the example after initializing `agent`. For the string `Rust`, the tool returns `{"count":4}`. Use `try_create_tool` to handle construction errors as a `Result`.

## Register local tools

The `core` feature provides opt-in tools. Enable only the capabilities you need through `AgentConfig.tools`. This configuration lets an agent read files and search a project.

```rust
use loccle::core::{read_files_tool, search_codebase_tool};

let mut config = loccle::AgentConfig::default();
config.cwd = Some(std::env::current_dir()?);
config.tools = vec![read_files_tool().arced(), search_codebase_tool().arced()];
```

Add the model configuration before calling `Agent::new(config)`. To let `read_files` process images, set `modelSupportsImages` in `tool_context_metadata`. Image bytes are sent to the provider.

## Available capabilities

| Tool | Purpose |
| --- | --- |
| `read_files`, `search_codebase` | Read files and find patterns in source code. |
| `editor`, `apply_patch` | Replace exact text or patch multiple files. Choose one editing interface. |
| `run_commands` | Execute commands with the application's privileges. |
| `fetch_web_content` | Retrieve HTTP or HTTPS content. |
| `skills` | Discover and load instructions from SKILL.md. |
| `ask_question` | Ask the user a multiple-choice question through an application callback. |
| `submit_and_exit` | Signal explicit task completion. |
| [`spawn_agent`](/sdk/spawn-agent/) | Delegate one task to a separate agent and wait for its result (source tree). |
| [`scheduled_task`](/sdk/automation/#programmatic-schedules-and-scheduled_task) | Create, update, pause, resume, delete, or trigger scheduled automation tasks. |

> The working directory `cwd` does not isolate the process. Use process isolation and [tool policies](/sdk/hooks/#tool-policies) to restrict access. To attach tools from external Model Context Protocol servers, see [MCP servers](/sdk/mcp/).
