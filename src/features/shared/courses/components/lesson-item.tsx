"use client";

import { useSortable } from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import { GripVerticalIcon, PencilIcon, Trash2Icon } from "lucide-react";
import { DeleteDialog } from "#/components/shared/dialog/delete-dialog";
import { FormDialog } from "#/components/shared/dialog/form-dialog";
import {
	Item,
	ItemActions,
	ItemContent,
	ItemDescription,
	ItemMedia,
	ItemTitle,
} from "#/components/ui/item";
import {
	PUBLISH_MEDIA,
	PUBLISH_ROW,
	publishStyle,
} from "#/features/shared/courses/components/publish-styles";
import type { ICreateLessonPayload } from "#/features/shared/lessons/schema";
import type { ILesson } from "#/features/shared/lessons/types";
import { useHasPermission } from "#/features/shared/organization/use-permission";
import { cn } from "#/lib/utils";
import { LessonForm } from "./lesson-form";
import { IconAction } from "./row-actions";

interface LessonItemProps {
	item: ILesson;
	isEditOpen: boolean;
	onEditOpenChange: (open: boolean) => void;
	onEditSubmit: (values: ICreateLessonPayload) => void;
	isEditPending: boolean;
	isDeleteOpen: boolean;
	onDeleteOpenChange: (open: boolean) => void;
	onDelete: () => void;
	isDeletePending: boolean;
}

export function LessonItem({
	item,
	isEditOpen,
	onEditOpenChange,
	onEditSubmit,
	isEditPending,
	isDeleteOpen,
	onDeleteOpenChange,
	onDelete,
	isDeletePending,
}: LessonItemProps) {
	const canUpdate = useHasPermission("courses", "update");
	const canDelete = useHasPermission("courses", "delete");
	const tone = publishStyle(item.isPublished);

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
				className={cn(
					"rounded-lg border transition-colors duration-200",
					PUBLISH_ROW[tone],
				)}
			>
				<Item variant="default" className="border-none bg-transparent">
					<ItemMedia
						variant="icon"
						title={
							item.isAdminCreated == null
								? `Drag to reorder "${item.title}"`
								: `${item.isAdminCreated ? "Created by an admin" : "Created by the instructor"}, drag to reorder`
						}
						aria-label={`Drag to reorder lesson "${item.title}"`}
						className={cn(
							"size-6 cursor-grab touch-none rounded-full border font-semibold text-[11px] active:cursor-grabbing",
							PUBLISH_MEDIA[tone],
						)}
						{...attributes}
						{...listeners}
					>
						{item.isAdminCreated == null ? (
							<GripVerticalIcon />
						) : item.isAdminCreated ? (
							"A"
						) : (
							"I"
						)}
					</ItemMedia>

					<ItemContent>
						<ItemTitle>
							<span className="truncate">
								{item.order}. {item.title}
							</span>
						</ItemTitle>
						{item.description && (
							<ItemDescription>{item.description}</ItemDescription>
						)}
					</ItemContent>
					<ItemActions>
						{canUpdate && (
							<IconAction
								label={`Edit lesson "${item.title}"`}
								tooltip="Edit"
								onClick={() => onEditOpenChange(true)}
							>
								<PencilIcon />
							</IconAction>
						)}

						{canDelete && (
							<IconAction
								label={`Delete lesson "${item.title}"`}
								tooltip="Delete"
								onClick={() => onDeleteOpenChange(true)}
								destructive
							>
								<Trash2Icon />
							</IconAction>
						)}
					</ItemActions>
				</Item>
			</div>

			<FormDialog
				title="Edit lesson"
				description="Update the lesson content"
				open={isEditOpen}
				onOpenChange={onEditOpenChange}
			>
				<LessonForm
					initialValues={item}
					onSubmit={onEditSubmit}
					isPending={isEditPending}
					onCancel={() => onEditOpenChange(false)}
				/>
			</FormDialog>

			{isDeleteOpen && (
				<DeleteDialog
					title={`Delete "${item.title}"?`}
					description="This lesson and its content will be permanently deleted. This cannot be undone."
					confirmLabel="Delete lesson"
					isOpen={isDeleteOpen}
					onOpenChange={onDeleteOpenChange}
					isPending={isDeletePending}
					onConfirm={onDelete}
				/>
			)}
		</>
	);
}
