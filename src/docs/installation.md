---
title: Installation
description: Add Loccle to a Rust project with Cargo or install the standalone CLI on Linux.
---
Choose the setup that matches your workflow. The prebuilt CLI runs without a Rust toolchain.

## Rust SDK

The [loccle crate](https://crates.io/crates/loccle) is available from crates.io. Use **Rust 1.85 or newer** and Cargo. Skip the first two lines if you already have a Cargo project.

```bash
cargo new first-agent
cd first-agent
cargo add loccle@0.1.1
cargo add tokio --features full
```

Run `cargo check` to verify your dependencies. To build the custom tool in [Tools](/sdk/tools/), add Serde as well.

```bash
cargo add serde --features derive
cargo add serde_json
```

### Cargo features

Pick one dependency declaration for `Cargo.toml`.

| What you need | Dependency |
| --- | --- |
| Sessions, history, and local tools | `loccle = "0.1"` |
| SQLite session records | `loccle = { version = "0.1", features = ["sqlite"] }` |
| In-memory runtime only | `loccle = { version = "0.1", default-features = false }` |

The `core` feature is on by default. Enabling `sqlite` also enables `core`. Local tools still require explicit registration.

## Loccle CLI

The prebuilt installer supports **Linux x86_64 with glibc 2.35 or newer**. Check your system with `uname -m` and `ldd --version`. Download the installer from the [latest CLI release](https://github.com/digitalmedika/loccle-cli/releases/latest) and inspect it before running it.

```bash
curl -fsSL https://github.com/digitalmedika/loccle-cli/releases/latest/download/install.sh -o install-loccle.sh
less install-loccle.sh
bash install-loccle.sh
loccle -v
```

The installer verifies the binary's SHA-256 checksum and installs to `~/.local/bin` without `sudo`. If your shell cannot find Loccle, update your path.

```bash
export PATH="$HOME/.local/bin:$PATH"
loccle --help
```

## Build the CLI from source

Install Rust 1.90+, Git, curl, and unzip. Clone the SDK and CLI alongside each other so Cargo can resolve the local dependency at `../loccle`.

```bash
git clone https://github.com/digitalmedika/loccle.git
git clone https://github.com/digitalmedika/loccle-cli.git
cd loccle-cli
./scripts/fetch-opentui.sh
cargo install --path .
loccle --version
```

The helper downloads the native OpenTUI library for static linking. Once installed, [configure credentials and send your first prompt](/quickstart/).
