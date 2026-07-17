"use client";

import { useSortable } from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import {
	FileTextIcon,
	ImageIcon,
	LinkIcon,
	type LucideIcon,
	PaperclipIcon,
	VideoIcon,
} from "lucide-react";
import { useState } from "react";
import { DeleteDialog } from "#/components/shared/dialog/delete-dialog";
import { FormDialog } from "#/components/shared/dialog/form-dialog";
import { stripHtml } from "#/components/tiptap";
import { Badge } from "#/components/ui/badge";
import { ResourcePreviewDialog } from "#/features/shared/courses/components/resource-preview-dialog";
import { useHasPermission } from "#/features/shared/organization/use-permission";
import { AttachmentItem } from "#/features/shared/resources/components/attachment-item";
import { ResourceForm } from "#/features/shared/resources/components/resource-form";
import type { IUpdateResourcePayload } from "#/features/shared/resources/schema";
import type {
	IResource,
	ResourceType,
} from "#/features/shared/resources/types";

type UseUpdateResource = (
	lessonId: string,
	onSuccess?: () => void,
) => {
	mutate: (vars: { id: string; data: IUpdateResourcePayload }) => void;
	isPending: boolean;
};

type UseDeleteResource = (
	lessonId: string,
	onSuccess?: () => void,
) => { mutate: (id: string) => void; isPending: boolean };

const ICON_BY_TYPE: Record<ResourceType, LucideIcon> = {
	link: LinkIcon,
	text: FileTextIcon,
	image: ImageIcon,
	video: VideoIcon,
	pdf: PaperclipIcon,
};

function hostname(url: string) {
	try {
		return new URL(url).hostname.replace(/^www\./, "");
	} catch {
		return url;
	}
}

function subtitle(item: IResource) {
	if (item.description) return stripHtml(item.description);
	if (item.type === "link" && item.url) return hostname(item.url);
	if (item.files.length > 0) {
		return `${item.files.length} file${item.files.length === 1 ? "" : "s"}`;
	}
	return null;
}

export function ResourceItem({
	item,
	lessonId,
	courseId,
	sectionId,
	useUpdateResource,
	useDeleteResource,
}: {
	item: IResource;
	lessonId: string;
	courseId: string;
	sectionId: string;
	useUpdateResource: UseUpdateResource;
	useDeleteResource: UseDeleteResource;
}) {
	const [isEditOpen, setIsEditOpen] = useState(false);
	const [isDeleteOpen, setIsDeleteOpen] = useState(false);
	const [isPreviewOpen, setIsPreviewOpen] = useState(false);
	const canUpdate = useHasPermission("courses", "update");
	const canDelete = useHasPermission("courses", "delete");

	const updateMutation = useUpdateResource(lessonId, () =>
		setIsEditOpen(false),
	);
	const deleteMutation = useDeleteResource(lessonId, () =>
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

	const fileUrl = item.type === "link" ? undefined : item.files[0]?.url;

	return (
		<>
			<div ref={setNodeRef} style={style}>
				<AttachmentItem
					title={item.title}
					description={subtitle(item)}
					icon={ICON_BY_TYPE[item.type] ?? LinkIcon}
					thumbnailUrl={item.type === "image" ? item.files[0]?.url : undefined}
					badges={item.isFree && <Badge variant="outline">Free</Badge>}
					onView={() => setIsPreviewOpen(true)}
					fileUrl={fileUrl}
					onEdit={canUpdate ? () => setIsEditOpen(true) : undefined}
					onDelete={canDelete ? () => setIsDeleteOpen(true) : undefined}
					dragHandleProps={{ ...attributes, ...listeners }}
					dragLabel="Drag to reorder resource"
					noun="resource"
				/>
			</div>

			{canUpdate && (
				<FormDialog
					title="Edit resource"
					description="Update the resource details"
					open={isEditOpen}
					onOpenChange={setIsEditOpen}
				>
					<ResourceForm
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

			<ResourcePreviewDialog
				item={item}
				open={isPreviewOpen}
				onOpenChange={setIsPreviewOpen}
			/>
		</>
	);
}
