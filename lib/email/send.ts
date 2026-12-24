export type Email = { to: string; subject: string; text: string };

/** TODO: add a real email service here. "log" prints to the server log, for local development only. */
export async function sendEmail(email: Email): Promise<void> {
  if (process.env.EMAIL_TRANSPORT !== "log") throw new Error("Email is not set up. Set EMAIL_TRANSPORT in .env.");
  console.info(`\n--- Email to ${email.to} ---\n${email.subject}\n\n${email.text}\n---\n`);
}
