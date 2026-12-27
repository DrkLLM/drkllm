export const DEFAULT_BASE_URL: "https://api.drkllm.com/v1";

export interface DrkllmHeaderMeta {
  tier?: string;
  balanceUsd?: string;
  freeLimit?: number;
  freeRemaining?: number;
  freeResetUtc?: string;
  lowBalanceThresholdUsd?: number;
}

export interface DrkllmMessage {
  role: "system" | "user" | "assistant" | "tool";
  content: string;
}

export interface DrkllmChatRequest {
  model: string;
  messages: DrkllmMessage[];
  temperature?: number;
  max_tokens?: number;
  tools?: unknown[];
}

export interface DrkllmStreamEvent {
  chunk: Record<string, unknown>;
  content: string;
  reasoning: string;
  finishReason: string | null;
  meta: DrkllmHeaderMeta;
}

export interface DrkllmClientOptions {
  apiKey?: string;
  baseUrl?: string;
  fetch?: typeof fetch;
}

export function parseDrkllmHeaders(
  headers: Headers | Record<string, string | undefined> | undefined
): DrkllmHeaderMeta;

export class DrkllmError extends Error {
  status: number;
  code: string;
  body: unknown;
  constructor(status: number, code: string, message: string, body?: unknown);
}

export class DrkllmClient {
  apiKey?: string;
  baseUrl: string;
  originUrl: string;
  constructor(options?: DrkllmClientOptions);
  listModels(): Promise<{ data: unknown; meta: DrkllmHeaderMeta }>;
  getAccountStatus(): Promise<{ data: Record<string, unknown>; meta: DrkllmHeaderMeta }>;
  startDeviceAuth(options?: {
    clientName?: string;
    deviceLabel?: string;
  }): Promise<{
    device_code: string;
    auth_token: string;
    user_code: string;
    verification_uri: string;
    verification_uri_complete: string;
    expires_in: number;
    interval: number;
  }>;
  pollDeviceAuth(deviceCode: string): Promise<{
    status: "pending" | "approved" | "denied" | "expired";
    api_key?: string;
    tier?: string;
    balance_usd?: string;
  }>;
  chatCompletions(
    request: DrkllmChatRequest
  ): Promise<{ data: Record<string, unknown>; meta: DrkllmHeaderMeta }>;
  streamChatCompletions(request: DrkllmChatRequest): AsyncGenerator<DrkllmStreamEvent>;
}
