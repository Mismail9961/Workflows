import { afterAll, describe, expect, it } from "vitest";
import { admin, lastToken, newEmail, outbox, PASSWORD } from "./helpers";
import * as accounts from "@/lib/auth/accounts";
import { createSession, deviceName, endOtherSessions, listDevices, loadSessionUser } from "@/lib/auth/sessions";
import { db } from "@/lib/db/sql";

afterAll(() => Promise.all([admin.end(), db().end()]));

async function confirmedUser() {
  const email = newEmail();
  await accounts.signUp({ email, name: "Test Person", password: PASSWORD });
  await accounts.confirmEmail(lastToken(email));
  const check = await accounts.checkPassword(email, PASSWORD);
  if (check.status !== "ok") throw new Error("setup failed");
  return { email, id: check.userId };
}

describe("signing up", () => {
  it("needs the email confirmed before the account works", async () => {
    const email = newEmail();
    await accounts.signUp({ email, name: "Ada", password: PASSWORD, next: "/invite/abc" });
    expect(outbox.at(-1)!.text).toContain("https://app.example.com/verify-email?token=");
    expect(outbox.at(-1)!.text).toContain("next=%2Finvite%2Fabc");
    expect((await accounts.checkPassword(email, PASSWORD)).status).toBe("unverified");
    const token = lastToken(email);
    expect(await accounts.confirmEmail(token)).toBe(true);
    expect((await accounts.checkPassword(email, PASSWORD)).status).toBe("ok");
    expect(await accounts.confirmEmail(token)).toBe(false);
  });

  it("does not touch an existing account, and tells only its owner", async () => {
    const user = await confirmedUser();
    await accounts.signUp({ email: user.email.toUpperCase(), name: "Mallory", password: "another password" });
    expect(outbox.at(-1)!.subject).toBe("You already have an account");
    expect((await accounts.checkPassword(user.email, PASSWORD)).status).toBe("ok");
  });

  it("lets the real owner take over an unconfirmed sign-up, and voids the older link", async () => {
    const email = newEmail();
    await accounts.signUp({ email, name: "Mallory", password: "mallory password" });
    const old = lastToken(email);
    await accounts.signUp({ email, name: "Ada", password: PASSWORD });
    expect(await accounts.tokenEmail(old, "verify")).toBeNull();
    expect((await accounts.checkPassword(email, "mallory password")).status).toBe("wrong");
  });
});

describe("passwords", () => {
  it("rejects wrong passwords and unknown emails alike", async () => {
    const user = await confirmedUser();
    expect(await accounts.checkPassword(user.email, "wrong password")).toEqual({ status: "wrong" });
    expect(await accounts.checkPassword(newEmail(), PASSWORD)).toEqual({ status: "wrong" });
  });

  it("resets once, and signs out every device", async () => {
    const user = await confirmedUser();
    const session = await createSession(user.id, "");
    await accounts.requestPasswordReset(user.email);
    const token = lastToken(user.email);
    expect(await accounts.confirmEmail(token)).toBe(false); // wrong kind of link
    expect(await accounts.resetPassword(token, "a new password")).toBe(true);
    expect(await accounts.resetPassword(token, "yet another one")).toBe(false);
    expect(await loadSessionUser(user.id, session)).toBeNull();
    expect((await accounts.checkPassword(user.email, "a new password")).status).toBe("ok");
  });

  it("refuses an expired reset link", async () => {
    const user = await confirmedUser();
    await accounts.requestPasswordReset(user.email);
    await admin`update auth_tokens set expires_at = now() - interval '1 minute' where user_id = ${user.id}`;
    expect(await accounts.resetPassword(lastToken(user.email), "a new password")).toBe(false);
  });

  it("sends nothing for an unknown email", async () => {
    const before = outbox.length;
    await accounts.requestPasswordReset(newEmail());
    expect(outbox).toHaveLength(before);
  });

  it("changes only with the current password, and keeps just this device", async () => {
    const user = await confirmedUser();
    const [here, elsewhere] = [await createSession(user.id, ""), await createSession(user.id, "")];
    const me = { ...user, sessionId: here };
    expect(await accounts.changePassword(me, "wrong password", "a new password")).toBe(false);
    expect(await accounts.changePassword(me, PASSWORD, "a new password")).toBe(true);
    expect(await loadSessionUser(user.id, here)).not.toBeNull();
    expect(await loadSessionUser(user.id, elsewhere)).toBeNull();
  });
});

describe("sessions", () => {
  it("cannot be used by another person, or after signing out elsewhere", async () => {
    const [a, b] = [await confirmedUser(), await confirmedUser()];
    const [one, two] = [await createSession(a.id, "Firefox/1 Linux"), await createSession(a.id, "")];
    expect(await loadSessionUser(b.id, one)).toBeNull();
    const me = (await loadSessionUser(a.id, one))!;
    expect(await listDevices(me)).toHaveLength(2);
    await endOtherSessions(me);
    expect(await loadSessionUser(a.id, two)).toBeNull();
    expect((await listDevices(me)).map((d) => [d.device, d.current])).toEqual([["Firefox on Linux", true]]);
  });

  it("names Edge correctly even though it also says Chrome", () => {
    expect(deviceName("Mozilla/5.0 (Windows NT 10.0) Chrome/120 Safari/537 Edg/120")).toBe("Edge on Windows");
    expect(deviceName("")).toBe("Unknown device");
  });
});

describe("protection", () => {
  it("stops repeated tries for one email without blocking others", async () => {
    const email = newEmail();
    const tries = [];
    for (let i = 0; i < 11; i++) tries.push(await accounts.allowAttempt("login", email, `ip-${email}`));
    expect(tries).toEqual([...Array(10).fill(true), false]);
    expect(await accounts.allowAttempt("login", newEmail(), "another-ip")).toBe(true);
  });

  it.each(["auth_tokens", "auth_attempts"])("the app cannot read %s directly", async (table) => {
    await expect(db()`select * from ${db()(table)}`).rejects.toMatchObject({ code: "42501" });
  });
});
