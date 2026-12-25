export type AiMessage = { role: "user" | "assistant"; content: string };
export type Usage = { provider: string; model: string; inputTokens: number; outputTokens: number; costMicros: number };
/** "fast" is for chatting, "smart" thinks longer for harder work. */
export type Tier = "fast" | "smart";
export type ProviderRequest = {
  model: string; tier: Tier; system: string; messages: AiMessage[]; maxTokens: number; timeoutMs: number;
  /** A JSON Schema. The answer is then JSON text, which still has to be checked. */
  schema?: Record<string, unknown>;
};
export type ProviderReply = { text: string; usage: Usage };
export interface AiProvider {
  /** Later models are used when earlier ones are too busy. */
  models: Record<Tier, string[]>;
  generate(request: ProviderRequest): Promise<ProviderReply>;
}

/** Safe to show to people. "busy" may work on another model or later; the others will not. */
export class AiError extends Error {
  constructor(readonly kind: "busy" | "setup" | "answer", message: string) { super(message); }
}
