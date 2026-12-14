"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { CommandPalette } from "@/components/ui/command-palette";
import { Drawer, DrawerContent, DrawerTitle, DrawerTrigger } from "@/components/ui/drawer";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuLabel, DropdownMenuSeparator, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { Modal, ModalClose, ModalContent, ModalTrigger } from "@/components/ui/modal";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Tooltip } from "@/components/ui/tooltip";
import { Row, Section } from "./section";

// Overlays render in a portal, so they follow the page theme, not the pane they were opened from.
export function OverlayGallery() {
  const [palette, setPalette] = useState(false);
  return (
    <Section title="Overlays">
      <Row>
        <Select defaultValue="mock">
          <SelectTrigger aria-label="Mode" className="w-40"><SelectValue /></SelectTrigger>
          <SelectContent><SelectItem value="mock">Mock</SelectItem><SelectItem value="live">Live</SelectItem></SelectContent>
        </Select>
        <DropdownMenu>
          <DropdownMenuTrigger asChild><Button variant="outline">Menu</Button></DropdownMenuTrigger>
          <DropdownMenuContent><DropdownMenuLabel>Actions</DropdownMenuLabel><DropdownMenuItem>Duplicate</DropdownMenuItem><DropdownMenuSeparator /><DropdownMenuItem disabled>Delete</DropdownMenuItem></DropdownMenuContent>
        </DropdownMenu>
        <Tooltip content="Helpful hint"><Button variant="outline">Hover me</Button></Tooltip>
      </Row>
      <Row>
        <Modal>
          <ModalTrigger asChild><Button variant="outline">Modal</Button></ModalTrigger>
          <ModalContent
            title="Delete this automation?"
            description="Past runs stay available. This cannot be undone."
            footer={<><ModalClose asChild><Button variant="outline">Cancel</Button></ModalClose><Button variant="danger">Delete</Button></>}
          >
            <p className="text-sm text-muted-foreground">Destructive actions always ask first.</p>
          </ModalContent>
        </Modal>
        {(["right", "bottom"] as const).map((side) => (
          <Drawer key={side}>
            <DrawerTrigger asChild><Button variant="outline">Drawer ({side})</Button></DrawerTrigger>
            <DrawerContent side={side}><div className="p-6"><DrawerTitle className="text-lg font-medium">Step settings</DrawerTitle></div></DrawerContent>
          </Drawer>
        ))}
        <Button variant="outline" onClick={() => setPalette(true)}>Command palette</Button>
        <CommandPalette open={palette} onOpenChange={setPalette} items={[{ id: "1", label: "Add HTTP step", onSelect: () => {} }, { id: "2", label: "Add Slack message", onSelect: () => {} }]} />
      </Row>
    </Section>
  );
}
