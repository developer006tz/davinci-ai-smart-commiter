# Changelog

## 0.3.1

- Model settings are dropdowns again, and the model list ships with the extension. Fetching the list from the provider (0.2.0) is removed.
- Add current models: Claude Fable 5.2; GPT-6.3 Astra, GPT-6.2 Astra and Sol, GPT-6.1 Terra and Sol, GPT-6 Sol; Kimi K3.2 Flash and K3; Gemini Helium, Gemini 4 Neon, Hydrogen and Carbon, Gemini 3.8 Flash, 3.6 Flash and 3.5 Flash-Lite.
- Remove retired or deprecated models: Claude 3 Haiku, Kimi K2.x and Moonshot V1, `deepseek-v4-flash`, Gemini 2.5 Flash and Pro.
- The Gemini default is now `gemini-3.5-flash-lite`, because Google shut down `gemini-2.5-flash`.
- GPT-4o mini and GPT-5.4 nano show their shutdown dates.

## 0.2.0

- The model picker now fetches the current models from the provider with your API key, so new models show up without an extension update. The list is cached for 24 hours, can be refreshed from the picker, and falls back to the last fetched or built-in list. Your selected model never changes on its own.
- Setup asks for the API key before the model, because the key is needed to fetch the list.
- Model settings accept any model ID instead of a fixed dropdown.
- `concise` style now writes a subject and one short description paragraph instead of a single line.
- Add Claude Sonnet 5.6 and Opus 5.6 to the built-in list.

## 0.1.1

- Fix: lines the model had already wrapped were wrapped again, leaving single words on their own line. Paragraphs and bullets are now joined first, then wrapped once at 72 columns; footers and code stay as they are.

## 0.1.0

- Rewritten prompt: the model first works out what the change does (reading docs and specs first) and writes a subject naming the outcome, a summary paragraph, 2 to 8 key points grouped by concern, and an optional closing paragraph for side fixes. No more one bullet per file, no "Added ..." bullets, no filler words.
- The commit type follows the purpose of the change: tests that come with a feature never make it a `test` commit, and test files are never listed as bullets.
- New change overview sent to the model: files by kind (source, migrations, config, docs, tests, generated) and the areas touched, largest first.
- Smarter diff budget for large changes: docs and specs first, then migrations and config, then source. Test files are reduced to their test names (unless only tests changed), and trimmed files keep their declarations. The diff now always fits `diff.maxChars`.
- Test files are no longer used as surrounding file context.
- The body is wrapped at 72 columns, with bullet continuations indented.

## 0.0.9

- New default models:
  - Anthropic: `claude-haiku-5-5` (Claude Haiku 5.5) with `low` effort.
  - OpenAI: `gpt-6-luna` (GPT-6 Luna) with `medium` reasoning effort.
  - DeepSeek: `deepseek-flash` (DeepSeek-V4.1-Flash-1017), thinking off by default. `deepseek-v4-flash` is retired upstream and kept as a legacy option; `deepseek-chat`/`deepseek-reasoner` were removed.
  - Kimi: `kimi-k3.1-pro` (Kimi K3.1 Pro) with `low` reasoning effort; `kimi-k3.1-pro-highspeed` added.
- New effort settings: `anthropic.effort`, `openai.reasoningEffort`, `kimi.reasoningEffort`, `deepseek.reasoningEffort`.
- The output-token budget grows with the effort level so reasoning cannot crowd out the message.
- Kimi K3+ never receives a `thinking` parameter (unsupported) and uses `max_completion_tokens`.
- Requests self-heal in both directions between `max_tokens` and `max_completion_tokens`.

## 0.0.8

- **Detailed commit messages**: new `commitStyle` setting (default `detailed`) produces a Conventional Commits subject plus a bulleted body covering every meaningful change. `concise` keeps the old one-line behavior.
- Fix: newlines in the model output were collapsed into a single line, which destroyed any commit body.
- Fix: large diffs were cut off at the end, so later files were invisible to the model. Every file now gets a fair share of the diff budget, and lock files, minified files, source maps and snapshots are excluded from the diff.
- Send the full list of changed files with status (added/modified/deleted/renamed) and line counts so nothing is missed.
- Send the branch name, an issue key detected from it (e.g. `ACC-142` -> `Refs:` footer), and recent commit subjects so scopes match the repository's conventions.
- Surrounding file context now focuses on the most-changed modified files (added files are already fully in the diff).
- New `customInstructions` setting for project-specific rules.
- Fix: the Source Control button now targets the repository it was clicked in (multi-repo workspaces); otherwise the active editor's repository or a picker is used.
- Fix: user git config (`color.ui=always`, `diff.noprefix`, external diff tools) no longer corrupts the diff.
- Fix: Claude Opus 4.7+ and OpenAI GPT-5/o-series requests failed because of unsupported `temperature`/`max_tokens` parameters. Requests now adapt automatically when a provider rejects a parameter.
- Add Claude Haiku 5.5, Sonnet 5.5 and Opus 5.5 models (low effort, thinking-aware token budget).
- Gemini 2.5 and OpenAI reasoning models get a larger token budget and low reasoning effort so thinking cannot consume the whole answer.
- Requests now time out (`requestTimeoutSeconds`, default 90s) and retry on rate limits / server errors.
- Warn when output hits the token limit and drop the incomplete last line.
- New `Show Log` output channel and `Select Commit Message Style` command; missing-API-key errors offer a `Set API Key` button.
- Default `maxTokens` raised to 1024 and `diff.maxChars` to 50000.

## 0.0.7

- Fix DeepSeek V4 commit generation by disabling thinking mode for short commit-message requests.
- Document DeepSeek thinking-mode behavior in settings and README.

## 0.0.6

- Add DOM lib typings so VS Code resolves the global `fetch` API in provider code.

## 0.0.5

- Fix Kimi K2.6/K2.5 commit generation by disabling thinking mode for short commit-message requests.
- Stop sending custom temperature for Kimi K2.6/K2.5 because those models use fixed values.
- Refresh Kimi model dropdown to current supported models and remove deprecated K2 entries.
- Improve OpenAI-compatible provider errors when a response has no final message content.

## 0.0.4

- Add setup commands for selecting provider, model, and API key from VS Code quick picks.
- Convert provider model settings from free text inputs to dropdown selections.
- Refresh default Anthropic model to `claude-haiku-4-5-20251001`.

## 0.0.3

- Improve Settings UI ordering, labels, and descriptions for easier provider setup.
- Update OpenAI default model to `gpt-4o-mini` and default max tokens to `360`.

## 0.0.2

- Add Kimi/Moonshot, DeepSeek, and Google Gemini provider integrations.
- Include staged source/config file context so generated commit messages better capture change intent.

## 0.0.1

- Initial implementation: stage all, read staged diff, call Claude/OpenAI, fill SCM input.
- Add Kimi/Moonshot and DeepSeek provider integrations.
- Add Google Gemini provider integration.
- Include staged source/config file context so generated commit messages better capture change intent.
