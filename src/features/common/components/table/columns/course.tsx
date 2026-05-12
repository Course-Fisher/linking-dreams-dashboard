import { Badge } from "#/components/ui/badge";
import type { ColumnDef } from "@tanstack/react-table";
import type { ICourse } from "../../../types";

export const courseColumns: ColumnDef<ICourse>[] = [
  {
    accessorKey: "price",
    header: "Price",
    cell: ({ row }) => {
      const isFree = row.original.isFree;
      if (isFree) {
        return <Badge variant="outline">Free</Badge>;
      }
      const price = parseFloat(row.getValue("price") || "0");
      const formatted = new Intl.NumberFormat("en-US", {
        style: "currency",
        currency: "USD",
      }).format(price);
      return <div>{formatted}</div>;
    },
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
