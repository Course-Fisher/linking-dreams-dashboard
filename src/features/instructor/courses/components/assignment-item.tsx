"use client";

import { useSortable } from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import {
	ClipboardListIcon,
	EditIcon,
	GripVerticalIcon,
	TrashIcon,
} from "lucide-react";
import { useState } from "react";
import { DeleteDialog } from "#/components/shared/dialog/delete-dialog";
import { FormDialog } from "#/components/shared/dialog/form-dialog";
import { stripHtml } from "#/components/tiptap";
import { Badge } from "#/components/ui/badge";
import { Bubble, BubbleContent } from "#/components/ui/bubble";
import { Button } from "#/components/ui/button";
import {
	Message,
	MessageContent,
	MessageFooter,
	MessageHeader,
} from "#/components/ui/message";
import { AssignmentForm } from "#/features/shared/assignments/components/assignment-form";
import { AssignmentSubmissionsDialog } from "#/features/shared/assignments/components/assignment-submissions-dialog";
import {
	useDeleteAssignment,
	useUpdateAssignment,
} from "#/features/shared/assignments/mutations";
import type { IAssignment } from "#/features/shared/assignments/types";
import { ResourcePreviewDialog } from "#/features/shared/courses/components/resource-preview-dialog";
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
		opacity: isDragging ? 0.5 : 1,
	};

	return (
		<>
			<div ref={setNodeRef} style={style}>
				<Message align="end">
					<MessageContent>
						<MessageHeader>
							<button
								type="button"
								{...attributes}
								{...listeners}
								aria-label="Drag to reorder assignment"
								className="cursor-grab active:cursor-grabbing"
							>
								<GripVerticalIcon className="size-3" />
							</button>
							<ClipboardListIcon className="size-3" />
							<span className="line-clamp-1">{item.title}</span>
							{item.isFree && <Badge variant="outline">Free</Badge>}
							{item.maxScore != null && (
								<Badge variant="outline">/{item.maxScore}</Badge>
							)}
						</MessageHeader>
						<Bubble variant="muted" className="w-full">
							<BubbleContent asChild className="w-full">
								<button
									type="button"
									className="text-left"
									onClick={() => setIsPreviewOpen(true)}
								>
									{item.dueAt
										? `Due ${formatDateTime(item.dueAt)}`
										: stripHtml(item.description) || "No description"}
								</button>
							</BubbleContent>
						</Bubble>
						<MessageFooter className="gap-1">
							<Button
								variant="outline"
								size="sm"
								onClick={() => setIsSubmissionsOpen(true)}
							>
								Submissions
							</Button>
							<Button
								variant="ghost"
								size="icon-sm"
								onClick={() => setIsEditOpen(true)}
							>
								<EditIcon />
							</Button>
							<Button
								variant="ghost"
								size="icon-sm"
								onClick={() => setIsDeleteOpen(true)}
							>
								<TrashIcon />
							</Button>
						</MessageFooter>
					</MessageContent>
				</Message>
			</div>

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
