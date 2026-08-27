import { ExternalLinkIcon } from "lucide-react";
import { AttachmentList } from "#/components/shared/attachment-list";
import { ViewDialog } from "#/components/shared/dialog/view-dialog";
import { RichTextContent } from "#/components/tiptap";
import { Badge } from "#/components/ui/badge";
import { Button } from "#/components/ui/button";
import type { IModuleAnnouncement } from "#/features/shared/module-announcements/types";
import { formatDateTime } from "#/lib/date";

export function ModuleAnnouncementPreviewDialog({
	item,
	open,
	onOpenChange,
}: {
	item: IModuleAnnouncement;
	open: boolean;
	onOpenChange: (open: boolean) => void;
}) {
	return (
		<ViewDialog title={item.title} open={open} onOpenChange={onOpenChange}>
			<div className="flex flex-col gap-4">
				<div className="flex flex-wrap items-center gap-1.5">
					<Badge variant={item.isPublished ? "success" : "secondary"}>
						{item.isPublished ? "Published" : "Draft"}
					</Badge>
					{item.scope === "student" && (
						<Badge variant="outline">
							{item.recipientIds?.length ?? 0} student
							{item.recipientIds?.length === 1 ? "" : "s"}
						</Badge>
					)}
					<span className="text-xs text-muted-foreground">
						Updated {formatDateTime(item.updatedAt)}
					</span>
				</div>

				<RichTextContent
					html={item.content}
					className="whitespace-pre-wrap text-sm"
				/>

				<AttachmentList files={item.files} />

				{item.url && (
					<Button variant="outline" size="sm" className="self-start" asChild>
						<a href={item.url} target="_blank" rel="noopener noreferrer">
							<ExternalLinkIcon />
							Open link
						</a>
					</Button>
				)}
			</div>
		</ViewDialog>
	);
}
