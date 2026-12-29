import { test } from "node:test";
import assert from "node:assert/strict";
import { createServer } from "node:http";
import type { AddressInfo } from "node:net";
import { generateCommitMessage } from "../providers";

async function geminiRequest(model: string): Promise<Record<string, unknown>> {
  let body = "";
  const server = createServer((req, res) => {
    req.on("data", (chunk) => (body += chunk));
    req.on("end", () => res.end(JSON.stringify({ choices: [{ message: { content: "feat: x" } }] })));
  });
  await new Promise<void>((resolve) => server.listen(0, "127.0.0.1", resolve));
  try {
    await generateCommitMessage("gemini", {
      apiKey: "key",
      baseUrl: `http://127.0.0.1:${(server.address() as AddressInfo).port}`,
      model,
      effort: "low",
      temperature: 0.2,
      maxTokens: 512,
      system: "s",
      user: "u",
      timeoutMs: 5000,
    });
  } finally {
    server.closeAllConnections();
    server.close();
  }
  return JSON.parse(body);
}

for (const model of ["gemini-helium", "gemini-4-neon", "gemini-3.5-flash-lite"]) {
  test(`${model} gets low effort and room to think`, async () => {
    const request = await geminiRequest(model);
    assert.equal(request.reasoning_effort, "low");
    assert.equal(request.max_tokens, 4096);
  });
}
