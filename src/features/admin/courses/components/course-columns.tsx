import { Link } from "@tanstack/react-router";
import type { ColumnDef } from "@tanstack/react-table";
import { SquarePenIcon, Trash2Icon } from "lucide-react";
import { DataTableColumnHeader } from "#/components/shared/table/column-header";
import { Badge } from "#/components/ui/badge";
import { Button } from "#/components/ui/button";
import type { ICourse } from "#/features/shared/courses/types";
import { formatDate } from "#/lib/date";

// Sortable column `id`s match the backend's course sortField keys (title,
// price, createdAt); category/status/actions sort on joined or composite data
// the roster query can't order by, so they stay non-sortable.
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
			cell: ({ row }) => row.original.category?.title ?? "—",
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
						{row.original.isPublished ? "Published" : "Draft"}
					</Badge>
					{!row.original.isPublished && row.original.status === "pending" && (
						<Badge variant="outline">Pending review</Badge>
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
				<div className="flex justify-end gap-1">
					<Button
						variant="ghost"
						size="icon-sm"
						aria-label={`Edit ${row.original.title}`}
						asChild
					>
						<Link
							to="/admin/courses/$courseId/edit"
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
