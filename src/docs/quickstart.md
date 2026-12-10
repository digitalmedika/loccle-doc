---
description: Send your first prompt from Rust or explore an existing project from the terminal without changing any files.
---
Follow the [installation guide](/installation/) for your preferred path. These examples use OpenAI Chat Completions. Substitute a model your account can access.

## Set credentials

In Bash, read the key without echoing it or storing its value in your shell history. Keep this terminal open for the next steps.

```bash
read -rsp "API key: " PROVIDER_API_KEY
export PROVIDER_API_KEY
export PROVIDER_MODEL="gpt-4.1"
export PROVIDER_BASE_URL="https://api.openai.com/v1"
```

Your provider may charge for requests. Only share project data you have permission to send.

## Run the SDK

In a Cargo project with `loccle` and `tokio` installed, replace the contents of `src/main.rs` with this program.

```rust
use loccle::{Agent, AgentConfig, AgentRunStatus};
use std::env;

#[tokio::main]
async fn main() -> Result<(), Box<dyn std::error::Error>> {
    let mut agent = Agent::new(AgentConfig {
        provider_id: "openai-compatible".into(),
        model_id: env::var("PROVIDER_MODEL")?,
        api_key: Some(env::var("PROVIDER_API_KEY")?),
        base_url: Some(env::var("PROVIDER_BASE_URL")?),
        ..Default::default()
    })?;

    let result = agent.run("Explain Rust ownership in two sentences.").await;
    match result.status {
        AgentRunStatus::Completed => println!("{}", result.output_text),
        status => eprintln!("{status:?}: {:?}", result.error),
    }
    Ok(())
}
```

Run it from the directory containing `Cargo.toml`.

```bash
cargo run
```

You should see a short explanation of Rust ownership. To display the answer as it arrives, add a [streaming listener](/sdk/streaming/).

## Try the CLI

Open a project that the model may read. Start in PLAN mode to keep edits and shell commands disabled.

```bash
loccle --mode plan "Explain the project structure and entry point."
```

When the response arrives, type `@` to select a file and ask a follow-up. Enter `/mode safe` to review proposed edits, then `/quit` to exit.

> Without a mode setting, the CLI defaults to AUTO and can approve edits and shell commands automatically. Review [modes and permissions](/cli/mode/) before running tasks in an important workspace.
