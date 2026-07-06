import { ExternalLinkIcon, PaperclipIcon } from "lucide-react";
import { ViewDialog } from "#/components/shared/dialog/view-dialog";
import { RichTextContent } from "#/components/tiptap";
import { Badge } from "#/components/ui/badge";
import { Button } from "#/components/ui/button";

interface ResourcePreviewItem {
	title: string;
	type: string;
	description?: string;
	url?: string;
	isFree: boolean;
	files: { id: string; url: string }[];
	metadata?: Record<string, unknown>;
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
	const dueAt = item.metadata?.dueAt as string | undefined;
	const maxScore = item.metadata?.maxScore as number | undefined;

	return (
		<ViewDialog title={item.title} open={open} onOpenChange={onOpenChange}>
			<div className="flex flex-col gap-4">
				<div className="flex flex-wrap gap-1.5">
					<Badge variant="outline" className="capitalize">
						{item.type}
					</Badge>
					{item.isFree && <Badge variant="outline">Free</Badge>}
				</div>

				{item.type === "assignment" && (dueAt || maxScore != null) && (
					<div className="flex flex-wrap gap-4 text-sm text-muted-foreground">
						{dueAt && <span>Due {new Date(dueAt).toLocaleString()}</span>}
						{maxScore != null && <span>Worth {maxScore} points</span>}
					</div>
				)}

				{item.description ? (
					item.type === "text" ? (
						<RichTextContent html={item.description} className="text-sm" />
					) : (
						<p className="text-sm text-muted-foreground">{item.description}</p>
					)
				) : (
					<p className="text-sm text-muted-foreground">No description.</p>
				)}

				{item.url && (
					<Button variant="outline" size="sm" className="self-start" asChild>
						<a href={item.url} target="_blank" rel="noopener noreferrer">
							<ExternalLinkIcon />
							Open link
						</a>
					</Button>
				)}

				{item.files.length > 0 && (
					<div className="flex flex-col gap-2">
						{item.files.map((file) => (
							<a
								key={file.id}
								href={file.url}
								target="_blank"
								rel="noopener noreferrer"
								className="flex items-center gap-2 rounded-lg border p-2.5 text-sm hover:bg-muted"
							>
								<PaperclipIcon className="size-4 shrink-0 text-muted-foreground" />
								<span className="truncate">{file.url.split("/").pop()}</span>
							</a>
						))}
					</div>
				)}
			</div>
		</ViewDialog>
	);
}
