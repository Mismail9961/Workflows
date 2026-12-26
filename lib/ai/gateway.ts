import { z } from "zod";
import { redactText } from "@/lib/security/redact";
import { without } from "@/lib/utils";
import { gemini } from "./providers/gemini";
import { anthropic, openai } from "./providers/stubs";
import { AiError, type AiMessage, type AiProvider, type Tier, type Usage } from "./types";

const PROVIDERS: Record<string, AiProvider> = { gemini, anthropic, openai };

/** A good answer takes 2 to 10 seconds. After this long it is quicker to ask the next model. */
const PATIENCE: Record<Tier, number> = { fast: 15_000, smart: 30_000 };

export type AiRequest = { system: string; messages: AiMessage[]; tier: Tier; maxTokens?: number; timeoutMs?: number };
/** Called for every answer, also the unusable ones, because those count too. */
export type OnUsage = (usage: Usage) => Promise<void>;

/** The only way to reach an AI model. Anything that looks like a password or key is hidden before it leaves. */
export async function generateText(request: AiRequest, onUsage: OnUsage, schema?: Record<string, unknown>, provider = PROVIDERS[process.env.AI_PROVIDER ?? "gemini"]): Promise<string> {
  if (!provider) throw new AiError("setup", "AI_PROVIDER in the .env file must be gemini, anthropic or openai.");
  const deadline = Date.now() + (request.timeoutMs ?? 90_000);
  const messages = request.messages.map((m) => ({ ...m, content: redactText(m.content) }));
  let busy: AiError | undefined;
  for (const model of provider.models[request.tier]) {
    const left = deadline - Date.now();
    if (left < 1000) break;
    try {
      const reply = await provider.generate({ model, tier: request.tier, system: request.system, messages, schema, maxTokens: request.maxTokens ?? 8000, timeoutMs: Math.min(left, PATIENCE[request.tier]) });
      await onUsage(reply.usage);
      return reply.text;
    } catch (error) {
      if (!(error instanceof AiError) || error.kind !== "busy") throw error;
      busy = error;
    }
  }
  throw busy ?? new AiError("busy", "The AI took too long to answer. Try again.");
}

/** An answer in a fixed shape. If the first one does not fit, the AI gets one chance to correct it. */
export async function generateJson<S extends z.ZodType>(schema: S, request: AiRequest, onUsage: OnUsage, provider?: AiProvider): Promise<z.output<S>> {
  const jsonSchema = without(z.toJSONSchema(schema, { io: "input" }), "$schema");
  let messages = request.messages;
  for (let attempt = 0; attempt < 2; attempt++) {
    const text = await generateText({ ...request, messages }, onUsage, jsonSchema, provider);
    const parsed = schema.safeParse(parseJson(text));
    if (parsed.success) return parsed.data;
    const problems = parsed.error.issues.slice(0, 10).map((i) => `${i.path.join(".") || "answer"}: ${i.message}`).join("\n");
    messages = [...request.messages, { role: "assistant", content: text.slice(0, 20_000) }, { role: "user", content: `That answer does not fit the format:\n${problems}\nSend the whole answer again, corrected.` }];
  }
  throw new AiError("answer", "The AI gave an answer we could not use. Try again.");
}

function parseJson(text: string): unknown {
  try {
    return JSON.parse(text);
  } catch {
    return undefined;
  }
}
