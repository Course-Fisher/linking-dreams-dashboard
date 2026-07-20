"use client";

import {
	EditIcon,
	ExternalLinkIcon,
	MegaphoneIcon,
	TrashIcon,
} from "lucide-react";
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
import { ModuleAnnouncementForm } from "#/features/shared/module-announcements/components/module-announcement-form";
import type { IUpdateModuleAnnouncementPayload } from "#/features/shared/module-announcements/schema";
import type { IModuleAnnouncement } from "#/features/shared/module-announcements/types";

type UseUpdateModuleAnnouncement = (
	moduleId: string,
	onSuccess?: () => void,
) => {
	mutate: (vars: {
		id: string;
		data: IUpdateModuleAnnouncementPayload;
	}) => void;
	isPending: boolean;
};

type UseDeleteModuleAnnouncement = (
	moduleId: string,
	onSuccess?: () => void,
) => { mutate: (id: string) => void; isPending: boolean };

export function ModuleAnnouncementItem({
	item,
	moduleId,
	courseId,
	useUpdateModuleAnnouncement,
	useDeleteModuleAnnouncement,
}: {
	item: IModuleAnnouncement;
	moduleId: string;
	courseId: string;
	useUpdateModuleAnnouncement: UseUpdateModuleAnnouncement;
	useDeleteModuleAnnouncement: UseDeleteModuleAnnouncement;
}) {
	const [isEditOpen, setIsEditOpen] = useState(false);
	const [isDeleteOpen, setIsDeleteOpen] = useState(false);

	const updateMutation = useUpdateModuleAnnouncement(moduleId, () =>
		setIsEditOpen(false),
	);
	const deleteMutation = useDeleteModuleAnnouncement(moduleId, () =>
		setIsDeleteOpen(false),
	);

	return (
		<>
			<Message align="end">
				<MessageContent>
					<MessageHeader>
						<MegaphoneIcon className="size-3" />
						<span>{item.title}</span>
					</MessageHeader>
					<Bubble variant={item.isPublished ? "default" : "muted"}>
						<BubbleContent>
							<RichTextContent html={item.content} />
							{item.url && (
								<a
									href={item.url}
									target="_blank"
									rel="noopener noreferrer"
									className="mt-2 inline-flex max-w-full items-center gap-1.5 text-xs underline underline-offset-2 hover:no-underline"
								>
									<ExternalLinkIcon className="size-3 shrink-0" />
									<span className="truncate">{item.url}</span>
								</a>
							)}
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
				title="Edit announcement"
				description="Update the content of the announcement"
				open={isEditOpen}
				onOpenChange={setIsEditOpen}
			>
				<ModuleAnnouncementForm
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
