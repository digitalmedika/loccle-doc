---
title: Hooks and plugins
description: Observe the agent lifecycle, require approval for sensitive tools, and share behavior across agents.
---
Hooks run at specific points in the runtime. Use them to record durations, adjust model requests, or stop an action before it runs.

## Seven hook stages

| Hook | When it runs |
| --- | --- |
| `before_run` | Before a task starts. |
| `before_model` | Before a model request. |
| `after_model` | After the model responds. |
| `before_tool` | Before a tool runs. |
| `after_tool` | After a tool returns a result or an error. |
| `after_run` | When a run reaches a final status. |
| `on_event` | Whenever the runtime emits an event. |

Register this hook on an existing agent to record duration without writing user input or file contents to logs.

```rust
use loccle::AgentRuntimeHooks;

let hooks = AgentRuntimeHooks::new().on_after_tool(|ctx| async move {
    eprintln!("{}: {} ms", ctx.tool.name(), ctx.duration_ms);
    None
});
agent.register_hooks(hooks);
```

## Tool policies

Use `disabled()` to turn a tool off, `require_approval()` for a decision before execution, and `auto_approved()` to allow it immediately. The wildcard `*` sets a general rule that named policies can refine.

```rust
use loccle::{ToolPolicy, ToolApprovalResult, approval_handler};

config.tool_policies.insert(
    "run_commands".into(), ToolPolicy::require_approval()
);
config.request_tool_approval = Some(approval_handler(|request| async move {
    eprintln!("Request: {}", request.tool_name);
    ToolApprovalResult::reject("Shell access denied for this session.")
}));
```

This example rejects every command request. Replace that decision with a response from your application's approval dialog. Policies apply to registered tools.

## Plugins and context

Use `create_plugin` to share tools and hooks across agents. The setup callback returns an `AgentRuntimePluginSetup` with `with_tools` and `with_hooks`. Register it through `AgentConfig.plugins`. Setup runs lazily once and survives `restore`.

Use `prepare_turn` to adjust context for the next request only. See [hooks_and_plugins.rs](https://github.com/digitalmedika/loccle/blob/master/examples/hooks_and_plugins.rs) for a complete example.
