"use client";

import { useSortable } from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import { ClipboardListIcon } from "lucide-react";
import { useState } from "react";
import { DeleteDialog } from "#/components/shared/dialog/delete-dialog";
import { FormDialog } from "#/components/shared/dialog/form-dialog";
import { stripHtml } from "#/components/tiptap";
import { Badge } from "#/components/ui/badge";
import { Button } from "#/components/ui/button";
import { AssignmentForm } from "#/features/shared/assignments/components/assignment-form";
import { AssignmentSubmissionsDialog } from "#/features/shared/assignments/components/assignment-submissions-dialog";
import {
	useDeleteAssignment,
	useUpdateAssignment,
} from "#/features/shared/assignments/mutations";
import type { IAssignment } from "#/features/shared/assignments/types";
import { ResourcePreviewDialog } from "#/features/shared/courses/components/resource-preview-dialog";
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
	const [isPreviewOpen, setIsPreviewOpen] = useState(false);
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
					icon={ClipboardListIcon}
					badges={
						<>
							{item.isFree && <Badge variant="outline">Free</Badge>}
							{item.maxScore != null && (
								<Badge variant="outline">/{item.maxScore}</Badge>
							)}
						</>
					}
					onView={() => setIsPreviewOpen(true)}
					fileUrl={item.files[0]?.url}
					onEdit={canUpdate ? () => setIsEditOpen(true) : undefined}
					onDelete={canDelete ? () => setIsDeleteOpen(true) : undefined}
					dragHandleProps={{ ...attributes, ...listeners }}
					dragLabel="Drag to reorder assignment"
					noun="assignment"
				>
					<Button
						variant="outline"
						size="sm"
						onClick={() => setIsSubmissionsOpen(true)}
					>
						Submissions
					</Button>
				</AttachmentItem>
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
					assignmentId={item.id}
					title={item.title}
					isOpen={isSubmissionsOpen}
					onOpenChange={setIsSubmissionsOpen}
				/>
			)}

			<ResourcePreviewDialog
				item={{
					title: item.title,
					type: "assignment",
					description: item.description,
					isFree: item.isFree,
					files: item.files,
					metadata: { dueAt: item.dueAt, maxScore: item.maxScore },
				}}
				open={isPreviewOpen}
				onOpenChange={setIsPreviewOpen}
			/>
		</>
	);
}
