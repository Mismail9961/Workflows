import { PermissionError } from "@/lib/auth/member";
import { requirePermission } from "@/lib/auth/session";
import { isOAuthProvider } from "@/lib/connections/providers";
import { finishSignIn } from "@/lib/connections/sign-in";
import { ConnectionError, PROBLEM_COOKIE } from "@/lib/connections/types";
import { StepError } from "@/lib/workflow/node";

const goTo = (path: string) => new Response(null, { status: 303, headers: { Location: new URL(path, process.env.APP_URL).toString(), "Cache-Control": "no-store", "Referrer-Policy": "no-referrer" } });

/** A cookie, not the address, so nobody can make a link that shows their own text on our page. */
function goBack(provider: string, message: string) {
  const response = goTo(`/connections/connect/${provider}`);
  response.headers.append("Set-Cookie", `${PROBLEM_COOKIE}=${encodeURIComponent(message)}; Path=/connections; Max-Age=15; HttpOnly; SameSite=Lax`);
  return response;
}

/** Google and Slack send people back here with a one-time code. */
export async function GET(request: Request, { params }: { params: Promise<{ provider: string }> }) {
  const { provider } = await params;
  if (!isOAuthProvider(provider)) return new Response("Not found", { status: 404 });
  try {
    const member = await requirePermission("secret.connect");
    const id = await finishSignIn(member, provider, new URL(request.url).searchParams);
    return goTo(`/connections/${id}?connected=1`);
  } catch (error) {
    if (error instanceof PermissionError) return goTo("/no-permission");
    const known = error instanceof ConnectionError || error instanceof StepError;
    if (!known) console.error("Connecting an account failed:", error instanceof Error ? error.name : "unknown");
    return goBack(provider, known ? error.message : "Something went wrong. Try again.");
  }
}
