import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import * as vscode from "vscode";
import type { DrkllmClient } from "./client";
import type { CachedAccountMeta, LiveQuotaHeaders, ModelCard } from "./types";

const SECRET_KEY = "drkllm.apiKey";
const ACCOUNT_META_KEY = "drkllm.accountMeta";

function sharedAuthFilePath(): string {
  const override = process.env.DRKLLM_CONFIG_DIR?.trim() || process.env.OPENCODE_CONFIG_DIR?.trim();
  const base = override || path.join(process.env.XDG_CONFIG_HOME?.trim() || path.join(os.homedir(), ".config"), "drkllm");
  return path.join(base, "auth.json");
}

function readSharedCliAuthKey(): string | undefined {
  const envKey = process.env.DRKLLM_API_KEY?.trim();
  if (envKey) return envKey;
  try {
    const raw = fs.readFileSync(sharedAuthFilePath(), "utf8");
    const parsed = JSON.parse(raw) as Record<string, unknown>;
    const nested = parsed.drkllm;
    if (nested && typeof nested === "object") {
      const k = (nested as Record<string, unknown>).key;
      if (typeof k === "string" && k.trim()) return k.trim();
    }
    if (typeof parsed.apiKey === "string" && parsed.apiKey.trim()) return parsed.apiKey.trim();
  } catch {
    // Ignore missing or unreadable shared CLI auth file.
  }
  return undefined;
}

function writeSharedCliAuthKey(apiKey: string, baseUrl = "https://api.drkllm.com/v1"): void {
  try {
    const file = sharedAuthFilePath();
    fs.mkdirSync(path.dirname(file), { recursive: true, mode: 0o700 });
    let existing: Record<string, unknown> = {};
    try {
      const parsed = JSON.parse(fs.readFileSync(file, "utf8")) as unknown;
      if (parsed && typeof parsed === "object" && !Array.isArray(parsed)) {
        existing = parsed as Record<string, unknown>;
      }
    } catch {
      existing = {};
    }
    const next = {
      ...existing,
      drkllm: {
        key: apiKey.trim(),
        baseUrl,
        updatedAt: new Date().toISOString()
      }
    };
    fs.writeFileSync(file, JSON.stringify(next, null, 2) + "\n", { mode: 0o600 });
    fs.chmodSync(file, 0o600);
  } catch {
    // Best-effort SSO sync with DRKLLM Studio / drk CLI.
  }
}

const sleep = (ms: number, token?: vscode.CancellationToken) =>
  new Promise<void>(resolve => {
    const timer = setTimeout(() => {
      sub?.dispose();
      resolve();
    }, ms);
    const sub = token?.onCancellationRequested(() => {
      clearTimeout(timer);
      sub?.dispose();
      resolve();
    });
  });

export class AuthManager implements vscode.Disposable {
  private readonly onDidChangeEmitter = new vscode.EventEmitter<void>();
  public readonly onDidChange = this.onDidChangeEmitter.event;

  private apiKeyCache: string | undefined;
  private modelsCache: ModelCard[] = [];
  private isCatalogFallback = true;
  private uriDisposable: vscode.Disposable;

  constructor(
    private readonly context: vscode.ExtensionContext,
    private readonly client: DrkllmClient
  ) {
    this.uriDisposable = vscode.window.registerUriHandler({
      handleUri: async uri => {
        await this.handleUriCallback(uri);
      }
    });
  }

  public dispose(): void {
    this.uriDisposable.dispose();
    this.onDidChangeEmitter.dispose();
  }

  public async initialize(): Promise<void> {
    let key = await this.context.secrets.get(SECRET_KEY);
    if (!key) {
      const shared = readSharedCliAuthKey();
      if (shared) {
        key = shared;
        await this.context.secrets.store(SECRET_KEY, shared);
      }
    }
    this.apiKeyCache = key;
    await this.refreshStateSilently();
  }

  public getApiKey(): string | undefined {
    return this.apiKeyCache;
  }

  public isAuthenticated(): boolean {
    return Boolean(this.apiKeyCache);
  }

  public getAccountMeta(): CachedAccountMeta | undefined {
    return this.context.globalState.get<CachedAccountMeta>(ACCOUNT_META_KEY);
  }

