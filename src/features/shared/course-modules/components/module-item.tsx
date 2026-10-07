"use client";

import { useSortable } from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import { GripVerticalIcon, PencilIcon, Trash2Icon } from "lucide-react";
import { useState } from "react";
import { DeleteDialog } from "#/components/shared/dialog/delete-dialog";
import { FormDialog } from "#/components/shared/dialog/form-dialog";
import { Badge } from "#/components/ui/badge";
import {
	Item,
	ItemActions,
	ItemContent,
	ItemDescription,
	ItemMedia,
	ItemTitle,
} from "#/components/ui/item";
import { ModuleForm } from "#/features/shared/course-modules/components/module-form";
import {
	MODULE_STATUS_MEDIA,
	MODULE_STATUS_ROW,
} from "#/features/shared/course-modules/components/module-status-badge";
import { useDeleteCourseModule } from "#/features/shared/course-modules/mutations";
import {
	type ICourseModule,
	isSlotType,
	type ModuleType,
} from "#/features/shared/course-modules/types";
import { IconAction } from "#/features/shared/courses/components/row-actions";
import { useHasPermission } from "#/features/shared/organization/use-permission";
import { formatDate } from "#/lib/date";
import { cn } from "#/lib/utils";

export const SLOT_BADGE: Record<
	Exclude<ModuleType, "regular">,
	{ label: string; variant: "warning" | "success" | "info" | "neutral" }
> = {
	offer: { label: "Offer", variant: "warning" },
	payment: { label: "Payment", variant: "success" },
	notification: { label: "Notification", variant: "info" },
	ad: { label: "Ad", variant: "neutral" },
};

export function ModuleItem({
	item,
	courseId,
	classNumber,
	onSelect,
}: {
	item: ICourseModule;
	courseId: string;
	classNumber?: number;
	onSelect: (item: ICourseModule) => void;
}) {
	const [isEditOpen, setIsEditOpen] = useState(false);
	const [isDeleteOpen, setIsDeleteOpen] = useState(false);

	const canUpdate = useHasPermission("courses", "update");
	const canDelete = useHasPermission("courses", "delete");

	const deleteMutation = useDeleteCourseModule(courseId, () =>
		setIsDeleteOpen(false),
	);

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
			<Item
				ref={setNodeRef}
				style={style}
				variant="outline"
				className={cn(
					"transition-colors duration-200",
					MODULE_STATUS_ROW[item.status] ?? "border-border bg-card",
					!item.isPublished && "opacity-75",
				)}
			>
				<ItemMedia
					variant="icon"
					title={
						item.isAdminCreated == null
							? `Drag to reorder "${item.title}"`
							: `${item.isAdminCreated ? "Created by an admin" : "Created by the instructor"}, drag to reorder`
					}
					aria-label={`Drag to reorder live class "${item.title}"`}
					className={cn(
						"size-6 cursor-grab touch-none rounded-full border font-semibold text-[11px] active:cursor-grabbing",
						MODULE_STATUS_MEDIA[item.status],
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

				{isSlotType(item.type) ? (
					<div className="flex min-w-0 flex-1">
						<ItemContent>
							<ItemTitle>
								<span className="truncate">{item.title}</span>
								<Badge
									variant={
										SLOT_BADGE[item.type as Exclude<ModuleType, "regular">]
											.variant
									}
								>
									{
										SLOT_BADGE[item.type as Exclude<ModuleType, "regular">]
											.label
									}
								</Badge>
							</ItemTitle>
							<ItemDescription>
								{item.price != null && `Price: ${item.price}`}
							</ItemDescription>
						</ItemContent>
					</div>
				) : (
					<button
						type="button"
						onClick={() => onSelect(item)}
						className="flex min-w-0 flex-1 rounded-md text-left outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-1 focus-visible:ring-offset-background"
					>
						<ItemContent>
							<ItemTitle>
								<span className="truncate">
									{classNumber ?? item.order}. {item.title}
								</span>
								{!item.liveStartedAt && (
									<Badge variant="warning">No date</Badge>
								)}
							</ItemTitle>
							<ItemDescription>
								{[
									item.liveStartedAt
										? formatDate(item.liveStartedAt)
										: "Not scheduled, students see it without a day",
									item.price != null ? `Price: ${item.price}` : null,
								]
									.filter(Boolean)
									.join(" · ")}
							</ItemDescription>
						</ItemContent>
					</button>
				)}

				<ItemActions className="ml-auto">
					{canUpdate && (
						<IconAction
							label={`Edit "${item.title}"`}
							tooltip="Edit"
							onClick={() => setIsEditOpen(true)}
						>
							<PencilIcon />
						</IconAction>
					)}

					{canDelete && (
						<IconAction
							label={`Delete "${item.title}"`}
							tooltip="Delete"
							onClick={() => setIsDeleteOpen(true)}
							destructive
						>
							<Trash2Icon />
						</IconAction>
					)}
				</ItemActions>
			</Item>
			<FormDialog
				title="Edit live class"
				description="Update the live class details"
				open={isEditOpen}
				onOpenChange={setIsEditOpen}
			>
				<ModuleForm
					courseId={courseId}
					initialValues={item}
					onCancel={() => setIsEditOpen(false)}
					onSuccess={() => setIsEditOpen(false)}
				/>
			</FormDialog>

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
