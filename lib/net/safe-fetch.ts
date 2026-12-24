import { lookup as dnsLookup } from "node:dns";
import http from "node:http";
import https from "node:https";
import { isIP, type LookupFunction } from "node:net";
import { StepError, type HttpRequest, type HttpResponse } from "../workflow/node";
import { isPublicAddress } from "./addresses";

type Options = {
  /** When set, only these hosts may be called. "*.example.com" covers its subdomains. */
  allowedHosts?: string[];
  timeoutMs?: number;
  maxBytes?: number;
  /** Replaced only in tests, which call a server on this machine. */
  isAllowedAddress?: (address: string) => boolean;
};

const BLOCKED = "That web address is private or not allowed.";
const MAX_REDIRECTS = 3;

export function hostAllowed(host: string, allowed: string[] | undefined): boolean {
  if (!allowed) return true;
  return allowed.some((rule) => (rule.startsWith("*.") ? host.endsWith(rule.slice(1).toLowerCase()) : host === rule.toLowerCase()));
}

/**
 * Calls a web address chosen by a user. The address is checked at the moment of connecting, not before,
 * so a name that changes its answer in between (DNS rebinding) cannot reach a private address.
 */
export async function safeFetch(request: HttpRequest, options: Options = {}): Promise<HttpResponse> {
  const signal = AbortSignal.timeout(options.timeoutMs ?? 30_000);
  let current = request;
  for (let hop = 0; hop <= MAX_REDIRECTS; hop++) {
    const reply = await send(current, options, signal);
    const redirect = reply.status >= 300 && reply.status < 400 && reply.location;
    if (!redirect || current.method !== "GET") return { status: reply.status, body: reply.body };
    if (!URL.canParse(redirect, current.url)) throw new StepError("The web service sent an invalid redirect.");
    const next = new URL(redirect, current.url);
    // Another site must never receive the login headers.
    const sameSite = next.origin === new URL(current.url).origin;
    current = { method: "GET", url: next.toString(), headers: sameSite ? current.headers : {} };
  }
  throw new StepError("The web address redirects too many times.");
}

type Reply = HttpResponse & { location?: string };

function send(request: HttpRequest, options: Options, signal: AbortSignal): Promise<Reply> {
  const url = new URL(request.url);
  const host = url.hostname.replace(/^\[|\]$/g, "").replace(/\.$/, "").toLowerCase();
  const allowed = options.isAllowedAddress ?? isPublicAddress;
  if (!["http:", "https:"].includes(url.protocol) || url.username || url.password) throw new StepError(BLOCKED);
  if (!hostAllowed(host, options.allowedHosts)) throw new StepError(BLOCKED);
  if (isIP(host) && !allowed(host)) throw new StepError(BLOCKED); // no name lookup happens for these

  const lookup: LookupFunction = (name, lookupOptions, callback) => {
    dnsLookup(name, { ...lookupOptions, all: true }, (error, found) => {
      if (error) return callback(error, "", 0);
      if (!found.length || found.some((a) => !allowed(a.address))) return callback(new StepError(BLOCKED), "", 0);
      if (lookupOptions.all) return callback(null, found);
      callback(null, found[0]!.address, found[0]!.family);
    });
  };

  return new Promise((resolve, reject) => {
    const fail = (error: Error) => {
      if (error instanceof StepError) return reject(error);
      reject(new StepError(signal.aborted ? "The web service took too long to answer." : "Could not reach the web service.", true));
    };
    const client = url.protocol === "https:" ? https : http;
    const headers = { "User-Agent": "Automate", ...request.headers, "Accept-Encoding": "identity" };
    const outgoing = client.request(url, { method: request.method, headers, lookup, signal, agent: false }, (incoming) => {
      const chunks: Buffer[] = [];
      let size = 0;
      incoming.on("data", (chunk: Buffer) => {
        size += chunk.length;
        if (size > (options.maxBytes ?? 5_000_000)) incoming.destroy(new StepError("The reply is too large."));
        else chunks.push(chunk);
      });
      incoming.on("error", fail);
      incoming.on("end", () => resolve({
        status: incoming.statusCode ?? 0, location: incoming.headers.location,
        body: parseBody(Buffer.concat(chunks).toString("utf8"), incoming.headers["content-type"]),
      }));
    });
    outgoing.on("error", fail);
    outgoing.end(request.body);
  });
}

function parseBody(text: string, contentType = ""): unknown {
  if (!/[/+]json\b/i.test(contentType)) return text;
  try {
    return JSON.parse(text);
  } catch {
    return text;
  }
}
