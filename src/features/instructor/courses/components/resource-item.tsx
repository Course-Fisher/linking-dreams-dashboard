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
import { Badge } from "#/components/ui/badge";
import { Button } from "#/components/ui/button";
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
import { cn } from "#/lib/utils";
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
	if (item.description) return item.description;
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
				<div
					className={cn(
						"group flex items-center gap-2.5 rounded-lg border bg-card px-2 py-2 transition-all duration-200",
						"hover:border-primary/30 hover:shadow-sm",
						isDragging && "border-primary/50 shadow-lg ring-2 ring-primary/20",
					)}
				>
					<button
						type="button"
						{...attributes}
						{...listeners}
						aria-label="Drag to reorder resource"
						className="flex size-7 shrink-0 cursor-grab items-center justify-center rounded-md text-muted-foreground/50 opacity-60 transition-all hover:bg-muted hover:text-foreground group-hover:opacity-100 active:cursor-grabbing lg:opacity-0"
					>
						<GripVerticalIcon className="size-4" />
					</button>

					<span className="flex size-8 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary">
						<Icon className="size-4" />
					</span>

					<div className="flex min-w-0 flex-1 flex-col gap-0.5">
						<button
							type="button"
							className="truncate text-left text-sm font-medium hover:underline"
							onClick={() => setIsPreviewOpen(true)}
						>
							{item.title}
						</button>
						{subtitle(item) && (
							<span className="truncate text-xs text-muted-foreground">
								{subtitle(item)}
							</span>
						)}
					</div>

					<SectionBadge
						courseId={String(item.courseId)}
						sectionId={item.sectionId}
						scope={item.scope}
						className="hidden shrink-0 sm:inline-flex"
					/>

					{item.isFree && (
						<Badge
							variant="outline"
							className="hidden shrink-0 border-emerald-500/30 text-emerald-600 sm:inline-flex dark:text-emerald-400"
						>
							Free
						</Badge>
					)}

					<div className="flex shrink-0 items-center gap-0.5">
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
					</div>
				</div>
			</div>

			<FormDialog
				title="Edit Resource"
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
