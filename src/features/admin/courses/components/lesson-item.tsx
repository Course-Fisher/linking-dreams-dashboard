"use client";

import { useSortable } from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import {
	EyeIcon,
	EyeOffIcon,
	FileTextIcon,
	GripVerticalIcon,
	MoreVerticalIcon,
	PencilIcon,
	PlayCircleIcon,
	Trash2Icon,
} from "lucide-react";
import { useState } from "react";
import { DeleteDialog } from "#/components/shared/dialog/delete-dialog";
import { Badge } from "#/components/ui/badge";
import { Button } from "#/components/ui/button";
import {
	Dialog,
	DialogContent,
	DialogDescription,
	DialogHeader,
	DialogTitle,
} from "#/components/ui/dialog";
import {
	DropdownMenu,
	DropdownMenuContent,
	DropdownMenuGroup,
	DropdownMenuItem,
	DropdownMenuTrigger,
} from "#/components/ui/dropdown-menu";
import {
	Item,
	ItemActions,
	ItemContent,
	ItemDescription,
	ItemMedia,
	ItemTitle,
} from "#/components/ui/item";
import {
	useDeleteLesson,
	useUpdateLesson,
} from "#/features/admin/courses/mutations";
import type { ILesson } from "#/features/admin/courses/types";
import { LessonForm } from "./lesson-form";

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
	const hasContent = item.type === "video" ? !!item.videoUrl : !!item.content;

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
							aria-label={
								item.isPublished ? "Unpublish lesson" : "Publish lesson"
							}
							className="shrink-0"
							disabled={!hasContent || updateMutation.isPending}
							onClick={() =>
								updateMutation.mutate({
									id: item.id,
									data: { isPublished: !item.isPublished },
								})
							}
						>
							{item.isPublished ? <EyeOffIcon /> : <EyeIcon />}
						</Button>
						<DropdownMenu>
							<DropdownMenuTrigger asChild>
								<Button
									variant="ghost"
									size="icon-sm"
									aria-label="Lesson actions"
									className="shrink-0"
								>
									<MoreVerticalIcon />
								</Button>
							</DropdownMenuTrigger>
							<DropdownMenuContent align="end" className="w-52">
								<DropdownMenuGroup>
									<DropdownMenuItem onClick={() => setIsEditOpen(true)}>
										<PencilIcon />
										Edit
									</DropdownMenuItem>
									<DropdownMenuItem
										variant="destructive"
										onClick={() => setIsDeleteOpen(true)}
									>
										<Trash2Icon />
										Delete
									</DropdownMenuItem>
								</DropdownMenuGroup>
							</DropdownMenuContent>
						</DropdownMenu>
					</ItemActions>
				</Item>
			</div>

			<Dialog open={isEditOpen} onOpenChange={setIsEditOpen}>
				<DialogContent className="gap-0 overflow-hidden p-4 sm:max-w-3xl lg:max-w-4xl">
					<DialogHeader className="sr-only">
						<DialogTitle>Edit Lesson</DialogTitle>
						<DialogDescription>Update the lesson content</DialogDescription>
					</DialogHeader>
					<LessonForm
						initialValues={item}
						onSubmit={(values) =>
							updateMutation.mutate(
								{ id: item.id, data: values },
								{ onSuccess: () => setIsEditOpen(false) },
							)
						}
						isPending={updateMutation.isPending}
						onCancel={() => setIsEditOpen(false)}
					/>
				</DialogContent>
			</Dialog>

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
