import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import type { Data, HttpRequest, HttpResponse, StepContext } from "@/lib/workflow/node";
import { compare } from "@/lib/workflow/nodes/logic-if";
import { findNode, NODE_DEFINITIONS } from "@/lib/workflow/registry";
import { runStep } from "@/lib/workflow/run-step";

const SECRET = { Authorization: "Bearer top-secret" };
function setup(data: Data, reply: HttpResponse = { status: 200, body: { ok: true } }) {
  const sent: HttpRequest[] = [];
  const context: StepContext = {
    data, authHeaders: async () => SECRET, ai: async ({ prompt }) => `AI: ${prompt}`,
    http: async (request) => { sent.push(request); return reply; },
  };
  return { sent, context };
}
const node = (type: string, config: Data) => ({ id: "s", type, typeVersion: 1, position: { x: 0, y: 0 }, config });
const run = (type: string, config: Data, s: ReturnType<typeof setup>) => runStep(node(type, config), "live", s.context);
const problems = (type: string, config: Data) => {
  const result = findNode(type, 1)!.schema.safeParse(config);
  return result.success ? [] : result.error.issues.map((i) => String(i.path[0]));
};

describe("every step", () => {
  const catalog = readFileSync("db/seed/002_catalog.sql", "utf8");

  it("is one of the 13 in the MVP", () => expect(NODE_DEFINITIONS).toHaveLength(13));

  it.each(NODE_DEFINITIONS)("$type matches the stored catalog", (n) => {
    expect(catalog).toContain(`('${n.type}', ${n.version}, '${n.name}', '${n.category}', '${n.description}')`);
  });

  it.each(NODE_DEFINITIONS)("$type has a form control for each setting, and a working example", async (n) => {
    expect(n.fields.map((f) => f.key).sort()).toEqual(Object.keys(n.defaults).sort());
    expect(n.schema.safeParse(n.fixture.config).success).toBe(true);
    const s = setup(n.fixture.data);
    const result = await n.execute(n.fixture.config, s.context);
    if (result.kind === "done" && result.port) expect(n.ports(n.fixture.config).map((p) => p.id)).toContain(result.port);
    expect(JSON.stringify(result)).not.toContain("top-secret");
  });

  it.each(NODE_DEFINITIONS)("$type touches nothing outside in a mock run", async (n) => {
    const s = setup(n.fixture.data);
    const refuse = async () => { throw new Error("outside call"); };
    const result = await runStep(node(n.type, n.fixture.config), "mock", { ...s.context, http: refuse, ai: refuse, authHeaders: refuse });
    expect(result.kind).toBe("done");
  });
});

describe("HTTP request", () => {
  const base = { method: "POST", url: "https://api.example.com/x" };

  it("keeps data inside its place in the address and the JSON", async () => {
    const s = setup({ id: "../admin?x=1", name: '","admin":true,"x":"', n: 5 });
    await run("http.request", { ...base, url: "https://api.example.com/users/{{id}}", body: '{"name":"{{name}}","n":"{{n}}"}' }, s);
    expect(s.sent[0]!.url).toBe("https://api.example.com/users/..%2Fadmin%3Fx%3D1");
    expect(JSON.parse(s.sent[0]!.body!)).toEqual({ name: '","admin":true,"x":"', n: 5 });
  });

  it.each(["https://{{host}}/x", "https://api.{{x}}.com", "https://user:pw@example.com", "ftp://example.com", "example.com", ""])("refuses the address %s", (url) => {
    expect(problems("http.request", { ...base, url })).toContain("url");
  });

  it.each(["Authorization", "X-API-Key", "Cookie", "x-auth-token", "Host", "Content-Length"])("refuses the header %s", (name) => {
    expect(problems("http.request", { ...base, headers: { [name]: "v" } })).toEqual(["headers"]);
  });

  it("refuses broken JSON and data on GET", () => {
    expect(problems("http.request", { ...base, body: "{{x}}" })).toEqual(["body"]);
    expect(problems("http.request", { ...base, method: "GET", body: "{}" })).toEqual(["body"]);
  });

  it("explains failures without repeating the reply, and says when a retry may help", async () => {
    const failing = (status: number) => run("http.request", base, setup({}, { status, body: "private details" }));
    await expect(failing(503)).rejects.toMatchObject({ retryable: true, message: expect.not.stringContaining("private") });
    await expect(failing(401)).rejects.toMatchObject({ retryable: false, message: expect.stringContaining("Reconnect") });
  });
});

