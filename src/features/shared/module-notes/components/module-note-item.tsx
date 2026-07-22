"use client";

import { EditIcon, StickyNoteIcon, TrashIcon } from "lucide-react";
import { useState } from "react";
import { DeleteDialog } from "#/components/shared/dialog/delete-dialog";
import { FormDialog } from "#/components/shared/dialog/form-dialog";
import { ModuleItemCard } from "#/components/shared/module-item-card";
import { PublishToggleButton } from "#/components/shared/publish-toggle-button";
import { RichTextContent } from "#/components/tiptap";
import { Button } from "#/components/ui/button";
import { ModuleNoteForm } from "#/features/shared/module-notes/components/module-note-form";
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
	const canUpdate = useHasPermission("courses", "update");
	const canDelete = useHasPermission("courses", "delete");

	const updateMutation = useUpdateModuleNote(moduleId, () =>
		setIsEditOpen(false),
	);
	const deleteMutation = useDeleteModuleNote(moduleId, () =>
		setIsDeleteOpen(false),
	);

	const hasActions = canUpdate || canDelete;

	return (
		<>
			<ModuleItemCard
				icon={<StickyNoteIcon className="size-4 shrink-0" />}
				title={item.title}
				actions={
					hasActions ? (
						<>
							{canUpdate && (
								<PublishToggleButton
									isPublished={item.isPublished}
									size="xs"
									disabled={updateMutation.isPending}
									onClick={() =>
										updateMutation.mutate({
											id: item.id,
											data: { isPublished: !item.isPublished },
										})
									}
								/>
							)}
							{canUpdate && (
								<Button
									variant="ghost"
									size="icon-sm"
									onClick={() => setIsEditOpen(true)}
								>
									<EditIcon />
								</Button>
							)}
							{canDelete && (
								<Button
									variant="ghost"
									size="icon-sm"
									onClick={() => setIsDeleteOpen(true)}
								>
									<TrashIcon />
								</Button>
							)}
						</>
					) : (
						<span className="text-xs text-muted-foreground">
							{item.isPublished ? "Published" : "Draft"}
						</span>
					)
				}
			>
				<RichTextContent html={item.content} />
			</ModuleItemCard>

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
