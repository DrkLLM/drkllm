export const DEFAULT_BASE_URL = "https://api.drkllm.com/v1";

export function parseDrkllmHeaders(headers) {
  const get = (name) => {
    if (!headers) return undefined;
    if (typeof headers.get === "function") {
      return headers.get(name) ?? undefined;
    }
    const lower = name.toLowerCase();
    for (const [k, v] of Object.entries(headers)) {
      if (k.toLowerCase() === lower) return typeof v === "string" ? v : undefined;
    }
    return undefined;
  };

  const toNum = (raw) => {
    if (raw === undefined || raw === "") return undefined;
    const n = Number(raw);
    return Number.isFinite(n) ? n : undefined;
  };

  return {
    tier: get("x-drkllm-tier"),
    balanceUsd: get("x-drkllm-balance-usd") ?? get("x-drkllm-balance"),
    freeLimit: toNum(get("x-drkllm-free-limit")),
    freeRemaining: toNum(get("x-drkllm-free-remaining")),
    freeResetUtc: get("x-drkllm-free-reset-utc"),
    lowBalanceThresholdUsd: toNum(get("x-drkllm-low-balance-threshold"))
  };
}

export class DrkllmError extends Error {
  constructor(status, code, message, body = undefined) {
    super(message);
    this.name = "DrkllmError";
    this.status = status;
    this.code = code;
    this.body = body;
  }
}

export class DrkllmClient {
  constructor(options = {}) {
    this.apiKey = options.apiKey ?? (typeof process !== "undefined" ? process.env?.DRKLLM_API_KEY : undefined);
    this.baseUrl = (options.baseUrl ?? DEFAULT_BASE_URL).replace(/\/+$/, "");
    this.originUrl = this.baseUrl.replace(/\/v1$/, "");
    this.fetchImpl = options.fetch ?? globalThis.fetch;
    if (typeof this.fetchImpl !== "function") {
      throw new Error("A global or custom fetch implementation is required.");
    }
  }

  _headers(extra = {}, includeAuth = true) {
    const out = { Accept: "application/json", ...extra };
    if (includeAuth && this.apiKey) {
      out.Authorization = `Bearer ${this.apiKey}`;
    }
    return out;
  }

  async _readError(response) {
    let payload;
    let code = `http_${response.status}`;
    let message = `DRKLLM request failed with HTTP ${response.status}`;
    try {
      payload = await response.json();
      if (payload && typeof payload === "object") {
        const err = payload.error ?? payload;
        if (typeof err.code === "string") code = err.code;
        if (typeof err.message === "string") message = err.message;
      }
    } catch {
      // keep fallback error summary
    }
    return new DrkllmError(response.status, code, message, payload);
  }

  async listModels() {
    const useAuth = Boolean(this.apiKey);
    const url = useAuth ? `${this.baseUrl}/models` : `${this.originUrl}/catalog/models`;
    const response = await this.fetchImpl(url, {
      method: "GET",
      headers: this._headers({}, useAuth)
    });
    if (!response.ok) throw await this._readError(response);
    return {
      data: await response.json(),
      meta: parseDrkllmHeaders(response.headers)
    };
  }

  async getAccountStatus() {
    const response = await this.fetchImpl(`${this.baseUrl}/account/status`, {
      method: "GET",
      headers: this._headers({}, Boolean(this.apiKey))
    });
    if (!response.ok) throw await this._readError(response);
    return {
      data: await response.json(),
      meta: parseDrkllmHeaders(response.headers)
    };
  }

  async startDeviceAuth(options = {}) {
    const response = await this.fetchImpl(`${this.originUrl}/auth/device/start`, {
      method: "POST",
      headers: this._headers({ "Content-Type": "application/json" }, false),
      body: JSON.stringify({
        client_name: options.clientName ?? "DRKLLM SDK",
        device_label: options.deviceLabel ?? "CLI"
      })
    });
    if (!response.ok) throw await this._readError(response);
    return response.json();
  }

  async pollDeviceAuth(deviceCode) {
    const response = await this.fetchImpl(`${this.originUrl}/auth/device/poll`, {
      method: "POST",
      headers: this._headers({ "Content-Type": "application/json" }, false),
      body: JSON.stringify({ device_code: deviceCode })
    });
    if (!response.ok) throw await this._readError(response);
    return response.json();
  }

  async chatCompletions(request) {
    const response = await this.fetchImpl(`${this.baseUrl}/chat/completions`, {
      method: "POST",
      headers: this._headers({ "Content-Type": "application/json" }, true),
      body: JSON.stringify({ ...request, stream: false })
    });
    if (!response.ok) throw await this._readError(response);
    return {
      data: await response.json(),
      meta: parseDrkllmHeaders(response.headers)
    };
  }

  async *streamChatCompletions(request) {
    const response = await this.fetchImpl(`${this.baseUrl}/chat/completions`, {
      method: "POST",
      headers: this._headers(
        { "Content-Type": "application/json", Accept: "text/event-stream" },
        true
      ),
      body: JSON.stringify({ ...request, stream: true })
    });
    if (!response.ok) throw await this._readError(response);
    if (!response.body) throw new DrkllmError(502, "empty_stream", "Response stream body is empty.");

    const meta = parseDrkllmHeaders(response.headers);
    const reader = response.body.getReader();
    const decoder = new TextDecoder();
    let buffer = "";

    try {
      for (;;) {
        const { done, value } = await reader.read();
        if (done) break;
        buffer += decoder.decode(value, { stream: true });
        const lines = buffer.split(/\r?\n/);
        buffer = lines.pop() ?? "";
        for (const rawLine of lines) {
          const line = rawLine.trim();
          if (!line.startsWith("data:")) continue;
          const payload = line.slice(5).trim();
          if (!payload) continue;
          if (payload === "[DONE]") return;
          const parsed = JSON.parse(payload);
          const choice = parsed?.choices?.[0];
          yield {
            chunk: parsed,
            content: choice?.delta?.content ?? "",
            reasoning: choice?.delta?.reasoning_content ?? "",
            finishReason: choice?.finish_reason ?? null,
            meta
          };
        }
      }
    } finally {
      reader.releaseLock();
    }
  }
}
