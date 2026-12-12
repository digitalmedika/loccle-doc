---
title: MCP servers
description: Connect agents to Model Context Protocol servers over stdio, Streamable HTTP, or legacy SSE and manage tool naming, timeouts, and policies.
---
The `loccle::core::mcp` module connects agents to external [Model Context Protocol (MCP)](https://modelcontextprotocol.io) servers without adding an external MCP SDK dependency. It requires the default `core` feature.

## Supported transports

| Transport | Config type | Behavior |
| --- | --- | --- |
| Local subprocess | `stdio` | Runs a child process with newline-delimited JSON-RPC 2.0 and falls back to `Content-Length` framing during `initialize`. |
| Streamable HTTP | `streamableHttp` | Sends JSON-RPC `POST` requests, accepts JSON or SSE responses, propagates `Mcp-Session-Id`, and sends `DELETE` on disconnect. |
| Legacy HTTP+SSE | `sse` | Opens a `GET` SSE stream, discovers the message endpoint from `event: endpoint`, and receives replies via `event: message`. |

Entries using the no-option `npx mcp-remote <url>` proxy form in a settings file are automatically upgraded to native `streamableHttp`.

## Load from a settings file

Create an `mcp_settings.json` file with an `mcpServers` object. Both nested `transport` entries and legacy flat entries (`command` or `url`) are supported.

```json
{
  "mcpServers": {
    "filesystem": {
      "command": "npx",
      "args": ["-y", "@modelcontextprotocol/server-filesystem", "."],
      "timeout": 30
    },
    "docs": {
      "transport": {
        "type": "streamableHttp",
        "url": "https://mcp.example.com/mcp",
        "headers": {
          "Authorization": "Bearer your-token"
        }
      }
    },
    "legacy": {
      "url": "https://legacy.example.com/sse",
      "disabled": true
    }
  }
}
```

Use `load_mcp_tools_from_settings_file` to connect all enabled servers in parallel, isolate per-server startup failures, and pass the discovered tools into `AgentConfig`:

```rust
use loccle::{Agent, AgentConfig};
use loccle::core::mcp::{LoadMcpToolsOptions, load_mcp_tools_from_settings_file};

let runtime = load_mcp_tools_from_settings_file(
    "mcp_settings.json",
    LoadMcpToolsOptions::default(),
).await?;

for (server, err) in &runtime.errors {
    eprintln!("Skipped MCP server {server}: {err}");
}

let mut agent = Agent::new(AgentConfig {
    tools: runtime.tools.clone(),
    ..Default::default()
})?;

let result = agent.run("Search the docs for authentication.").await;
println!("{}", result.output_text);

runtime.shutdown().await?;
```

Call `runtime.shutdown().await` when the session ends so stdio subprocesses exit cleanly and HTTP sessions are closed.

## Programmatic setup and lazy plugin

For full lifecycle control, register servers on `InMemoryMcpManager` with `create_default_mcp_server_client_factory`. You can either build tools up front with `create_mcp_tools` or attach `mcp_plugin` to discover tools lazily on the first run.

```rust
use std::sync::Arc;
use loccle::{Agent, AgentConfig};
use loccle::core::mcp::{
    DefaultMcpServerClientFactoryOptions, InMemoryMcpManager, McpManager,
    McpManagerOptions, McpServerRegistration, McpServerTransportConfig,
    create_default_mcp_server_client_factory, mcp_plugin,
};

let factory = create_default_mcp_server_client_factory(
    DefaultMcpServerClientFactoryOptions::default(),
);
let manager = Arc::new(InMemoryMcpManager::new(McpManagerOptions::new(factory)));

manager.register_server(McpServerRegistration::new(
    "docs",
    McpServerTransportConfig::streamable_http("https://mcp.example.com/mcp"),
)).await?;

let mut agent = Agent::new(AgentConfig {
    plugins: vec![mcp_plugin(manager.clone(), None)],
    ..Default::default()
})?;
```

`InMemoryMcpManager` caches `tools/list` responses for 5 seconds by default (`McpManagerOptions::with_tools_cache_ttl`), automatically replaces a server's client if its transport or timeout changes on re-registration, and disconnects every server on `dispose()` even if one server fails to exit.

## Tool naming, timeouts, and policies

- **Tool names**: By default, `default_mcp_tool_name_transform` formats names as `{server}__{tool}`. Names containing characters outside `[a-zA-Z0-9_-]` or exceeding 64 characters are sanitized, truncated, and suffixed with an 8-character SHA-1 hash so providers do not reject them.
- **Timeouts**: Server `timeout` values are in seconds, defaulting to `60` and clamped to `[1, 3600]`. Initial connection uses a 10-second budget unless `timeout` is explicitly configured.
- **Disabling tools**: Use `create_disabled_mcp_tool_policies` to build `ToolPolicy` entries matching the transformed names, or toggle a server on disk with `set_mcp_server_disabled`.

```rust
use loccle::core::mcp::create_disabled_mcp_tool_policies;

config.tool_policies.extend(
    create_disabled_mcp_tool_policies("docs", ["delete_page"], None),
);
```

## Resources and MCP Apps

Read resources directly through `manager.read_resource(McpResourceReadRequest { .. })`. When a server advertises MCP Apps metadata (`_meta.ui`), `create_mcp_tools` automatically hides app-only tools from the model. Enable `mcp_apps: true` in `LoadMcpToolsOptions` to advertise UI capabilities during `initialize` and obtain an `McpAppsRuntime` for `ui://` resource reads and app-initiated tool calls.

> Set `restrict_configured_headers_to_origin: true` on `DefaultMcpServerClientFactoryOptions` to strip configured and sensitive headers across cross-origin redirects. Local `stdio` servers run with your application's privileges; pair MCP tools with [tool policies](/sdk/hooks/#tool-policies) before exposing destructive operations.
