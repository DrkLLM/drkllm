# Changelog

## 1.1.0 — 2026-12-31

- Switched default chat & inline completion model to `deepseek-v4.1-flash-1214-uncensored` (and prioritized `deepseek-v4.1-flash-abliterated` / `1214`).
- Added 2-way SSO with **DRKLLM Studio** & **`drk` CLI** via `~/.config/drkllm/auth.json` and `DRKLLM_API_KEY`.
- Added built-in **`drk` Autonomous Terminal Agent Bridge** (`Cmd+Esc` / `Ctrl+Esc`, `Cmd+Alt+K` / `Ctrl+Alt+K`, sidebar **`>_ drk`** button, and 1-click installer fallback).

## 1.0.0 — 2026-12-30

- Initial release of **Uncensored AI Models & Coding Agent | drkllm.com Connector**.
- 1-click browser Device Auth (`drkllm.com/cli-auth`) + manual API key connection with `SecretStorage`.
- Automatic live model discovery (`69+` uncensored & abliterated models) and live balance / free quota HUD.
- Streaming Obsidian Cyberpunk Webview sidebar chat with reasoning trace toggle and Copy / Insert / Apply code actions.
- 6 Specialist Cartridges (`Raw`, `Surgeon`, `SecAudit`, `Web3`, `Quant`, `Shaders`).
- Debounced inline ghost-text autocomplete provider.
- 1-click Continue / Cline / Roo Code auto-configuration command.
