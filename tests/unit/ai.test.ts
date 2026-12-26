import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { z } from "zod";
import { generateJson, generateText } from "@/lib/ai/gateway";
import type { AiProvider, ProviderRequest, Usage } from "@/lib/ai/types";
import { AiError } from "@/lib/ai/types";
import { liveServices } from "@/worker/services";

const uses: Usage[] = [];
const onUsage = async (u: Usage) => { uses.push(u); };
const ask = (content = "hi") => ({ system: "s", messages: [{ role: "user" as const, content }], tier: "fast" as const });
const usage = { provider: "fake", model: "m", inputTokens: 1, outputTokens: 2, costMicros: 0 };

/** Answers with each reply in turn; an error is thrown instead. */
function fake(...replies: (string | Error)[]) {
  const seen: ProviderRequest[] = [];
  const provider: AiProvider = {
    models: { fast: ["one", "two"], smart: ["one", "two"] },
    generate: async (r) => {
      seen.push(r);
      const next = replies.shift()!;
      if (next instanceof Error) throw next;
      return { text: next, usage };
    },
  };
  return { provider, seen };
}
beforeEach(() => { uses.length = 0; });
afterEach(() => { vi.unstubAllGlobals(); vi.unstubAllEnvs(); });

describe("gateway", () => {
  it("hides keys before anything is sent", async () => {
    const { provider, seen } = fake("ok");
    await generateText(ask("my key is sk-ant-abcdefghijklmnop"), onUsage, undefined, provider);
    expect(JSON.stringify(seen)).not.toContain("abcdefghijklmnop");
  });
  it("uses the next model when one is busy, but not when the setup is wrong", async () => {
    const busy = fake(new AiError("busy", "b"), "ok");
    expect(await generateText(ask(), onUsage, undefined, busy.provider)).toBe("ok");
    expect(busy.seen.map((r) => r.model)).toEqual(["one", "two"]);
    const wrong = fake(new AiError("setup", "no key"), "ok");
    await expect(generateText(ask(), onUsage, undefined, wrong.provider)).rejects.toThrow("no key");
    expect(wrong.seen).toHaveLength(1);
  });
  it("gives a badly shaped answer one chance and counts both", async () => {
    const schema = z.object({ n: z.number() });
    const good = fake("not json", '{"n":1}');
    expect(await generateJson(schema, ask(), onUsage, good.provider)).toEqual({ n: 1 });
    expect(uses).toHaveLength(2);
    await expect(generateJson(schema, ask(), onUsage, fake("{}", '{"n":"x"}').provider)).rejects.toThrow("could not use");
  });
});

describe("Gemini", () => {
  const answer = (body: unknown, status = 200) => vi.fn<(url: string, init: RequestInit) => Promise<Response>>(async () => new Response(JSON.stringify(body), { status }));
  beforeEach(() => { vi.stubEnv("GEMINI_API_KEY", "test-key-123"); vi.stubEnv("AI_PROVIDER", "gemini"); });

  it("sends the key only in the header, and reads text and usage", async () => {
    const fetch = answer({ candidates: [{ finishReason: "STOP", content: { parts: [{ text: "secret thoughts", thought: true }, { text: "Hello" }] } }], usageMetadata: { promptTokenCount: 5, candidatesTokenCount: 2, thoughtsTokenCount: 3 } });
    vi.stubGlobal("fetch", fetch);
    expect(await generateText(ask(), onUsage)).toBe("Hello");
    const [url, init] = fetch.mock.calls[0]!;
    expect(url + String(init.body)).not.toContain("test-key-123");
    expect(uses[0]).toMatchObject({ provider: "gemini", inputTokens: 5, outputTokens: 5, costMicros: 0 });
  });
  it.each([[429, "limit"], [503, "busy"], [400, "did not accept"]])("explains status %i without repeating the service's text", async (status, words) => {
    vi.spyOn(console, "error").mockImplementation(() => {});
    vi.stubGlobal("fetch", answer({ error: { message: "test-key-123 leaked" } }, status));
    const error = await generateText(ask(), onUsage).catch((e: Error) => e.message);
    expect(error).toContain(words);
    expect(error).not.toContain("leaked");
  });
  it("does not pass on an answer that was cut off", async () => {
    vi.stubGlobal("fetch", answer({ candidates: [{ finishReason: "MAX_TOKENS", content: { parts: [{ text: "Hel" }] } }] }));
    await expect(generateText(ask(), onUsage)).rejects.toThrow("could not finish");
  });
  it("tells a live run whether trying again can help", async () => {
    const access = { workspaceId: "w", runId: "r", db: async <T,>(run: (tx: never) => Promise<T>) => run((async () => [{ n: 0 }]) as never) };
    const step = () => liveServices({}, 5000, access).context.ai({ prompt: "hi" });
    vi.stubGlobal("fetch", answer({}, 503));
    await expect(step()).rejects.toMatchObject({ retryable: "safe" });
    vi.stubEnv("GEMINI_API_KEY", "");
    await expect(step()).rejects.toMatchObject({ retryable: false });
  });
});
