import type { IStudent } from "#/features/common/types";
import type { ColumnDef } from "@tanstack/react-table";

export const studentColumns: ColumnDef<IStudent>[] = [
  {
    accessorKey: "name",
    header: "Name",
  },
  {
    accessorKey: "email",
    header: "Email",
  },
];
