import { format } from "date-fns";
import { DownloadIcon, FileTextIcon, Trash2Icon } from "lucide-react";
import { useState } from "react";
import { DeleteDialog } from "#/components/shared/dialog/delete-dialog";
import { Button } from "#/components/ui/button";
import {
	Item,
	ItemActions,
	ItemContent,
	ItemDescription,
	ItemMedia,
	ItemTitle,
} from "#/components/ui/item";
import { useDeleteDocument } from "../mutations";
import type { IDocument } from "../types";

export function DocumentItem({ document }: { document: IDocument }) {
	const [isDeleteOpen, setIsDeleteOpen] = useState(false);
	const remove = useDeleteDocument({
		onSuccess: () => setIsDeleteOpen(false),
	});

	return (
		<>
			<Item variant="muted">
				<ItemMedia variant="icon">
					<FileTextIcon />
				</ItemMedia>
				<ItemContent>
					<ItemTitle>{document.name}</ItemTitle>
					<ItemDescription>
						{document.type}
						{document.createdAt && (
							<>
								{" "}
								· Uploaded {format(new Date(document.createdAt), "MMM d, yyyy")}
							</>
						)}
					</ItemDescription>
				</ItemContent>
				<ItemActions>
					<Button variant="ghost" size="icon-sm" asChild>
						<a
							href={document.downloadUrl}
							target="_blank"
							rel="noopener noreferrer"
							aria-label="Download document"
						>
							<DownloadIcon />
						</a>
					</Button>
					<Button
						variant="ghost"
						size="icon-sm"
						onClick={() => setIsDeleteOpen(true)}
						aria-label="Delete document"
					>
						<Trash2Icon className="text-destructive" />
					</Button>
				</ItemActions>
			</Item>

			<DeleteDialog
				title="Delete document?"
				description="This will permanently remove the document. This action cannot be undone."
				isOpen={isDeleteOpen}
				onOpenChange={setIsDeleteOpen}
				onConfirm={() => remove.mutate(document.id)}
				isPending={remove.isPending}
			/>
		</>
	);
}
