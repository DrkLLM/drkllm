<p align="center">
  <img src="docs/assets/drkllm-profile-header.svg" alt="DRKLLM — Native AI Coding Studio, CLI Agent (drk), IDE Connector & LLM Gateway" width="100%" />
</p>

<p align="center">
  <a href="https://drkllm.com"><img src="https://img.shields.io/badge/Platform-drkllm.com-7C3AED?style=flat-square&amp;labelColor=09090B" alt="Platform" /></a>
  <a href="https://github.com/DrkLLM/drkllm/releases/tag/v2.7.2"><img src="https://img.shields.io/badge/Studio_%26_CLI-v2.7.2-22D3EE?style=flat-square&amp;labelColor=09090B" alt="Studio and CLI v2.7.2" /></a>
  <a href="https://drkllm.com/downloads/releases/drkllm-vscode-latest.vsix"><img src="https://img.shields.io/badge/VS_Code_%C2%B7_Cursor-v1.1.0-E11D48?style=flat-square&amp;labelColor=09090B" alt="VS Code and Cursor v1.1.0" /></a>
  <a href="https://github.com/DrkLLM/drkllm/actions/workflows/ci.yml"><img src="https://github.com/DrkLLM/drkllm/actions/workflows/ci.yml/badge.svg?style=flat-square" alt="CI" /></a>
  <a href="LICENSE"><img src="https://img.shields.io/badge/License-MIT-10B981?style=flat-square&amp;labelColor=09090B" alt="MIT License" /></a>
  <a href="https://x.com/drkllmcom"><img src="https://img.shields.io/badge/X-@drkllmcom-FFFFFF?style=flat-square&amp;logo=x&amp;logoColor=FFFFFF&amp;labelColor=09090B" alt="X @drkllmcom" /></a>
  <a href="https://matrix.to/#/@drkllm:matrix.org"><img src="https://img.shields.io/badge/Matrix-@drkllm:matrix.org-0DBD8B?style=flat-square&amp;logo=matrix&amp;logoColor=FFFFFF&amp;labelColor=09090B" alt="Matrix @drkllm:matrix.org" /></a>
  <a href="mailto:hi@drkllm.com"><img src="https://img.shields.io/badge/Contact-hi@drkllm.com-94A3B8?style=flat-square&amp;labelColor=09090B" alt="Email" /></a>
</p>

<p align="center">
  <a href="https://drkllm.com"><strong>Website</strong></a> ·
  <a href="https://drkllm.com/indir"><strong>Download v2.7.2</strong></a> ·
  <a href="https://drkllm.com/modeller">Model Catalog (69+)</a> ·
  <a href="https://drkllm.com/panel">Session Panel</a> ·
  <a href="https://drkllm.com/downloads/releases/SHA256SUMS.txt">SHA-256 Checksums</a> ·
  <a href="#turkce">Türkçe</a>
</p>

---

## About DRKLLM

**DRKLLM** builds native, zero-telemetry AI coding environments and high-throughput OpenAI-compatible inference infrastructure. Everything runs on one unified auth layer (`~/.config/drkllm/auth.json`) with **zero embedded API keys** and **server-side session control** — from a notarized macOS desktop studio with built-in voice &amp; screen control, to a single-binary terminal agent (`drk`), to a lightweight VS Code / Cursor / Windsurf connector.

## Ecosystem &amp; Product Matrix

| Surface | Version | Highlights |
| --- | --- | --- |
| **DRKLLM Studio** (macOS Apple Silicon) | `v2.7.2` | Apple Developer ID signed &amp; notarized `.app`, `127.0.0.1` loopback sidecar, 1-click auto-updater, zero-prompt lazy macOS TCC permissions, and embedded **Screen &amp; Voice Control (`🎙 Ekran &amp; Ses` / `/ekran`)** with on-device `tr-TR` / `en-US` speech, Turkish voice stop words (`dur`, `durdur`, `iptal`, `vazgeç`), and an **active-only cursor indicator**. |
| **DRKLLM Code (`drk` CLI &amp; TUI)** | `v2.7.2` | Single-binary terminal coding agent for macOS (`arm64`/`x64`), Linux (`x64`), and Windows (`x64`). Streaming diffs, tool calling, reasoning blocks, and custom OpenAI-compatible endpoints (Ollama / LM Studio optional). |
| **DRKLLM IDE Extension** (VS Code, Cursor, Windsurf) | `v1.1.0` | 43.8 KB `.vsix` with 2-way SSO via `~/.config/drkllm/auth.json`, streaming sidebar chat, **6 specialist cartridges** (`Uncensored Raw`, `Repo Surgeon`, `CyberSec Audit`, `Solidity/Web3`, `Quant`, `Shaders`), inline ghost-text autocomplete, Continue/Cline/Roo auto-sync, and built-in **`&gt;_ drk` terminal bridge** (`Cmd+Esc` / `Ctrl+Esc`). |
| **`@drkllm/sdk` &amp; `/v1` Gateway** | `v2.7.2` | Zero-dependency ESM &amp; TypeScript SDK targeting `https://api.drkllm.com/v1`. SSE streaming, `reasoning_content`, tool calling, **1M context windows**, and **69+ uncensored &amp; specialist models** including `REA-Core`, `CyberSec-Vanguard`, `CyberMaster-Unlimited`, `ChainArchitect-Pro`, `FlagHunter-CTF`, and `DeepSeek V4.1 Flash 1214 Uncensored`. |

