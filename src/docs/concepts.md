---
description: Learn how an agent, a model, and local tools work together during a conversation.
---
Suppose you ask Loccle to explain a function in `src/lib.rs`. The model needs the source before it can answer accurately. Loccle coordinates the steps that make this possible.

## The agent loop

1. The **agent** adds your request to the conversation and prepares context for the model.
2. The **provider** sends that context to the model and streams its response.
3. The **model** can request a tool such as `read_files`. The runtime checks permissions before calling it.
4. The **tool** returns the file contents or an error. The agent adds that result to the conversation for the next iteration.
5. The **agent** returns a status and a result when the run completes, fails, or stops.

One user request starts a turn. A turn can take several model iterations. Set `max_iterations` to cap the number of iterations.

## SDK or CLI

Use the **SDK** to choose tools, handle events, or store conversations inside your application. New agents have no local file tools until you register them.

Use the **CLI** to work in a terminal. It combines the SDK with a file picker, diff previews, permission modes, and session management.

## History and context

History is the sequence of recorded messages. Context is what the model receives for an iteration. Compaction can shorten that context while preserving the original transcript for search.

`Agent` holds its messages in memory. Use a [managed session](/sdk/sessions/) to reopen a conversation across processes, or [resume a CLI session](/cli/history/) from your terminal.
