"use client";

import { useSortable } from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import {
	GripVerticalIcon,
	MoreVerticalIcon,
	PencilIcon,
	Trash2Icon,
} from "lucide-react";
import { DeleteDialog } from "#/components/shared/dialog/delete-dialog";
import { FormDialog } from "#/components/shared/dialog/form-dialog";
import { PublishToggleButton } from "#/components/shared/publish-toggle-button";
import { stripHtml } from "#/components/tiptap";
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
	onSelect: () => void;
	courseIsFree?: boolean;
	courseIsPublished?: boolean;
}

export function SectionItem({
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
	onSelect,
	courseIsFree,
	courseIsPublished,
}: SectionItemProps) {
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
								aria-label={`Drag to reorder section "${item.title}"`}
								className="shrink-0 cursor-grab text-muted-foreground active:cursor-grabbing"
							>
								<GripVerticalIcon />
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
		</>
	);
}
