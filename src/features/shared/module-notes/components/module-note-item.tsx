"use client";

import {
	CheckIcon,
	EditIcon,
	StickyNoteIcon,
	TrashIcon,
	XIcon,
} from "lucide-react";
import { useState } from "react";
import { AudienceAvatarGroup } from "#/components/shared/audience-avatar-group";
import { CreatorBadge } from "#/components/shared/creator-badge";
import { DeleteDialog } from "#/components/shared/dialog/delete-dialog";
import { FormDialog } from "#/components/shared/dialog/form-dialog";
import { ModuleItemCard } from "#/components/shared/module-item-card";
import { stripHtml } from "#/components/tiptap";
import { IconAction } from "#/features/shared/courses/components/row-actions";
import { ModuleNoteForm } from "#/features/shared/module-notes/components/module-note-form";
import { ModuleNotePreviewDialog } from "#/features/shared/module-notes/components/module-note-preview-dialog";
import type { IUpdateModuleNotePayload } from "#/features/shared/module-notes/schema";
import type { IModuleNote } from "#/features/shared/module-notes/types";
import { useHasPermission } from "#/features/shared/organization/use-permission";

type UseUpdateModuleNote = (
	moduleId: string,
	onSuccess?: () => void,
) => {
	mutate: (vars: { id: string; data: IUpdateModuleNotePayload }) => void;
	isPending: boolean;
};

type UseDeleteModuleNote = (
	moduleId: string,
	onSuccess?: () => void,
) => { mutate: (id: string) => void; isPending: boolean };

export function ModuleNoteItem({
	item,
	moduleId,
	courseId,
	useUpdateModuleNote,
	useDeleteModuleNote,
}: {
	item: IModuleNote;
	moduleId: string;
	courseId: string;
	useUpdateModuleNote: UseUpdateModuleNote;
	useDeleteModuleNote: UseDeleteModuleNote;
}) {
	const [isEditOpen, setIsEditOpen] = useState(false);
	const [isDeleteOpen, setIsDeleteOpen] = useState(false);
	const [isPreviewOpen, setIsPreviewOpen] = useState(false);
	const canUpdate = useHasPermission("courses", "update");
	const canDelete = useHasPermission("courses", "delete");

	const updateMutation = useUpdateModuleNote(moduleId, () =>
		setIsEditOpen(false),
	);
	const deleteMutation = useDeleteModuleNote(moduleId, () =>
		setIsDeleteOpen(false),
	);

	const hasActions = canUpdate || canDelete;
	const body = stripHtml(item.content).trim();

	return (
		<>
			<ModuleItemCard
				icon={<StickyNoteIcon className="size-4 shrink-0" />}
				title={item.title}
				badges={<CreatorBadge isAdminCreated={item.isAdminCreated} />}
				isPublished={item.isPublished}
				onClick={() => setIsPreviewOpen(true)}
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
										label={item.isPublished ? "Unpublish note" : "Publish note"}
										tooltip={item.isPublished ? "Unpublish" : "Publish"}
										onClick={() =>
											updateMutation.mutate({
												id: item.id,
												data: { isPublished: !item.isPublished },
											})
										}
										isPending={updateMutation.isPending}
									>
										{item.isPublished ? (
											<XIcon />
										) : (
											<CheckIcon className="text-success" />
										)}
									</IconAction>
								)}
								{canUpdate && (
									<IconAction
										label="Edit note"
										tooltip="Edit"
										onClick={() => setIsEditOpen(true)}
									>
										<EditIcon />
									</IconAction>
								)}
								{canDelete && (
									<IconAction
										label="Delete note"
										tooltip="Delete"
										onClick={() => setIsDeleteOpen(true)}
										destructive
									>
										<TrashIcon />
									</IconAction>
								)}
							</>
						) : (
							<span className="text-xs text-muted-foreground">
								{item.isPublished ? "Published" : "Draft"}
							</span>
						)}
					</>
				}
			>
				{body && <p className="whitespace-pre-wrap">{body}</p>}
			</ModuleItemCard>

			<ModuleNotePreviewDialog
				item={item}
				open={isPreviewOpen}
				onOpenChange={setIsPreviewOpen}
			/>

			<FormDialog
				title="Edit note"
				description="Update the content of the note"
				open={isEditOpen}
				onOpenChange={setIsEditOpen}
			>
				<ModuleNoteForm
					courseId={courseId}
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
		</>
	);
}
