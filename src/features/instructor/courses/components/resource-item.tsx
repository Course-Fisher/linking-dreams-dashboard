"use client";

import { useSortable } from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import {
	ClipboardListIcon,
	ExternalLinkIcon,
	FileTextIcon,
	GripVerticalIcon,
	ImageIcon,
	LinkIcon,
	PaperclipIcon,
	PencilIcon,
	Trash2Icon,
	VideoIcon,
} from "lucide-react";
import { useState } from "react";
import { DeleteDialog } from "#/components/shared/dialog/delete-dialog";
import { FormDialog } from "#/components/shared/dialog/form-dialog";
import { stripHtml } from "#/components/tiptap";
import { Badge } from "#/components/ui/badge";
import { Bubble, BubbleContent } from "#/components/ui/bubble";
import { Button } from "#/components/ui/button";
import {
	Message,
	MessageContent,
	MessageFooter,
	MessageHeader,
} from "#/components/ui/message";
import {
	useDeleteResource,
	useUpdateResource,
} from "#/features/instructor/courses/mutations";
import type {
	IResource,
	ResourceType,
} from "#/features/instructor/courses/types";
import { ResourcePreviewDialog } from "#/features/shared/courses/components/resource-preview-dialog";
import { SectionBadge } from "#/features/shared/sections/components/section-badge";
import { ResourceForm } from "./resource-form";

function hostname(url: string) {
	try {
		return new URL(url).hostname.replace(/^www\./, "");
	} catch {
		return url;
	}
}

const ICON_BY_TYPE: Record<ResourceType, typeof LinkIcon> = {
	link: LinkIcon,
	text: FileTextIcon,
	image: ImageIcon,
	video: VideoIcon,
	pdf: PaperclipIcon,
	assignment: ClipboardListIcon,
};

function subtitle(item: IResource) {
	if (item.description) return stripHtml(item.description);
	if (item.type === "link" && item.url) return hostname(item.url);
	if (item.files.length > 0) {
		return `${item.files.length} file${item.files.length === 1 ? "" : "s"}`;
	}
	return null;
}

export function ResourceItem({ item }: { item: IResource }) {
	const [isEditOpen, setIsEditOpen] = useState(false);
	const [isDeleteOpen, setIsDeleteOpen] = useState(false);
	const [isPreviewOpen, setIsPreviewOpen] = useState(false);

	const updateMutation = useUpdateResource(() => setIsEditOpen(false));
	const deleteMutation = useDeleteResource(() => setIsDeleteOpen(false));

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

	const Icon = ICON_BY_TYPE[item.type] ?? LinkIcon;
	const openHref = item.type === "link" ? item.url : item.files[0]?.url;

	return (
		<>
			<div
				ref={setNodeRef}
				style={style}
				className="motion-safe:animate-in motion-safe:fade-in-0 motion-safe:duration-300"
			>
				<Message align="end">
					<MessageContent>
						<MessageHeader>
							<button
								type="button"
								{...attributes}
								{...listeners}
								aria-label="Drag to reorder resource"
								className="cursor-grab active:cursor-grabbing"
							>
								<GripVerticalIcon className="size-3" />
							</button>
							<Icon className="size-3" />
							<span className="truncate">{item.title}</span>
							<SectionBadge
								courseId={String(item.courseId)}
								sectionId={item.sectionId}
								lessonId={item.lessonId}
								scope={item.scope}
							/>
							{item.isFree && <Badge variant="outline">Free</Badge>}
						</MessageHeader>
						<Bubble variant="muted" className="w-full">
							<BubbleContent asChild className="w-full">
								<button
									type="button"
									className="text-left"
									onClick={() => setIsPreviewOpen(true)}
								>
									{subtitle(item) ?? item.title}
								</button>
							</BubbleContent>
						</Bubble>
						<MessageFooter className="gap-1">
							{openHref && (
								<Button
									variant="ghost"
									size="icon-sm"
									aria-label="Open resource in new tab"
									asChild
								>
									<a href={openHref} target="_blank" rel="noopener noreferrer">
										<ExternalLinkIcon />
									</a>
								</Button>
							)}
							<Button
								variant="ghost"
								size="icon-sm"
								aria-label="Edit resource"
								onClick={() => setIsEditOpen(true)}
							>
								<PencilIcon />
							</Button>
							<Button
								variant="ghost"
								size="icon-sm"
								aria-label="Delete resource"
								className="text-muted-foreground hover:text-destructive"
								onClick={() => setIsDeleteOpen(true)}
							>
								<Trash2Icon />
							</Button>
						</MessageFooter>
					</MessageContent>
				</Message>
			</div>

			<FormDialog
				title="Edit resource"
				description="Update the resource details"
				open={isEditOpen}
				onOpenChange={setIsEditOpen}
			>
				<ResourceForm
					courseId={String(item.courseId)}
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

			<ResourcePreviewDialog
				item={item}
				open={isPreviewOpen}
				onOpenChange={setIsPreviewOpen}
			/>
		</>
	);
}
