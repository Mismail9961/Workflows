import { z } from "zod";
import { defineNode, StepError } from "../node";
import { lookup, render } from "../template";
import { checkStatus, connectionId, required } from "./shared";

/** Stops incoming data from pinging everyone with <!channel> or hiding links. */
const escapeSlack = (text: string) => text.replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;");

const PROBLEMS: Record<string, string> = {
  channel_not_found: "Slack could not find that channel. Check its name.",
  not_in_channel: "The app is not in that channel. Invite it in Slack, then try again.",
  is_archived: "That channel is archived.",
};
const RECONNECT = ["invalid_auth", "token_revoked", "token_expired", "account_inactive", "missing_scope"];

export const slackMessage = defineNode({
  type: "slack.message", version: 1, name: "Slack message", category: "Apps",
  description: "Posts a message to Slack.",
  connector: "slack",
  schema: z.strictObject({
    connectionId,
    channel: required("Enter a channel, such as #sales.", 200),
    text: required("Enter the message.", 10_000),
  }),
  fields: [
    { key: "connectionId", kind: "connection", connector: "slack", label: "Slack account" },
    { key: "channel", kind: "text", label: "Channel", placeholder: "#sales" },
    { key: "text", kind: "textarea", label: "Message", placeholder: "New order from {{name}}" },
  ],
  defaults: { connectionId: "", channel: "", text: "" },
  sideEffect: (c) => `Posts a real message to ${typeof c.channel === "string" && c.channel ? c.channel : "Slack"}.`,
  fixture: { config: { connectionId: "sample", channel: "#sales", text: "New order from {{name}}" }, data: { name: "Sam" } },
  mock: () => ({ messageId: "sample-message" }),
  async execute(config, { data, http, authHeaders }) {
    const reply = await http({
      method: "POST", url: "https://slack.com/api/chat.postMessage",
      headers: { "Content-Type": "application/json; charset=utf-8", ...(await authHeaders(config.connectionId)) },
      body: JSON.stringify({ channel: render(config.channel, data), text: render(config.text, data, { escape: escapeSlack }) }),
    });
    checkStatus("Slack", reply);
    // Slack answers 200 even when it refuses.
    const result = { body: reply.body };
    if (lookup(result, "body.ok") !== true) {
      const code = String(lookup(result, "body.error"));
      if (RECONNECT.includes(code)) throw new StepError("Slack refused access. Reconnect the account.");
      throw new StepError(PROBLEMS[code] ?? "Slack did not accept the message.", code === "ratelimited");
    }
    return { kind: "done", output: { messageId: lookup(result, "body.ts") ?? null } };
  },
});
