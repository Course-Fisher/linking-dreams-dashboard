"use client";

import { useSortable } from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import { ClipboardListIcon, EditIcon, TrashIcon } from "lucide-react";
import { useState } from "react";
import { AudienceAvatarGroup } from "#/components/shared/audience-avatar-group";
import { DeleteDialog } from "#/components/shared/dialog/delete-dialog";
import { FormDialog } from "#/components/shared/dialog/form-dialog";
import { ModuleItemCard } from "#/components/shared/module-item-card";
import { stripHtml } from "#/components/tiptap";
import { IconAction } from "#/features/shared/courses/components/row-actions";
import { useHasPermission } from "#/features/shared/organization/use-permission";
import { formatDateTime } from "#/lib/date";
import {
	useDeleteModuleAssignment,
	useUpdateModuleAssignment,
} from "../mutations";
import type { IModuleAssignment } from "../types";
import { ModuleAssignmentForm } from "./module-assignment-form";
import { ModuleAssignmentSubmissionsDialog } from "./module-assignment-submissions-dialog";

export function ModuleAssignmentItem({
	item,
	moduleId,
	courseId,
}: {
	item: IModuleAssignment;
	moduleId: string;
	courseId: string;
}) {
	const [isEditOpen, setIsEditOpen] = useState(false);
	const [isDeleteOpen, setIsDeleteOpen] = useState(false);
	const [isSubmissionsOpen, setIsSubmissionsOpen] = useState(false);
	const canUpdate = useHasPermission("courses", "update");
	const canDelete = useHasPermission("courses", "delete");

	const updateMutation = useUpdateModuleAssignment(moduleId, () =>
		setIsEditOpen(false),
	);
	const deleteMutation = useDeleteModuleAssignment(moduleId, () =>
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

	const meta = [
		item.dueAt ? `Due ${formatDateTime(item.dueAt)}` : null,
		item.maxScore != null ? `${item.maxScore} pts` : null,
	]
		.filter(Boolean)
		.join(" · ");
	const body = stripHtml(item.description).trim();
	const hasActions = canUpdate || canDelete;

	return (
		<>
			<div ref={setNodeRef} style={style}>
				<ModuleItemCard
					className="cursor-grab active:cursor-grabbing"
					icon={<ClipboardListIcon className="size-4 shrink-0" />}
					title={item.title}
					isAdminCreated={item.isAdminCreated}
					onClick={() => setIsSubmissionsOpen(true)}
					dragHandleProps={{ ...attributes, ...listeners }}
					actions={
						<>
							<AudienceAvatarGroup
								studentIds={item.recipientIds}
								courseId={courseId}
							/>
							{hasActions ? (
								<>
									{canUpdate && (
										<IconAction
											label="Edit assignment"
											tooltip="Edit"
											onClick={() => setIsEditOpen(true)}
										>
											<EditIcon />
										</IconAction>
									)}
									{canDelete && (
										<IconAction
											label="Delete assignment"
											tooltip="Delete"
											onClick={() => setIsDeleteOpen(true)}
											destructive
										>
											<TrashIcon />
										</IconAction>
									)}
								</>
							) : (
								<span className="text-xs text-muted-foreground">View only</span>
							)}
						</>
					}
				>
					{(meta || body) && (
						<div className="flex flex-col gap-1">
							{meta && <p className="font-medium text-foreground/70">{meta}</p>}
							{body && <p className="whitespace-pre-wrap">{body}</p>}
						</div>
					)}
				</ModuleItemCard>
			</div>

			{canUpdate && (
				<FormDialog
					title="Edit assignment"
					description="Update the assignment details"
					open={isEditOpen}
					onOpenChange={setIsEditOpen}
				>
					<ModuleAssignmentForm
						courseId={courseId}
						initialValues={item}
						onSubmit={(values) =>
							updateMutation.mutate({ id: item.id, data: values })
						}
						isPending={updateMutation.isPending}
						onCancel={() => setIsEditOpen(false)}
					/>
				</FormDialog>
			)}

			{isDeleteOpen && (
				<DeleteDialog
					isOpen={isDeleteOpen}
					onOpenChange={setIsDeleteOpen}
					isPending={deleteMutation.isPending}
					onConfirm={() => deleteMutation.mutate(item.id)}
				/>
			)}

			{isSubmissionsOpen && (
				<ModuleAssignmentSubmissionsDialog
					assignment={item}
					isOpen={isSubmissionsOpen}
					onOpenChange={setIsSubmissionsOpen}
				/>
			)}
		</>
	);
}
