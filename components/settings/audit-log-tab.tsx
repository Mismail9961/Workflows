import { Table, TableBody, TableCell, TableHead, TableHeaderCell, TableRow } from "@/components/ui/table";

/** `when` is already text, such as "2 days ago". */
export type AuditRow = { id: string; who: string; what: string; when: string };

export function AuditLogTab({ events }: { events: AuditRow[] }) {
  if (events.length === 0) return <p className="text-sm text-muted-foreground">Nothing yet. Invitations, role changes and other important actions appear here.</p>;
  return (
    <Table aria-label="Audit log">
      <TableHead><TableRow><TableHeaderCell>Who</TableHeaderCell><TableHeaderCell>What</TableHeaderCell><TableHeaderCell>When</TableHeaderCell></TableRow></TableHead>
      <TableBody>{events.map((e) => <TableRow key={e.id}><TableCell className="whitespace-nowrap">{e.who}</TableCell><TableCell>{e.what}</TableCell><TableCell className="whitespace-nowrap text-muted-foreground">{e.when}</TableCell></TableRow>)}</TableBody>
    </Table>
  );
}
