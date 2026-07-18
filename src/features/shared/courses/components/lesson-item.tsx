"use client";

import { useSortable } from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import {
	ArrowDownIcon,
	ArrowUpIcon,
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
import { ViewDialog } from "#/components/shared/dialog/view-dialog";
import type { ReorderControls } from "#/components/shared/draggable-list";
import { PublishToggleButton } from "#/components/shared/publish-toggle-button";
import { RichTextContent } from "#/components/tiptap";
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
import { LessonForm } from "./lesson-form";

interface LessonItemProps {
	item: ILesson;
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
	/** Menu-driven reordering. The drag handle is not operable without a
	 * pointer, so this is the path for keyboard and screen reader users. */
	reorder?: ReorderControls;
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
	reorder,
}: LessonItemProps) {
	const [isPreviewOpen, setIsPreviewOpen] = useState(false);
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
				<Item variant={item.isPublished ? "default" : "muted"}>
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
							<TypeIcon className="size-3.5 shrink-0 text-muted-foreground" />
							<button
								type="button"
								className="truncate text-left hover:underline"
								onClick={() => setIsPreviewOpen(true)}
							>
								{item.title}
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
									{reorder && (
										<>
											<DropdownMenuItem
												disabled={!reorder.canMoveUp}
												onClick={reorder.moveUp}
											>
												<ArrowUpIcon />
												Move up
											</DropdownMenuItem>
											<DropdownMenuItem
												disabled={!reorder.canMoveDown}
												onClick={reorder.moveDown}
											>
												<ArrowDownIcon />
												Move down
											</DropdownMenuItem>
										</>
									)}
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

			<ViewDialog
				title={item.title}
				open={isPreviewOpen}
				onOpenChange={setIsPreviewOpen}
			>
				<div className="flex flex-col gap-4">
					<div className="flex flex-wrap gap-1.5">
						<Badge variant="outline" className="capitalize">
							{item.type}
						</Badge>
						<Badge variant={item.isPublished ? "default" : "secondary"}>
							{item.isPublished ? "Published" : "Draft"}
						</Badge>
						{item.isFreePreview && (
							<Badge variant="outline">Free preview</Badge>
						)}
						{duration && <Badge variant="outline">{duration}</Badge>}
					</div>

					{item.type === "video" && item.videoUrl ? (
						<video
							src={item.videoUrl}
							controls
							className="aspect-video w-full rounded-md bg-black"
						>
							<track kind="captions" />
						</video>
					) : item.content ? (
						<RichTextContent html={item.content} className="text-sm" />
					) : (
						<p className="text-sm text-muted-foreground">No content yet.</p>
					)}
				</div>
			</ViewDialog>
		</>
	);
}
