# Uncensored AI Models & Coding Agent | drkllm.com Connector

Connect **VS Code, Cursor, Windsurf, and VSCodium** directly to **69+ uncensored & abliterated AI models** from **[drkllm.com](https://drkllm.com)** with **1-click browser authentication** — no manual endpoint editing or config files required.

## Highlights

- **1-Click Sign-In & Studio SSO (`drkllm.com` Device Auth):** Click **Sign In with drkllm.com**, approve in your browser, and every unlocked model syncs automatically. Automatically shares sessions 2-way with **DRKLLM Studio** and **`drk` CLI** (`~/.config/drkllm/auth.json`) while keeping your key in VS Code `SecretStorage`.
- **Built-in `drk` Autonomous Terminal Agent Bridge:** Press `Cmd+Esc` / `Ctrl+Esc` (or click **`>_ drk`**) to launch the `drk` TUI in a split pane, and press `Cmd+Alt+K` / `Ctrl+Alt+K` to send `@file#start-end` directly into `drk`. If `drk` isn't installed yet, the extension offers a 1-click installer.
- **69+ Uncensored & Specialist Models:** Instant QuickPick switcher (`Cmd+Alt+M` / `Ctrl+Alt+M`) across Abliterated Qwen, DeepSeek, GLM, Coding Agents, Security Audit, Web3/Solidity, Quant, and GameDev models with live USD/1M token pricing.
- **Obsidian Cyberpunk Sidebar Chat:** Streaming SSE responses, collapsible reasoning traces, active file/selection context toggle, and 1-click **Copy / Insert at Cursor / Apply to Selection** actions on every code block.
- **6 Specialist Cartridges:** Switch instantly between `Raw`, `Surgeon`, `SecAudit`, `Web3`, `Quant`, and `Shaders`.
- **Inline Ghost-Text Autocomplete:** Fast, debounced inline completions using `deepseek-v4.1-flash-1214-uncensored` (toggle anytime via `DRKLLM: Toggle Inline Ghost-Text Autocomplete`).
- **Live Balance & Quota HUD:** Status Bar and sidebar show your active tier, live USD balance, or daily free quota — updated after every request.
- **Auto-Configure Continue / Cline / Roo Code:** Run `DRKLLM: Auto-Configure Continue / Cline / Roo Code` to sync `~/.continue/config.json` or copy ready-made OpenAI-compatible credentials for Cline, Roo Code, and Cursor.

## Quick Start

1. Click the **DRKLLM Uncensored AI** icon in the Activity Bar.
2. Click **1-Click Sign In with drkllm.com** (or **Paste Existing API Key**).
3. Select a model and start coding. Highlight code and press `Cmd+Shift+L` / `Ctrl+Shift+L` (or right-click → **DRKLLM**).

## Commands

| Command | Shortcut | Description |
| --- | --- | --- |
| `DRKLLM: Sign In with drkllm.com` | — | 1-click browser pairing via `drkllm.com/cli-auth` |
| `DRKLLM: Connect Existing API Key` | — | Paste and verify an existing DRKLLM API key |
| `DRKLLM: Switch Uncensored Model` | `Cmd+Alt+M` / `Ctrl+Alt+M` | Open searchable model picker |
| `DRKLLM: Send Selection to Uncensored Chat` | `Cmd+Shift+L` / `Ctrl+Shift+L` | Attach selection/file and focus sidebar |
| `DRKLLM: Explain / Refactor / Audit Selection` | Editor context menu | One-click code actions |
| `DRKLLM: Open Autonomous Terminal Agent (drk)` | `Cmd+Esc` / `Ctrl+Esc` | Open or focus split `DRKLLM Agent` terminal |
| `DRKLLM: Send File / Selection to drk Agent` | `Cmd+Alt+K` / `Ctrl+Alt+K` | Send `@file#L` mention to `drk` |
| `DRKLLM: Toggle Inline Ghost-Text Autocomplete` | — | Enable/disable inline completions |
| `DRKLLM: Auto-Configure Continue / Cline / Roo Code` | — | Sync external IDE coding agents |

## Privacy & Security

- All HTTP/SSE requests execute inside the VS Code Node.js extension host — your API key is never injected into the Webview DOM.
- API keys are stored encrypted inside VS Code's OS-backed `SecretStorage`.
- Manage or revoke connected IDE devices anytime at [drkllm.com/panel](https://drkllm.com/panel).

## License

MIT — [drkllm.com](https://drkllm.com)
