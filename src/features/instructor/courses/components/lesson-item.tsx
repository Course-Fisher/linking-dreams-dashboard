"use client";

import { useSortable } from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import {
	ClockIcon,
	EyeIcon,
	EyeOffIcon,
	FileTextIcon,
	GripVerticalIcon,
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
	useDeleteLesson,
	useUpdateLesson,
} from "#/features/instructor/courses/mutations";
import type { ILesson } from "#/features/instructor/courses/types";
import { cn } from "#/lib/utils";
import { LessonForm } from "./lesson-form";

interface LessonItemProps {
	item: ILesson;
	sectionId: string;
}

const TYPE_META = {
	video: {
		label: "Video",
		icon: PlayIcon,
		tile: "bg-primary/10 text-primary",
	},
	article: {
		label: "Article",
		icon: FileTextIcon,
		tile: "bg-sky-500/10 text-sky-600 dark:text-sky-400",
	},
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
			<div
				ref={setNodeRef}
				style={style}
				className="motion-safe:animate-in motion-safe:fade-in-0 motion-safe:duration-300"
			>
				<div
					className={cn(
						"group flex items-center gap-2.5 rounded-lg border bg-card px-2 py-2 transition-all duration-200",
						"hover:border-primary/30 hover:shadow-sm",
						isDragging && "border-primary/50 shadow-lg ring-2 ring-primary/20",
					)}
				>
					<button
						type="button"
						{...attributes}
						{...listeners}
						aria-label="Drag to reorder lesson"
						className="flex size-7 shrink-0 cursor-grab items-center justify-center rounded-md text-muted-foreground/50 opacity-60 transition-all hover:bg-muted hover:text-foreground group-hover:opacity-100 active:cursor-grabbing lg:opacity-0"
					>
						<GripVerticalIcon className="size-4" />
					</button>

					<span
						className={cn(
							"flex size-8 shrink-0 items-center justify-center rounded-lg",
							meta.tile,
						)}
					>
						<TypeIcon className="size-4" />
					</span>

					<div className="flex min-w-0 flex-1 flex-col gap-0.5">
						<span className="truncate text-sm font-medium">{item.title}</span>
						<span className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs text-muted-foreground">
							<span>{meta.label}</span>
							{duration && (
								<>
									<span className="text-muted-foreground/40">·</span>
									<span className="inline-flex items-center gap-1 tabular-nums">
										<ClockIcon className="size-3" />
										{duration}
									</span>
								</>
							)}
							<span className="text-muted-foreground/40">·</span>
							<span className="inline-flex items-center gap-1">
								<span
									className={cn(
										"size-1.5 rounded-full",
										item.isPublished ? "bg-emerald-500" : "bg-amber-500",
									)}
								/>
								{item.isPublished ? "Published" : "Draft"}
							</span>
						</span>
					</div>

					{item.isFreePreview && (
						<Badge
							variant="outline"
							className="hidden shrink-0 border-emerald-500/30 text-emerald-600 sm:inline-flex dark:text-emerald-400"
						>
							Free preview
						</Badge>
					)}

					<div className="flex shrink-0 items-center gap-0.5">
						<Button
							variant="ghost"
							size="icon-sm"
							aria-label={
								item.isPublished ? "Unpublish lesson" : "Publish lesson"
							}
							disabled={!hasContent || updateMutation.isPending}
							onClick={() =>
								updateMutation.mutate({
									id: item.id,
									data: { isPublished: !item.isPublished },
								})
							}
						>
							{item.isPublished ? <EyeIcon /> : <EyeOffIcon />}
						</Button>
						<Button
							variant="ghost"
							size="icon-sm"
							aria-label="Edit lesson"
							onClick={() => setIsEditOpen(true)}
						>
							<PencilIcon />
						</Button>
						<Button
							variant="ghost"
							size="icon-sm"
							aria-label="Delete lesson"
							className="text-muted-foreground hover:text-destructive"
							onClick={() => setIsDeleteOpen(true)}
						>
							<Trash2Icon />
						</Button>
					</div>
				</div>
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
