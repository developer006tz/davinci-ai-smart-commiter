import type { ProviderName } from "./settings";

export type ModelChoice = {
  id: string;
  label: string;
  description: string;
};

/** Default first. Keep in step with the dropdowns in `package.json`; `models.test.ts` checks it. */
export const PROVIDER_MODELS: Record<ProviderName, ModelChoice[]> = {
  anthropic: [
    { id: "claude-haiku-5-5", label: "Claude Haiku 5.5", description: "Fastest and lowest cost (default)" },
    { id: "claude-fable-5-2", label: "Claude Fable 5.2", description: "Most capable, for demanding reasoning; highest cost" },
    { id: "claude-opus-5-6", label: "Claude Opus 5.6", description: "Latest Opus: high capability" },
    { id: "claude-sonnet-5-6", label: "Claude Sonnet 5.6", description: "Latest Sonnet: balanced speed and intelligence" },
    { id: "claude-opus-5-5", label: "Claude Opus 5.5", description: "Previous Opus" },
    { id: "claude-sonnet-5-5", label: "Claude Sonnet 5.5", description: "Previous Sonnet" },
    { id: "claude-opus-4-7", label: "Claude Opus 4.7", description: "Older Opus" },
    { id: "claude-sonnet-4-6", label: "Claude Sonnet 4.6", description: "Older Sonnet" },
    { id: "claude-haiku-4-5-20251001", label: "Claude Haiku 4.5", description: "Previous Haiku" },
  ],
  openai: [
    { id: "gpt-6-luna", label: "GPT-6 Luna", description: "Most efficient GPT-6 model (default)" },
    { id: "gpt-6.3-astra", label: "GPT-6.3 Astra", description: "Latest flagship for the hardest work" },
    { id: "gpt-6.2-astra", label: "GPT-6.2 Astra", description: "Previous Astra" },
    { id: "gpt-6.2-sol", label: "GPT-6.2 Sol", description: "Latest Sol: balances intelligence and cost" },
    { id: "gpt-6.1-terra", label: "GPT-6.1 Terra", description: "Fast and efficient, natural writing" },
    { id: "gpt-6.1-sol", label: "GPT-6.1 Sol", description: "Previous Sol" },
    { id: "gpt-6-sol", label: "GPT-6 Sol", description: "Older Sol" },
    { id: "gpt-5.5", label: "GPT-5.5", description: "Older coding and professional work model" },
    { id: "gpt-5.4", label: "GPT-5.4", description: "Older, more affordable than GPT-5.5" },
    { id: "gpt-5.4-mini", label: "GPT-5.4 mini", description: "Older small coding model" },
    { id: "gpt-5.4-nano", label: "GPT-5.4 nano", description: "Shuts down April 1, 2027; use GPT-6 Luna" },
    { id: "gpt-4o-mini", label: "GPT-4o mini", description: "Shuts down January 14, 2027; use GPT-6 Luna" },
  ],
  kimi: [
    { id: "kimi-k3.1-pro", label: "Kimi K3.1 Pro", description: "Flagship, always thinks (default)" },
    { id: "kimi-k3.2-flash", label: "Kimi K3.2 Flash", description: "Latest Flash, for fast high-volume work" },
    { id: "kimi-k3.1-pro-highspeed", label: "Kimi K3.1 Pro Highspeed", description: "Faster output variant of K3.1 Pro" },
    { id: "kimi-k3", label: "Kimi K3", description: "Previous flagship" },
  ],
  deepseek: [
    { id: "deepseek-flash", label: "DeepSeek V4.1 Flash", description: "Latest Flash (default)" },
    { id: "deepseek-v4-pro", label: "DeepSeek V4 Pro", description: "Stronger reasoning and coding model" },
  ],
  gemini: [
    { id: "gemini-3.5-flash-lite", label: "Gemini 3.5 Flash-Lite", description: "Fast and cost-effective (default)" },
    { id: "gemini-helium", label: "Gemini Helium", description: "Latest, for fast high-volume everyday work" },
    { id: "gemini-4-neon", label: "Gemini 4 Neon", description: "Frontier intelligence with fast completion" },
    { id: "gemini-4-hydrogen", label: "Gemini 4 Hydrogen", description: "Gemini 4 model" },
    { id: "gemini-4-carbon", label: "Gemini 4 Carbon", description: "Strongest reasoning" },
    { id: "gemini-3.8-flash", label: "Gemini 3.8 Flash", description: "Previous Flash" },
    { id: "gemini-3.6-flash", label: "Gemini 3.6 Flash", description: "Older Flash" },
    { id: "gemini-2.5-flash-lite", label: "Gemini 2.5 Flash-Lite", description: "Only for accounts that already used Gemini 2.5" },
  ],
};

export function isKnownModel(provider: ProviderName, model: string): boolean {
  return PROVIDER_MODELS[provider].some((choice) => choice.id === model);
}
