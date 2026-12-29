import { PROVIDER_MODELS, type ModelChoice } from "./models";
import { anthropicHeaders } from "./providers/anthropic";
import { getJson } from "./providers/http";
import { providerChatCompletionsUrl } from "./providers";
import type { ProviderName } from "./settings";

const CACHE_TTL_MS = 24 * 60 * 60 * 1000;
const DEFAULT_TIMEOUT_MS = 10_000;

/** The part of `vscode.Memento` the catalog needs. */
export type CatalogStore = {
  get(key: string): unknown;
  update(key: string, value: unknown): PromiseLike<void>;
};

export type CatalogResult = {
  models: ModelChoice[];
  source: "live" | "cache" | "builtin";
  /** Why the live list could not be fetched, when it was tried and failed. */
  error?: string;
};

type CacheEntry = { fetchedAt: number; baseUrl: string; models: ModelChoice[] };

/** Models that are listed by the provider but cannot write text through its chat API. */
const NON_CHAT_MODELS: Partial<Record<ProviderName, RegExp[]>> = {
  openai: [
    /(^|-)(embedding|whisper|tts|dall-e|image|audio|realtime|transcribe|moderation|sora|instruct|codex|deep-research|computer-use)(-|$)/,
    /^(davinci|babbage)-/,
    /^(gpt|o\d).*-pro(-|$)/, // Responses API only
  ],
  gemini: [/(^|-)(embedding|imagen|veo|image|tts|audio|live|aqa|lyria|robotics|deep-research|computer-use)(-|$)/],
};

const DATED_SNAPSHOT = /-\d{4}-\d{2}-\d{2}$/;

export function modelsUrl(provider: ProviderName, baseUrl: string): string {
  if (provider === "anthropic") return new URL("/v1/models?limit=1000", baseUrl).toString();
  return providerChatCompletionsUrl(provider, baseUrl).replace(/\/chat\/completions(?=\?|$)/, "/models");
}

/** Turns a provider's model list into picker choices, newest first. */
export function parseModels(provider: ProviderName, json: unknown): ModelChoice[] {
  const data = (json as { data?: unknown } | null)?.data;
  if (!Array.isArray(data)) return [];

  const listed = data.flatMap((entry: Record<string, unknown> | null) => {
    if (typeof entry?.id !== "string" || !entry.id) return [];
    const id = entry.id.replace(/^models\//, "");
    if (NON_CHAT_MODELS[provider]?.some((pattern) => pattern.test(id))) return [];
    const label = typeof entry.display_name === "string" && entry.display_name ? entry.display_name : id;
    return [{ id, label, addedAt: addedAt(entry) }];
  });

  const ids = new Set(listed.map((model) => model.id));
  return listed
    .filter(({ id }) => !DATED_SNAPSHOT.test(id) || !ids.has(id.replace(DATED_SNAPSHOT, "")))
    .sort((a, b) => b.addedAt - a.addedAt)
    .map(({ id, label, addedAt }) => {
      const known = PROVIDER_MODELS[provider].find((model) => model.id === id);
      return known ?? { id, label, description: addedAt ? `Added ${new Date(addedAt).toISOString().slice(0, 10)}` : "" };
    });
}

/** Never rejects because of the provider: falls back to the last fetched list, then to the built-in one. */
export async function loadModels(opts: {
  provider: ProviderName;
  baseUrl: string;
  apiKey: string | undefined;
  store: CatalogStore;
  /** Fetch even when the cached list is still fresh. */
  force?: boolean;
  now?: number;
  timeoutMs?: number;
}): Promise<CatalogResult> {
  const { provider, baseUrl, apiKey, store } = opts;
  const now = opts.now ?? Date.now();
  if (!apiKey) return { models: PROVIDER_MODELS[provider], source: "builtin" };

  const entry = store.get(cacheKey(provider)) as CacheEntry | undefined;
  const cached = entry?.baseUrl === baseUrl ? entry : undefined;
  if (cached && !opts.force && now - cached.fetchedAt < CACHE_TTL_MS) {
    return { models: cached.models, source: "cache" };
  }

  try {
    const headers = provider === "anthropic" ? anthropicHeaders(apiKey) : { authorization: `Bearer ${apiKey}` };
    const json = await getJson(modelsUrl(provider, baseUrl), headers, {
      label: "Model list",
      timeoutMs: opts.timeoutMs ?? DEFAULT_TIMEOUT_MS,
    });
    const models = parseModels(provider, json);
    if (!models.length) throw new Error("The provider listed no usable models.");
    await store.update(cacheKey(provider), { fetchedAt: now, baseUrl, models } satisfies CacheEntry);
    return { models, source: "live" };
  } catch (err) {
    const error = err instanceof Error ? err.message : String(err);
    return cached
      ? { models: cached.models, source: "cache", error }
      : { models: PROVIDER_MODELS[provider], source: "builtin", error };
  }
}

/** Call when the API key changes: another account may have access to other models. */
export async function clearCachedModels(store: CatalogStore, provider: ProviderName): Promise<void> {
  await store.update(cacheKey(provider), undefined);
}

function cacheKey(provider: ProviderName): string {
  return `modelCatalog.${provider}`;
}

/** Anthropic sends an ISO `created_at`, OpenAI-style APIs a `created` time in seconds. */
function addedAt(entry: Record<string, unknown>): number {
  const ms =
    typeof entry.created_at === "string"
      ? Date.parse(entry.created_at)
      : typeof entry.created === "number"
        ? entry.created * 1000
        : 0;
  return Number.isFinite(ms) && ms > 0 && ms < 8.64e15 ? ms : 0;
}
