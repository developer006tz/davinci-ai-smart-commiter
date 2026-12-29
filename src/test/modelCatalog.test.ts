import { afterEach, beforeEach, describe, test } from "node:test";
import assert from "node:assert/strict";
import { createServer, type IncomingHttpHeaders, type Server } from "node:http";
import type { AddressInfo } from "node:net";
import { clearCachedModels, loadModels, modelsUrl, parseModels, type CatalogStore } from "../modelCatalog";
import { PROVIDER_MODELS } from "../models";

const HOUR = 60 * 60 * 1000;
const ids = (models: Array<{ id: string }>) => models.map((m) => m.id);

describe("modelsUrl", () => {
  const cases = [
    ["anthropic", "https://api.anthropic.com", "https://api.anthropic.com/v1/models?limit=1000"],
    ["openai", "https://api.openai.com", "https://api.openai.com/v1/models"],
    ["kimi", "https://api.moonshot.ai/v1", "https://api.moonshot.ai/v1/models"],
    ["deepseek", "https://api.deepseek.com", "https://api.deepseek.com/models"],
    [
      "gemini",
      "https://generativelanguage.googleapis.com/v1beta/openai",
      "https://generativelanguage.googleapis.com/v1beta/openai/models",
    ],
    ["openai", "https://proxy.test/api/chat/completions", "https://proxy.test/api/models"],
  ] as const;
  for (const [provider, baseUrl, expected] of cases) {
    test(`${provider} with ${baseUrl}`, () => assert.equal(modelsUrl(provider, baseUrl), expected));
  }
});

describe("parseModels", () => {
  test("lists newest models first", () => {
    const json = { data: [{ id: "gpt-7", created: 100 }, { id: "gpt-9", created: 300 }, { id: "gpt-8", created: 200 }] };
    assert.deepEqual(ids(parseModels("openai", json)), ["gpt-9", "gpt-8", "gpt-7"]);
  });

  test("uses the provider's display name and date for a model the extension does not know", () => {
    const json = { data: [{ id: "claude-opus-9", display_name: "Claude Opus 9", created_at: "2027-02-03T00:00:00Z" }] };
    assert.deepEqual(parseModels("anthropic", json), [
      { id: "claude-opus-9", label: "Claude Opus 9", description: "Added 2027-02-03" },
    ]);
  });

  test("keeps the built-in label and description for a known model", () => {
    const known = PROVIDER_MODELS.openai[0];
    assert.deepEqual(parseModels("openai", { data: [{ id: known.id, created: 1 }] }), [known]);
  });

  test("strips Gemini's models/ prefix", () => {
    assert.deepEqual(ids(parseModels("gemini", { data: [{ id: "models/gemini-9-flash" }] })), ["gemini-9-flash"]);
  });

  test("hides OpenAI models that cannot write a chat completion", () => {
    const data = [
      "gpt-9", "text-embedding-3-large", "whisper-1", "tts-1", "dall-e-3", "gpt-image-1", "gpt-realtime",
      "gpt-4o-audio-preview", "gpt-4o-transcribe", "omni-moderation-latest", "sora-2", "davinci-002",
      "babbage-002", "gpt-3.5-turbo-instruct", "gpt-5-codex", "gpt-5-pro", "o3-deep-research",
    ].map((id) => ({ id }));
    assert.deepEqual(ids(parseModels("openai", { data })), ["gpt-9"]);
  });

  test("hides Gemini models that cannot write a chat completion", () => {
    const data = [
      "models/gemini-9-pro", "models/gemini-embedding-001", "models/imagen-4.0-generate-001", "models/veo-3.0",
      "models/gemini-2.5-flash-image", "models/gemini-2.5-flash-preview-tts", "models/gemini-live-2.5-flash", "models/aqa",
    ].map((id) => ({ id }));
    assert.deepEqual(ids(parseModels("gemini", { data })), ["gemini-9-pro"]);
  });

  test("keeps pro models of other providers", () => {
    assert.deepEqual(ids(parseModels("kimi", { data: [{ id: "kimi-k4-pro" }] })), ["kimi-k4-pro"]);
  });

  test("hides a dated snapshot only when its undated name is listed", () => {
    const data = [{ id: "gpt-9" }, { id: "gpt-9-2027-01-02" }, { id: "gpt-8-2026-01-02" }];
    assert.deepEqual(ids(parseModels("openai", { data })), ["gpt-9", "gpt-8-2026-01-02"]);
  });

  test("ignores malformed entries", () => {
    assert.deepEqual(ids(parseModels("openai", { data: [null, {}, { id: 5 }, { id: "gpt-9" }] })), ["gpt-9"]);
    assert.deepEqual(parseModels("openai", { nope: true }), []);
    assert.deepEqual(parseModels("openai", null), []);
  });
});

