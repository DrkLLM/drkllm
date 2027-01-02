<p align="center">
  <img src="docs/assets/drkllm-profile-header.svg" alt="DRKLLM — Native AI Coding Studio, CLI Agent (drk), IDE Connector & LLM Gateway" width="100%" />
</p>

<p align="center">
  <a href="https://drkllm.com"><img src="https://img.shields.io/badge/Platform-drkllm.com-7C3AED?style=flat-square&amp;labelColor=09090B" alt="Platform" /></a>
  <a href="https://github.com/DrkLLM/drkllm/releases/tag/v2.7.3"><img src="https://img.shields.io/badge/Studio_%26_CLI-v2.7.3-22D3EE?style=flat-square&amp;labelColor=09090B" alt="Studio and CLI v2.7.3" /></a>
  <a href="https://drkllm.com/downloads/releases/drkllm-vscode-latest.vsix"><img src="https://img.shields.io/badge/VS_Code_%C2%B7_Cursor-v1.2.0-E11D48?style=flat-square&amp;labelColor=09090B" alt="VS Code and Cursor v1.2.0" /></a>
  <a href="https://github.com/DrkLLM/drkllm/actions/workflows/ci.yml"><img src="https://github.com/DrkLLM/drkllm/actions/workflows/ci.yml/badge.svg?style=flat-square" alt="CI" /></a>
  <a href="LICENSE"><img src="https://img.shields.io/badge/License-MIT-10B981?style=flat-square&amp;labelColor=09090B" alt="MIT License" /></a>
  <a href="https://x.com/drkllmcom"><img src="https://img.shields.io/badge/X-@drkllmcom-FFFFFF?style=flat-square&amp;logo=x&amp;logoColor=FFFFFF&amp;labelColor=09090B" alt="X @drkllmcom" /></a>
  <a href="https://matrix.to/#/@drkllm:matrix.org"><img src="https://img.shields.io/badge/Matrix-@drkllm:matrix.org-0DBD8B?style=flat-square&amp;logo=matrix&amp;logoColor=FFFFFF&amp;labelColor=09090B" alt="Matrix @drkllm:matrix.org" /></a>
  <a href="mailto:hi@drkllm.com"><img src="https://img.shields.io/badge/Contact-hi@drkllm.com-94A3B8?style=flat-square&amp;labelColor=09090B" alt="Email" /></a>
</p>

<p align="center">
  <a href="https://drkllm.com"><strong>Website</strong></a> ·
  <a href="https://drkllm.com/indir"><strong>Download v2.7.3</strong></a> ·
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
| **DRKLLM Studio** (macOS Apple Silicon) | `v2.7.3` | Apple Developer ID signed &amp; notarized `.app`, `127.0.0.1` loopback sidecar, 1-click auto-updater, encrypted message/config cloud backups (`/yedekle`), full browser data import (`/tarayici-aktar`), **direct App-Store-free iOS &amp; Android mobile installer (`/ios-kur` / `/mobil-kur`)**, and embedded **Screen &amp; Voice Control (`🎙 Ekran &amp; Ses` / `/ekran`)**. |
| **DRKLLM Code (`drk` CLI &amp; TUI)** | `v2.7.3` | Single-binary terminal coding agent for macOS (`arm64`/`x64`), Linux (`x64`), and Windows (`x64`). Streaming diffs, tool calling, reasoning blocks, and direct mobile installer (`drk mobile install-ios` / `install-android`). |
| **DRKLLM IDE Extension** (VS Code, Cursor, Windsurf) | `v1.2.0` | 44.8 KB `.vsix` with 2-way SSO via `~/.config/drkllm/auth.json`, streaming sidebar chat, encrypted cloud backup/restore, **6 specialist cartridges**, inline ghost-text autocomplete, Continue/Cline/Roo auto-sync, and built-in **`&gt;_ drk` terminal bridge** (`Cmd+Esc` / `Ctrl+Esc`). |
| **`@drkllm/sdk` &amp; `/v1` Gateway** | `v2.7.3` | Zero-dependency ESM &amp; TypeScript SDK targeting `https://api.drkllm.com/v1`. SSE streaming, `reasoning_content`, tool calling, **1M context windows**, and **69+ uncensored &amp; specialist models** including `REA-Core`, `CryptoTraderV9.7`, `CyberSec-Vanguard`, `CyberMaster-Unlimited`, `ChainArchitect-Pro`, `FlagHunter-CTF`, and `DeepSeek V4.1 Flash 1214 Uncensored`. |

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

### VS Code / Cursor / Windsurf Extension (`v1.2.0`)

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

## v2.7.3, Mobile v2.7.3 &amp; VS Code v1.2.0 Direct Downloads &amp; SHA-256

