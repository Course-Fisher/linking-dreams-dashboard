import { ExternalLinkIcon } from "lucide-react";
import { AttachmentList } from "#/components/shared/attachment-list";
import { ViewDialog } from "#/components/shared/dialog/view-dialog";
import { RichTextContent } from "#/components/tiptap";
import { Badge } from "#/components/ui/badge";
import { Button } from "#/components/ui/button";

interface ResourcePreviewItem {
	title: string;
	type: string;
	description?: string;
	url?: string;
	isFree?: boolean;
	files?: { id: string; url: string }[];
}

interface ResourcePreviewDialogProps {
	item: ResourcePreviewItem;
	open: boolean;
	onOpenChange: (open: boolean) => void;
}

export function ResourcePreviewDialog({
	item,
	open,
	onOpenChange,
}: ResourcePreviewDialogProps) {
	return (
		<ViewDialog title={item.title} open={open} onOpenChange={onOpenChange}>
			<div className="flex flex-col gap-4">
				<div className="flex flex-wrap gap-1.5">
					<Badge variant="outline" className="capitalize">
						{item.type}
					</Badge>
					{item.isFree && <Badge variant="outline">Free</Badge>}
				</div>

				{item.description ? (
					<RichTextContent html={item.description} className="text-sm" />
				) : (
					<p className="text-sm text-muted-foreground">No description.</p>
				)}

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
