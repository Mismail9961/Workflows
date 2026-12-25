import { acceptWebhook } from "@/lib/publishing/webhook";

/** Other apps send data here. They cannot sign in: acceptWebhook() checks the secret in the address instead of a role. */
export async function POST(request: Request, { params }: { params: Promise<{ token: string }> }) {
  const { status, body } = await acceptWebhook((await params).token, request);
  return Response.json(body, { status, headers: { "Cache-Control": "no-store", ...(status === 429 && { "Retry-After": "60" }) } });
}
