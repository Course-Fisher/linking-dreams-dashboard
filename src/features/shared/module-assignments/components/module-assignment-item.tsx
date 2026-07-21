"use client";

import { useSortable } from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import { useState } from "react";
import { DeleteDialog } from "#/components/shared/dialog/delete-dialog";
import { FormDialog } from "#/components/shared/dialog/form-dialog";
import { stripHtml } from "#/components/tiptap";
import { Badge } from "#/components/ui/badge";
import { useHasPermission } from "#/features/shared/organization/use-permission";
import { AttachmentItem } from "#/features/shared/resources/components/attachment-item";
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

	const description = item.dueAt
		? `Due ${formatDateTime(item.dueAt)}`
		: stripHtml(item.description) || "No description";

	return (
		<>
			<div ref={setNodeRef} style={style}>
				<AttachmentItem
					title={item.title}
					description={description}
					badges={
						item.maxScore != null && (
							<Badge variant="outline">/{item.maxScore}</Badge>
						)
					}
					onView={() => setIsSubmissionsOpen(true)}
					fileUrl={item.files?.[0]?.url}
					onEdit={canUpdate ? () => setIsEditOpen(true) : undefined}
					onDelete={canDelete ? () => setIsDeleteOpen(true) : undefined}
					dragHandleProps={{ ...attributes, ...listeners }}
					dragLabel="Drag to reorder assignment"
					noun="assignment"
				/>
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
