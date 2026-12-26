import { z } from "zod";
import { defineNode } from "../node";
import { lookup, render } from "../template";
import { checkStatus, connectionId, required } from "./shared";

/** People paste the sheet's web address; only its id is kept. */
const spreadsheetId = required("Paste the link to your sheet.", 500)
  .transform((v) => /\/spreadsheets\/d\/([\w-]+)/.exec(v)?.[1] ?? v)
  .refine((v) => /^[\w-]{10,}$/.test(v), "That does not look like a Google Sheets link.");

export const sheetsAppendRow = defineNode({
  type: "sheets.append_row", version: 1, name: "Add a sheet row", category: "Apps",
  description: "Adds a row to Google Sheets.",
  connector: "google",
  schema: z.strictObject({
    connectionId,
    spreadsheetId,
    sheet: required("Enter the tab name, such as Sheet1.", 100),
    values: z.array(z.string().max(10_000), "Add at least one column.").min(1, "Add at least one column.").max(50, "Use at most 50 columns."),
  }),
  fields: [
    { key: "connectionId", kind: "connection", connector: "google", label: "Google account" },
    { key: "spreadsheetId", kind: "text", label: "Sheet link", placeholder: "https://docs.google.com/spreadsheets/d/…" },
    { key: "sheet", kind: "text", label: "Tab name", placeholder: "Sheet1" },
    { key: "values", kind: "list", label: "Columns", hint: "One value per column, from left to right." },
  ],
  defaults: { connectionId: "", spreadsheetId: "", sheet: "Sheet1", values: [""] },
  sideEffect: (c) => `Adds a real row to the tab “${typeof c.sheet === "string" ? c.sheet : ""}”.`,
  fixture: { config: { connectionId: "sample", spreadsheetId: "https://docs.google.com/spreadsheets/d/sample-sheet-id/edit", sheet: "Leads", values: ["{{name}}", "{{email}}"] }, data: { name: "Sam", email: "sam@example.com" } },
  mock: () => ({ updatedRange: "Sheet1!A2:B2" }),
  async execute(config, { data, http, authHeaders }) {
    const range = encodeURIComponent(`'${config.sheet.replaceAll("'", "''")}'!A1`);
    // RAW stores text as text, so incoming data cannot add formulas.
    const reply = await http({
      method: "POST",
      url: `https://sheets.googleapis.com/v4/spreadsheets/${config.spreadsheetId}/values/${range}:append?valueInputOption=RAW&insertDataOption=INSERT_ROWS`,
      headers: { "Content-Type": "application/json", ...(await authHeaders(config.connectionId)) },
      body: JSON.stringify({ values: [config.values.map((v) => render(v, data))] }),
    });
    checkStatus("Google Sheets", reply);
    return { kind: "done", output: { updatedRange: lookup({ body: reply.body }, "body.updates.updatedRange") ?? null } };
  },
});
