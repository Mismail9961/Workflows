import { randomBytes } from "node:crypto";
import { beforeEach, describe, expect, it } from "vitest";
import { keySchema } from "@/lib/connections/api-key";
import { decrypt, encrypt } from "@/lib/security/encrypt";
import { hideValue } from "@/lib/security/redact";

beforeEach(() => { process.env.SECRETS_KEY = randomBytes(32).toString("base64"); });

describe("encryption", () => {
  it("opens what it sealed, and never seals the same way twice", () => {
    const [one, two] = [encrypt("s3cret ✓", "a"), encrypt("s3cret ✓", "a")];
    expect(decrypt(one, "a")).toBe("s3cret ✓");
    expect(one.ciphertext.equals(two.ciphertext)).toBe(false);
    expect(one.iv).toHaveLength(12);
    expect(one.authTag).toHaveLength(16);
  });
  it("refuses another owner, another key and changed data", () => {
    const sealed = encrypt("secret", "a");
    expect(() => decrypt(sealed, "b")).toThrow();
    const changed = Buffer.from(sealed.ciphertext);
    changed[0]! ^= 1;
    expect(() => decrypt({ ...sealed, ciphertext: changed }, "a")).toThrow();
    process.env.SECRETS_KEY = randomBytes(32).toString("base64");
    expect(() => decrypt(sealed, "a")).toThrow();
  });
  it.each(["", "short", randomBytes(16).toString("base64")])("refuses the key %j", (key) => {
    process.env.SECRETS_KEY = key;
    expect(() => encrypt("x", "a")).toThrow("SECRETS_KEY");
  });
});

describe("API key form", () => {
  const input = { name: "Shop", url: "https://api.example.com/me", key: "k-123", header: "" };
  it("uses the usual header unless another is named", () => {
    expect(keySchema.parse(input).settings).toEqual({ url: input.url, host: "api.example.com", header: "Authorization", prefix: "Bearer " });
    expect(keySchema.parse({ ...input, header: "X-API-Key" }).settings).toMatchObject({ header: "X-API-Key", prefix: "" });
  });
  it.each([{ url: "http://api.example.com" }, { url: "https://a:b@api.example.com" }, { url: "https://api.example.com/?key=1" }, { url: "nope" },
    { key: "" }, { key: "a\r\nX-Evil: 1" }, { header: "Host" }, { header: "Bad Header" }, { name: " " }])("refuses %j", (change) => {
    expect(keySchema.safeParse({ ...input, ...change }).success).toBe(false);
  });
});

it("hides a known secret anywhere in a reply", () => {
  expect(JSON.stringify(hideValue({ a: ["x k-123 y"], "k-123": { b: "k-123" }, n: 1 }, "k-123"))).not.toContain("k-123");
});
