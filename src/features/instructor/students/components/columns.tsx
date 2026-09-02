import { Link } from "@tanstack/react-router";
import type { ColumnDef } from "@tanstack/react-table";
import type { IStudent } from "#/features/instructor/students/types";
import { formatDate } from "#/lib/date";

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

export const instructorStudentColumns: ColumnDef<IStudent>[] = [
	{
		accessorKey: "name",
		header: "Name",
		enableSorting: false,
		cell: ({ row }) => <StudentNameCell student={row.original} />,
	},
	{
		accessorKey: "email",
		header: "Email",
		enableSorting: false,
	},
	{
		accessorKey: "createdAt",
		header: "Joined",
		enableSorting: false,
		cell: ({ row }) => formatDate(row.original.createdAt),
	},
];
