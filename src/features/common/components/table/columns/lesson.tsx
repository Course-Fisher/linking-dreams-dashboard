import { Badge } from "#/components/ui/badge";
import type { ColumnDef } from "@tanstack/react-table";
import type { ILesson } from "../../../types";

export const lessonColumns: ColumnDef<ILesson>[] = [
  {
    accessorKey: "title",
    header: "Title",
    cell: ({ row }) => (
      <div className="flex flex-col gap-1">
        <h2 className="font-heading text-base leading-snug font-medium">
          {row.original.title}
        </h2>
        <p className="text-sm text-muted-foreground max-w-72 truncate">
          {row.original.description}
        </p>
      </div>
    ),
  },
  {
    accessorKey: "type",
    header: "Type",
    cell: ({ row }) => (
      <Badge className="capitalize">{row.getValue("type")}</Badge>
    ),
  },
  {
    accessorKey: "isFreePreview",
    header: "Free",
    cell: ({ row }) => {
      const isFreePreview = row.getValue("isFreePreview");
      return (
        <Badge variant={isFreePreview ? "default" : "secondary"}>
          {isFreePreview ? "Yes" : "No"}
        </Badge>
      );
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
