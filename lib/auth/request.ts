/** The last address is the one our own proxy added; earlier ones can be made up by the visitor. */
export function clientIp(headers: Headers): string {
  return headers.get("x-forwarded-for")?.split(",").at(-1)?.trim() || "unknown";
}
