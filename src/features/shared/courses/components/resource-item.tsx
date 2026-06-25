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
import { EditDialog } from "#/components/shared/dialog/edit-dialog";
import { Badge } from "#/components/ui/badge";
import { Button } from "#/components/ui/button";
import { ResourceForm } from "#/features/shared/courses/components/resource-form";
import {
	useDeleteResource,
	useUpdateResource,
} from "#/features/shared/resources/mutations";
import type { IResource } from "#/features/shared/resources/types";
import {
	Item,
	ItemActions,
	ItemContent,
	ItemDescription,
	ItemMedia,
	ItemTitle,
} from "@/components/ui/item";

export function ResourceItem({
	item,
	isAdmin,
}: {
	item: IResource;
	isAdmin?: boolean;
}) {
	const [isEditOpen, setIsEditOpen] = useState(false);
	const [isDeleteOpen, setIsDeleteOpen] = useState(false);

	const updateMutation = useUpdateResource(!!isAdmin, () =>
		setIsEditOpen(false),
	);
	const deleteMutation = useDeleteResource(!!isAdmin, () =>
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
				<Item variant="muted">
					<ItemMedia variant="icon" {...attributes} {...listeners}>
						<GripVerticalIcon className="cursor-grab active:cursor-grabbing" />
					</ItemMedia>
					<ItemContent>
						<ItemTitle>{item.title}</ItemTitle>
						<ItemDescription>{item.description || item.url}</ItemDescription>
					</ItemContent>
					<ItemActions>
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

			{isEditOpen && (
				<EditDialog
					title="Edit Resource"
					description="Update the resource details"
					isOpen={isEditOpen}
					onOpenChange={setIsEditOpen}
				>
					<ResourceForm
						initialValues={item}
						onSubmit={(values) =>
							updateMutation.mutate({ id: item.id, data: values })
						}
						isPending={updateMutation.isPending}
					/>
				</EditDialog>
			)}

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
