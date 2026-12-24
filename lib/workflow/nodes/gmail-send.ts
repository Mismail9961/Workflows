import { z } from "zod";
import { defineNode, StepError } from "../node";
import { lookup, render } from "../template";
import { checkStatus, connectionId, required } from "./shared";

const EMAIL = /^[^\s@,;<>"]+@[^\s@,;<>"]+\.[^\s@,;<>"]+$/;
const oneLine = (text: string) => text.replace(/[\r\n]+/g, " ").trim();
const base64 = (text: string) => btoa(Array.from(new TextEncoder().encode(text), (b) => String.fromCharCode(b)).join(""));

/** Subject and body are base64 encoded and line breaks removed, so incoming data cannot add headers or recipients. */
export function buildMessage(to: string, subject: string, body: string): string {
  return [
    `To: ${to}`, `Subject: =?UTF-8?B?${base64(oneLine(subject))}?=`, "MIME-Version: 1.0",
    "Content-Type: text/plain; charset=UTF-8", "Content-Transfer-Encoding: base64", "",
    base64(body).replace(/.{76}/g, "$&\r\n"),
  ].join("\r\n");
}

export const gmailSend = defineNode({
  type: "gmail.send", version: 1, name: "Send email", category: "Apps",
  description: "Sends an email with Gmail.",
  connector: "google",
  schema: z.strictObject({
    connectionId,
    to: required("Enter who to send it to.", 500),
    subject: required("Enter a subject.", 500),
    body: required("Enter the message.", 50_000),
  }),
  fields: [
    { key: "connectionId", kind: "connection", connector: "google", label: "Google account" },
    { key: "to", kind: "text", label: "To", placeholder: "{{email}}", hint: "One email address." },
    { key: "subject", kind: "text", label: "Subject" },
    { key: "body", kind: "textarea", label: "Message" },
  ],
  defaults: { connectionId: "", to: "", subject: "", body: "" },
  sideEffect: (c) => `Sends a real email to ${typeof c.to === "string" && c.to ? c.to : "the address above"}.`,
  fixture: { config: { connectionId: "sample", to: "{{email}}", subject: "Hello {{name}}", body: "Thanks for writing." }, data: { name: "Sam", email: "sam@example.com" } },
  mock: () => ({ messageId: "sample-email" }),
  async execute(config, { data, http, authHeaders }) {
    const to = render(config.to, data).trim();
    if (!EMAIL.test(to)) throw new StepError("“To” is not a single email address. Check the data from earlier steps.");
    const raw = base64(buildMessage(to, render(config.subject, data), render(config.body, data)))
      .replaceAll("+", "-").replaceAll("/", "_").replace(/=+$/, "");
    const reply = await http({
      method: "POST", url: "https://gmail.googleapis.com/gmail/v1/users/me/messages/send",
      headers: { "Content-Type": "application/json", ...(await authHeaders(config.connectionId)) }, body: JSON.stringify({ raw }),
    });
    checkStatus("Gmail", reply);
    return { kind: "done", output: { messageId: lookup({ body: reply.body }, "body.id") ?? null } };
  },
});
