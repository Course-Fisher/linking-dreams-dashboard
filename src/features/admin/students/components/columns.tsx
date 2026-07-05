import { Link } from "@tanstack/react-router";
import type { ColumnDef } from "@tanstack/react-table";
import { Badge } from "#/components/ui/badge";
import type { IStudent } from "#/features/admin/students/types";

export const studentColumns: ColumnDef<IStudent>[] = [
	{
		accessorKey: "name",
		header: "Name",
		cell: ({ row }) => (
			<Link
				to="/admin/students/$studentId"
				params={{ studentId: row.original.id }}
				className="flex items-center gap-2 font-medium hover:underline"
			>
				<span className="flex size-8 items-center justify-center rounded-full bg-muted text-xs font-semibold uppercase text-muted-foreground">
					{row.original.name.charAt(0)}
				</span>
				{row.original.name}
			</Link>
		),
	},
	{
		accessorKey: "email",
		header: "Email",
	},
	{
		accessorKey: "createdAt",
		header: "Joined",
		cell: ({ row }) =>
			row.original.createdAt
				? new Date(row.original.createdAt).toLocaleDateString()
				: "—",
	},
	{
		accessorKey: "isBlocked",
		header: "Status",
		cell: ({ row }) =>
			row.original.isBlocked ? (
				<Badge variant="destructive">Blocked</Badge>
			) : (
				<Badge variant="secondary">Active</Badge>
			),
	},
];
