export interface DeviceAuthStartResponse {
  device_code: string;
  auth_token: string;
  user_code: string;
  verification_uri: string;
  verification_uri_complete: string;
  expires_in: number;
  interval: number;
}

export type DeviceAuthPollResponse =
  | { status: "pending" }
  | { status: "expired" }
  | { status: "denied" }
  | {
      status: "approved";
      api_key: string;
      key_prefix?: string;
      email?: string;
      tier?: string;
      balance_usd?: string;
      session_id?: string;
    };

export interface DailyFreeInfo {
  enabled: boolean;
  session_bound: boolean;
  daily_request_limit: number;
  requests_used: number;
  requests_remaining: number;
  daily_limit_usd: string;
  used_usd: string;
  remaining_usd: string;
  ip_limited: boolean;
  max_output_tokens: number;
  reset_at_utc: string;
}

export interface AccountStatusResponse {
  object: string;
  authenticated: boolean;
  session_required?: boolean;
  tier: string;
  balance_usd: string;
  available_usd: string;
  effective_available_usd: string;
  low_balance_threshold_usd?: number;
  is_low_balance?: boolean;
  daily_free?: DailyFreeInfo;
  free_daily_limit?: number;
  free_remaining?: number;
  reset_at_utc?: string;
  key?: {
    id: string;
    name: string;
    prefix: string;
    spent_usd: string;
    spend_limit_usd: string | null;
  };
  links?: {
    dashboard?: string;
    pricing?: string;
  };
}

export interface ModelCard {
  id: string;
  object: string;
  created: number;
  owned_by: string;
  display_name: string;
  category: string;
  capability: string;
  required_tier: string;
  access_mode?: "tier" | "request_only";
  upstream_type?: string;
  max_input_tokens: number;
  max_output_tokens: number;
  thinking?: boolean;
  supports_tools?: boolean;
  input_usd_per_1m: string;
  output_usd_per_1m: string;
  cached_usd_per_1m?: string;
}

export interface ChatMessage {
  role: "system" | "user" | "assistant";
  content: string;
}

export interface LiveQuotaHeaders {
  tier?: string;
  balanceUsd?: string;
  freeLimit?: number;
  freeRemaining?: number;
  freeResetUtc?: string;
  planCredits?: string;
}

export interface CachedAccountMeta {
  email?: string;
  keyPrefix?: string;
  tier: string;
  balanceUsd: string;
  freeLimit: number;
  freeRemaining: number;
  freeResetUtc?: string;
  isLowBalance?: boolean;
}

export interface SpecialistPersona {
  id:
    | "uncensored-raw"
    | "repo-surgeon"
    | "cybersec-audit"
    | "solidity-web3"
    | "quant-trade"
    | "gamedev-shaders";
  label: string;
  shortLabel: string;
  description: string;
  temperature: number;
  systemPrompt: string;
}

export interface StreamCallbacks {
  onHeaders?: (headers: LiveQuotaHeaders) => void;
  onDelta: (text: string) => void;
  onReasoning?: (text: string) => void;
}
