import { format } from "date-fns";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";

interface InstagramEntry {
  username: string;
  addedAt: Date;
}

interface InstagramTableProps {
  entries: InstagramEntry[];
}

export function InstagramTable({ entries }: InstagramTableProps) {
  if (entries.length === 0) return null;

  return (
    <div className="animate-fade-in-up rounded-2xl overflow-hidden border border-border bg-card shadow-lg">
      <Table>
        <TableHeader>
          <TableRow className="bg-muted/30 hover:bg-muted/30">
            <TableHead className="w-16 text-center font-semibold text-foreground">No.</TableHead>
            <TableHead className="font-semibold text-foreground">Instagram Username</TableHead>
            <TableHead className="text-right font-semibold text-foreground">Date Added</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {entries.map((entry, index) => (
            <TableRow
              key={index}
              className="animate-slide-in"
              style={{ animationDelay: `${index * 50}ms` }}
            >
              <TableCell className="text-center font-medium text-muted-foreground">
                {index + 1}
              </TableCell>
              <TableCell className="font-medium text-foreground">
                @{entry.username}
              </TableCell>
              <TableCell className="text-right text-muted-foreground">
                {format(entry.addedAt, "MMM d, yyyy 'at' h:mm a")}
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  );
}
