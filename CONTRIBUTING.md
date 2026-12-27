# Contributing to DRKLLM

Thank you for contributing to the DRKLLM open-source SDK, installers, Homebrew Tap, and CLI launcher!

## Local Checks

```bash
bash -n install.sh
node --check packages/npm-drkllm/install.mjs
node --check packages/npm-drkllm/bin/drk.mjs
node --test sdk/test/sdk.test.mjs
```

## Guidelines

- Keep pull requests minimal, dependency-free where possible, and well-tested.
- Never commit API keys, secrets, `.env` files, or compiled binaries.
- When updating release checksums, keep `SHA256SUMS.txt`, `Formula/drkllm.rb`, `Casks/drkllm-studio.rb`, and `packages/npm-drkllm/install.mjs` in sync (enforced by CI).
