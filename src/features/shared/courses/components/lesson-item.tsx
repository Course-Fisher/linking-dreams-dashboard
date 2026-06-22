"use client";

import { useSortable } from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import {
	EditIcon,
	FileTextIcon,
	GripVerticalIcon,
	PlayCircleIcon,
	TrashIcon,
} from "lucide-react";
import { useState } from "react";
import { DeleteDialog } from "#/components/shared/dialog/delete-dialog";
import { Badge } from "#/components/ui/badge";
import { Button } from "#/components/ui/button";
import {
	Sheet,
	SheetContent,
	SheetDescription,
	SheetHeader,
	SheetTitle,
} from "#/components/ui/sheet";
import { LessonForm } from "#/features/shared/courses/components/lesson-form";
import {
	useDeleteLesson,
	useUpdateLesson,
} from "#/features/shared/lessons/mutations";
import type { ILesson } from "#/features/shared/lessons/types";
import {
	Item,
	ItemActions,
	ItemContent,
	ItemDescription,
	ItemMedia,
	ItemTitle,
} from "#/components/ui/item";

interface LessonItemProps {
	item: ILesson;
	sectionId: string;
}

const TYPE_LABELS: Record<string, string> = {
	video: "Video",
	article: "Article",
};

const TYPE_ICONS: Record<string, typeof PlayCircleIcon> = {
	video: PlayCircleIcon,
	article: FileTextIcon,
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
						<Badge variant="secondary">
							{(() => {
								const TypeIcon = TYPE_ICONS[item.type];
								return <TypeIcon className="size-3" />;
							})()}
							{TYPE_LABELS[item.type]}
						</Badge>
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

			<Sheet open={isEditOpen} onOpenChange={setIsEditOpen}>
				<SheetContent className="w-full overflow-y-auto sm:max-w-lg">
					<SheetHeader>
						<SheetTitle>Edit Lesson</SheetTitle>
						<SheetDescription>Update the lesson content</SheetDescription>
					</SheetHeader>
					<div className="px-4 pb-4">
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
					</div>
				</SheetContent>
			</Sheet>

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
