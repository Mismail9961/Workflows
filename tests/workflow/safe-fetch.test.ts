import { createServer, type Server } from "node:http";
import type { AddressInfo } from "node:net";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { isPublicAddress } from "@/lib/net/addresses";
import { hostAllowed, safeFetch } from "@/lib/net/safe-fetch";

let server: Server;
let hits = 0;
let base = "";
beforeAll(async () => {
  server = createServer((request, response) => {
    hits++;
    const to = (location: string) => response.writeHead(302, { location }).end();
    if (request.url === "/json") return response.writeHead(200, { "content-type": "application/json" }).end('{"a":1}');
    if (request.url === "/headers") return response.end(JSON.stringify(request.headers));
    if (request.url === "/big") return response.end("x".repeat(5000));
    if (request.url === "/slow") return;
    if (request.url === "/loop") return to("/loop");
    if (request.url === "/same") return to("/headers");
    if (request.url === "/other") return to(`http://localhost:${(server.address() as AddressInfo).port}/headers`);
    if (request.url === "/metadata") return to("http://169.254.169.254/latest/meta-data/");
    if (request.url === "/file") return to("file:///etc/passwd");
    response.end("ok");
  });
  await new Promise<void>((done) => server.listen(0, "127.0.0.1", done));
  base = `http://127.0.0.1:${(server.address() as AddressInfo).port}`;
});
afterAll(() => { server.closeAllConnections(); server.close(); });

// Lets tests reach this machine, but nothing else private.
const local = { isAllowedAddress: (a: string) => a === "127.0.0.1" || a === "::1" || isPublicAddress(a) };
const get = (path: string, options = {}) => safeFetch({ method: "GET", url: base + path, headers: { Authorization: "secret" } }, { ...local, ...options });

describe("addresses", () => {
  it.each(["127.0.0.1", "10.1.2.3", "172.16.0.1", "172.31.255.255", "192.168.1.1", "169.254.169.254", "100.64.0.1", "0.0.0.0", "224.0.0.1", "255.255.255.255",
    "::1", "::", "fd00:ec2::254", "fe80::1", "::ffff:127.0.0.1", "::ffff:8.8.8.8", "64:ff9b::a00:1", "2002:7f00:1::", "2001:db8::1", "ff02::1", "nonsense"])("blocks %s", (a) => {
    expect(isPublicAddress(a)).toBe(false);
  });
  it.each(["8.8.8.8", "172.32.0.1", "100.128.0.1", "2606:4700:4700::1111", "2a00:1450:4009:81f::200e"])("allows %s", (a) => expect(isPublicAddress(a)).toBe(true));
});

describe("web requests", () => {
  // Some are other ways to write 127.0.0.1; "localhost" goes through the name lookup.
  it.each(["127.0.0.1", "localhost", "2130706433", "0x7f.1", "0177.0.0.1", "[::1]", "[::ffff:127.0.0.1]", "127.0.0.1.", "localhost."])("never reaches this machine through %s", async (host) => {
    const before = hits;
    const port = new URL(base).port;
    await expect(safeFetch({ method: "GET", url: `http://${host}:${port}/json` })).rejects.toThrow();
    expect(hits).toBe(before);
  });

  it("reads JSON", async () => expect(await get("/json")).toEqual({ status: 200, body: { a: 1 } }));

  it("checks every redirect", async () => {
    await expect(get("/metadata")).rejects.toThrow("private or not allowed");
    await expect(get("/file")).rejects.toThrow("private or not allowed");
    await expect(get("/loop")).rejects.toThrow("too many times");
  });

  it("does not pass login headers to another site", async () => {
    expect((await get("/same")).body).toContain("secret");
    expect((await get("/other")).body).not.toContain("secret");
  });

  it("limits size and time", async () => {
    await expect(get("/big", { maxBytes: 100 })).rejects.toThrow("too large");
    await expect(get("/slow", { timeoutMs: 100 })).rejects.toThrow("too long");
  });

  it("supports a list of allowed hosts", async () => {
    await expect(get("/json", { allowedHosts: ["api.example.com"] })).rejects.toThrow("not allowed");
    expect(hostAllowed("a.example.com", ["*.example.com"])).toBe(true);
    for (const host of ["evilexample.com", "example.com.evil.com", "example.com"]) expect(hostAllowed(host, ["*.example.com"])).toBe(false);
  });
});
