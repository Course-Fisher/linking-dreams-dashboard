import type { ColumnDef } from "@tanstack/react-table";
import type { IStudent } from "#/features/shared/students/types.ts";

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
