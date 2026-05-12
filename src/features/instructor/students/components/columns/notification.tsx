import type { INotification } from "#/features/common/types";
import type { ColumnDef } from "@tanstack/react-table";
import { format } from "date-fns";
import { Badge } from "#/components/ui/badge";

export const notificationColumns: ColumnDef<INotification>[] = [
  {
    accessorKey: "message",
    header: "Message",
  },
  {
    accessorKey: "type",
    header: "Type",
    cell: ({ row }) => {
      return <Badge variant="outline">{row.original.type}</Badge>;
    },
  },
  {
    accessorKey: "read",
    header: "Status",
    cell: ({ row }) => {
      return row.original.isRead ? (
        <Badge variant="secondary">Read</Badge>
      ) : (
        <Badge variant="default">New</Badge>
      );
    },
  },
  {
    accessorKey: "createdAt",
    header: "Date",
    cell: ({ row }) => {
      return format(new Date(row.original.createdAt), "PPP p");
    },
  },
];
