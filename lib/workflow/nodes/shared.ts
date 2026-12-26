import { z } from "zod";
import { StepError, type HttpResponse } from "../node";

export const required = (message: string, max = 10_000) =>
  z.string(message).trim().min(1, message).max(max, `Use at most ${max} characters.`);
export const connectionId = required("Choose an account.", 100);
/** A name that later steps can use as {{name}}. "steps" is taken. */
export const fieldName = z.string().regex(/^[A-Za-z_]\w{0,63}$/, "Use letters, numbers and _ only, such as order_total.")
  .refine((name) => !["steps", "__proto__"].includes(name), "That name is reserved. Choose another.");

/** Google's way of saying that the API was never enabled in the project the app signs in with. */
const switchedOff = (body: unknown) => {
  const details = (body as { error?: { details?: unknown } } | null)?.error?.details;
  return Array.isArray(details) && details.some((d) => d?.reason === "SERVICE_DISABLED");
};

/** Turns an unsuccessful reply into an error people can act on. Never includes the reply itself: it may hold private data. */
export function checkStatus(app: string, { status, body }: HttpResponse) {
  if (status >= 200 && status < 300) return;
  if (status === 403 && switchedOff(body)) throw new StepError(`The ${app} API is switched off. Turn it on in Google Cloud, wait a few minutes and try again.`);
  if (status === 401 || status === 403) throw new StepError(`${app} refused access. Reconnect the account or check its permissions.`);
  if (status === 404) throw new StepError(`${app} could not find that. Check the settings of this step.`);
  if (status === 429) throw new StepError(`${app} is receiving too many requests.`, "safe");
  throw new StepError(`${app} answered with an error (${status}).`, status >= 500);
}
