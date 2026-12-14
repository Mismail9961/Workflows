import { Table, TableBody, TableCell, TableHead, TableHeaderCell, TableRow } from "@/components/ui/table";

// TODO: real audit events (who, what, when). Secrets are never recorded.
const EVENTS = [
  ["Grace Hopper", "Published Weekly order summary (version 2)", "Last week"],
  ["Ada Lovelace", "Invited sam@company.com as Builder", "2 days ago"],
  ["Alan Turing", "Reconnected Slack", "Yesterday"],
  ["Ada Lovelace", "Changed the monthly budget to $100", "Today"],
];

export function AuditLogTab() {
  return (
    <Table aria-label="Audit log">
      <TableHead><TableRow><TableHeaderCell>Who</TableHeaderCell><TableHeaderCell>What</TableHeaderCell><TableHeaderCell>When</TableHeaderCell></TableRow></TableHead>
      <TableBody>{EVENTS.map(([who, what, when]) => <TableRow key={what}><TableCell className="whitespace-nowrap">{who}</TableCell><TableCell>{what}</TableCell><TableCell className="whitespace-nowrap text-muted-foreground">{when}</TableCell></TableRow>)}</TableBody>
    </Table>
  );
}
