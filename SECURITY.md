# Security Policy

## Reporting a Vulnerability

Please report security issues privately to **security@drkllm.com** before opening a public issue.
Include reproduction steps, affected platform/version, and impact. Valid reports are acknowledged within 48 hours.

## Architecture Guarantees

- **Zero Embedded Credentials:** Official DRKLLM Studio and DRKLLM Code (`drk`) binaries never embed API keys or shared free-tier pool secrets.
- **Session-Bound Free Quota:** Daily free usage (8 requests / \$0.50 compute cap per UTC day) is enforced server-side strictly on verified authenticated app sessions with atomic reservations and IP rate caps.
- **Loopback-Only Sidecar:** The desktop app communicates with its local `drk-cli` sidecar exclusively on `127.0.0.1`.
- **Instant Revocation:** Every connected device can be paused, rotated, IP-locked, or revoked immediately from [drkllm.com/panel](https://drkllm.com/panel).

## Verifying Downloads

Always verify downloaded archives against `SHA256SUMS.txt`:

```bash
curl -fsSLO https://drkllm.com/downloads/releases/SHA256SUMS.txt
shasum -a 256 -c SHA256SUMS.txt
```
