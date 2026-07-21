"use client";

import { useSortable } from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import { useState } from "react";
import { DeleteDialog } from "#/components/shared/dialog/delete-dialog";
import { FormDialog } from "#/components/shared/dialog/form-dialog";
import { stripHtml } from "#/components/tiptap";
import { Badge } from "#/components/ui/badge";
import { ResourcePreviewDialog } from "#/features/shared/courses/components/resource-preview-dialog";
import { ModuleResourceForm } from "#/features/shared/module-resources/components/module-resource-form";
import type { IUpdateModuleResourcePayload } from "#/features/shared/module-resources/schema";
import type { IModuleResource } from "#/features/shared/module-resources/types";
import { useHasPermission } from "#/features/shared/organization/use-permission";
import { AttachmentItem } from "#/features/shared/resources/components/attachment-item";

type UseUpdateModuleResource = (
	moduleId: string,
	onSuccess?: () => void,
) => {
	mutate: (vars: { id: string; data: IUpdateModuleResourcePayload }) => void;
	isPending: boolean;
};

type UseDeleteModuleResource = (
	moduleId: string,
	onSuccess?: () => void,
) => { mutate: (id: string) => void; isPending: boolean };

function hostname(url: string) {
	try {
		return new URL(url).hostname.replace(/^www\./, "");
	} catch {
		return url;
	}
}

function subtitle(item: IModuleResource) {
	if (item.description) return stripHtml(item.description);
	if (item.type === "link" && item.url) return hostname(item.url);
	const fileCount = item.files?.length ?? 0;
	if (fileCount > 0) {
		return `${fileCount} file${fileCount === 1 ? "" : "s"}`;
	}
	return null;
}

export function ModuleResourceItem({
	item,
	moduleId,
	courseId,
	useUpdateModuleResource,
	useDeleteModuleResource,
}: {
	item: IModuleResource;
	moduleId: string;
	courseId: string;
	useUpdateModuleResource: UseUpdateModuleResource;
	useDeleteModuleResource: UseDeleteModuleResource;
}) {
	const [isEditOpen, setIsEditOpen] = useState(false);
	const [isDeleteOpen, setIsDeleteOpen] = useState(false);
	const [isPreviewOpen, setIsPreviewOpen] = useState(false);
	const canUpdate = useHasPermission("courses", "update");
	const canDelete = useHasPermission("courses", "delete");

	const updateMutation = useUpdateModuleResource(moduleId, () =>
		setIsEditOpen(false),
	);
	const deleteMutation = useDeleteModuleResource(moduleId, () =>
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

	const fileUrl = item.type === "link" ? undefined : item.files?.[0]?.url;

	return (
		<>
			<div ref={setNodeRef} style={style}>
				<AttachmentItem
					title={item.title}
					description={subtitle(item)}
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
					<ModuleResourceForm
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

			<ResourcePreviewDialog
				item={item}
				open={isPreviewOpen}
				onOpenChange={setIsPreviewOpen}
			/>
		</>
	);
}
