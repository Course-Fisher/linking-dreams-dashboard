"use client";

import { useSortable } from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import { GripVerticalIcon, PencilIcon, Trash2Icon } from "lucide-react";
import type { ReactNode } from "react";
import { DeleteDialog } from "#/components/shared/dialog/delete-dialog";
import { FormDialog } from "#/components/shared/dialog/form-dialog";
import {
	AccordionContent,
	AccordionItem,
	AccordionTrigger,
} from "#/components/ui/accordion";
import { Badge } from "#/components/ui/badge";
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
import { useHasPermission } from "#/features/shared/organization/use-permission";
import type { ICreateSectionPayload } from "#/features/shared/sections/schema";
import type { ISection } from "#/features/shared/sections/types";
import { cn } from "#/lib/utils";
import { IconAction } from "./row-actions";
import { SectionForm } from "./section-form";

interface SectionItemProps {
	item: ISection;
	index: number;
	isEditOpen: boolean;
	onEditOpenChange: (open: boolean) => void;
	onEditSubmit: (values: ICreateSectionPayload) => void;
	isEditPending: boolean;
	isDeleteOpen: boolean;
	onDeleteOpenChange: (open: boolean) => void;
	onDelete: () => void;
	isDeletePending: boolean;
	lessons?: ReactNode;
	courseIsFree?: boolean;
	courseIsPublished?: boolean;
}

export function SectionItem({
	item,
	isEditOpen,
	onEditOpenChange,
	onEditSubmit,
	isEditPending,
	isDeleteOpen,
	onDeleteOpenChange,
	onDelete,
	isDeletePending,
	lessons,
	courseIsFree,
	courseIsPublished,
}: SectionItemProps) {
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
				className="motion-safe:animate-in motion-safe:fade-in-0 motion-safe:duration-300"
			>
				<AccordionItem
					value={String(item.id)}
					className={cn(
						"group rounded-lg border transition-colors duration-200",
						PUBLISH_ROW[tone],
						isDragging && "border-primary/50 ring-2 ring-primary/20",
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
							aria-label={`Drag to reorder section "${item.title}"`}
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

						<AccordionTrigger className="min-w-0 border-none p-0 hover:no-underline **:data-[slot=accordion-trigger-icon]:hidden">
							<ItemContent>
								<ItemTitle>
									<span className="truncate">
										{item.order}. {item.title}
									</span>
									<Badge variant="neutral" className="shrink-0">
										{item.lessonsCount}{" "}
										{item.lessonsCount === 1 ? "lesson" : "lessons"}
									</Badge>
								</ItemTitle>
								{item.description && (
									<ItemDescription>{item.description}</ItemDescription>
								)}
							</ItemContent>
						</AccordionTrigger>

						<ItemActions className="ml-auto">
							{canUpdate && (
								<IconAction
									label={`Edit section "${item.title}"`}
									tooltip="Edit"
									onClick={() => onEditOpenChange(true)}
								>
									<PencilIcon />
								</IconAction>
							)}

							{canDelete && (
								<IconAction
									label={`Delete section "${item.title}"`}
									tooltip="Delete"
									onClick={() => onDeleteOpenChange(true)}
									destructive
								>
									<Trash2Icon />
								</IconAction>
							)}
						</ItemActions>
					</Item>

					<AccordionContent className="border-t bg-background/40 px-3 py-3">
						{lessons}
					</AccordionContent>
				</AccordionItem>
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
