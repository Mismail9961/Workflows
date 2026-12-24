import type { Metadata } from "next";
import Link from "next/link";
import { AcceptInvite, LogOutButton } from "@/components/auth/accept-invite";
import { AuthHeading } from "@/components/auth/auth-heading";
import { Button } from "@/components/ui/button";
import { getUser } from "@/lib/auth/session";
import { previewInvitation } from "@/lib/team/invitations";

export const metadata: Metadata = { title: "Invitation", referrer: "no-referrer" };

export default async function InvitationPage({ params }: { params: Promise<{ token: string }> }) {
  const { token } = await params;
  const [invitation, user] = [await previewInvitation(token), await getUser()];
  if (!invitation) {
    return (
      <>
        <AuthHeading title="This invitation no longer works" description="It has expired, was cancelled or was already used. Ask your teammate to send a new one." />
        <Button asChild variant="outline" className="w-full"><Link href={user ? "/dashboard" : "/login"}>{user ? "Go to dashboard" : "Log in"}</Link></Button>
      </>
    );
  }
  const heading = <AuthHeading title={`Join ${invitation.workspaceName}`} description={`You are invited as ${invitation.roleName}, using ${invitation.email}.`} />;
  if (!user) {
    const next = `?next=/invite/${encodeURIComponent(token)}`;
    return (
      <>
        {heading}
        <div className="space-y-3">
          <Button asChild className="w-full"><Link href={`/signup${next}`}>Create an account</Link></Button>
          <Button asChild variant="outline" className="w-full"><Link href={`/login${next}`}>I already have an account</Link></Button>
        </div>
      </>
    );
  }
  if (user.email.toLowerCase() !== invitation.email.toLowerCase()) {
    return <>{heading}<p className="text-sm">You are logged in as {user.email}. Log out, then open the link again with {invitation.email}.</p><LogOutButton /></>;
  }
  return <>{heading}<AcceptInvite token={token} workspace={invitation.workspaceName} /></>;
}
