import { Badge } from "#/components/ui/badge";
import type { ColumnDef } from "@tanstack/react-table";
import type { INotification } from "../../../types/notification";

export const notificationColumns: ColumnDef<INotification>[] = [
  {
    accessorKey: "title",
    header: "Title",
  },
  {
    accessorKey: "type",
    header: "Alert",
    cell: ({ row }) => {
      const type = row.getValue("type") as string;
      const variants: Record<
        string,
        "default" | "secondary" | "destructive" | "outline"
      > = {
        info: "default",
        success: "default",
        warning: "secondary",
        error: "destructive",
      };
      return (
        <Badge variant={variants[type] || "default"} className="capitalize">
          {type}
        </Badge>
      );
    },
  },
  {
    accessorKey: "recipientType",
    header: "Recipient",
    cell: ({ row }) => {
      const rType = row.getValue("recipientType") as string;
      const original = row.original;
      let label = rType.toUpperCase();
      if (rType === "course")
        label = `COURSE: ${original.course?.title || original.courseId}`;
      if (rType === "student")
        label = `STUDENT: ${original.student?.name || original.studentId}`;
      return <span className="text-sm font-medium">{label}</span>;
    },
  },
  {
    accessorKey: "createdAt",
    header: "Sent At",
    cell: ({ row }) => new Date(row.getValue("createdAt")).toLocaleDateString(),
  },
];
