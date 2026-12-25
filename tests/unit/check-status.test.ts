import { describe, expect, it } from "vitest";
import { checkStatus } from "@/lib/workflow/nodes/shared";

describe("checkStatus", () => {
  const off = { error: { status: "PERMISSION_DENIED", message: "private 12345", details: [{ reason: "SERVICE_DISABLED" }] } };
  it("says when a Google API is switched off, without repeating the reply", () => {
    expect(() => checkStatus("Gmail", { status: 403, body: off })).toThrow(/^The Gmail API is switched off\. Turn it on in Google Cloud, wait a few minutes and try again\.$/);
  });
  it("asks to reconnect for any other refusal, whatever the reply looks like", () => {
    for (const body of [null, undefined, "", "no", [], {}, { error: "no" }, { error: { details: "x" } }, { error: { details: [null, { reason: "OTHER" }] } }])
      expect(() => checkStatus("Gmail", { status: 403, body })).toThrow("Reconnect the account");
    expect(() => checkStatus("Gmail", { status: 401, body: off })).toThrow("Reconnect the account");
  });
  it("accepts success", () => expect(() => checkStatus("Gmail", { status: 200, body: null })).not.toThrow());
});
