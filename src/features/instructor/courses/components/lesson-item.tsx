"use client";

import { useSortable } from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import {
	ClockIcon,
	EyeIcon,
	EyeOffIcon,
	FileTextIcon,
	GripVerticalIcon,
	MoreVerticalIcon,
	PencilIcon,
	PlayIcon,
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
} from "#/features/instructor/courses/mutations";
import type { ILesson } from "#/features/instructor/courses/types";
import { LessonForm } from "./lesson-form";

interface LessonItemProps {
	item: ILesson;
	sectionId: string;
}

const TYPE_META = {
	video: { label: "Video", icon: PlayIcon },
	article: { label: "Article", icon: FileTextIcon },
} as const;

function formatDuration(seconds?: number) {
	if (!seconds) return null;
	const mins = Math.floor(seconds / 60);
	const secs = Math.round(seconds % 60);
	return `${mins}:${String(secs).padStart(2, "0")}`;
}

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
		...(isDragging ? { opacity: 0.6 } : {}),
	};

	const meta = TYPE_META[item.type] ?? TYPE_META.video;
	const TypeIcon = meta.icon;
	const duration = formatDuration(item.videoDuration);

	return (
		<>
			<div ref={setNodeRef} style={style}>
				<Item variant={item.isPublished ? "primary" : "muted"}>
					<ItemMedia variant="icon" {...attributes} {...listeners}>
						<GripVerticalIcon className="cursor-grab active:cursor-grabbing" />
					</ItemMedia>
					<ItemContent>
						<ItemTitle>
							<TypeIcon className="size-3.5 shrink-0 text-muted-foreground" />
							<span className="truncate">{item.title}</span>
						</ItemTitle>
						<ItemDescription>
							{meta.label}
							{duration && (
								<>
									{" · "}
									<ClockIcon className="mb-0.5 inline size-3" /> {duration}
								</>
							)}
						</ItemDescription>
					</ItemContent>
					<ItemActions>
						{item.isFreePreview && (
							<Badge
								variant="outline"
								className="border-emerald-500/30 text-emerald-600 dark:text-emerald-400"
							>
								Free preview
							</Badge>
						)}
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
