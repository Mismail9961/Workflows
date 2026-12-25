export const HIDDEN = "••••••••";
const SECRET_NAME = /pass(word|wd|phrase|code)|secret|token|api[-_]?key|private[-_]?key|authorization|cookie|credential|(^|[-_])(cvv|cvc|ssn|pin)($|[-_])|card[-_]?number/i;
const PATTERNS: [RegExp, string][] = [
  [/\b(Bearer|Basic)\s+[\w.~+/=-]{8,}/gi, `$1 ${HIDDEN}`],
  [/\beyJ[\w-]{5,}\.[\w-]{5,}\.[\w-]*/g, HIDDEN], // JWT
  [/\b(sk|pk|rk)[-_][\w-]{12,}/g, HIDDEN],
  [/\b(xox[a-z]-[\w-]{8,}|gh[a-z]_\w{16,}|github_pat_\w{16,}|AKIA[A-Z\d]{16}|AIza[\w-]{30,}|ya29\.[\w-]{10,})/g, HIDDEN],
  [/-----BEGIN [A-Z ]*PRIVATE KEY-----[\s\S]*?(-----END [A-Z ]*PRIVATE KEY-----|$)/g, HIDDEN],
  [/(https?:\/\/)[^\s/@:]+:[^\s/@]+@/gi, `$1${HIDDEN}@`],
  [/([?&][^=&\s]*(?:token|key|secret|password|signature)[^=&\s]*=)[^&\s"']+/gi, `$1${HIDDEN}`],
];

/** Hides anything that looks like a password or key. Use it on all text that people or logs will see. */
export const redactText = (text: string) => PATTERNS.reduce((t, [pattern, by]) => t.replace(pattern, by), text);

/** The same for data, where the name of a field also gives a secret away. */
export function redact(value: unknown): unknown {
  if (typeof value === "string") return redactText(value);
  if (Array.isArray(value)) return value.map(redact);
  if (typeof value !== "object" || value === null) return value;
  return Object.fromEntries(Object.entries(value).map(([key, v]) =>
    [key, SECRET_NAME.test(key) && v !== null && v !== "" && typeof v !== "object" ? HIDDEN : redact(v)]));
}

/** Removes one known secret from data, wherever it appears. */
export function hideValue(value: unknown, secret: string): unknown {
  if (typeof value === "string") return value.replaceAll(secret, HIDDEN);
  if (Array.isArray(value)) return value.map((v) => hideValue(v, secret));
  if (typeof value !== "object" || value === null) return value;
  return Object.fromEntries(Object.entries(value).map(([k, v]) => [k.replaceAll(secret, HIDDEN), hideValue(v, secret)]));
}

const PREVIEW = 4000;

/** Redacted and shortened, for showing on a page. */
export function preview(value: unknown): string {
  const text = JSON.stringify(redact(value), null, 2) ?? "";
  return text.length > PREVIEW ? `${text.slice(0, PREVIEW)}\n… shortened` : text;
}

/** Postgres cannot store the zero character or half an emoji inside JSON. */
export function storable<T>(value: T): T {
  const clean = (v: unknown): unknown => {
    if (typeof v === "string") return v.replaceAll("\0", "").toWellFormed();
    if (Array.isArray(v)) return v.map(clean);
    if (typeof v !== "object" || v === null) return v;
    return Object.fromEntries(Object.entries(v).map(([k, x]) => [clean(k), clean(x)]));
  };
  return clean(JSON.parse(JSON.stringify(value ?? null))) as T;
}
