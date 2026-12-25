import { AiError, type AiProvider } from "../types";

const notBuilt = (name: string): AiProvider => ({
  models: { fast: ["none"], smart: ["none"] },
  generate: async () => { throw new AiError("setup", `${name} is not available yet. Set AI_PROVIDER to gemini.`); },
});

// TODO: these need a paid key. They fill the same interface as gemini.ts, including prices for costMicros.
export const anthropic = notBuilt("Anthropic");
export const openai = notBuilt("OpenAI");
