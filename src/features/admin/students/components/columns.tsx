import { Link } from "@tanstack/react-router";
import type { ColumnDef } from "@tanstack/react-table";
import { DataTableColumnHeader } from "#/components/shared/table/column-header";
import { Badge } from "#/components/ui/badge";
import type { IStudent } from "#/features/admin/students/types";

function StudentNameCell({ student }: { student: IStudent }) {
	return (
		<Link
			to="/admin/students/$studentId"
			params={{ studentId: student.id }}
			className="flex items-center gap-2 font-medium hover:underline"
		>
			<span className="flex size-8 items-center justify-center rounded-full bg-muted text-xs font-bold uppercase text-muted-foreground">
				{student.name.charAt(0)}
			</span>
			{student.name}
		</Link>
	);
}

// Sortable column ids (name, email, createdAt) match the backend student
// sortBy keys; status (isBlocked) isn't a sortable server column.
export const studentColumns: ColumnDef<IStudent>[] = [
	{
		accessorKey: "name",
		header: ({ column }) => (
			<DataTableColumnHeader column={column} title="Name" />
		),
		cell: ({ row }) => <StudentNameCell student={row.original} />,
	},
	{
		accessorKey: "email",
		header: ({ column }) => (
			<DataTableColumnHeader column={column} title="Email" />
		),
	},
	{
		accessorKey: "createdAt",
		header: ({ column }) => (
			<DataTableColumnHeader column={column} title="Joined" />
		),
		cell: ({ row }) =>
			row.original.createdAt
				? new Date(row.original.createdAt).toLocaleDateString()
				: "—",
	},
	{
		accessorKey: "isBlocked",
		header: "Status",
		enableSorting: false,
		cell: ({ row }) =>
			row.original.isBlocked ? (
				<Badge variant="destructive">Blocked</Badge>
			) : (
				<Badge variant="secondary">Active</Badge>
			),
	},
];
