"use client";

import { useSortable } from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import {
	EditIcon,
	ExternalLinkIcon,
	GripVerticalIcon,
	PaperclipIcon,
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
import {
	useDeleteResource,
	useUpdateResource,
} from "#/features/admin/courses/mutations";
import type { IResource } from "#/features/admin/courses/types";
import { ResourcePreviewDialog } from "#/features/shared/courses/components/resource-preview-dialog";
import { SectionBadge } from "#/features/shared/sections/components/section-badge";
import { ResourceForm } from "./resource-form";

export function ResourceItem({ item }: { item: IResource }) {
	const [isEditOpen, setIsEditOpen] = useState(false);
	const [isDeleteOpen, setIsDeleteOpen] = useState(false);
	const [isPreviewOpen, setIsPreviewOpen] = useState(false);

	const updateMutation = useUpdateResource(() => setIsEditOpen(false));
	const deleteMutation = useDeleteResource(() => setIsDeleteOpen(false));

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
								aria-label="Drag to reorder resource"
								className="cursor-grab active:cursor-grabbing"
							>
								<GripVerticalIcon className="size-3" />
							</button>
							<PaperclipIcon className="size-3" />
							<span className="line-clamp-1">{item.title}</span>
							<SectionBadge
								courseId={String(item.courseId)}
								sectionId={item.sectionId}
								lessonId={item.lessonId}
								scope={item.scope}
							/>
							{item.isFree && <Badge variant="outline">Free</Badge>}
						</MessageHeader>
						<Bubble variant="muted" className="w-full">
							<BubbleContent asChild className="w-full">
								<button
									type="button"
									className="text-left"
									onClick={() => setIsPreviewOpen(true)}
								>
									{stripHtml(item.description) || item.url}
								</button>
							</BubbleContent>
						</Bubble>
						<MessageFooter className="gap-1">
							<Button variant="ghost" size="icon-sm" asChild>
								<a href={item.url} target="_blank" rel="noopener noreferrer">
									<ExternalLinkIcon />
								</a>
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
				title="Edit resource"
				description="Update the resource details"
				open={isEditOpen}
				onOpenChange={setIsEditOpen}
			>
				<ResourceForm
					courseId={String(item.courseId)}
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

			<ResourcePreviewDialog
				item={item}
				open={isPreviewOpen}
				onOpenChange={setIsPreviewOpen}
			/>
		</>
	);
}
