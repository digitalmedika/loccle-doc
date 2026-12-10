---
title: CLI overview
description: Open a project, attach files to a prompt, and steer a coding agent from your terminal.
---
After [installing the CLI](/installation/#loccle-cli) and [setting credentials](/quickstart/#set-credentials), open your project directory in a terminal. Start in read-only mode to explore the code.

## Open a project

```bash
loccle --mode plan
```

Type a question and press **Enter**. To choose a different workspace and send an initial prompt, use `-C` followed by the directory.

```bash
loccle -C ./project --mode plan "Where are the HTTP routes defined?"
```

Without a mode setting the CLI starts in AUTO. Review [modes and permissions](/cli/mode/) before granting write access.

## Add context

- Type `@` followed by part of a filename. Press **Tab** to select a match from the project index, which respects `.gitignore`.
- Use `/attach ./screen.png` or **Ctrl+V** to include an image with a compatible model.
- Press **Shift+Enter** for a new line without submitting the prompt.

Try asking “Read @src/main.rs and explain how the command-line options reach the configuration loader.” Select the file from the picker as you type.

## Steer an active run

While the agent works, submit another instruction with **Enter**. Press **Esc** to interrupt. **Ctrl+P** opens the command palette and **Alt+T** toggles the embedded terminal.

Enter `/mode safe` before requesting changes you want to review. Exit with `/quit`.

## Inline view

```bash
loccle --inline --mode plan
```

Inline mode keeps the composer at the bottom of your terminal. Use native terminal scrollback to review earlier responses. For non-interactive automation, see [headless mode](/cli/headless/).
