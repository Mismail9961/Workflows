import { z } from "zod";
import { StepError, type HttpResponse } from "../node";

export const required = (message: string, max = 10_000) =>
  z.string(message).trim().min(1, message).max(max, `Use at most ${max} characters.`);
export const connectionId = required("Choose an account.", 100);
/** A name that later steps can use as {{name}}. "steps" is taken. */
export const fieldName = z.string().regex(/^[A-Za-z_]\w{0,63}$/, "Use letters, numbers and _ only, such as order_total.")
  .refine((name) => !["steps", "__proto__"].includes(name), "That name is reserved. Choose another.");

/** Turns an unsuccessful reply into an error people can act on. Never includes the reply itself: it may hold private data. */
export function checkStatus(app: string, { status }: HttpResponse) {
  if (status >= 200 && status < 300) return;
  if (status === 401 || status === 403) throw new StepError(`${app} refused access. Reconnect the account or check its permissions.`);
  if (status === 404) throw new StepError(`${app} could not find that. Check the settings of this step.`);
  if (status === 429) throw new StepError(`${app} is receiving too many requests.`, "safe");
  throw new StepError(`${app} answered with an error (${status}).`, status >= 500);
}
