"use client";

import { useState } from "react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardTitle } from "@/components/ui/card";
import { Modal, ModalClose, ModalContent } from "@/components/ui/modal";
import { useToast } from "@/components/ui/toast";
import { CONNECTIONS } from "./sample-data";

/** TODO(step 8): real test, reconnect and revoke. Revoking stops every automation that uses it. */
export function ConnectionDetail({ id }: { id: string }) {
  const conn = CONNECTIONS.find((c) => c.id === id)!;
  const toast = useToast();
  const [testing, setTesting] = useState(false);
  const [revoke, setRevoke] = useState(false);
  const broken = conn.status === "needs-reconnect";
  return (
    <div className="max-w-2xl space-y-6">
      <Card className="space-y-4">
        <div className="flex flex-wrap items-center gap-3"><CardTitle>{conn.account ?? "Not linked"}</CardTitle>{broken ? <Badge status="danger">Needs reconnecting</Badge> : <Badge status="success">Connected</Badge>}</div>
        {broken && <p role="alert" className="text-sm text-danger">Permission expired. Automations that use {conn.name} will fail until you reconnect.</p>}
        <div className="flex flex-col gap-2 sm:flex-row">
          <Button variant="outline" loading={testing} onClick={() => { setTesting(true); setTimeout(() => { setTesting(false); toast({ title: broken ? "Test failed" : "Test passed", status: broken ? "danger" : "success" }); }, 700); }}>Test connection</Button>
          <Button variant={broken ? "primary" : "outline"}>Reconnect</Button>
          <Button variant="ghost" onClick={() => setRevoke(true)}>Revoke access</Button>
        </div>
      </Card>
      <Card className="space-y-3"><CardTitle>Used by</CardTitle>{conn.usedBy.length ? <ul className="list-disc pl-5 text-sm">{conn.usedBy.map((u) => <li key={u}>{u}</li>)}</ul> : <p className="text-sm text-muted-foreground">No automations use this yet.</p>}</Card>
      <Modal open={revoke} onOpenChange={setRevoke}>
        <ModalContent title={`Revoke ${conn.name}?`} description={conn.usedBy.length ? `These will stop working: ${conn.usedBy.join(", ")}.` : "Nothing uses it right now."}
          footer={<><ModalClose asChild><Button variant="outline">Keep connected</Button></ModalClose><ModalClose asChild><Button variant="danger" onClick={() => toast({ title: "Access revoked", status: "warning" })}>Revoke</Button></ModalClose></>}><span className="sr-only">This cannot be undone.</span></ModalContent>
      </Modal>
    </div>
  );
}
