import { Link } from "@tanstack/react-router";
import type { ColumnDef } from "@tanstack/react-table";
import { SquarePenIcon, Trash2Icon } from "lucide-react";
import { Badge } from "#/components/ui/badge";
import { Button } from "#/components/ui/button";
import { CourseReadinessBadge } from "#/features/shared/courses/components/readiness-badge";
import type { ICourse } from "#/features/shared/courses/types";
import { formatDate } from "#/lib/date";

export function getInstructorCourseColumns(
	onDelete: (id: string) => void,
): ColumnDef<ICourse>[] {
	return [
		{
			id: "title",
			header: "Course",
			enableSorting: false,
			cell: ({ row }) => (
				<Link
					to="/instructor/courses/$courseId/edit"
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
				<div className="flex flex-wrap items-center gap-1">
					<Badge variant={row.original.isPublished ? "default" : "secondary"}>
						{row.original.isPublished ? "Published" : "Draft"}
					</Badge>
					<CourseReadinessBadge course={row.original} />
				</div>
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
				<div className="flex justify-end gap-1">
					<Button
						variant="ghost"
						size="icon-sm"
						aria-label={`Edit ${row.original.title}`}
						asChild
					>
						<Link
							to="/instructor/courses/$courseId/edit"
							params={{ courseId: row.original.id }}
						>
							<SquarePenIcon />
						</Link>
					</Button>
					<Button
						variant="ghost"
						size="icon-sm"
						className="text-destructive"
						aria-label={`Delete ${row.original.title}`}
						onClick={() => onDelete(row.original.id)}
					>
						<Trash2Icon />
					</Button>
				</div>
			),
		},
	];
}