  public getModels(): ModelCard[] {
    return this.modelsCache;
  }

  public isUsingCatalogPreview(): boolean {
    return this.isCatalogFallback;
  }

  public async applyQuotaHeaders(headers: LiveQuotaHeaders): Promise<void> {
    const prev = this.getAccountMeta();
    if (!prev && !headers.balanceUsd && !headers.tier) return;
    const next: CachedAccountMeta = {
      email: prev?.email,
      keyPrefix: prev?.keyPrefix,
      tier: headers.tier ?? prev?.tier ?? "FREE",
      balanceUsd: headers.balanceUsd ?? prev?.balanceUsd ?? "0.00",
      freeLimit: headers.freeLimit ?? prev?.freeLimit ?? 8,
      freeRemaining: headers.freeRemaining ?? prev?.freeRemaining ?? 0,
      freeResetUtc: headers.freeResetUtc ?? prev?.freeResetUtc,
      isLowBalance: prev?.isLowBalance
    };
    await this.context.globalState.update(ACCOUNT_META_KEY, next);
    this.onDidChangeEmitter.fire();
  }

  public async refreshStateSilently(): Promise<void> {
    try {
      const { models, isCatalogFallback } = await this.client.fetchModels(this.apiKeyCache);
      this.modelsCache = models;
      this.isCatalogFallback = isCatalogFallback;
    } catch {
      // Keep previous cached models when temporarily offline.
    }

    if (this.apiKeyCache) {
      try {
        const status = await this.client.fetchAccountStatus(this.apiKeyCache);
        const prev = this.getAccountMeta();
        const meta: CachedAccountMeta = {
          email: prev?.email,
          keyPrefix: status.key?.prefix ?? prev?.keyPrefix ?? this.apiKeyCache.slice(0, 14),
          tier: status.tier || "FREE",
          balanceUsd: status.effective_available_usd || status.balance_usd || "0.00",
          freeLimit: status.free_daily_limit ?? status.daily_free?.daily_request_limit ?? 8,
          freeRemaining: status.free_remaining ?? status.daily_free?.requests_remaining ?? 0,
          freeResetUtc: status.reset_at_utc ?? status.daily_free?.reset_at_utc,
          isLowBalance: status.is_low_balance
        };
        await this.context.globalState.update(ACCOUNT_META_KEY, meta);
      } catch {
        // Keep cached metadata on transient network failure.
      }
    }

    this.onDidChangeEmitter.fire();
  }

  public async signInWithBrowser(): Promise<boolean> {
    const label = os.hostname().slice(0, 48) || "VS Code";
    let startData;
    try {
      startData = await this.client.startDeviceAuth(label);
    } catch (err) {
      vscode.window.showErrorMessage(
        `DRKLLM auth start failed: ${err instanceof Error ? err.message : String(err)}`
      );
      return false;
    }

    const openUri = vscode.Uri.parse(startData.verification_uri_complete);
    await vscode.env.openExternal(openUri);

    const copyChoice = await vscode.window.showInformationMessage(
      `Browser opened for DRKLLM 1-click sign-in. Pairing code: ${startData.user_code}`,
      "Copy Code",
      "Open Link Again"
    );
    if (copyChoice === "Copy Code") {
      await vscode.env.clipboard.writeText(startData.user_code);
    } else if (copyChoice === "Open Link Again") {
      await vscode.env.openExternal(openUri);
    }

    return vscode.window.withProgress(
      {
        location: vscode.ProgressLocation.Notification,
        title: `Waiting for DRKLLM approval (${startData.user_code})...`,
        cancellable: true
      },
      async (_progress, cancelToken) => {
        const deadline = Date.now() + startData.expires_in * 1000;
        const intervalMs = Math.max(1500, (startData.interval || 2) * 1000);

        while (Date.now() < deadline) {
          if (cancelToken.isCancellationRequested) {
            return false;
          }
          await sleep(intervalMs, cancelToken);
          if (cancelToken.isCancellationRequested) {
            return false;
          }

          try {
            const poll = await this.client.pollDeviceAuth(startData.device_code);
            if (poll.status === "pending") continue;
            if (poll.status === "denied") {
              vscode.window.showWarningMessage("DRKLLM sign-in request was denied in browser.");
              return false;
            }
            if (poll.status === "expired") {
              vscode.window.showWarningMessage("DRKLLM sign-in code expired. Please try again.");
              return false;
            }
            if (poll.status === "approved" && poll.api_key) {
              await this.saveAuthenticatedKey(poll.api_key, {
                email: poll.email,
                keyPrefix: poll.key_prefix,
                tier: poll.tier,
                balanceUsd: poll.balance_usd
              });
              vscode.window.showInformationMessage(
                `Connected to DRKLLM (${poll.email ?? poll.key_prefix ?? "active"}). Uncensored models synced.`
              );
              return true;
            }
          } catch {
            // Transient poll error; keep retrying until deadline.
          }
        }

        vscode.window.showWarningMessage("DRKLLM sign-in timed out. Please try again.");
        return false;
      }
    );
  }

