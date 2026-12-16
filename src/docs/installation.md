---
title: Installation
description: Add Loccle to a Rust project with Cargo, install the standalone CLI on Linux, or install Loccle Desktop on Linux and Windows.
---
Choose the setup that matches your workflow. The prebuilt CLI and Desktop releases run without a Rust toolchain.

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

The helper downloads the native OpenTUI library for static linking.

## Loccle Desktop

Prebuilt Desktop archives are published on the [latest Desktop release](https://github.com/digitalmedika/loccle-desktop/releases/latest) for **Linux x86_64** (`.tar.gz`) and **Windows x64** (portable `.zip`), each with a `.sha256` checksum. Local image editing, Office (`.xlsx`, `.docx`, `.pptx`), and Motion (MP4/GIF) run natively in the binary without Python, LibreOffice, or FFmpeg. Git is optional and only needed for Coding checkpoints.

### Linux

Download `loccle-desktop-<version>-linux-x86_64.tar.gz` and its `.sha256` checksum from the [latest Desktop release](https://github.com/digitalmedika/loccle-desktop/releases/latest). Verify the archive, extract it, and inspect `install.sh` before running it.

```bash
sha256sum -c loccle-desktop-0.1.0-linux-x86_64.tar.gz.sha256
tar -xzf loccle-desktop-0.1.0-linux-x86_64.tar.gz
cd loccle-desktop-0.1.0-linux-x86_64
less install.sh
./install.sh
```

The installer places `loccle-desktop`, the `.desktop` launcher, and the application icon under `~/.local` without `sudo` (set `PREFIX=/your/prefix ./install.sh` to install elsewhere), then runs `loccle-desktop --check-deps`. If your shell cannot find `loccle-desktop`, add `~/.local/bin` to your `PATH`:

```bash
export PATH="$HOME/.local/bin:$PATH"
loccle-desktop --version
```

Launch **Loccle** from your application menu or run `loccle-desktop` in a terminal. To remove the installation later, run `./uninstall.sh` from the extracted archive; workspace history in `~/.local/share/loccle-desktop` is preserved.

### Windows x64

Download `loccle-desktop-<version>-windows-x86_64.zip` and its `.sha256` checksum from the [latest Desktop release](https://github.com/digitalmedika/loccle-desktop/releases/latest). Verify the checksum and extract the portable archive in PowerShell:

```powershell
(Get-FileHash .\loccle-desktop-0.1.0-windows-x86_64.zip -Algorithm SHA256).Hash.ToLowerInvariant()
Get-Content .\loccle-desktop-0.1.0-windows-x86_64.zip.sha256
Expand-Archive .\loccle-desktop-0.1.0-windows-x86_64.zip -DestinationPath .\loccle-desktop
cd .\loccle-desktop
.\loccle-desktop.exe --check-deps
```

No installer or administrator access is required. Open `loccle-desktop.exe` from the extracted folder to launch the app. Workspace history is saved to `%LOCALAPPDATA%\loccle-desktop\workspace.json`.

### First-time setup

After launching Loccle Desktop, open **Provider settings** (`Ctrl + ,`) in the sidebar to configure your provider ID, API base URL, model, and API key, or choose **Use environment** to load `PROVIDER_BASE_URL`, `PROVIDER_MODEL`, and `PROVIDER_API_KEY` from your environment or `.env`.

For the SDK and CLI, continue to the [Quickstart](/quickstart/) to configure credentials and send your first prompt.
