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
import { ModuleItemCard } from "#/components/shared/module-item-card";
import { PublishToggleButton } from "#/components/shared/publish-toggle-button";
import { RichTextContent } from "#/components/tiptap";
import { Button } from "#/components/ui/button";
import { ModuleAnnouncementForm } from "#/features/shared/module-announcements/components/module-announcement-form";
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
	const canUpdate = useHasPermission("courses", "update");
	const canDelete = useHasPermission("courses", "delete");

	const updateMutation = useUpdateModuleAnnouncement(moduleId, () =>
		setIsEditOpen(false),
	);
	const deleteMutation = useDeleteModuleAnnouncement(moduleId, () =>
		setIsDeleteOpen(false),
	);

	const hasActions = canUpdate || canDelete;

	return (
		<>
			<ModuleItemCard
				icon={<MegaphoneIcon className="size-4 shrink-0" />}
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
