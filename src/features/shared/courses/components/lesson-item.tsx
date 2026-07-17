"use client";

import { useSortable } from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import {
	ChevronDownIcon,
	ClockIcon,
	FileTextIcon,
	GripVerticalIcon,
	MoreVerticalIcon,
	PencilIcon,
	PlayIcon,
	Trash2Icon,
} from "lucide-react";
import { useState } from "react";
import { DeleteDialog } from "#/components/shared/dialog/delete-dialog";
import { FormDialog } from "#/components/shared/dialog/form-dialog";
import { PublishToggleButton } from "#/components/shared/publish-toggle-button";
import { Badge } from "#/components/ui/badge";
import { Button } from "#/components/ui/button";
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
import type { ICreateLessonPayload } from "#/features/shared/lessons/schema";
import type { ILesson } from "#/features/shared/lessons/types";
import { cn } from "#/lib/utils";
import { LessonForm } from "./lesson-form";

interface LessonItemProps {
	item: ILesson;
	expandedContent: React.ReactNode;
	onTogglePublish: () => void;
	isTogglePending?: boolean;
	isEditOpen: boolean;
	onEditOpenChange: (open: boolean) => void;
	onEditSubmit: (values: ICreateLessonPayload) => void;
	isEditPending: boolean;
	isDeleteOpen: boolean;
	onDeleteOpenChange: (open: boolean) => void;
	onDelete: () => void;
	isDeletePending: boolean;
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

export function LessonItem({
	item,
	expandedContent,
	onTogglePublish,
	isTogglePending,
	isEditOpen,
	onEditOpenChange,
	onEditSubmit,
	isEditPending,
	isDeleteOpen,
	onDeleteOpenChange,
	onDelete,
	isDeletePending,
}: LessonItemProps) {
	const [isExpanded, setIsExpanded] = useState(false);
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
	const duration = formatDuration(item.videoDuration);

	return (
		<>
			<div ref={setNodeRef} style={style} className="rounded-lg border">
				<Item
					variant={item.isPublished ? "default" : "muted"}
					className="border-none"
				>
					<ItemMedia
						variant="icon"
						aria-label={`Drag to reorder lesson "${item.title}"`}
						{...attributes}
						{...listeners}
					>
						<GripVerticalIcon className="cursor-grab active:cursor-grabbing" />
					</ItemMedia>
					<ItemContent>
						<ItemTitle>
							<button
								type="button"
								onClick={() => setIsExpanded((prev) => !prev)}
								className="flex min-w-0 items-center gap-1.5 truncate text-left hover:underline"
								aria-expanded={isExpanded}
							>
								<span className="truncate">{item.title}</span>
								<ChevronDownIcon
									className={cn(
										"size-3.5 shrink-0 text-muted-foreground transition-transform",
										isExpanded && "rotate-180",
									)}
								/>
							</button>
							{item.isFreePreview && (
								<Badge variant="outline" className="badge-success shrink-0">
									Free preview
								</Badge>
							)}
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
						<PublishToggleButton
							isPublished={item.isPublished}
							size="sm"
							className="shrink-0"
							disabled={!hasContent || isTogglePending}
							onClick={onTogglePublish}
						/>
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
							<DropdownMenuContent align="end">
								<DropdownMenuGroup>
									<DropdownMenuItem onClick={() => onEditOpenChange(true)}>
										<PencilIcon />
										Edit
									</DropdownMenuItem>
									<DropdownMenuItem
										variant="destructive"
										onClick={() => onDeleteOpenChange(true)}
									>
										<Trash2Icon />
										Delete
									</DropdownMenuItem>
								</DropdownMenuGroup>
							</DropdownMenuContent>
						</DropdownMenu>
					</ItemActions>
				</Item>

				{isExpanded && (
					<div className="border-t px-3 py-3">{expandedContent}</div>
				)}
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
