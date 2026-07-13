import { TagIcon } from "lucide-react";
import { ViewDialog } from "#/components/shared/dialog/view-dialog";
import { RichTextContent } from "#/components/tiptap";
import type { ICategory } from "#/features/shared/categories/types";
import { formatDate } from "#/lib/date";

interface CategoryPreviewDialogProps {
	item: ICategory;
	open: boolean;
	onOpenChange: (open: boolean) => void;
}

export function CategoryPreviewDialog({
	item,
	open,
	onOpenChange,
}: CategoryPreviewDialogProps) {
	return (
		<ViewDialog title={item.title} open={open} onOpenChange={onOpenChange}>
			<div className="flex flex-col gap-4">
				{item.thumbnail ? (
					<img
						src={item.thumbnail}
						alt={item.title}
						className="aspect-video w-full rounded-lg object-cover"
					/>
				) : (
					<div className="flex aspect-video w-full items-center justify-center rounded-lg bg-muted">
						<TagIcon className="size-8 text-muted-foreground" />
					</div>
				)}

				{item.description ? (
					<RichTextContent html={item.description} className="text-sm" />
				) : (
					<p className="text-sm text-muted-foreground">No description yet.</p>
				)}

				<p className="text-xs text-muted-foreground">
					Created {formatDate(item.createdAt)}
				</p>
			</div>
		</ViewDialog>
	);
}
