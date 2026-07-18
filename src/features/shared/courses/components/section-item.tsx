"use client";

import { useSortable } from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import {
	ArrowDownIcon,
	ArrowUpIcon,
	ChevronRightIcon,
	InfoIcon,
	MoreVerticalIcon,
	PencilIcon,
	Trash2Icon,
} from "lucide-react";
import { useState } from "react";
import { DeleteDialog } from "#/components/shared/dialog/delete-dialog";
import { FormDialog } from "#/components/shared/dialog/form-dialog";
import { ViewDialog } from "#/components/shared/dialog/view-dialog";
import type { ReorderControls } from "#/components/shared/draggable-list";
import { PublishToggleButton } from "#/components/shared/publish-toggle-button";
import { RichTextContent, stripHtml } from "#/components/tiptap";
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
	ItemTitle,
} from "#/components/ui/item";
import type { ICreateSectionPayload } from "#/features/shared/sections/schema";
import type { ISection } from "#/features/shared/sections/types";
import { cn } from "#/lib/utils";
import { SectionForm } from "./section-form";

interface SectionItemProps {
	item: ISection;
	index: number;
	onTogglePublish: () => void;
	isTogglePending?: boolean;
	isEditOpen: boolean;
	onEditOpenChange: (open: boolean) => void;
	onEditSubmit: (values: ICreateSectionPayload) => void;
	isEditPending: boolean;
	isDeleteOpen: boolean;
	onDeleteOpenChange: (open: boolean) => void;
	onDelete: () => void;
	isDeletePending: boolean;
	/** Drill into this section's Lessons/Announcements/Resources detail view. */
	onSelect: () => void;
	/** Parent course is free — sections can't be individually priced. */
	courseIsFree?: boolean;
	/** Parent course is published — pricing is locked. */
	courseIsPublished?: boolean;
	/** Menu-driven reordering. The drag handle is not operable without a
	 * pointer, so this is the path for keyboard and screen reader users. */
	reorder?: ReorderControls;
}

export function SectionItem({
	item,
	index,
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
	onSelect,
	courseIsFree,
	courseIsPublished,
	reorder,
}: SectionItemProps) {
	const [isPreviewOpen, setIsPreviewOpen] = useState(false);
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
				className="motion-safe:animate-in motion-safe:fade-in-0 motion-safe:duration-300"
			>
				<div
					className={cn(
						"group rounded-lg border bg-card transition-colors duration-200",
						"hover:border-primary/30",
						isDragging && "border-primary/50 ring-2 ring-primary/20",
					)}
				>
					<div className="flex w-full items-center justify-between gap-1.5 pr-2 pl-1">
						<div className="flex min-w-0 flex-1 items-center gap-1.5">
							<Button
								type="button"
								variant="ghost"
								size="icon-sm"
								{...attributes}
								{...listeners}
								aria-label="Drag to reorder section"
								className="shrink-0 cursor-grab rounded-md bg-muted text-xs font-bold tabular-nums text-muted-foreground transition-colors group-hover:bg-primary/10 group-hover:text-primary active:cursor-grabbing"
							>
								{index + 1}
							</Button>

							<button
								type="button"
								onClick={onSelect}
								className="flex min-w-0 flex-1 items-center gap-2 rounded-md py-3 text-left outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-1 focus-visible:ring-offset-background"
							>
								<Item
									variant="default"
									className="w-full gap-3 border-none bg-transparent p-0"
								>
									<ItemContent>
										<ItemTitle>
											<span className="truncate">{item.title}</span>
											{item.lessonsCount !== undefined && (
												<Badge
													variant="outline"
													className="shrink-0 font-normal tabular-nums"
												>
													{item.lessonsCount}{" "}
													{item.lessonsCount === 1 ? "lesson" : "lessons"}
												</Badge>
											)}
											<span
												className={cn(
													"inline-flex shrink-0 items-center rounded-sm px-2 py-0.5 text-xs font-medium",
													item.isPublished ? "badge-success" : "badge-warning",
												)}
											>
												{item.isPublished ? "Published" : "Draft"}
											</span>
										</ItemTitle>
										{item.description && (
											<ItemDescription>
												{stripHtml(item.description)}
											</ItemDescription>
										)}
									</ItemContent>
								</Item>
								<ChevronRightIcon className="size-4 shrink-0 text-muted-foreground/50 transition-transform group-hover:translate-x-0.5" />
							</button>
						</div>

						<ItemActions>
							<PublishToggleButton
								isPublished={item.isPublished}
								size="sm"
								className="shrink-0"
								disabled={(item.lessonsCount ?? 0) === 0 || isTogglePending}
								onClick={onTogglePublish}
							/>
							<DropdownMenu>
								<DropdownMenuTrigger asChild>
									<Button
										variant="ghost"
										size="icon-sm"
										aria-label="Section actions"
										className="shrink-0"
									>
										<MoreVerticalIcon />
									</Button>
								</DropdownMenuTrigger>
								<DropdownMenuContent align="end">
									<DropdownMenuGroup>
										<DropdownMenuItem onClick={() => setIsPreviewOpen(true)}>
											<InfoIcon />
											View
										</DropdownMenuItem>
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
					</div>
				</div>
			</div>

			<FormDialog
				title="Edit section"
				description="Update the content of the section"
				open={isEditOpen}
				onOpenChange={onEditOpenChange}
			>
				<SectionForm
					initialValues={item}
					onSubmit={onEditSubmit}
					isPending={isEditPending}
					onCancel={() => onEditOpenChange(false)}
					courseIsFree={courseIsFree}
					courseIsPublished={courseIsPublished}
				/>
			</FormDialog>

			{isDeleteOpen && (
				<DeleteDialog
					title={`Delete "${item.title}"?`}
					description={
						(item.lessonsCount ?? 0) > 0
							? `This section and its ${item.lessonsCount} ${
									item.lessonsCount === 1 ? "lesson" : "lessons"
								} will be permanently deleted. This cannot be undone.`
							: "This section will be permanently deleted. This cannot be undone."
					}
					confirmLabel="Delete section"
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
						<Badge variant={item.isPublished ? "default" : "secondary"}>
							{item.isPublished ? "Published" : "Draft"}
						</Badge>
						{item.isFree && <Badge variant="outline">Free</Badge>}
						{item.price != null && (
							<Badge variant="outline">${item.price} individually</Badge>
						)}
					</div>
					{item.description ? (
						<RichTextContent html={item.description} className="text-sm" />
					) : (
						<p className="text-sm text-muted-foreground">No description yet.</p>
					)}
					<p className="text-xs text-muted-foreground">
						{item.lessonsCount ?? 0}{" "}
						{item.lessonsCount === 1 ? "lesson" : "lessons"}
					</p>
				</div>
			</ViewDialog>
		</>
	);
}
