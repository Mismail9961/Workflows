import { z } from "zod";
import { defineNode } from "../node";
import { render, renderJson } from "../template";
import { checkStatus } from "./shared";

const METHODS = ["GET", "POST", "PUT", "PATCH", "DELETE"] as const;
const SECRET_HEADER = /^(authorization|proxy-authorization|cookie)$|api[-_]?key|token|secret|password/i;
/** Set by the platform. Changing them could confuse servers about where a request ends or goes. */
const MANAGED_HEADER = /^(host|content-length|transfer-encoding|connection|upgrade|te|trailer|expect)$/i;

/** The host is fixed when the step is set up, so incoming data cannot send requests somewhere else. */
function isWebAddress(value: string) {
  const host = /^https?:\/\/([^/?#]+)/i.exec(value)?.[1];
  return !!host && !/[{}@\s]/.test(host) && URL.canParse(value);
}

const isJson = (value: string) => {
  try {
    JSON.parse(value);
    return true;
  } catch {
    return false;
  }
};

export const httpRequest = defineNode({
  type: "http.request", version: 1, name: "HTTP request", category: "Apps",
  description: "Calls any web address.",
  connector: "http",
  schema: z.strictObject({
    method: z.enum(METHODS, "Choose a method."),
    url: z.string("Enter a web address.").trim().max(2000).refine(isWebAddress, "Enter a full web address, such as https://api.example.com/orders. The part before the first / cannot use {{ }}."),
    headers: z.record(z.string().regex(/^[\w-]+$/, "Header names use letters, numbers and dashes."), z.string().max(2000)).default({})
      .refine((h) => !Object.keys(h).some((name) => SECRET_HEADER.test(name)), "Do not put passwords or keys here. Choose an account instead.")
      .refine((h) => !Object.keys(h).some((name) => MANAGED_HEADER.test(name)), "Host, Content-Length and similar headers are set for you."),
    body: z.string().max(50_000).default("").refine((v) => !v.trim() || isJson(v), "This is not valid JSON. Put {{ }} inside quotes."),
    connectionId: z.string().max(100).default(""),
  }).refine((c) => c.method !== "GET" || !c.body.trim(), { path: ["body"], error: "GET requests cannot send data. Choose POST or clear this." }),
  fields: [
    { key: "method", kind: "select", label: "Method", options: METHODS.map((m) => ({ value: m, label: m })) },
    { key: "url", kind: "text", label: "Web address", placeholder: "https://api.example.com/orders" },
    { key: "connectionId", kind: "connection", connector: "http", label: "Account", optional: true, hint: "For services that need a key." },
    { key: "headers", kind: "pairs", label: "Headers", optional: true },
    { key: "body", kind: "textarea", label: "Data to send", optional: true, placeholder: '{ "email": "{{email}}" }', hint: "JSON. Put {{ }} inside quotes." },
  ],
  defaults: { method: "GET", url: "", headers: {}, body: "", connectionId: "" },
  sideEffect: (c) => (c.method === "GET" ? null : `Sends a real ${toMethod(c.method)} request to ${typeof c.url === "string" && c.url ? c.url : "the web address"}.`),
  fixture: { config: { method: "POST", url: "https://api.example.com/orders/{{id}}", body: '{"email":"{{email}}"}' }, data: { id: 42, email: "sam@example.com" } },
  mock: () => ({ status: 200, body: { ok: true, note: "Sample reply" } }),
  async execute(config, { data, http, authHeaders }) {
    const headers: Record<string, string> = {};
    for (const [name, value] of Object.entries(config.headers)) headers[name] = render(value, data).replace(/[\r\n]+/g, " ");
    const body = config.body.trim() ? JSON.stringify(renderJson(JSON.parse(config.body), data)) : undefined;
    if (body) headers["Content-Type"] = "application/json";
    if (config.connectionId) Object.assign(headers, await authHeaders(config.connectionId));
    const reply = await http({ method: config.method, url: render(config.url, data, { escape: encodeURIComponent }), headers, body });
    checkStatus("The web service", reply);
    return { kind: "done", output: { status: reply.status, body: reply.body } };
  },
});

function toMethod(value: unknown) {
  return METHODS.find((m) => m === value) ?? "web";
}
