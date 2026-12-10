---
title: Models and providers
description: Choose an adapter for your model's API protocol, endpoint, and credentials.
---
`provider_id` selects the protocol. `model_id` identifies the model on that service. Changing the model name alone does not switch protocols.

## Built-in adapters

| Provider ID | Protocol and endpoint |
| --- | --- |
| `openai-compatible` | Chat Completions. Supply `base_url`, such as `https://api.openai.com/v1`. |
| `openai` | Chat Completions with the default OpenAI base URL. |
| `anthropic` | Messages at `https://api.anthropic.com/v1/messages`. |
| `gemini` (source only) | Streaming `streamGenerateContent` through the Google Generative Language API. |
| `openai-responses` or `openai-native` (source only) | Responses at `https://api.openai.com/v1/responses`. |

> The [published 0.1.1 crate](https://crates.io/crates/loccle/0.1.1) includes Chat Completions and Anthropic. Gemini and OpenAI Responses require the newer [SDK source](https://github.com/digitalmedika/loccle).

## Model options

Pass native parameters through `model_options`. This Anthropic example requires `serde_json`. Set `ANTHROPIC_MODEL` and `ANTHROPIC_API_KEY` first.

```rust
use loccle::{Agent, AgentConfig};
use serde_json::{Map, json};

let agent = Agent::new(AgentConfig {
    provider_id: "anthropic".into(),
    model_id: std::env::var("ANTHROPIC_MODEL")?,
    api_key: Some(std::env::var("ANTHROPIC_API_KEY")?),
    model_options: Map::from_iter([("max_tokens".into(), json!(4096))]),
    ..Default::default()
})?;
```

Gemini uses `generationConfig.maxOutputTokens`. OpenAI Responses uses `max_output_tokens`. For proxies, provide the API prefix and let the adapter append its operation path.

## Web search

Add `ModelTool::WebSearch(WebSearchModelTool::default())` to `AgentConfig.model_tools` on supported Anthropic, Gemini, and Responses models. The Chat Completions adapter does not support native search.

Provider searches may incur charges and bypass local tool approval. A local tool named `web_search` takes precedence. Preserve message metadata when restoring sessions so results and citations remain available.

## Custom models

Implement `AgentModel` and pass your adapter via `AgentConfig.model` to support another protocol. The same interface lets you test with a mock model offline.
