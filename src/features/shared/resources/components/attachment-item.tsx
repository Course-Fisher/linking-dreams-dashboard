"use client";

import { DownloadIcon, PencilIcon, Trash2Icon } from "lucide-react";
import type { ReactNode } from "react";
import {
	Attachment,
	AttachmentAction,
	AttachmentActions,
	AttachmentContent,
	AttachmentDescription,
	AttachmentTitle,
	AttachmentTrigger,
} from "#/components/ui/attachment";

export function downloadHref(url: string): string {
	if (!url.includes("res.cloudinary.com")) return url;
	if (url.includes("/fl_attachment")) return url;
	return url.replace("/upload/", "/upload/fl_attachment/");
}

interface AttachmentItemProps {
	title: string;
	description?: ReactNode;
	badges?: ReactNode;
	extraActions?: ReactNode;
	onView?: () => void;
	fileUrl?: string;
	onEdit?: () => void;
	onDelete?: () => void;
	dragHandleProps?: Record<string, unknown>;
	dragLabel: string;
	noun: string;
}

export function AttachmentItem({
	title,
	description,
	badges,
	extraActions,
	onView,
	fileUrl,
	onEdit,
	onDelete,
	dragHandleProps,
	dragLabel,
	noun,
}: AttachmentItemProps) {
	return (
		<Attachment
			className="w-full cursor-grab active:cursor-grabbing"
			aria-label={dragLabel}
			{...dragHandleProps}
		>
			{onView && (
				<AttachmentTrigger onClick={onView} aria-label={`View ${noun}`} />
			)}

			<AttachmentContent className="py-1.5">
				<div className="flex min-w-0 items-center gap-1.5">
					<AttachmentTitle>{title}</AttachmentTitle>
					{badges}
				</div>
				{description && (
					<AttachmentDescription>{description}</AttachmentDescription>
				)}
			</AttachmentContent>

			<AttachmentActions className="gap-1">
				{extraActions}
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
