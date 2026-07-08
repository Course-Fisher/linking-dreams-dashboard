import { Link } from "@tanstack/react-router";
import type { ColumnDef } from "@tanstack/react-table";
import { SquarePenIcon, Trash2Icon } from "lucide-react";
import { useState } from "react";
import { Badge } from "#/components/ui/badge";
import { Button } from "#/components/ui/button";
import { CoursePreviewDialog } from "#/features/admin/courses/views/details";
import type { ICourse } from "#/features/shared/courses/types";

function CourseTitleCell({ course }: { course: ICourse }) {
	const [isPreviewOpen, setIsPreviewOpen] = useState(false);

	return (
		<div className="flex items-center gap-3">
			<img
				src={course.thumbnail || "/logo192.png"}
				alt={course.title}
				className="size-10 shrink-0 rounded-md object-cover"
			/>
			<button
				type="button"
				className="font-medium text-left hover:underline"
				onClick={() => setIsPreviewOpen(true)}
			>
				{course.title}
			</button>
			<CoursePreviewDialog
				courseId={course.id}
				title={course.title}
				open={isPreviewOpen}
				onOpenChange={setIsPreviewOpen}
			/>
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
			cell: ({ row }) => <CourseTitleCell course={row.original} />,
		},
		{
			id: "category",
			header: "Category",
			cell: ({ row }) => row.original.category?.title ?? "—",
		},
		{
			id: "price",
			header: "Price",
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
			header: "Created",
			cell: ({ row }) => new Date(row.original.createdAt).toLocaleDateString(),
		},
		{
			id: "actions",
			header: () => <span className="sr-only">Actions</span>,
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
