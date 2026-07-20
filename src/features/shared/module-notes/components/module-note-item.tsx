"use client";

import { EditIcon, StickyNoteIcon, TrashIcon } from "lucide-react";
import { useState } from "react";
import { DeleteDialog } from "#/components/shared/dialog/delete-dialog";
import { FormDialog } from "#/components/shared/dialog/form-dialog";
import { PublishToggleButton } from "#/components/shared/publish-toggle-button";
import { RichTextContent } from "#/components/tiptap";
import { Bubble, BubbleContent } from "#/components/ui/bubble";
import { Button } from "#/components/ui/button";
import {
	Message,
	MessageContent,
	MessageFooter,
	MessageHeader,
} from "#/components/ui/message";
import { ModuleNoteForm } from "#/features/shared/module-notes/components/module-note-form";
import type { IUpdateModuleNotePayload } from "#/features/shared/module-notes/schema";
import type { IModuleNote } from "#/features/shared/module-notes/types";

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

	const updateMutation = useUpdateModuleNote(moduleId, () =>
		setIsEditOpen(false),
	);
	const deleteMutation = useDeleteModuleNote(moduleId, () =>
		setIsDeleteOpen(false),
	);

	return (
		<>
			<Message align="end">
				<MessageContent>
					<MessageHeader>
						<StickyNoteIcon className="size-3" />
						<span>{item.title}</span>
					</MessageHeader>
					<Bubble variant={item.isPublished ? "default" : "muted"}>
						<BubbleContent>
							<RichTextContent html={item.content} />
						</BubbleContent>
					</Bubble>
					<MessageFooter className="gap-1">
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
