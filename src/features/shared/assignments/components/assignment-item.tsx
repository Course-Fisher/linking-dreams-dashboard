"use client";

import { useSortable } from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import { useState } from "react";
import { AudienceAvatarGroup } from "#/components/shared/audience-avatar-group";
import { DeleteDialog } from "#/components/shared/dialog/delete-dialog";
import { FormDialog } from "#/components/shared/dialog/form-dialog";
import { stripHtml } from "#/components/tiptap";
import { Badge } from "#/components/ui/badge";
import { AssignmentForm } from "#/features/shared/assignments/components/assignment-form";
import { AssignmentSubmissionsDialog } from "#/features/shared/assignments/components/assignment-submissions-dialog";
import {
	useDeleteAssignment,
	useUpdateAssignment,
} from "#/features/shared/assignments/mutations";
import type { IAssignment } from "#/features/shared/assignments/types";
import { useHasPermission } from "#/features/shared/organization/use-permission";
import { AttachmentItem } from "#/features/shared/resources/components/attachment-item";
import { formatDateTime } from "#/lib/date";

export function AssignmentItem({
	item,
	lessonId,
	courseId,
	sectionId,
}: {
	item: IAssignment;
	lessonId: string;
	courseId: string;
	sectionId: string;
}) {
	const [isEditOpen, setIsEditOpen] = useState(false);
	const [isDeleteOpen, setIsDeleteOpen] = useState(false);
	const [isSubmissionsOpen, setIsSubmissionsOpen] = useState(false);
	const canUpdate = useHasPermission("courses", "update");
	const canDelete = useHasPermission("courses", "delete");

	const updateMutation = useUpdateAssignment(lessonId, () =>
		setIsEditOpen(false),
	);
	const deleteMutation = useDeleteAssignment(lessonId, () =>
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
					extraActions={
						<AudienceAvatarGroup
							studentIds={item.recipientIds}
							courseId={courseId}
							sectionId={sectionId}
						/>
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
					<AssignmentForm
						courseId={courseId}
						sectionId={sectionId}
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
				<AssignmentSubmissionsDialog
					assignment={item}
					isOpen={isSubmissionsOpen}
					onOpenChange={setIsSubmissionsOpen}
				/>
			)}
		</>
	);
}
