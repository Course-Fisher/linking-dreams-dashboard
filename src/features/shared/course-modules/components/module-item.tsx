"use client";

import { useSortable } from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import {
	ChevronDownIcon,
	ChevronUpIcon,
	GripVerticalIcon,
	PlayIcon,
	SquareIcon,
} from "lucide-react";
import { useState } from "react";
import { CreatorBadge } from "#/components/shared/creator-badge";
import { DeleteDialog } from "#/components/shared/dialog/delete-dialog";
import { FormDialog } from "#/components/shared/dialog/form-dialog";
import type { ReorderControls } from "#/components/shared/draggable-list";
import { Badge } from "#/components/ui/badge";
import { Button } from "#/components/ui/button";
import {
	Item,
	ItemActions,
	ItemContent,
	ItemDescription,
	ItemMedia,
	ItemTitle,
} from "#/components/ui/item";
import { ModuleForm } from "#/features/shared/course-modules/components/module-form";
import { ModuleStatusBadge } from "#/features/shared/course-modules/components/module-status-badge";
import {
	useDeleteCourseModule,
	useUpdateCourseModule,
} from "#/features/shared/course-modules/mutations";
import {
	type ICourseModule,
	isSlotType,
	type ModuleType,
} from "#/features/shared/course-modules/types";
import { moduleLifecycleAction } from "#/features/shared/course-modules/utils";
import {
	IconAction,
	RowActions,
} from "#/features/shared/courses/components/row-actions";
import { useHasPermission } from "#/features/shared/organization/use-permission";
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
	onSelect,
	reorder,
}: {
	item: ICourseModule;
	courseId: string;
	onSelect: (item: ICourseModule) => void;
	reorder?: ReorderControls;
}) {
	const [isEditOpen, setIsEditOpen] = useState(false);
	const [isDeleteOpen, setIsDeleteOpen] = useState(false);

	const toggleMutation = useUpdateCourseModule(courseId);
	const statusMutation = useUpdateCourseModule(courseId);
	const canUpdate = useHasPermission("courses", "update");

	const lifecycle = moduleLifecycleAction(item);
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
					"transition-colors duration-200 hover:border-primary/30",
					item.isPublished && "border-primary/40",
				)}
			>
				<ItemMedia>
					<Button
						type="button"
						variant="ghost"
						size="icon-sm"
						aria-label={`Drag to reorder live class "${item.title}"`}
						className="shrink-0 cursor-grab touch-none text-muted-foreground active:cursor-grabbing"
						{...attributes}
						{...listeners}
					>
						<GripVerticalIcon />
					</Button>
					{reorder && (
						<div className="flex shrink-0 flex-col">
							<IconAction
								label={`Move "${item.title}" up`}
								tooltip="Move up"
								disabled={!reorder.canMoveUp}
								onClick={reorder.moveUp}
							>
								<ChevronUpIcon />
							</IconAction>
							<IconAction
								label={`Move "${item.title}" down`}
								tooltip="Move down"
								disabled={!reorder.canMoveDown}
								onClick={reorder.moveDown}
							>
								<ChevronDownIcon />
							</IconAction>
						</div>
					)}
				</ItemMedia>

				{isSlotType(item.type) ? (
					<div className="flex min-w-0 flex-1">
						<ItemContent>
							<ItemTitle>
								<span className="truncate">
									{item.order}. {item.title}
								</span>
								<ModuleStatusBadge status={item.status} />
								{!item.isPublished && <Badge variant="neutral">Draft</Badge>}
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
								<CreatorBadge isAdminCreated={item.isAdminCreated} />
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
									{item.order}. {item.title}
								</span>
								<ModuleStatusBadge status={item.status} />
								{!item.isPublished && <Badge variant="neutral">Draft</Badge>}
								<CreatorBadge isAdminCreated={item.isAdminCreated} />
							</ItemTitle>
							<ItemDescription>
								{item.price != null && `Price: ${item.price}`}
							</ItemDescription>
						</ItemContent>
					</button>
				)}

				<ItemActions>
					{canUpdate && lifecycle && (
						<IconAction
							label={`${lifecycle.label} "${item.title}"`}
							tooltip={lifecycle.label}
							onClick={() =>
								statusMutation.mutate({
									id: item.id,
									data: { status: lifecycle.next },
								})
							}
							disabled={statusMutation.isPending}
							isPending={statusMutation.isPending}
						>
							{lifecycle.next === "live" ? (
								<PlayIcon className="text-success" />
							) : (
								<SquareIcon />
							)}
						</IconAction>
					)}
					<RowActions
						noun="live class"
						isPublished={item.isPublished}
						onTogglePublish={() =>
							toggleMutation.mutate({
								id: item.id,
								data: { isPublished: !item.isPublished },
							})
						}
						isTogglePending={toggleMutation.isPending}
						onEdit={() => setIsEditOpen(true)}
						onDelete={() => setIsDeleteOpen(true)}
					/>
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
