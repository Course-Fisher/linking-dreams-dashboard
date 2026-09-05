"use client";

import {
	CheckIcon,
	EditIcon,
	ExternalLinkIcon,
	MegaphoneIcon,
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
import { ModuleAnnouncementForm } from "#/features/shared/module-announcements/components/module-announcement-form";
import { ModuleAnnouncementPreviewDialog } from "#/features/shared/module-announcements/components/module-announcement-preview-dialog";
import type { IUpdateModuleAnnouncementPayload } from "#/features/shared/module-announcements/schema";
import type { IModuleAnnouncement } from "#/features/shared/module-announcements/types";
import { useHasPermission } from "#/features/shared/organization/use-permission";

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
	const [isPreviewOpen, setIsPreviewOpen] = useState(false);
	const canUpdate = useHasPermission("courses", "update");
	const canDelete = useHasPermission("courses", "delete");

	const updateMutation = useUpdateModuleAnnouncement(moduleId, () =>
		setIsEditOpen(false),
	);
	const deleteMutation = useDeleteModuleAnnouncement(moduleId, () =>
		setIsDeleteOpen(false),
	);

	const hasActions = canUpdate || canDelete;
	const body = stripHtml(item.content).trim();

	return (
		<>
			<ModuleItemCard
				icon={<MegaphoneIcon className="size-4 shrink-0" />}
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
										label={
											item.isPublished
												? "Unpublish announcement"
												: "Publish announcement"
										}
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
										label="Edit announcement"
										tooltip="Edit"
										onClick={() => setIsEditOpen(true)}
									>
										<EditIcon />
									</IconAction>
								)}
								{canDelete && (
									<IconAction
										label="Delete announcement"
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
			</ModuleItemCard>

			<ModuleAnnouncementPreviewDialog
				item={item}
				open={isPreviewOpen}
				onOpenChange={setIsPreviewOpen}
			/>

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
