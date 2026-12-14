import { Check, Minus } from "lucide-react";
import { Table, TableBody, TableCell, TableHead, TableHeaderCell, TableRow } from "@/components/ui/table";

export type MatrixRow = { permission: string; roles: Record<string, boolean> };

/** Read-only view of what each role can do. TODO(step 3): editing for custom roles. */
export function PermissionMatrix({ roles, rows }: { roles: string[]; rows: MatrixRow[] }) {
  return (
    <Table aria-label="Permissions by role">
      <TableHead>
        <TableRow>
          <TableHeaderCell>Permission</TableHeaderCell>
          {roles.map((r) => <TableHeaderCell key={r} className="text-center">{r}</TableHeaderCell>)}
        </TableRow>
      </TableHead>
      <TableBody>
        {rows.map((row) => (
          <TableRow key={row.permission}>
            <TableCell>{row.permission}</TableCell>
            {roles.map((r) => (
              <TableCell key={r} className="text-center">
                {row.roles[r] ? <Check className="mx-auto size-4 text-success" aria-label="Allowed" /> : <Minus className="mx-auto size-4 text-subtle-foreground" aria-label="Not allowed" />}
              </TableCell>
            ))}
          </TableRow>
        ))}
      </TableBody>
    </Table>
  );
}
