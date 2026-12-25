import { z } from "zod";
import { defineNode } from "../node";
import { render } from "../template";
import { fieldName, required } from "./shared";

export const aiModel = defineNode({
  type: "ai.model", version: 1, name: "Ask AI", category: "AI",
  description: "Sends text to an AI model.",
  schema: z.strictObject({
    prompt: required("Enter what the AI should do.", 20_000),
    saveAs: fieldName.default("answer"),
  }),
  fields: [
    { key: "prompt", kind: "textarea", label: "What should the AI do?", placeholder: "Summarise this message in one sentence: {{message}}" },
    { key: "saveAs", kind: "text", label: "Save the answer as", hint: "Later steps can use it by this name, such as {{answer}}." },
  ],
  defaults: { prompt: "", saveAs: "answer" },
  sideEffect: () => "Sends the text to an AI service and uses your AI allowance.",
  fixture: { config: { prompt: "Summarise: {{message}}", saveAs: "summary" }, data: { message: "Where is my order?" } },
  mock: (config) => ({ [config.saveAs]: "Sample answer from the AI." }),
  async execute(config, { data, ai }) {
    return { kind: "done", output: { [config.saveAs]: await ai({ prompt: render(config.prompt, data) }) } };
  },
});
