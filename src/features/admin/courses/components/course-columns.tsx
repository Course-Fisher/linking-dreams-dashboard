import { Link } from "@tanstack/react-router";
import type { ColumnDef } from "@tanstack/react-table";
import { SquarePenIcon, Trash2Icon } from "lucide-react";
import { DataTableColumnHeader } from "#/components/shared/table/column-header";
import { Badge } from "#/components/ui/badge";
import { Button } from "#/components/ui/button";
import type { ICourse } from "#/features/shared/courses/types";
import { useHasPermission } from "#/features/shared/organization/use-permission";
import { formatDate } from "#/lib/date";

function CourseActionsCell({
	course,
	onDelete,
}: {
	course: ICourse;
	onDelete: (id: string) => void;
}) {
	const canUpdate = useHasPermission("courses", "update");
	const canDelete = useHasPermission("courses", "delete");

	return (
		<div className="flex justify-end gap-1">
			{canUpdate && (
				<Button
					variant="ghost"
					size="icon-sm"
					aria-label={`Edit ${course.title}`}
					asChild
				>
					<Link
						to="/admin/courses/$courseId/edit"
						params={{ courseId: course.id }}
					>
						<SquarePenIcon />
					</Link>
				</Button>
			)}
			{canDelete && (
				<Button
					variant="ghost"
					size="icon-sm"
					className="text-destructive"
					aria-label={`Delete ${course.title}`}
					onClick={() => onDelete(course.id)}
				>
					<Trash2Icon />
				</Button>
			)}
		</div>
	);
}

export function getCourseColumns(
	onDelete: (id: string) => void,
): ColumnDef<ICourse>[] {
	return [
		{
			id: "title",
			header: ({ column }) => (
				<DataTableColumnHeader column={column} title="Course" />
			),
			cell: ({ row }) => (
				<Link
					to="/admin/courses/$courseId/edit"
					params={{ courseId: row.original.id }}
					className="font-medium hover:underline"
				>
					{row.original.title}
				</Link>
			),
		},
		{
			id: "category",
			header: "Category",
			enableSorting: false,
			cell: ({ row }) => row.original.category?.title ?? "-",
		},
		{
			id: "price",
			header: ({ column }) => (
				<DataTableColumnHeader column={column} title="Price" />
			),
			cell: ({ row }) =>
				row.original.isFree ? (
					<Badge variant="outline">Free</Badge>
				) : (
					`Rs. ${row.original.price}`
				),
		},
		{
			id: "status",
			header: "Status",
			enableSorting: false,
			cell: ({ row }) => (
				<div className="flex flex-wrap gap-1">
					<Badge variant={row.original.isPublished ? "default" : "secondary"}>
						{row.original.isPublished ? "Published" : "Unpublished"}
					</Badge>
					{row.original.status === "pending" && (
						<Badge variant="outline">Pending review</Badge>
					)}
					{row.original.status === "reviewed" && (
						<Badge variant="outline">Reviewed</Badge>
					)}
					{row.original.status === "rejected" && (
						<Badge variant="destructive">Rejected</Badge>
					)}
				</div>
			),
		},
		{
			id: "createdAt",
			header: ({ column }) => (
				<DataTableColumnHeader column={column} title="Created" />
			),
			cell: ({ row }) => formatDate(row.original.createdAt),
		},
		{
			id: "actions",
			header: () => <span className="sr-only">Actions</span>,
			enableSorting: false,
			cell: ({ row }) => (
				<CourseActionsCell course={row.original} onDelete={onDelete} />
			),
		},
	];
}
