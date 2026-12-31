<p align="center">
  <img src="docs/assets/studio-hero.png" alt="DRKLLM Studio macOS" width="100%" />
</p>

<h1 align="center">DRKLLM Studio, Code (<code>drk</code>) &amp; VS Code Extension</h1>

<p align="center">
  <a href="https://github.com/DrkLLM/drkllm/actions/workflows/ci.yml"><img src="https://github.com/DrkLLM/drkllm/actions/workflows/ci.yml/badge.svg" alt="CI" /></a>
  <a href="https://drkllm.com/indir"><strong>Download v2.7.0</strong></a> ·
  <a href="https://drkllm.com/downloads/releases/SHA256SUMS.txt">SHA-256 Checksums</a> ·
  <a href="https://drkllm.com/panel">Session Panel</a> ·
  <a href="#turkce">Türkçe</a>
</p>

<p align="center">
  <strong>Native AI Coding Studio (macOS), Terminal Agent (<code>drk</code>) &amp; VS Code / Cursor Extension — Zero Embedded Keys, Zero Telemetry, Single-Link Auth.</strong><br/>
  <strong>Open-source SDK, installers, npm launcher, Homebrew Tap, and IDE extension source.</strong>
</p>

---

## What's New in v2.7.0

- **Single-bundle macOS App (Apple Developer ID signed &amp; notarized):** `DRKLLM Studio.app` ships with an embedded screen &amp; voice control engine (`drk-screen-agent`) — no separate helper app, no Gatekeeper quarantine hassle.
- **Built-in Screen &amp; Voice Control (`🎙 Ekran &amp; Ses` / `/ekran`):** Full **Türkçe / Otomatik / English** support, on-device `tr-TR` speech recognition, Turkish voice stop commands (`dur`, `durdur`, `iptal`, `vazgeç`), native macOS TCC permission prompts, and an **active-only cursor indicator** (hidden when idle).
- **1-Click In-App Auto-Updater:** Check and install new releases directly from Studio settings.
- **VS Code / Cursor / Windsurf Extension `v1.1.0`:** Two-way SSO with `DRKLLM Studio` &amp; `drk` CLI via `~/.config/drkllm/auth.json`, streaming sidebar chat, inline ghost-text autocomplete, and a built-in **`>_ drk` terminal agent bridge** (`Cmd+Esc` / `Ctrl+Esc`, `Cmd+Alt+K` / `Ctrl+Alt+K`).
- **Default model:** `deepseek-v4.1-flash-1214-uncensored` with full dynamic catalog syncing from `drkllm.com`.

## Highlights (English)

