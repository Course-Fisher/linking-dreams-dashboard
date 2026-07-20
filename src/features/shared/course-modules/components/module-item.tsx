"use client";

import { useSortable } from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import { GripVerticalIcon, PencilIcon, Trash2Icon } from "lucide-react";
import { useState } from "react";
import { DeleteDialog } from "#/components/shared/dialog/delete-dialog";
import { FormDialog } from "#/components/shared/dialog/form-dialog";
import { Badge } from "#/components/ui/badge";
import { Button } from "#/components/ui/button";
import { ModuleForm } from "#/features/shared/course-modules/components/module-form";
import {
	useDeleteCourseModule,
	useUpdateCourseModule,
} from "#/features/shared/course-modules/mutations";
import type { ICourseModule } from "#/features/shared/course-modules/types";
import { useHasPermission } from "#/features/shared/organization/use-permission";
import { formatDateTime } from "#/lib/date";

const STATUS_VARIANT: Record<
	ICourseModule["status"],
	"default" | "outline" | "secondary" | "destructive"
> = {
	draft: "outline",
	scheduled: "secondary",
	live: "default",
	completed: "secondary",
	cancelled: "destructive",
};

export function ModuleItem({
	item,
	courseId,
	onSelect,
}: {
	item: ICourseModule;
	courseId: string;
	onSelect: (item: ICourseModule) => void;
}) {
	const [isEditOpen, setIsEditOpen] = useState(false);
	const [isDeleteOpen, setIsDeleteOpen] = useState(false);
	const canUpdate = useHasPermission("courses", "update");
	const canDelete = useHasPermission("courses", "delete");

	const updateMutation = useUpdateCourseModule(courseId, () =>
		setIsEditOpen(false),
	);
	const deleteMutation = useDeleteCourseModule(courseId, () =>
		setIsDeleteOpen(false),
	);

	const {
		attributes,
		listeners,
		setNodeRef,
		transform,
		transition,
		isDragging,
	} = useSortable({ id: item.id });

	const style = {
		transform: CSS.Transform.toString(transform),
		transition,
		...(isDragging ? { opacity: 0.6 } : {}),
	};

	return (
		<>
			<div
				ref={setNodeRef}
				style={style}
				className="flex items-center gap-2 rounded-lg border p-2.5"
			>
				<button
					type="button"
					aria-label="Drag to reorder live class"
					className="shrink-0 cursor-grab touch-none text-muted-foreground active:cursor-grabbing"
					{...attributes}
					{...listeners}
				>
					<GripVerticalIcon className="size-4" />
				</button>

				<button
					type="button"
					className="flex min-w-0 flex-1 flex-col items-start gap-1 text-left"
					onClick={() => onSelect(item)}
				>
					<div className="flex min-w-0 items-center gap-1.5">
						<span className="truncate text-sm font-medium">{item.title}</span>
						<Badge variant={STATUS_VARIANT[item.status]} className="capitalize">
							{item.status}
						</Badge>
						{!item.isPublished && <Badge variant="outline">Unpublished</Badge>}
					</div>
					<span className="truncate text-xs text-muted-foreground">
						{item.startTime
							? formatDateTime(item.startTime)
							: "No schedule set"}
						{item.price != null && ` · Price: ${item.price}`}
					</span>
				</button>

				{canUpdate && (
					<Button
						variant="ghost"
						size="icon-sm"
						aria-label="Edit live class"
						onClick={() => setIsEditOpen(true)}
					>
						<PencilIcon />
					</Button>
				)}
				{canDelete && (
					<Button
						variant="ghost"
						size="icon-sm"
						className="text-muted-foreground hover:text-destructive"
						aria-label="Delete live class"
						onClick={() => setIsDeleteOpen(true)}
					>
						<Trash2Icon />
					</Button>
				)}
			</div>

			{canUpdate && (
				<FormDialog
					title="Edit live class"
					description="Update the live class details"
					open={isEditOpen}
					onOpenChange={setIsEditOpen}
				>
					<ModuleForm
						initialValues={item}
						onSubmit={(values) =>
							updateMutation.mutate({ id: item.id, data: values })
						}
						isPending={updateMutation.isPending}
						onCancel={() => setIsEditOpen(false)}
					/>
				</FormDialog>
			)}

			{isDeleteOpen && (
				<DeleteDialog
					isOpen={isDeleteOpen}
					onOpenChange={setIsDeleteOpen}
					isPending={deleteMutation.isPending}
					onConfirm={() => deleteMutation.mutate(item.id)}
				/>
			)}
		</>
	);
}
