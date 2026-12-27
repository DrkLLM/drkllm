import assert from "node:assert/strict";
import test from "node:test";
import { DrkllmClient, parseDrkllmHeaders } from "../src/index.mjs";

test("parseDrkllmHeaders extracts tier, balance, and session-bound free quota", () => {
  const headers = new Headers({
    "x-drkllm-tier": "FREE",
    "x-drkllm-balance-usd": "0.00",
    "x-drkllm-free-limit": "8",
    "x-drkllm-free-remaining": "7",
    "x-drkllm-free-reset-utc": "2026-12-28T00:00:00.000Z",
    "x-drkllm-low-balance-threshold": "1.00"
  });
  const meta = parseDrkllmHeaders(headers);
  assert.deepEqual(meta, {
    tier: "FREE",
    balanceUsd: "0.00",
    freeLimit: 8,
    freeRemaining: 7,
    freeResetUtc: "2026-12-28T00:00:00.000Z",
    lowBalanceThresholdUsd: 1
  });
});

test("getAccountStatus surfaces session_required when unauthenticated", async () => {
  const client = new DrkllmClient({
    fetch: async (url) => {
      assert.equal(url, "https://api.drkllm.com/v1/account/status");
      return new Response(
        JSON.stringify({
          object: "account_status",
          authenticated: false,
          session_required: true,
          free_daily_limit: 8,
          free_remaining: 0
        }),
        {
          status: 200,
          headers: {
            "content-type": "application/json",
            "x-drkllm-tier": "FREE",
            "x-drkllm-free-limit": "8",
            "x-drkllm-free-remaining": "0"
          }
        }
      );
    }
  });
  const res = await client.getAccountStatus();
  assert.equal(res.data.session_required, true);
  assert.equal(res.data.free_remaining, 0);
  assert.equal(res.meta.tier, "FREE");
});

test("startDeviceAuth returns tokenized single-link verification URI", async () => {
  const client = new DrkllmClient({
    fetch: async (url, init) => {
      assert.equal(url, "https://api.drkllm.com/auth/device/start");
      assert.equal(init.method, "POST");
      return new Response(
        JSON.stringify({
          device_code: "drkd_example",
          auth_token: "drka_example",
          user_code: "ABCD-EFGH",
          verification_uri_complete: "https://drkllm.com/cli-auth?token=drka_example",
          expires_in: 600,
          interval: 2
        }),
        { status: 201, headers: { "content-type": "application/json" } }
      );
    }
  });
  const started = await client.startDeviceAuth({ clientName: "DRKLLM SDK" });
  assert.match(started.verification_uri_complete, /token=drka_/);
});

test("streamChatCompletions parses SSE content and reasoning_content chunks", async () => {
  const encoder = new TextEncoder();
  const body = new ReadableStream({
    start(controller) {
      controller.enqueue(
        encoder.encode(
          'data: {"choices":[{"delta":{"reasoning_content":"think "}}]}\n\n' +
            'data: {"choices":[{"delta":{"content":"hello"},"finish_reason":"stop"}]}\n\n' +
            "data: [DONE]\n\n"
        )
      );
      controller.close();
    }
  });

  const client = new DrkllmClient({
    apiKey: "drk-test-token",
    fetch: async (_url, init) => {
      assert.equal(init.headers.Authorization, "Bearer drk-test-token");
      return new Response(body, {
        status: 200,
        headers: {
          "content-type": "text/event-stream",
          "x-drkllm-tier": "PRO",
          "x-drkllm-balance-usd": "12.50"
        }
      });
    }
  });

  const events = [];
  for await (const ev of client.streamChatCompletions({
    model: "rea-core",
    messages: [{ role: "user", content: "hi" }]
  })) {
    events.push(ev);
  }
  assert.equal(events.length, 2);
  assert.equal(events[0].reasoning, "think ");
  assert.equal(events[1].content, "hello");
  assert.equal(events[1].finishReason, "stop");
  assert.equal(events[1].meta.tier, "PRO");
});