describe("loadModels", () => {
  let server: Server;
  let baseUrl: string;
  let requests: IncomingHttpHeaders[];
  let status: number;
  let body: string;
  let hang: boolean;
  let store: CatalogStore;

  beforeEach(async () => {
    requests = [];
    status = 200;
    hang = false;
    body = JSON.stringify({ data: [{ id: "new-model" }] });
    const data = new Map<string, unknown>();
    store = {
      get: (key) => data.get(key),
      update: async (key, value) => void data.set(key, value),
    };
    server = createServer((req, res) => {
      requests.push(req.headers);
      if (hang) return;
      res.writeHead(status).end(body);
    });
    await new Promise<void>((resolve) => server.listen(0, "127.0.0.1", resolve));
    baseUrl = `http://127.0.0.1:${(server.address() as AddressInfo).port}`;
  });

  afterEach(async () => {
    server.closeAllConnections();
    await new Promise((resolve) => server.close(resolve));
  });

  const load = (extra: Partial<Parameters<typeof loadModels>[0]> = {}) =>
    loadModels({ provider: "openai", baseUrl, apiKey: "secret-key", store, now: 0, ...extra });

  test("returns the live list, authenticated with a bearer token", async () => {
    const result = await load();
    assert.equal(result.source, "live");
    assert.deepEqual(ids(result.models), ["new-model"]);
    assert.equal(requests[0].authorization, "Bearer secret-key");
  });

  test("authenticates to Anthropic with x-api-key", async () => {
    await load({ provider: "anthropic" });
    assert.equal(requests[0]["x-api-key"], "secret-key");
    assert.equal(requests[0]["anthropic-version"], "2023-06-01");
    assert.equal(requests[0].authorization, undefined);
  });

  test("reuses the cache within 24 hours", async () => {
    await load();
    const result = await load({ now: 23 * HOUR });
    assert.equal(result.source, "cache");
    assert.deepEqual(ids(result.models), ["new-model"]);
    assert.equal(requests.length, 1);
  });

  test("fetches again after 24 hours", async () => {
    await load();
    assert.equal((await load({ now: 25 * HOUR })).source, "live");
  });

  test("force skips a fresh cache", async () => {
    await load();
    assert.equal((await load({ force: true })).source, "live");
  });

  test("does not reuse a cache from another base URL", async () => {
    await load();
    assert.equal((await load({ baseUrl: `${baseUrl}/other` })).source, "live");
  });

  test("does not reuse a cleared cache", async () => {
    await load();
    await clearCachedModels(store, "openai");
    assert.equal((await load()).source, "live");
  });

  test("uses the built-in list without a request when there is no API key", async () => {
    const result = await load({ apiKey: undefined });
    assert.deepEqual(result, { models: PROVIDER_MODELS.openai, source: "builtin" });
    assert.equal(requests.length, 0);
  });

  test("falls back to the built-in list and reports the error when the request fails", async () => {
    status = 401;
    body = JSON.stringify({ error: { message: "bad key" } });
    const result = await load();
    assert.equal(result.source, "builtin");
    assert.deepEqual(result.models, PROVIDER_MODELS.openai);
    assert.match(result.error ?? "", /401.*bad key/);
  });

  test("falls back to an expired cache before the built-in list", async () => {
    await load();
    status = 500;
    const result = await load({ now: 48 * HOUR });
    assert.equal(result.source, "cache");
    assert.deepEqual(ids(result.models), ["new-model"]);
    assert.match(result.error ?? "", /500/);
  });

  test("falls back when the provider lists no usable model", async () => {
    body = JSON.stringify({ data: [] });
    const result = await load();
    assert.equal(result.source, "builtin");
    assert.match(result.error ?? "", /no usable models/);
  });

  test("falls back when the response is not JSON", async () => {
    body = "<html>";
    const result = await load();
    assert.equal(result.source, "builtin");
    assert.match(result.error ?? "", /invalid JSON/);
  });

  test("falls back when the provider does not answer in time", async () => {
    hang = true;
    const result = await load({ timeoutMs: 50 });
    assert.equal(result.source, "builtin");
    assert.match(result.error ?? "", /timed out/);
  });

  test("falls back when the base URL is invalid", async () => {
    const result = await load({ baseUrl: "not a url" });
    assert.equal(result.source, "builtin");
    assert.ok(result.error);
  });
});
