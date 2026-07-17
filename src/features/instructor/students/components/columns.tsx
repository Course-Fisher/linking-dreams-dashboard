import { Link } from "@tanstack/react-router";
import type { ColumnDef } from "@tanstack/react-table";
import { DataTableColumnHeader } from "#/components/shared/table/column-header";
import type { IStudent } from "#/features/instructor/students/types";

function StudentNameCell({ student }: { student: IStudent }) {
	return (
		<Link
			to="/instructor/students/$studentId"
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

// Sortable ids (name, email, createdAt) match the backend student sortBy keys.
export const instructorStudentColumns: ColumnDef<IStudent>[] = [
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
];
