"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardTitle } from "@/components/ui/card";
import { FormField } from "@/components/ui/form-field";
import { Input } from "@/components/ui/input";
import { Modal, ModalClose, ModalContent, ModalTrigger } from "@/components/ui/modal";
import { useToast } from "@/components/ui/toast";
import { TEMPLATES } from "./sample-data";

/** TODO(step 11): clone into the workspace on the server. The copy is a draft; nothing runs. */
export function TemplateDetail({ id }: { id: string }) {
  const template = TEMPLATES.find((t) => t.id === id)!;
  const router = useRouter();
  const toast = useToast();
  const [name, setName] = useState(template.title);
  return (
    <div className="grid max-w-4xl gap-6 md:grid-cols-[1fr_16rem]">
      <Card className="space-y-4">
        <CardTitle>What it does</CardTitle>
        <ol className="space-y-3">{template.steps.map((s, i) => <li key={s} className="flex gap-3 text-sm"><span className="grid size-6 shrink-0 place-items-center rounded-full border text-xs">{i + 1}</span><span className="pt-0.5">{s}</span></li>)}</ol>
      </Card>
      <div className="space-y-4">
        <Card className="space-y-3"><CardTitle>You will need</CardTitle><div className="flex flex-wrap gap-1.5">{template.apps.map((a) => <Badge key={a}>{a}</Badge>)}</div></Card>
        <Modal>
          <ModalTrigger asChild><Button className="w-full">Use this template</Button></ModalTrigger>
          <ModalContent
            title="Add to your workspace"
            description="We copy it as a draft. Nothing runs until you test and publish it."
            footer={<><ModalClose asChild><Button variant="outline">Cancel</Button></ModalClose><ModalClose asChild><Button disabled={!name.trim()} onClick={() => { toast({ title: "Draft created", status: "success" }); router.push("/editor/demo"); }}>Create draft</Button></ModalClose></>}
          >
            <FormField label="Name" error={name.trim() ? undefined : "Give it a name."}><Input value={name} onChange={(e) => setName(e.target.value)} /></FormField>
          </ModalContent>
        </Modal>
      </div>
    </div>
  );
}
