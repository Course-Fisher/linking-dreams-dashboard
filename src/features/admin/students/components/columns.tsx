import { Link } from "@tanstack/react-router";
import type { ColumnDef } from "@tanstack/react-table";
import { DataTableColumnHeader } from "#/components/shared/table/column-header";
import { Avatar, AvatarFallback, AvatarImage } from "#/components/ui/avatar";
import { Badge } from "#/components/ui/badge";
import type { IStudent } from "#/features/admin/students/types";
import { formatDate } from "#/lib/date";

function StudentNameCell({ student }: { student: IStudent }) {
	const initials =
		(student.name ?? "")
			.trim()
			.split(/\s+/)
			.slice(0, 2)
			.map((part) => part[0] ?? "")
			.join("")
			.toUpperCase() || "?";

	return (
		<Link
			to="/admin/students/$studentId"
			params={{ studentId: student.id }}
			className="flex items-center gap-2 font-medium hover:underline"
		>
			<Avatar className="size-8">
				{student.avatar && (
					<AvatarImage src={student.avatar} alt={student.name} />
				)}
				<AvatarFallback className="text-xs font-bold">
					{initials}
				</AvatarFallback>
			</Avatar>
			<div className="flex flex-col items-start">
				<p>{student.name}</p>
				<p className="text-xs text-muted-foreground">{student.email}</p>
			</div>
		</Link>
	);
}

export const studentColumns: ColumnDef<IStudent>[] = [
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
				<Badge variant="danger">Blocked</Badge>
			) : (
				<Badge variant="success">Active</Badge>
			),
	},
];