| Package | Size | SHA-256 |
| --- | --- | --- |
| [DRKLLM-Studio-darwin-arm64.dmg](https://drkllm.com/downloads/releases/DRKLLM-Studio-darwin-arm64.dmg) | 277.9 MB | `b3c6e6ac3e8c8534cbfc4e4f430416ae9b0bc57c7f1d5565d83f66924ff95719` |
| [DRKLLM-Studio-darwin-arm64.zip](https://drkllm.com/downloads/releases/DRKLLM-Studio-darwin-arm64.zip) | 281.4 MB | `fae8dfcd63a29a4e5631155a6fecc049470c1ac4a94e9a09776f77e53646cd4e` |
| [DRKLLM-Studio-darwin-arm64.tar.gz](https://drkllm.com/downloads/releases/DRKLLM-Studio-darwin-arm64.tar.gz) | 275.3 MB | `18b1958beb03219158a206cd8a969b5d3651a56445afd4f5fa40248c5bbe30b5` |
| [drkllm-code-darwin-arm64.tar.gz](https://drkllm.com/downloads/releases/drkllm-code-darwin-arm64.tar.gz) | 111.9 MB | `40769a4373b68dfa3dd173c72a872feff6523f481dfdc7d38f7c0311479b7f10` |
| [drkllm-code-darwin-x64.tar.gz](https://drkllm.com/downloads/releases/drkllm-code-darwin-x64.tar.gz) | 113.6 MB | `5dda8fb7f349ee540eed6cceed24abe5bcc2b25249b75ff179757d84c68de03a` |
| [drkllm-code-linux-x64.tar.gz](https://drkllm.com/downloads/releases/drkllm-code-linux-x64.tar.gz) | 127.7 MB | `eda740e4ff03004d9bb64ac993277c9bad212baab0ffb7b790d068878f141ea3` |
| [drkllm-code-win32-x64.zip](https://drkllm.com/downloads/releases/drkllm-code-win32-x64.zip) | 128.0 MB | `5124c536c99e5feac1aabf96dab3a77a1d4c5aa1f0d88f32b4a200ab74f3ac9e` |
| [DRKLLM-Mobile-ios-arm64.ipa](https://drkllm.com/downloads/releases/DRKLLM-Mobile-ios-arm64.ipa) | 35.0 MB | `fae21ef27768caadd59ff94a50a7eec56b0acbccb542c8ea34668cd419ddcd9e` |
| [DRKLLM-Mobile-android.apk](https://drkllm.com/downloads/releases/DRKLLM-Mobile-android.apk) | 70.3 MB | `95963122a3982fa07465d820ea7492aa5ada92f9a3d61f0368c2f6e42f5f3f9c` |
| [drkllm-vscode-1.2.0.vsix](https://drkllm.com/downloads/releases/drkllm-vscode-1.2.0.vsix) | 44.8 KB | `adef0efc76fccbb56307cf2d17a840c8e99faa4c1fa58886fd66c2127e5e7b9d` |
| [drkllm-vscode-latest.vsix](https://drkllm.com/downloads/releases/drkllm-vscode-latest.vsix) | 44.8 KB | `adef0efc76fccbb56307cf2d17a840c8e99faa4c1fa58886fd66c2127e5e7b9d` |

Verify locally:
```bash
shasum -a 256 -c SHA256SUMS.txt
```

## Repositories &amp; Layout

- [DrkLLM/drkllm](https://github.com/DrkLLM/drkllm) — Main portal, installers, SHA-256 manifest, docs &amp; Profile README
- [DrkLLM/drkllm-vscode](https://github.com/DrkLLM/drkllm-vscode) — VS Code / Cursor / Windsurf Extension (`v1.2.0`)
- [DrkLLM/drkllm-sdk](https://github.com/DrkLLM/drkllm-sdk) — Zero-dependency `@drkllm/sdk` (ESM + TypeScript definitions + tests)
- [DrkLLM/homebrew-tap](https://github.com/DrkLLM/homebrew-tap) — Official Homebrew Tap (`DrkLLM/tap/drkllm` &amp; `drkllm-studio`)
- `packages/npm-drkllm/` — SHA-256 verified npm/npx launcher (`drkllm`)
- `extensions/drkllm-vscode/` — Monorepo copy of the IDE extension source
- `install.sh` / `install.ps1` — Cross-platform single-line installers
- `SHA256SUMS.txt` — Canonical `v2.7.3` + Mobile `v2.7.3` + VS Code `v1.2.0` checksum manifest
- `docs/assets/` — Profile SVG header, showcase visuals &amp; brand avatar

---

<a id="turkce"></a>

## Özellikler (Türkçe)

- **Tek motor, dört arayüz:** Apple Developer ID imzalı ve noter onaylı macOS **DRKLLM Studio** masaüstü uygulaması, macOS/Linux/Windows için tek ikili **DRKLLM Code (`drk`)** terminal ajanı, **DRKLLM Mobile (iOS/Android `v2.7.3`)** ve **VS Code / Cursor / Windsurf Eklentisi (`v1.2.0`)**.
- **Şifreli Yedekleme &amp; Doğrudan Mobil Kurulum (`v2.7.3`):** Tüm mesaj logları ve güvenli ayarlar AES-256-GCM ile `drkllm.com` oturumuna yedeklenir (`/yedekle`); masaüstü ajanı (`DRKLLM Studio` `/ios-kur` veya `drk mobile install-ios`) bağlı iPhone/iPad ve Android cihazlara uygulamayı market gerektirmeden doğrudan imzalayıp kurar.
- **Eksiksiz İç Tarayıcı Aktarımı:** Oturumlar, geçmiş ve yer imleri (Chromium/Firefox/Safari) birbirinden bağımsız yerel olarak içe aktarılır (`/tarayici-aktar`), buluta asla yüklenmez.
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
