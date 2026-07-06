import type { ColumnDef } from "@tanstack/react-table";
import { useState } from "react";
import { Badge } from "#/components/ui/badge";
import type { IStudent } from "#/features/admin/students/types";
import { StudentPreviewDialog } from "#/features/admin/students/views/detail";

function StudentNameCell({ student }: { student: IStudent }) {
	const [isPreviewOpen, setIsPreviewOpen] = useState(false);

	return (
		<>
			<button
				type="button"
				className="flex items-center gap-2 font-medium hover:underline"
				onClick={() => setIsPreviewOpen(true)}
			>
				<span className="flex size-8 items-center justify-center rounded-full bg-muted text-xs font-semibold uppercase text-muted-foreground">
					{student.name.charAt(0)}
				</span>
				{student.name}
			</button>
			<StudentPreviewDialog
				studentId={student.id}
				title={student.name}
				open={isPreviewOpen}
				onOpenChange={setIsPreviewOpen}
			/>
		</>
	);
}

export const studentColumns: ColumnDef<IStudent>[] = [
	{
		accessorKey: "name",
		header: "Name",
		cell: ({ row }) => <StudentNameCell student={row.original} />,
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
				: "-",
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
