import { Badge } from "@/components/ui/badge";
import type { ColumnDef } from "@tanstack/react-table";
import type { ISection } from "../../../types";

export const sectionColumns: ColumnDef<ISection>[] = [
  {
    accessorKey: "title",
    header: "Title",
  },
  {
    accessorKey: "order",
    header: "Order",
  },
  {
    accessorKey: "isPublished",
    header: "Status",
    cell: ({ row }) => {
      const isPublished = row.getValue("isPublished");
      return (
        <Badge variant={isPublished ? "default" : "secondary"}>
          {isPublished ? "Published" : "Draft"}
        </Badge>
      );
    },
  },
];