<p align="center">
  <img src="docs/assets/studio-hero.png" alt="DRKLLM Studio macOS" width="100%" />
</p>

<p align="center">
  <img src="docs/assets/cli-tui-showcase.png" alt="DRKLLM Code CLI TUI" width="49%" />
  <img src="docs/assets/session-security-vault.png" alt="Session-bound security vault" width="49%" />
</p>

## Zero-Trust Security Architecture

- **Zero embedded API keys:** Daily free usage (**8 requests / \$0.50 compute cap per UTC day**) is enforced strictly server-side on your authenticated account session (`drkllm.com/cli-auth`) via atomic Lua reservations. No shared pool keys ship inside binaries.
- **Single-link scoped device auth:** Run `drk login` or click **Sign in with Browser** in Studio/VS Code. Choose an isolated API key, allowed models, IP lock, and USD spend cap per device.
- **Live session control:** Pause, rotate, tune limits, or revoke any machine instantly from [drkllm.com/panel](https://drkllm.com/panel).
- **Zero telemetry:** No Sentry, no PostHog, no hidden phone-home traffic.
- **Verified delivery:** Apple Developer ID notarized macOS builds and SHA-256 verified archives across every distribution channel.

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
brew install DrkLLM/tap/drkllm
brew install --cask DrkLLM/tap/drkllm-studio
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

### First Run &amp; Deep-Link Protocol
```bash
drk login                  # opens single-link browser auth (drkllm.com/cli-auth?token=drka_...)
drk mini -m drkllm/rea-core # launch directly with a specific model
```

Launch **DRKLLM Studio** directly into any model session from the web:
```text
drkllm://new-session?model=<slug>
```

### `@drkllm/sdk` (Zero-Dependency ESM &amp; TypeScript)
```js
import { DrkllmClient } from "@drkllm/sdk";

const client = new DrkllmClient({ apiKey: process.env.DRKLLM_API_KEY });

for await (const ev of client.streamChatCompletions({
  model: "deepseek-v4.1-flash-1214-uncensored",
  messages: [{ role: "user", content: "Audit this architecture" }]
})) {
  if (ev.reasoning) process.stderr.write(ev.reasoning);
  if (ev.content) process.stdout.write(ev.content);
}
```

## v2.7.2 &amp; VS Code v1.1.0 Direct Downloads &amp; SHA-256

| Package | Size | SHA-256 |
| --- | --- | --- |
| [DRKLLM-Studio-darwin-arm64.dmg](https://drkllm.com/downloads/releases/DRKLLM-Studio-darwin-arm64.dmg) | 277.8 MB | `5703202d5c2e027f239c33d5219cd3af84b7456a74f9969758f3af3f39f219a9` |
| [DRKLLM-Studio-darwin-arm64.zip](https://drkllm.com/downloads/releases/DRKLLM-Studio-darwin-arm64.zip) | 281.3 MB | `9c940ccae841485b002cfc3ec52161706b14609f2ef2be6a1adb7c7b73e813a3` |
| [DRKLLM-Studio-darwin-arm64.tar.gz](https://drkllm.com/downloads/releases/DRKLLM-Studio-darwin-arm64.tar.gz) | 275.2 MB | `48edccdaa0b0c73639ec99bc415c088c8cb573b6719c983adb8a4fb7839e6d20` |
| [drkllm-code-darwin-arm64.tar.gz](https://drkllm.com/downloads/releases/drkllm-code-darwin-arm64.tar.gz) | 111.8 MB | `f2a3fd2ea5735d3812133a0923e78795b5df56fe37762e9ab47b90fa73ba7697` |
| [drkllm-code-darwin-x64.tar.gz](https://drkllm.com/downloads/releases/drkllm-code-darwin-x64.tar.gz) | 113.6 MB | `a333a45cbebcffed8425974bdb5150aa8f2506d4e784c2ea1f4f81de357b3afc` |
| [drkllm-code-linux-x64.tar.gz](https://drkllm.com/downloads/releases/drkllm-code-linux-x64.tar.gz) | 127.6 MB | `fdebf20e4124948ecd7a121daa5f6edb16899ac25cc59c7684afd6da5ce38abd` |
| [drkllm-code-win32-x64.zip](https://drkllm.com/downloads/releases/drkllm-code-win32-x64.zip) | 128.0 MB | `b280c4303ec687d1fe1632f206b81963f9ccbfcbae75417ea40402ec3054957c` |
| [drkllm-vscode-1.1.0.vsix](https://drkllm.com/downloads/releases/drkllm-vscode-1.1.0.vsix) | 43.8 KB | `8b525c93f60f781b4c5beec31176fcdaa68761967134c64c951803d93f156076` |
| [drkllm-vscode-latest.vsix](https://drkllm.com/downloads/releases/drkllm-vscode-latest.vsix) | 43.8 KB | `8b525c93f60f781b4c5beec31176fcdaa68761967134c64c951803d93f156076` |

Verify locally:
```bash
shasum -a 256 -c SHA256SUMS.txt
```

## Repositories &amp; Layout

- [DrkLLM/drkllm](https://github.com/DrkLLM/drkllm) — Main portal, installers, SHA-256 manifest, docs &amp; Profile README
- [DrkLLM/drkllm-vscode](https://github.com/DrkLLM/drkllm-vscode) — VS Code / Cursor / Windsurf Extension (`v1.1.0`)
- [DrkLLM/drkllm-sdk](https://github.com/DrkLLM/drkllm-sdk) — Zero-dependency `@drkllm/sdk` (ESM + TypeScript definitions + tests)
- [DrkLLM/homebrew-tap](https://github.com/DrkLLM/homebrew-tap) — Official Homebrew Tap (`DrkLLM/tap/drkllm` &amp; `drkllm-studio`)
- `packages/npm-drkllm/` — SHA-256 verified npm/npx launcher (`drkllm`)
- `extensions/drkllm-vscode/` — Monorepo copy of the IDE extension source
- `install.sh` / `install.ps1` — Cross-platform single-line installers
- `SHA256SUMS.txt` — Canonical `v2.7.2` + VS Code `v1.1.0` checksum manifest
- `docs/assets/` — Profile SVG header, showcase visuals &amp; brand avatar

---

<a id="turkce"></a>

## Özellikler (Türkçe)

- **Tek motor, üç arayüz:** Apple Developer ID imzalı ve noter onaylı macOS **DRKLLM Studio** masaüstü uygulaması (`127.0.0.1` loopback sidecar), macOS/Linux/Windows için tek ikili **DRKLLM Code (`drk`)** terminal ajanı ve **VS Code / Cursor / Windsurf Eklentisi (`v1.1.0`)**.
- **Dahili Ekran &amp; Ses Kontrolü (`🎙 Ekran &amp; Ses` / `/ekran`):** Ayrı yardımcı uygulama olmadan tek paket içinde Türkçe (`tr-TR`) ve İngilizce sesli komut, doğal macOS izin istemleri ve yalnızca aktifken görünen imleç göstergesi.
- **69+ sansürsüz ve uzman model:** `REA-Core`, `CyberSec-Vanguard`, `CyberMaster-Unlimited`, `ChainArchitect-Pro`, `FlagHunter-CTF` ve varsayılan `DeepSeek V4.1 Flash 1214 Uncensored`.
- **Bulut &amp; Cihaz Sohbetleri (Çift Yönlü Senkronizasyon):** DRKLLM Studio (`☁ Bulut` / `/bulut`) yerel sohbetlerinizi hesabınızla AES-256-GCM şifreli eşitler; istediğiniz zaman [drkllm.com/panel](https://drkllm.com/panel?tab=cloud-chats) üzerinden buluttan görüntüleyip devam ettirebilirsiniz.
- **CryptoTraderV9.7 &amp; CryptoTradeAI:** Otonom kripto işlem modeli ve konuşarak bot yönetimi artık katalogda hazır.
- **Tek tık otomatik güncelleme:** Studio ayarlarından yeni sürümleri doğrudan indirip güncelleyin.
- **Sıfır gömülü anahtar &amp; sıfır telemetri:** Günlük ücretsiz kullanım (**8 istek / \$0.50 UTC günlük limit**) yalnızca doğrulanmış oturumunuza bağlı olarak sunucu tarafında uygulanır.
- **Tek link giriş ve 2-yönlü SSO:** `drk login` çalıştırın veya Studio/VS Code içinden tek tıkla bağlanın; `~/.config/drkllm/auth.json` üzerinden tüm istemciler otomatik senkronize olur.
- **Makinende Dene (Deep-Link):** [drkllm.com/modeller](https://drkllm.com/modeller) üzerindeki herhangi bir modeli `drkllm://new-session?model=<slug>` ile doğrudan uygulamanızda başlatın.
- **Canlı cihaz kontrolü:** [drkllm.com/panel](https://drkllm.com/panel) üzerinden bağlı cihazları tek tıkla duraklatın, döndürün veya iptal edin.

## Official Links &amp; Contact

- **Website:** https://drkllm.com
- **Downloads:** https://drkllm.com/indir
- **Models (69+):** https://drkllm.com/modeller
- **Session Panel:** https://drkllm.com/panel
- **X (Twitter):** https://x.com/drkllmcom
- **Matrix:** https://matrix.to/#/@drkllm:matrix.org (`@drkllm:matrix.org`)
- **Email:** hi@drkllm.com

## License

MIT License — see [LICENSE](LICENSE).