  public async connectApiKeyManual(): Promise<boolean> {
    const key = await vscode.window.showInputBox({
      title: "DRKLLM — Connect API Key",
      prompt: "Paste your DRKLLM API key (starts with sk-live- or drk-)",
      placeHolder: "sk-live-...",
      password: true,
      ignoreFocusOut: true,
      validateInput: v => (v.trim().length < 12 ? "Please enter a valid DRKLLM API key." : undefined)
    });
    if (!key) return false;
    return this.verifyAndSaveKey(key.trim());
  }

  public async verifyAndSaveKey(apiKey: string): Promise<boolean> {
    try {
      const status = await this.client.fetchAccountStatus(apiKey);
      if (!status.authenticated) {
        vscode.window.showErrorMessage("DRKLLM rejected this API key. Check your key at drkllm.com/panel.");
        return false;
      }
      await this.saveAuthenticatedKey(apiKey, {
        keyPrefix: status.key?.prefix,
        tier: status.tier,
        balanceUsd: status.effective_available_usd || status.balance_usd,
        freeLimit: status.free_daily_limit ?? status.daily_free?.daily_request_limit,
        freeRemaining: status.free_remaining ?? status.daily_free?.requests_remaining,
        freeResetUtc: status.reset_at_utc ?? status.daily_free?.reset_at_utc
      });
      vscode.window.showInformationMessage(
        `DRKLLM connected — Tier: ${status.tier}, Balance: $${status.effective_available_usd || status.balance_usd}`
      );
      return true;
    } catch (err) {
      vscode.window.showErrorMessage(
        `Could not validate DRKLLM API key: ${err instanceof Error ? err.message : String(err)}`
      );
      return false;
    }
  }

  public async signOut(): Promise<void> {
    this.apiKeyCache = undefined;
    await this.context.secrets.delete(SECRET_KEY);
    await this.context.globalState.update(ACCOUNT_META_KEY, undefined);
    await this.refreshStateSilently();
    vscode.window.showInformationMessage("Signed out of DRKLLM.");
  }

  private async saveAuthenticatedKey(
    apiKey: string,
    seed?: Partial<CachedAccountMeta>
  ): Promise<void> {
    this.apiKeyCache = apiKey;
    await this.context.secrets.store(SECRET_KEY, apiKey);
    writeSharedCliAuthKey(apiKey);
    const meta: CachedAccountMeta = {
      email: seed?.email,
      keyPrefix: seed?.keyPrefix ?? apiKey.slice(0, 14),
      tier: seed?.tier ?? "FREE",
      balanceUsd: seed?.balanceUsd ?? "0.00",
      freeLimit: seed?.freeLimit ?? 8,
      freeRemaining: seed?.freeRemaining ?? 0,
      freeResetUtc: seed?.freeResetUtc
    };
    await this.context.globalState.update(ACCOUNT_META_KEY, meta);
    await this.refreshStateSilently();
  }

  private async handleUriCallback(uri: vscode.Uri): Promise<void> {
    const params = new URLSearchParams(uri.query);
    const key = params.get("key")?.trim();
    const status = params.get("status")?.trim();

    if (uri.path === "/auth" && key) {
      await this.verifyAndSaveKey(key);
      return;
    }
    if (status === "topup_success" || status === "success") {
      await this.refreshStateSilently();
      vscode.window.showInformationMessage("DRKLLM balance refreshed.");
    }
  }
}
