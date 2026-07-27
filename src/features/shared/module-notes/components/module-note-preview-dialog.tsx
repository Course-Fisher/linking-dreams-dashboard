import { PaperclipIcon } from "lucide-react";
import { ViewDialog } from "#/components/shared/dialog/view-dialog";
import { RichTextContent } from "#/components/tiptap";
import { Badge } from "#/components/ui/badge";
import type { IModuleNote } from "#/features/shared/module-notes/types";
import { formatDateTime } from "#/lib/date";

export function ModuleNotePreviewDialog({
	item,
	open,
	onOpenChange,
}: {
	item: IModuleNote;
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

				<RichTextContent html={item.content} className="text-sm" />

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
