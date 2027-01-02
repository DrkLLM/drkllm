import type {
  AccountStatusResponse,
  ChatMessage,
  DeviceAuthPollResponse,
  DeviceAuthStartResponse,
  LiveQuotaHeaders,
  ModelCard,
  StreamCallbacks
} from "./types";

export const DEFAULT_MODEL_ID = "deepseek-v4.1-flash-1017-uncensored";
const CLIENT_HEADER = "drkllm-vscode";

export class DrkllmApiError extends Error {
  public readonly status: number;
  public readonly code: string;
  public readonly actionHint?: "topup" | "signin" | "switch_model";

  constructor(status: number, code: string, message: string, actionHint?: "topup" | "signin" | "switch_model") {
    super(message);
    this.name = "DrkllmApiError";
    this.status = status;
    this.code = code;
    this.actionHint = actionHint;
  }
}

export function normalizeBaseUrl(raw: string | undefined): string {
  const cleaned = (raw || "https://api.drkllm.com").trim().replace(/\/+$/, "");
  return cleaned.endsWith("/v1") ? cleaned.slice(0, -3) : cleaned;
}

function parseIntHeader(value: string | null): number | undefined {
  if (!value) return undefined;
  const n = Number.parseInt(value, 10);
  return Number.isFinite(n) ? n : undefined;
}

function extractQuotaHeaders(headers: Headers): LiveQuotaHeaders {
  return {
    tier: headers.get("x-drkllm-tier") ?? undefined,
    balanceUsd: headers.get("x-drkllm-balance-usd") ?? headers.get("x-drkllm-balance") ?? undefined,
    freeLimit: parseIntHeader(headers.get("x-drkllm-free-limit")),
    freeRemaining: parseIntHeader(headers.get("x-drkllm-free-remaining")),
    freeResetUtc: headers.get("x-drkllm-free-reset-utc") ?? undefined,
    planCredits: headers.get("x-drkllm-plan-credits") ?? undefined
  };
}

function parseApiError(status: number, bodyText: string): DrkllmApiError {
  let code = `http_${status}`;
  let message = bodyText.slice(0, 300) || `Request failed with HTTP ${status}`;
  try {
    const parsed = JSON.parse(bodyText) as {
      error?: { code?: string; message?: string; type?: string };
      message?: string;
      code?: string;
    };
    if (parsed.error?.code) code = parsed.error.code;
    else if (parsed.code) code = parsed.code;
    if (parsed.error?.message) message = parsed.error.message;
    else if (parsed.message) message = parsed.message;
  } catch {
    // Plain text error body
  }

  let actionHint: "topup" | "signin" | "switch_model" | undefined;
  if (status === 401) {
    actionHint = "signin";
  } else if (status === 402 || /balance|quota|credit|daily_free/i.test(code)) {
    actionHint = "topup";
  } else if (status === 403 && /tier|model_access/i.test(code)) {
    actionHint = "topup";
  } else if (status === 404 && /model|retired|not_found/i.test(code + " " + message)) {
    actionHint = "switch_model";
  }

  return new DrkllmApiError(status, code, message, actionHint);
}

function rankModel(m: ModelCard): number {
  const id = m.id.toLowerCase();
  let score = 0;
  if (id === DEFAULT_MODEL_ID) score += 110;
  if (id === "deepseek-v4.1-flash-abliterated") score += 105;
  if (id === "deepseek-v4.1-flash-1214-fast") score += 95;
  if (id.includes("uncensored")) score += 40;
  if (id.includes("abliterated")) score += 35;
  if (id.includes("heretic")) score += 25;
  if (id.includes("deepseek")) score += 18;
  if (id.includes("qwen")) score += 16;
  if (id.includes("glm")) score += 12;
  if (id.includes("coder") || id.includes("flash")) score += 10;
  return score;
}

export class DrkllmClient {
  private readonly getBaseUrl: () => string;

  constructor(getBaseUrl: () => string) {
    this.getBaseUrl = getBaseUrl;
  }

  private url(path: string): string {
    return `${normalizeBaseUrl(this.getBaseUrl())}${path}`;
  }

