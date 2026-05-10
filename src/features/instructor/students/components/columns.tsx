import type { IStudent } from "@/components/common/types";
import type { ColumnDef } from "@tanstack/react-table";

export const columns: ColumnDef<IStudent>[] = [
  {
    accessorKey: "name",
    header: "Name",
  },
  {
    accessorKey: "email",
    header: "Email",
  },
];

