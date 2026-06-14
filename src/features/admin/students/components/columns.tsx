import type { ColumnDef } from "@tanstack/react-table";
import { Badge } from "#/components/ui/badge";
import type { IStudent } from "#/features/shared/students/types.ts";

export const columns: ColumnDef<IStudent>[] = [
	{
		accessorKey: "name",
		header: "Name",
	},
	{
		accessorKey: "email",
		header: "Email",
	},
	{
		accessorKey: "isBlocked",
		header: "Status",
		cell: ({ row }) => {
			const isBlocked = row.getValue("isBlocked");
			return (
				<Badge variant={isBlocked ? "destructive" : "default"}>
					{isBlocked ? "Blocked" : "Active"}
				</Badge>
			);
		},
	},
	{
		accessorKey: "createdAt",
		header: "Enrolled Date",
		cell: ({ row }) => {
			return new Date(row.getValue("createdAt")).toLocaleDateString();
		},
	},
];
