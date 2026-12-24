import NextAuth, { CredentialsSignin } from "next-auth";
import Credentials from "next-auth/providers/credentials";
import { allowAttempt, checkPassword } from "./accounts";
import { clientIp } from "./request";
import { emailSchema } from "./schemas";
import { createSession } from "./sessions";

export class SignInError extends CredentialsSignin {
  constructor(public code: "wrong" | "unverified" | "too_many") { super(); }
}

// There is no /api/auth route: forms go through server actions, which leaves less to protect.
export const { auth, signIn, signOut } = NextAuth(() => ({
  trustHost: true,
  useSecureCookies: process.env.APP_URL?.startsWith("https://") ?? false,
  session: { strategy: "jwt" as const, maxAge: 30 * 24 * 60 * 60 },
  pages: { signIn: "/login" },
  logger: {
    // Wrong passwords are expected, not server errors.
    error: (error: Error) => { if (!(error instanceof CredentialsSignin)) console.error(error); },
  },
  providers: [
    Credentials({
      credentials: { email: {}, password: {} },
      async authorize(input, request) {
        const email = emailSchema.safeParse(input.email);
        if (!email.success || typeof input.password !== "string" || input.password.length > 200) throw new SignInError("wrong");
        if (!(await allowAttempt("login", email.data, clientIp(request.headers)))) throw new SignInError("too_many");
        const check = await checkPassword(email.data, input.password);
        if (check.status !== "ok") throw new SignInError(check.status);
        const sessionId = await createSession(check.userId, request.headers.get("user-agent") ?? "");
        return { id: check.userId, sessionId };
      },
    }),
  ],
  callbacks: {
    jwt({ token, user }) {
      return user ? { sub: user.id, sessionId: (user as { sessionId?: string }).sessionId } : token;
    },
    session({ session, token }) {
      return { ...session, user: { id: token.sub, sessionId: token.sessionId } };
    },
  },
}));