  public async startDeviceAuth(deviceLabel: string): Promise<DeviceAuthStartResponse> {
    const res = await fetch(this.url("/auth/device/start"), {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "X-DRKLLM-Client": CLIENT_HEADER
      },
      body: JSON.stringify({
        client_name: "DRKLLM VS Code",
        device_label: deviceLabel.slice(0, 60) || "VS Code"
      })
    });
    const text = await res.text();
    if (!res.ok) throw parseApiError(res.status, text);
    return JSON.parse(text) as DeviceAuthStartResponse;
  }

  public async pollDeviceAuth(deviceCode: string): Promise<DeviceAuthPollResponse> {
    const res = await fetch(this.url("/auth/device/poll"), {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "X-DRKLLM-Client": CLIENT_HEADER
      },
      body: JSON.stringify({ device_code: deviceCode })
    });
    const text = await res.text();
    if (!res.ok) throw parseApiError(res.status, text);
    return JSON.parse(text) as DeviceAuthPollResponse;
  }

  public async fetchAccountStatus(apiKey?: string): Promise<AccountStatusResponse> {
    const headers: Record<string, string> = {
      "X-DRKLLM-Client": CLIENT_HEADER
    };
    if (apiKey) {
      headers.Authorization = `Bearer ${apiKey}`;
    }
    const res = await fetch(this.url("/v1/account/status"), {
      method: "GET",
      headers
    });
    const text = await res.text();
    if (!res.ok) throw parseApiError(res.status, text);
    return JSON.parse(text) as AccountStatusResponse;
  }

  public async fetchModels(apiKey?: string): Promise<{ models: ModelCard[]; isCatalogFallback: boolean }> {
    const tryPath = apiKey ? "/v1/models" : "/catalog/models";
    const headers: Record<string, string> = {
      "X-DRKLLM-Client": CLIENT_HEADER
    };
    if (apiKey) {
      headers.Authorization = `Bearer ${apiKey}`;
    }
    let res = await fetch(this.url(tryPath), { method: "GET", headers });
    let isCatalogFallback = !apiKey;

    if (!res.ok && apiKey && (res.status === 401 || res.status === 403)) {
      res = await fetch(this.url("/catalog/models"), {
        method: "GET",
        headers: { "X-DRKLLM-Client": CLIENT_HEADER }
      });
      isCatalogFallback = true;
    }

    const text = await res.text();
    if (!res.ok) throw parseApiError(res.status, text);
    const json = JSON.parse(text) as { data?: ModelCard[] };
    const chatModels = (json.data ?? [])
      .filter(m => !m.capability || m.capability.toLowerCase() === "chat")
      .sort((a, b) => rankModel(b) - rankModel(a) || a.id.localeCompare(b.id));
    return { models: chatModels, isCatalogFallback };
  }

  public async completeOnce(
    apiKey: string,
    params: {
      model: string;
      messages: ChatMessage[];
      maxTokens: number;
      temperature: number;
      stop?: string[];
      signal?: AbortSignal;
    }
  ): Promise<{ content: string; headers: LiveQuotaHeaders }> {
    const res = await fetch(this.url("/v1/chat/completions"), {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${apiKey}`,
        "X-DRKLLM-Client": CLIENT_HEADER
      },
      body: JSON.stringify({
        model: params.model,
        messages: params.messages,
        max_tokens: params.maxTokens,
        temperature: params.temperature,
        stop: params.stop,
        stream: false
      }),
      signal: params.signal
    });
    const text = await res.text();
    if (!res.ok) throw parseApiError(res.status, text);
    const json = JSON.parse(text) as {
      choices?: Array<{ message?: { content?: string } }>;
    };
    const content = json.choices?.[0]?.message?.content ?? "";
    return { content, headers: extractQuotaHeaders(res.headers) };
  }

  public async streamChatCompletion(
    apiKey: string,
    params: {
      model: string;
      messages: ChatMessage[];
      temperature: number;
      maxTokens?: number;
      signal?: AbortSignal;
    },
    callbacks: StreamCallbacks
  ): Promise<LiveQuotaHeaders> {
    const res = await fetch(this.url("/v1/chat/completions"), {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${apiKey}`,
        "X-DRKLLM-Client": CLIENT_HEADER
      },
      body: JSON.stringify({
        model: params.model,
        messages: params.messages,
        temperature: params.temperature,
        ...(params.maxTokens ? { max_tokens: params.maxTokens } : {}),
        stream: true
      }),
      signal: params.signal
    });

    const quotaHeaders = extractQuotaHeaders(res.headers);
    callbacks.onHeaders?.(quotaHeaders);

    if (!res.ok) {
      const errText = await res.text();
      throw parseApiError(res.status, errText);
    }

    if (!res.body) {
      throw new DrkllmApiError(502, "empty_stream", "Gateway returned an empty response stream.");
    }

    const reader = res.body.getReader();
    const decoder = new TextDecoder();
    let buffer = "";

    try {
      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        buffer += decoder.decode(value, { stream: true });

        let nlIndex = buffer.indexOf("\n");
        while (nlIndex !== -1) {
          const rawLine = buffer.slice(0, nlIndex).trim();
          buffer = buffer.slice(nlIndex + 1);
          nlIndex = buffer.indexOf("\n");

          if (!rawLine || !rawLine.startsWith("data:")) continue;
          const payload = rawLine.slice(5).trim();
          if (payload === "[DONE]") return quotaHeaders;

          let parsed: {
            error?: { code?: string; message?: string };
            choices?: Array<{
              delta?: { content?: string; reasoning_content?: string };
            }>;
          };
          try {
            parsed = JSON.parse(payload);
          } catch {
            continue;
          }

          if (parsed.error) {
            throw new DrkllmApiError(
              502,
              parsed.error.code || "stream_error",
              parsed.error.message || "Streaming error occurred."
            );
          }

          const delta = parsed.choices?.[0]?.delta;
          if (delta?.reasoning_content && callbacks.onReasoning) {
            callbacks.onReasoning(delta.reasoning_content);
          }
          if (delta?.content) {
            callbacks.onDelta(delta.content);
          }
        }
      }
    } finally {
      reader.releaseLock();
    }

    return quotaHeaders;
  }

  public async listCloudBackups(apiKey: string): Promise<{ backups: Array<{ id: string; app_label: string; app_version: string; session_count: number; message_count: number; updated_at: string }> }> {
    const res = await fetch(this.url("/v1/cloud-backups"), {
      method: "GET",
      headers: { Authorization: `Bearer ${apiKey}`, "X-DRKLLM-Client": CLIENT_HEADER }
    });
    const text = await res.text();
    if (!res.ok) throw parseApiError(res.status, text);
    return JSON.parse(text);
  }

  public async pullCloudBackup(apiKey: string, id: string): Promise<{
    backup: { id: string; app_label: string; app_version: string };
    config: Record<string, unknown>;
    sessions: Array<{
      external_session_id: string;
      title: string;
      model_slug: string;
      messages: Array<{ id?: string; role: "user" | "assistant"; content: string; thinking?: string }>;
    }>;
  }> {
    const res = await fetch(this.url(`/v1/cloud-backups/${encodeURIComponent(id)}`), {
      method: "GET",
      headers: { Authorization: `Bearer ${apiKey}`, "X-DRKLLM-Client": CLIENT_HEADER }
    });
    const text = await res.text();
    if (!res.ok) throw parseApiError(res.status, text);
    return JSON.parse(text);
  }

  public async pushCloudBackup(
    apiKey: string,
    payload: {
      backup_key: string;
      app_kind: string;
      app_label: string;
      app_version: string;
      device_label: string;
      config: Record<string, unknown>;
      sessions: Array<{
        external_session_id: string;
        title: string;
        model_slug: string;
        source_client: string;
        source_label: string;
        messages: Array<{ id?: string; role: "user" | "assistant"; content: string; thinking?: string; modelSlug?: string }>;
      }>;
    }
  ): Promise<{ ok: boolean; backup: { id: string; session_count: number; message_count: number } }> {
    const res = await fetch(this.url("/v1/cloud-backups"), {
      method: "POST",
      headers: {
        Authorization: `Bearer ${apiKey}`,
        "Content-Type": "application/json",
        "X-DRKLLM-Client": CLIENT_HEADER
      },
      body: JSON.stringify(payload)
    });
    const text = await res.text();
    if (!res.ok) throw parseApiError(res.status, text);
    return JSON.parse(text);
  }
}
