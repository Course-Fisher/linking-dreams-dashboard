"use client";

import { useSortable } from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import { EditIcon, GripVerticalIcon, TrashIcon } from "lucide-react";
import { useState } from "react";
import { DeleteDialog } from "#/components/shared/dialog/delete-dialog";
import { EditDialog } from "#/components/shared/dialog/edit-dialog";
import { Badge } from "#/components/ui/badge";
import { Button } from "#/components/ui/button";
import {
	useDeleteLesson,
	useUpdateLesson,
} from "#/features/shared/courses/api-lessons";
import { LessonForm } from "#/features/shared/courses/components/lesson-form";
import type { ILesson } from "#/features/shared/courses/types/lesson";
import {
	Item,
	ItemActions,
	ItemContent,
	ItemDescription,
	ItemMedia,
	ItemTitle,
} from "@/components/ui/item";

interface LessonItemProps {
	item: ILesson;
	sectionId: string;
}

const TYPE_LABELS: Record<string, string> = {
	video: "Video",
	article: "Article",
};

export function LessonItem({ item, sectionId }: LessonItemProps) {
	const [isEditOpen, setIsEditOpen] = useState(false);
	const [isDeleteOpen, setIsDeleteOpen] = useState(false);

	const updateMutation = useUpdateLesson(sectionId);
	const deleteMutation = useDeleteLesson(sectionId);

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
		opacity: isDragging ? 0.5 : 1,
	};

	return (
		<>
			<div ref={setNodeRef} style={style}>
				<Item variant={item.isPublished ? "primary" : "muted"}>
					<ItemMedia variant="icon" {...attributes} {...listeners}>
						<GripVerticalIcon className="cursor-grab active:cursor-grabbing" />
					</ItemMedia>
					<ItemContent>
						<ItemTitle>{item.title}</ItemTitle>
						<ItemDescription>
							{item.type === "video" && item.videoDuration
								? `${item.videoDuration}s`
								: item.description}
						</ItemDescription>
					</ItemContent>
					<ItemActions>
						{item.isFreePreview && <Badge variant="outline">Free</Badge>}
						<Badge variant="secondary">{TYPE_LABELS[item.type]}</Badge>
						<Button
							variant="ghost"
							size="icon-sm"
							onClick={() => setIsEditOpen(true)}
						>
							<EditIcon />
						</Button>
						<Button
							variant="ghost"
							size="icon-sm"
							onClick={() => setIsDeleteOpen(true)}
						>
							<TrashIcon />
						</Button>
					</ItemActions>
				</Item>
			</div>

			{isEditOpen && (
				<EditDialog
					title="Edit Lesson"
					description="Update the lesson content"
					isOpen={isEditOpen}
					onOpenChange={setIsEditOpen}
				>
					<LessonForm
						initialValues={item}
						onSubmit={(values) =>
							updateMutation.mutate(
								{ id: item.id, data: values },
								{ onSuccess: () => setIsEditOpen(false) },
							)
						}
						isPending={updateMutation.isPending}
					/>
				</EditDialog>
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
