import { Link } from "@tanstack/react-router";
import type { ColumnDef } from "@tanstack/react-table";
import { DataTableColumnHeader } from "#/components/shared/table/column-header";
import { Badge } from "#/components/ui/badge";
import type { IStudent } from "#/features/admin/students/types";
import { formatDate } from "#/lib/date";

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
			<div className="flex flex-col items-start">
				<p>{student.name}</p>
				<p className="text-sm text-muted-foreground">{student.email}</p>
			</div>
		</Link>
	);
}

export const studentColumns: ColumnDef<IStudent>[] = [
 	{
		id: "name",
		header: "NAME",
		enableSorting: false,
		cell: ({ row }) => (
			<Link
				to="/admin/instructors/$instructorId"
				params={{ instructorId: String(row.original.id) }}
				className="flex items-center gap-2 font-medium"
			>
				<img
					src={row.original.profileImage}
					alt={row.original.user.name}
					className="size-8 rounded-full object-cover"
				/>
				<div className="flex flex-col items-start">
					<p className="hover:underline">{row.original.user.name}</p>
					<p className="text-sm text-muted-foreground">
						{row.original.user.email}
					</p>
				</div>
			</Link>
		),
	},

	{
		accessorKey: "name",
		header: ({ column }) => (
			<DataTableColumnHeader column={column} title="Name" />
		),
		cell: ({ row }) => <StudentNameCell student={row.original} />,
	},
	{
		accessorKey: "createdAt",
		header: ({ column }) => (
			<DataTableColumnHeader column={column} title="Joined" />
		),
		cell: ({ row }) => formatDate(row.original.createdAt),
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
