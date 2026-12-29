import type { ProviderName } from "./settings";

export type ModelChoice = {
  id: string;
  label: string;
  description: string;
};

/** Shown until the live list is fetched, and used to describe models we know. Avoid "latest": it goes stale. */
export const PROVIDER_MODELS: Record<ProviderName, ModelChoice[]> = {
  anthropic: [
    { id: "claude-haiku-5-5", label: "Claude Haiku 5.5", description: "Fast and very low cost (default)" },
    { id: "claude-sonnet-5-6", label: "Claude Sonnet 5.6", description: "Balanced speed and intelligence" },
    { id: "claude-opus-5-6", label: "Claude Opus 5.6", description: "High capability" },
    { id: "claude-sonnet-5-5", label: "Claude Sonnet 5.5", description: "Older Sonnet" },
    { id: "claude-opus-5-5", label: "Claude Opus 5.5", description: "Older Opus" },
    { id: "claude-sonnet-4-6", label: "Claude Sonnet 4.6", description: "Older Sonnet" },
    { id: "claude-opus-4-7", label: "Claude Opus 4.7", description: "Older Opus" },
    { id: "claude-haiku-4-5-20251001", label: "Claude Haiku 4.5", description: "Older Haiku" },
    { id: "claude-3-haiku-20240307", label: "Claude 3 Haiku", description: "Legacy fast model" },
  ],
  openai: [
    { id: "gpt-6-luna", label: "GPT-6 Luna", description: "Fast, low-cost reasoning model (default)" },
    { id: "gpt-4o-mini", label: "GPT-4o mini", description: "Fast, affordable, non-reasoning" },
    { id: "gpt-5.4-mini", label: "GPT-5.4 mini", description: "Stronger coding model, lower cost than GPT-5.4" },
    { id: "gpt-5.4-nano", label: "GPT-5.4 nano", description: "Lowest latency and cost" },
    { id: "gpt-5.4", label: "GPT-5.4", description: "Higher capability" },
    { id: "gpt-5.5", label: "GPT-5.5", description: "Strong coding and professional work model" },
  ],
  kimi: [
    { id: "kimi-k3.1-pro", label: "Kimi K3.1 Pro", description: "Always thinks (default)" },
    { id: "kimi-k3.1-pro-highspeed", label: "Kimi K3.1 Pro Highspeed", description: "Faster output variant of K3.1 Pro" },
    { id: "kimi-k2.6", label: "Kimi K2.6", description: "Older coding and agent model" },
    { id: "kimi-k2.5", label: "Kimi K2.5", description: "Older multimodal model" },
    { id: "moonshot-v1-8k", label: "Moonshot V1 8K", description: "Short text generation model" },
    { id: "moonshot-v1-32k", label: "Moonshot V1 32K", description: "Longer text generation model" },
    { id: "moonshot-v1-128k", label: "Moonshot V1 128K", description: "Very long context text generation model" },
  ],
  deepseek: [
    { id: "deepseek-flash", label: "DeepSeek V4.1 Flash (1017)", description: "DeepSeek-V4.1-Flash-1017 (default)" },
    { id: "deepseek-v4-pro", label: "DeepSeek V4 Pro", description: "Stronger reasoning/coding model (V4-Pro-0813)" },
    { id: "deepseek-v4-flash", label: "DeepSeek V4 Flash (legacy)", description: "Retired name, now served by V4.1-Flash-1017" },
  ],
  gemini: [
    { id: "gemini-2.5-flash", label: "Gemini 2.5 Flash", description: "Best price-performance default" },
    { id: "gemini-2.5-flash-lite", label: "Gemini 2.5 Flash-Lite", description: "Fastest and most budget-friendly 2.5 model" },
    { id: "gemini-2.5-pro", label: "Gemini 2.5 Pro", description: "More advanced reasoning and coding" },
  ],
};
