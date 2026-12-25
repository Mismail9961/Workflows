import { z } from "zod";
import { AiError, type AiProvider } from "../types";

const replySchema = z.object({
  candidates: z.array(z.object({
    finishReason: z.string().optional(),
    content: z.object({ parts: z.array(z.object({ text: z.string().optional(), thought: z.boolean().optional() })).optional() }).optional(),
  })).optional(),
  modelVersion: z.string().optional(),
  usageMetadata: z.object({ promptTokenCount: z.number().optional(), candidatesTokenCount: z.number().optional(), thoughtsTokenCount: z.number().optional() }).optional(),
});

/** Gemini refuses schemas with many limits in them. We check the limits ourselves when the answer arrives. */
const UNSUPPORTED = ["minLength", "maxLength", "minItems", "maxItems", "pattern", "propertyNames"];
function simplify(value: unknown): unknown {
  if (Array.isArray(value)) return value.map(simplify);
  if (typeof value !== "object" || value === null) return value;
  return Object.fromEntries(Object.entries(value).filter(([key, v]) => !UNSUPPORTED.includes(key) || typeof v === "object" && key !== "propertyNames").map(([key, v]) => [key, simplify(v)]));
}

/**
 * Google Gemini on the free plan. Pro models are not included in it, and the newest Flash models are often too busy
 * or hang, so steady ones go first. The last name always points to a current model, for when the others are retired.
 */
export const gemini: AiProvider = {
  models: {
    fast: ["gemini-3.1-flash-lite", "gemini-3-flash-preview", "gemini-flash-lite-latest"],
    smart: ["gemini-3-flash-preview", "gemini-3.1-flash-lite", "gemini-flash-lite-latest"],
  },

  async generate({ model, tier, system, messages, maxTokens, timeoutMs, schema }) {
    const key = process.env.GEMINI_API_KEY;
    if (!key) throw new AiError("setup", "AI is not set up. Add GEMINI_API_KEY to the .env file.");
    let response: Response;
    let body: unknown;
    try {
      response = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent`, {
        method: "POST", signal: AbortSignal.timeout(timeoutMs), headers: { "Content-Type": "application/json", "x-goog-api-key": key },
        body: JSON.stringify({
          systemInstruction: { parts: [{ text: system }] },
          contents: messages.map((m) => ({ role: m.role === "assistant" ? "model" : "user", parts: [{ text: m.content }] })),
          generationConfig: { maxOutputTokens: maxTokens, thinkingConfig: { thinkingLevel: tier === "smart" ? "high" : "medium" }, ...(schema ? { responseMimeType: "application/json", responseJsonSchema: simplify(schema) } : {}) },
        }),
      });
      body = await response.json();
    } catch {
      throw new AiError("busy", "The AI took too long to answer. Try again.");
    }
    if (response.status === 429) throw new AiError("busy", "The free AI limit is used up for now. Try again in a minute, or tomorrow if that does not help.");
    if (response.status >= 500 || response.status === 404) throw new AiError("busy", "The AI is very busy right now. Try again in a minute.");
    if (!response.ok) {
      console.error(`Gemini refused a request to ${model} with status ${response.status}.`); // its message can repeat what was sent
      throw new AiError("setup", "The AI service did not accept the request. Check the key in the .env file.");
    }
    const reply = replySchema.safeParse(body).data;
    const candidate = reply?.candidates?.[0];
    const text = (candidate?.content?.parts ?? []).filter((p) => !p.thought).map((p) => p.text ?? "").join("");
    if (!text || (candidate?.finishReason && candidate.finishReason !== "STOP")) throw new AiError("answer", "The AI could not finish its answer. Try again, or say it differently.");
    const used = reply?.usageMetadata;
    return {
      text,
      usage: {
        provider: "gemini", model: reply?.modelVersion ?? model, inputTokens: used?.promptTokenCount ?? 0,
        outputTokens: (used?.candidatesTokenCount ?? 0) + (used?.thoughtsTokenCount ?? 0),
        costMicros: 0, // free plan
      },
    };
  },
};
