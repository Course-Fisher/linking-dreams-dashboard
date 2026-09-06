"use client";

import { useSortable } from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import {
	DownloadIcon,
	EditIcon,
	ExternalLinkIcon,
	FileIcon,
	TrashIcon,
} from "lucide-react";
import { useState } from "react";
import { AudienceAvatarGroup } from "#/components/shared/audience-avatar-group";
import { DeleteDialog } from "#/components/shared/dialog/delete-dialog";
import { FormDialog } from "#/components/shared/dialog/form-dialog";
import { ModuleItemCard } from "#/components/shared/module-item-card";
import { stripHtml } from "#/components/tiptap";
import { Button } from "#/components/ui/button";
import {
	Tooltip,
	TooltipContent,
	TooltipTrigger,
} from "#/components/ui/tooltip";
import { ResourcePreviewDialog } from "#/features/shared/courses/components/resource-preview-dialog";
import { IconAction } from "#/features/shared/courses/components/row-actions";
import { ModuleResourceForm } from "#/features/shared/module-resources/components/module-resource-form";
import type { IUpdateModuleResourcePayload } from "#/features/shared/module-resources/schema";
import type { IModuleResource } from "#/features/shared/module-resources/types";
import { useHasPermission } from "#/features/shared/organization/use-permission";
import { downloadHref } from "#/features/shared/resources/components/attachment-item";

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
	const hasActions = canUpdate || canDelete;

	const metaBody =
		typeof item.metadata?.body === "string" ? item.metadata.body : "";
	const body = [
		item.description ? stripHtml(item.description).trim() : "",
		item.type === "text" ? stripHtml(metaBody).trim() : "",
	]
		.filter(Boolean)
		.join("\n\n");
	const files = item.type === "link" ? [] : (item.files ?? []);

	return (
		<>
			<div ref={setNodeRef} style={style}>
				<ModuleItemCard
					className="cursor-grab active:cursor-grabbing"
					icon={<FileIcon className="size-4 shrink-0" />}
					title={item.title}
					isAdminCreated={item.isAdminCreated}
					description={subtitle(item)}
					onClick={() => setIsPreviewOpen(true)}
					dragHandleProps={{ ...attributes, ...listeners }}
					actions={
						<>
							<AudienceAvatarGroup
								studentIds={item.recipientIds}
								courseId={courseId}
							/>
							{hasActions || fileUrl ? (
								<>
									{fileUrl && (
										<Tooltip>
											<TooltipTrigger asChild>
												<Button
													variant="ghost"
													size="icon-sm"
													className="shrink-0"
													asChild
												>
													<a
														href={downloadHref(fileUrl)}
														target="_blank"
														rel="noreferrer"
														aria-label="Download resource"
													>
														<DownloadIcon />
													</a>
												</Button>
											</TooltipTrigger>
											<TooltipContent>Download</TooltipContent>
										</Tooltip>
									)}
									{canUpdate && (
										<IconAction
											label="Edit resource"
											tooltip="Edit"
											onClick={() => setIsEditOpen(true)}
										>
											<EditIcon />
										</IconAction>
									)}
									{canDelete && (
										<IconAction
											label="Delete resource"
											tooltip="Delete"
											onClick={() => setIsDeleteOpen(true)}
											destructive
										>
											<TrashIcon />
										</IconAction>
									)}
								</>
							) : (
								<span className="text-xs text-muted-foreground">View only</span>
							)}
						</>
					}
				>
					{(body || item.url || files.length > 0) && (
						<div className="flex flex-col gap-1.5">
							{body && <p className="whitespace-pre-wrap">{body}</p>}
							{item.type === "link" && item.url && (
								<a
									href={item.url}
									target="_blank"
									rel="noopener noreferrer"
									className="inline-flex max-w-full items-center gap-1.5 text-xs underline underline-offset-2 hover:no-underline"
								>
									<ExternalLinkIcon className="size-3 shrink-0" />
									<span className="truncate">{item.url}</span>
								</a>
							)}
							{files.map((file) => (
								<span
									key={file.url}
									className="inline-flex max-w-full items-center gap-1.5 text-xs"
								>
									<FileIcon className="size-3 shrink-0" />
									<span className="truncate">{file.name ?? file.url}</span>
								</span>
							))}
						</div>
					)}
				</ModuleItemCard>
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
