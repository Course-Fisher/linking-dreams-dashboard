"use client";

import { useSortable } from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import {
	EditIcon,
	ExternalLinkIcon,
	GripVerticalIcon,
	TrashIcon,
} from "lucide-react";
import { useState } from "react";
import { DeleteDialog } from "#/components/shared/dialog/delete-dialog";
import { FormDialog } from "#/components/shared/dialog/form-dialog";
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
				<Item variant="muted">
					<ItemMedia variant="icon" {...attributes} {...listeners}>
						<GripVerticalIcon className="cursor-grab active:cursor-grabbing" />
					</ItemMedia>
					<ItemContent>
						<ItemTitle>
							<button
								type="button"
								className="text-left hover:underline"
								onClick={() => setIsPreviewOpen(true)}
							>
								{item.title}
							</button>
						</ItemTitle>
						<ItemDescription>{item.description || item.url}</ItemDescription>
					</ItemContent>
					<ItemActions>
						<SectionBadge
							courseId={String(item.courseId)}
							sectionId={item.sectionId}
							scope={item.scope}
						/>
						{item.isFree && <Badge variant="outline">Free</Badge>}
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
					</ItemActions>
				</Item>
			</div>

			<FormDialog
				title="Edit Resource"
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