describe("Gmail", () => {
  const config = { connectionId: "c", to: "{{to}}", subject: "{{subject}}", body: "Grüße\n{{subject}}" };
  const decode = (text: string) => Buffer.from(text, "base64").toString("utf8");

  it("cannot be tricked into extra headers or recipients", async () => {
    const s = setup({ to: "a@example.com", subject: "Hi\r\nBcc: everyone@example.com" });
    await run("gmail.send", config, s);
    const message = Buffer.from(JSON.parse(s.sent[0]!.body!).raw, "base64url").toString("utf8");
    const [headers, body] = message.split("\r\n\r\n");
    expect(headers).not.toMatch(/^Bcc:/m);
    expect(decode(/=\?UTF-8\?B\?(.*)\?=/.exec(headers!)![1]!)).toBe("Hi Bcc: everyone@example.com");
    expect(decode(body!)).toContain("Grüße");
    for (const to of ["a@example.com, b@example.com", "a@example.com\r\nBcc: b@example.com", ""]) {
      await expect(run("gmail.send", config, setup({ to, subject: "x" }))).rejects.toThrow("single email");
    }
  });
});

describe("Slack", () => {
  const config = { connectionId: "c", channel: "#sales", text: "From {{name}}" };

  it("does not let data ping a whole channel", async () => {
    const s = setup({ name: "<!channel>" });
    await run("slack.message", config, s);
    expect(JSON.parse(s.sent[0]!.body!).text).toBe("From &lt;!channel&gt;");
  });

  it("notices when Slack refuses with a normal status", async () => {
    await expect(run("slack.message", config, setup({ name: "x" }, { status: 200, body: { ok: false, error: "not_in_channel" } }))).rejects.toThrow("Invite it in Slack");
  });
});

describe("Google Sheets", () => {
  it("accepts a pasted link and stores formulas as text", async () => {
    const s = setup({ name: "=IMPORTXML(1)" });
    await run("sheets.append_row", { connectionId: "c", spreadsheetId: "https://docs.google.com/spreadsheets/d/abc123DEF456/edit#gid=0", sheet: "It's", values: ["{{name}}"] }, s);
    expect(s.sent[0]!.url).toContain("/spreadsheets/abc123DEF456/values/'It''s'!A1:append?valueInputOption=RAW");
    expect(JSON.parse(s.sent[0]!.body!)).toEqual({ values: [["=IMPORTXML(1)"]] });
    expect(problems("sheets.append_row", { connectionId: "c", spreadsheetId: "a/b/../c", sheet: "x", values: ["1"] })).toEqual(["spreadsheetId"]);
  });
});

describe("logic", () => {
  it.each([
    ["10", "greater", "9", true], ["abc", "greater", "9", false], ["", "less", "1", false], ["YES", "equals", "yes ", true],
    ["a@b", "contains", "@", true], ["  ", "is_empty", "", true], ["0", "is_not_empty", "", true],
  ] as const)("%s %s %s is %s", (left, operator, right, expected) => expect(compare(left, operator, right)).toBe(expected));

  it("treats missing data as empty in a condition", async () => {
    expect(await run("logic.if", { left: "{{nope}}", operator: "is_empty" }, setup({}))).toMatchObject({ port: "true" });
    expect(problems("logic.if", { left: "{{a}}", operator: "equals" })).toEqual(["right"]);
  });

  it("switch falls back to the last path, and keeps path ids when one is removed", async () => {
    const config = { value: "{{c}}", cases: [{ id: "case-2", value: "Support" }] };
    expect(await run("logic.switch", config, setup({ c: "support" }))).toMatchObject({ port: "case-2" });
    expect(await run("logic.switch", config, setup({ c: "else" }))).toMatchObject({ port: "other" });
    expect(findNode("logic.switch", 1)!.ports({}).map((p) => p.id)).toEqual(["other"]);
  });

  it("limits waiting, and checks schedules", async () => {
    expect(await run("logic.delay", { amount: 2, unit: "hours" }, setup({}))).toEqual({ kind: "wait", seconds: 7200 });
    expect(problems("logic.delay", { amount: 31, unit: "days" })).toEqual(["amount"]);
    expect(problems("trigger.schedule", { cron: "* * * * * *", timezone: "UTC" })).toEqual(["cron"]);
    expect(problems("trigger.schedule", { cron: "0 25 * * *", timezone: "Mars/Base" })).toEqual(["cron", "timezone"]);
  });

  it("change data keeps types and refuses unsafe names", async () => {
    expect(await run("data.transform", { fields: { n: "{{order.total}}", t: "#{{order.total}}" } }, setup({ order: { total: 5 } }))).toMatchObject({ output: { n: 5, t: "#5" } });
    expect(problems("data.transform", { fields: { "a b": "x" } })).toEqual(["fields"]);
    expect(problems("data.transform", { fields: {} })).toEqual(["fields"]);
  });
});
