<p align="center">
  <img src="docs/assets/studio-hero.png" alt="DRKLLM Studio macOS" width="100%" />
</p>

<h1 align="center">DRKLLM Studio &amp; DRKLLM Code (<code>drk</code>)</h1>

<p align="center">
  <a href="https://github.com/drkllmsupport-byte/drkllm/actions/workflows/ci.yml"><img src="https://github.com/drkllmsupport-byte/drkllm/actions/workflows/ci.yml/badge.svg" alt="CI" /></a>
  <a href="https://drkllm.com/indir"><strong>Download v2.6.7</strong></a> ·
  <a href="https://drkllm.com/downloads/releases/SHA256SUMS.txt">SHA-256 Checksums</a> ·
  <a href="https://drkllm.com/panel">Session Panel</a> ·
  <a href="#turkce">Türkçe</a>
</p>

<p align="center">
  <strong>Native AI Coding Studio (macOS) &amp; Terminal Agent (<code>drk</code>) — Zero Embedded Keys, Zero Telemetry, Single-Link Auth.</strong><br/>
  <strong>Open-source SDK, installers, npm launcher, and Homebrew Tap.</strong>
</p>

---

## Highlights (English)

- **Two interfaces, one engine:** **DRKLLM Studio** (native macOS desktop app with `127.0.0.1` loopback sidecar) and **DRKLLM Code (`drk`)** (single-binary CLI/TUI for macOS arm64/x64, Linux x64, and Windows x64).
- **Zero embedded API keys:** Daily free usage (**8 requests / \$0.50 compute cap per UTC day**) is enforced strictly server-side on your authenticated account session (`drkllm.com/cli-auth`). No shared pool keys ship inside binaries.
- **Single-link browser auth:** Run `drk login` or click **Sign in with Browser** in Studio. Pick which API key to bind (or create an isolated key), set allowed models, IP lock, and a USD spend cap.
- **Deep-link launch from web:** Open any model directly on your machine with `drkllm://new-session?model=<slug>` (or click **Try on Machine** on [drkllm.com/modeller](https://drkllm.com/modeller)).
- **Live device control:** Pause, rotate, tune limits, or disconnect any machine instantly from [drkllm.com/panel](https://drkllm.com/panel).
- **Quiet healthy UI:** When your balance is above your configured threshold (default `\$1.00`) or daily free quota remains, the header stays calm with a subtle **Account** link.

<p align="center">
  <img src="docs/assets/cli-tui-showcase.png" alt="DRKLLM Code CLI TUI" width="49%" />
  <img src="docs/assets/session-security-vault.png" alt="Session-bound security vault" width="49%" />
</p>

## Quick Install

### One-line Installer (Recommended)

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
brew tap drkllmsupport-byte/drkllm https://github.com/drkllmsupport-byte/drkllm
brew install drkllm
brew install --cask drkllm-studio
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

## v2.6.7 Direct Downloads & SHA-256

| Package | Size | SHA-256 |
| --- | --- | --- |
| [DRKLLM-Studio-darwin-arm64.dmg](https://drkllm.com/downloads/releases/DRKLLM-Studio-darwin-arm64.dmg) | 197.7 MB | `776c145879951321c3c440d1f1b8a388cb552f4d651722518069d391da822d25` |
| [drkllm-code-darwin-arm64.tar.gz](https://drkllm.com/downloads/releases/drkllm-code-darwin-arm64.tar.gz) | 113.2 MB | `72da91efedf9ba5b33aa73cf1e9b27d5a4e04e4d09e0c35f053bca9e75af6d2d` |
| [drkllm-code-darwin-x64.tar.gz](https://drkllm.com/downloads/releases/drkllm-code-darwin-x64.tar.gz) | 112.7 MB | `3ae75677b8c5b6d820c48676ea9b0853255df211ae4b76c0010efb973f739893` |
| [drkllm-code-linux-x64.tar.gz](https://drkllm.com/downloads/releases/drkllm-code-linux-x64.tar.gz) | 127.6 MB | `ebd6a528788d87526192d72e7170c9657215cf8776ea86697aa103e30026d12f` |
| [drkllm-code-win32-x64.zip](https://drkllm.com/downloads/releases/drkllm-code-win32-x64.zip) | 128.0 MB | `6fae62d663df8babb264695452d41306cc05156dd517d547c51dd8b33caec341` |

Verify locally:
```bash
shasum -a 256 -c SHA256SUMS.txt
```

> **macOS unsigned DMG note:** If Gatekeeper blocks `DRKLLM Studio.app`, run:
> `xattr -cr "/Applications/DRKLLM Studio.app"`

## Repository Layout

- `Formula/drkllm.rb` — Homebrew formula for `drk` CLI
- `Casks/drkllm-studio.rb` — Homebrew cask for macOS `DRKLLM Studio`
- `packages/npm-drkllm/` — SHA-256 verified npm/npx launcher (`drkllm`)
- `sdk/` — Zero-dependency `@drkllm/sdk` (ESM + TypeScript definitions + tests)
- `install.sh` / `install.ps1` — Cross-platform single-line installers
- `SHA256SUMS.txt` — Canonical v2.6.7 checksum manifest
- `docs/assets/` — Showcase visuals

---

<a id="turkce"></a>

## Özellikler (Türkçe)

- **Tek motor, iki arayüz:** macOS için **DRKLLM Studio** masaüstü uygulaması (`127.0.0.1` loopback sidecar) ve macOS, Linux, Windows için tek ikili **DRKLLM Code (`drk`)** terminal ajanı.
- **Sıfır gömülü anahtar:** Günlük ücretsiz kullanım (**8 istek / \$0.50 UTC günlük limit**) yalnızca doğrulanmış uygulama oturumunuza bağlı olarak sunucu tarafında uygulanır.
- **Tek link giriş:** `drk login` çalıştırın; açılan sayfada izole yeni anahtar oluşturun veya mevcut bir anahtarı seçip model izinleri, IP kilidi ve USD limitini belirleyin.
- **Makinende Dene (Deep-Link):** [drkllm.com/modeller](https://drkllm.com/modeller) üzerindeki herhangi bir modeli `drkllm://new-session?model=<slug>` ile doğrudan uygulamanızda başlatın.
- **Canlı cihaz kontrolü:** [drkllm.com/panel](https://drkllm.com/panel) üzerinden bağlı cihazları tek tıkla duraklatın, döndürün veya iptal edin.
- **Sessiz hesap çubuğu:** Bakiyeniz kritik eşiğinizin (varsayılan `\$1.00`) üzerindeyken veya ücretsiz hakkınız varken kırmızı uyarı gösterilmez.

## License

MIT License — see [LICENSE](LICENSE).
