import { Link } from "@tanstack/react-router";
import type { ColumnDef } from "@tanstack/react-table";
import { SquarePenIcon, Trash2Icon } from "lucide-react";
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
			header: "Course",
			enableSorting: false,
			cell: ({ row }) => (
				<Link
					to="/admin/courses/$courseId"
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
			header: "Price",
			enableSorting: false,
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
				<Badge variant={row.original.isPublished ? "default" : "secondary"}>
					{row.original.isPublished ? "Published" : "Unpublished"}
				</Badge>
			),
		},
		{
			id: "reviewStatus",
			header: "Review",
			enableSorting: false,
			cell: ({ row }) => {
				if (row.original.status === "pending") {
					return <Badge variant="outline">Pending review</Badge>;
				}
				if (row.original.status === "reviewed") {
					return <Badge variant="outline">Reviewed</Badge>;
				}
				if (row.original.status === "rejected") {
					return <Badge variant="destructive">Rejected</Badge>;
				}
				return <Badge variant="secondary">Draft</Badge>;
			},
		},
		{
			id: "createdAt",
			header: "Created",
			enableSorting: false,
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