- **Three surfaces, one engine:** **DRKLLM Studio** (native macOS desktop app with `127.0.0.1` loopback sidecar), **DRKLLM Code (`drk`)** (single-binary CLI/TUI for macOS arm64/x64, Linux x64, and Windows x64), and **DRKLLM IDE Extension `v1.1.0`** (VS Code, Cursor, Windsurf).
- **Zero embedded API keys:** Daily free usage (**8 requests / \$0.50 compute cap per UTC day**) is enforced strictly server-side on your authenticated account session (`drkllm.com/cli-auth`). No shared pool keys ship inside binaries.
- **Single-link browser auth:** Run `drk login` or click **Sign in with Browser** in Studio/VS Code. Pick which API key to bind (or create an isolated key), set allowed models, IP lock, and a USD spend cap.
- **Deep-link launch from web:** Open any model directly on your machine with `drkllm://new-session?model=<slug>` (or click **Try on Machine** on [drkllm.com/modeller](https://drkllm.com/modeller)).
- **Live device control:** Pause, rotate, tune limits, or disconnect any machine instantly from [drkllm.com/panel](https://drkllm.com/panel).

<p align="center">
  <img src="docs/assets/cli-tui-showcase.png" alt="DRKLLM Code CLI TUI" width="49%" />
  <img src="docs/assets/session-security-vault.png" alt="Session-bound security vault" width="49%" />
</p>

## Quick Install

### One-line Installer (`drk` CLI)

**macOS / Linux:**
```bash
curl -fsSL https://drkllm.com/install.sh | bash
```

**Windows (PowerShell):**
```powershell
irm https://drkllm.com/install.ps1 | iex
```

### Homebrew Tap (macOS / Linux)
```bash
brew tap DrkLLM/drkllm https://github.com/DrkLLM/drkllm
brew install drkllm
brew install --cask drkllm-studio
```

### VS Code / Cursor / Windsurf Extension (`v1.1.0`)

**VS Code:**
```bash
curl -fsSL https://drkllm.com/downloads/releases/drkllm-vscode-latest.vsix -o /tmp/drkllm.vsix && code --install-extension /tmp/drkllm.vsix --force
```

**Cursor:**
```bash
curl -fsSL https://drkllm.com/downloads/releases/drkllm-vscode-latest.vsix -o /tmp/drkllm.vsix && cursor --install-extension /tmp/drkllm.vsix --force
```

### npm Launcher (`packages/npm-drkllm`)
```bash
npx drkllm
# or install globally
npm install -g drkllm
```

### First Run
```bash
drk login                  # opens single-link browser auth (drkllm.com/cli-auth?token=drka_...)
drk mini -m drkllm/rea-core # launch directly with a specific model
```

## Deep-Link Protocol

```text
drkllm://new-session?model=<slug>
```

Launches **DRKLLM Studio** directly into a new session with zero untrusted-folder confirmation prompt. When not installed, [drkllm.com/modeller](https://drkllm.com/modeller) presents an OS-aware compact installer dialog.

## `@drkllm/sdk` (Zero-Dependency ESM & TypeScript)

```js
import { DrkllmClient } from "@drkllm/sdk";

const client = new DrkllmClient({ apiKey: process.env.DRKLLM_API_KEY });

for await (const ev of client.streamChatCompletions({
  model: "rea-core",
  messages: [{ role: "user", content: "Audit this architecture" }]
})) {
  if (ev.reasoning) process.stderr.write(ev.reasoning);
  if (ev.content) process.stdout.write(ev.content);
}
```

## v2.7.0 & VS Code v1.1.0 Direct Downloads & SHA-256

| Package | Size | SHA-256 |
| --- | --- | --- |
| [DRKLLM-Studio-darwin-arm64.dmg](https://drkllm.com/downloads/releases/DRKLLM-Studio-darwin-arm64.dmg) | 277.8 MB | `68ab61b92669d2dfc4753b3ea674b37dfa635b14c8e6969a3a6cd6259b24a3ca` |
| [DRKLLM-Studio-darwin-arm64.zip](https://drkllm.com/downloads/releases/DRKLLM-Studio-darwin-arm64.zip) | 281.3 MB | `3d011f2223814c5a1ee88927f1bb2cdea84d0e953f83edc0c7ea6ae476b3d17a` |
| [DRKLLM-Studio-darwin-arm64.tar.gz](https://drkllm.com/downloads/releases/DRKLLM-Studio-darwin-arm64.tar.gz) | 275.2 MB | `5cde683432877bb49e7053abb2db5763b1e34c4eda08791d01edd95883cba21f` |
| [drkllm-code-darwin-arm64.tar.gz](https://drkllm.com/downloads/releases/drkllm-code-darwin-arm64.tar.gz) | 111.8 MB | `17ac8097c6e4622a7133cbffc718525357fa2b88ab65b8e7a5cb54f4daf6b4f4` |
| [drkllm-code-darwin-x64.tar.gz](https://drkllm.com/downloads/releases/drkllm-code-darwin-x64.tar.gz) | 113.6 MB | `07db89157bc4657468a59b871d4444649ab424778b8a85a7f1f74d667b6a01d5` |
| [drkllm-code-linux-x64.tar.gz](https://drkllm.com/downloads/releases/drkllm-code-linux-x64.tar.gz) | 127.6 MB | `91ba7977f93400d5bd82183628f45e6528697f16b33e5ff68fc54c52fc08fce1` |
| [drkllm-code-win32-x64.zip](https://drkllm.com/downloads/releases/drkllm-code-win32-x64.zip) | 128.0 MB | `8628516cd1488abbdddaa9d63b7bd195550982a33fb42c5687ddb9c6586d6a37` |
| [drkllm-vscode-1.1.0.vsix](https://drkllm.com/downloads/releases/drkllm-vscode-1.1.0.vsix) | 43.8 KB | `8b525c93f60f781b4c5beec31176fcdaa68761967134c64c951803d93f156076` |
| [drkllm-vscode-latest.vsix](https://drkllm.com/downloads/releases/drkllm-vscode-latest.vsix) | 43.8 KB | `8b525c93f60f781b4c5beec31176fcdaa68761967134c64c951803d93f156076` |

Verify locally:
```bash
shasum -a 256 -c SHA256SUMS.txt
```

## Repository Layout

- `Formula/drkllm.rb` — Homebrew formula for `drk` CLI (`v2.7.0`)
- `Casks/drkllm-studio.rb` — Homebrew cask for macOS `DRKLLM Studio` (`v2.7.0`)
- `packages/npm-drkllm/` — SHA-256 verified npm/npx launcher (`drkllm`)
- `extensions/drkllm-vscode/` — VS Code / Cursor / Windsurf extension source (`v1.1.0`)
- `sdk/` — Zero-dependency `@drkllm/sdk` (ESM + TypeScript definitions + tests)
- `install.sh` / `install.ps1` — Cross-platform single-line installers
- `SHA256SUMS.txt` — Canonical v2.7.0 + VS Code v1.1.0 checksum manifest
- `docs/assets/` — Showcase visuals and brand avatar

---

<a id="turkce"></a>

## Özellikler (Türkçe)

- **Tek motor, üç arayüz:** Apple Developer ID imzalı macOS **DRKLLM Studio** masaüstü uygulaması (`127.0.0.1` loopback sidecar), macOS/Linux/Windows için tek ikili **DRKLLM Code (`drk`)** terminal ajanı ve **VS Code / Cursor / Windsurf Eklentisi (`v1.1.0`)**.
- **Dahili Ekran &amp; Ses Kontrolü (`🎙 Ekran &amp; Ses` / `/ekran`):** Ayrı yardımcı uygulama olmadan tek paket içinde Türkçe sesli komut (`tr-TR`), doğal macOS izin istemleri ve yalnızca aktifken görünen imleç göstergesi.
- **Tek tık otomatik güncelleme:** Studio ayarlarından yeni sürümleri doğrudan indirip güncelleyin.
- **Sıfır gömülü anahtar:** Günlük ücretsiz kullanım (**8 istek / \$0.50 UTC günlük limit**) yalnızca doğrulanmış uygulama oturumunuza bağlı olarak sunucu tarafında uygulanır.
- **Tek link giriş ve 2-yönlü SSO:** `drk login` çalıştırın veya Studio/VS Code içinden tek tıkla bağlanın; `~/.config/drkllm/auth.json` üzerinden tüm istemciler otomatik senkronize olur.
- **Makinende Dene (Deep-Link):** [drkllm.com/modeller](https://drkllm.com/modeller) üzerindeki herhangi bir modeli `drkllm://new-session?model=<slug>` ile doğrudan uygulamanızda başlatın.
- **Canlı cihaz kontrolü:** [drkllm.com/panel](https://drkllm.com/panel) üzerinden bağlı cihazları tek tıkla duraklatın, döndürün veya iptal edin.

## License

MIT License — see [LICENSE](LICENSE).
