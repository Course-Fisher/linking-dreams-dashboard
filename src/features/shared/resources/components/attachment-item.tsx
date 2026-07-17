"use client";

import {
	DownloadIcon,
	EyeIcon,
	GripVerticalIcon,
	type LucideIcon,
	PencilIcon,
	Trash2Icon,
} from "lucide-react";
import type { ReactNode } from "react";
import {
	Attachment,
	AttachmentAction,
	AttachmentActions,
	AttachmentContent,
	AttachmentDescription,
	AttachmentMedia,
	AttachmentTitle,
} from "#/components/ui/attachment";

export function downloadHref(url: string): string {
	if (!url.includes("res.cloudinary.com")) return url;
	if (url.includes("/fl_attachment")) return url;
	return url.replace("/upload/", "/upload/fl_attachment/");
}

interface AttachmentItemProps {
	title: string;
	description?: ReactNode;
	icon: LucideIcon;
	thumbnailUrl?: string;
	badges?: ReactNode;
	onView?: () => void;
	fileUrl?: string;
	onEdit?: () => void;
	onDelete?: () => void;
	dragHandleProps?: Record<string, unknown>;
	dragLabel: string;
	noun: string;
	children?: ReactNode;
}

export function AttachmentItem({
	title,
	description,
	icon: Icon,
	thumbnailUrl,
	badges,
	onView,
	fileUrl,
	onEdit,
	onDelete,
	dragHandleProps,
	dragLabel,
	noun,
	children,
}: AttachmentItemProps) {
	return (
		<Attachment className="w-full">
			<button
				type="button"
				{...dragHandleProps}
				aria-label={dragLabel}
				className="shrink-0 cursor-grab text-muted-foreground active:cursor-grabbing"
			>
				<GripVerticalIcon className="size-4" />
			</button>

			<AttachmentMedia variant={thumbnailUrl ? "image" : "icon"}>
				{thumbnailUrl ? (
					<img src={thumbnailUrl} alt="" loading="lazy" />
				) : (
					<Icon />
				)}
			</AttachmentMedia>

			<AttachmentContent>
				<div className="flex min-w-0 items-center gap-1.5">
					<AttachmentTitle>{title}</AttachmentTitle>
					{badges}
				</div>
				{description && (
					<AttachmentDescription>{description}</AttachmentDescription>
				)}
			</AttachmentContent>

			<AttachmentActions className="gap-1">
				{children}
				{onView && (
					<AttachmentAction aria-label={`View ${noun}`} onClick={onView}>
						<EyeIcon />
					</AttachmentAction>
				)}
				{fileUrl && (
					<AttachmentAction aria-label={`Download ${noun}`} asChild>
						<a
							href={downloadHref(fileUrl)}
							download
							target="_blank"
							rel="noopener noreferrer"
						>
							<DownloadIcon />
						</a>
					</AttachmentAction>
				)}
				{onEdit && (
					<AttachmentAction aria-label={`Edit ${noun}`} onClick={onEdit}>
						<PencilIcon />
					</AttachmentAction>
				)}
				{onDelete && (
					<AttachmentAction
						aria-label={`Delete ${noun}`}
						className="text-muted-foreground hover:text-destructive"
						onClick={onDelete}
					>
						<Trash2Icon />
					</AttachmentAction>
				)}
			</AttachmentActions>
		</Attachment>
	);
}
