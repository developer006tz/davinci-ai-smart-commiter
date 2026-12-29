import { describe, test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { PROVIDER_MODELS } from "../models";
import type { ProviderName } from "../settings";

type Setting = { default: string; enum?: string[]; enumItemLabels?: string[]; markdownEnumDescriptions?: string[] };
const manifest = JSON.parse(readFileSync(join(__dirname, "../../package.json"), "utf8"));
const settings: Record<string, Setting> = manifest.contributes.configuration.properties;

/** Shut down by the provider, so choosing one fails or silently runs another model. */
const RETIRED = [
  "claude-3-haiku-20240307",
  "gemini-2.5-flash",
  "gemini-2.5-pro",
  "deepseek-v4-flash",
  "kimi-k2.5",
  "moonshot-v1-8k",
];

for (const provider of Object.keys(PROVIDER_MODELS) as ProviderName[]) {
  describe(`${provider} models`, () => {
    const models = PROVIDER_MODELS[provider];
    const setting = settings[`aiCommitAssistant.${provider}.model`];

    test("the Settings dropdown offers the same models as the picker", () => {
      assert.deepEqual(setting.enum, models.map((m) => m.id));
      assert.deepEqual(setting.enumItemLabels, models.map((m) => m.label));
      assert.deepEqual(setting.markdownEnumDescriptions, models.map((m) => m.description));
    });

    test("the default is the first model", () => assert.equal(setting.default, models[0].id));

    test("offers no retired model", () => {
      assert.deepEqual(models.filter((m) => RETIRED.includes(m.id)), []);
    });
  });
}
