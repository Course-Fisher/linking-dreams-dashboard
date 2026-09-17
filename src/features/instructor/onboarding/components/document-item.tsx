import { Trash2Icon } from "lucide-react";
import { useState } from "react";
import { AttachmentList } from "#/components/shared/attachment-list";
import { DeleteDialog } from "#/components/shared/dialog/delete-dialog";
import { Badge } from "#/components/ui/badge";
import { Button } from "#/components/ui/button";
import { formatDate } from "#/lib/date";
import { DOCUMENT_TYPE_MAP } from "../constants";
import { useDeleteDocument } from "../mutations";
import type { IDocument } from "../types";

export function DocumentItem({
	document,
	editable = true,
}: {
	document: IDocument;
	editable?: boolean;
}) {
	const [isDeleteOpen, setIsDeleteOpen] = useState(false);
	const remove = useDeleteDocument({
		onSuccess: () => setIsDeleteOpen(false),
	});

	const fileCount = document.files?.length ?? 0;
	const category = document.documentType
		? DOCUMENT_TYPE_MAP[document.documentType]
		: undefined;
	const CategoryIcon = category?.icon;

	return (
		<div className="flex flex-col gap-2.5">
			<div className="flex items-center justify-between gap-3">
				<div className="flex min-w-0 items-center gap-2">
					{CategoryIcon && (
						<CategoryIcon className="size-4 shrink-0 text-muted-foreground" />
					)}
					<span className="truncate text-sm font-medium">{document.name}</span>
					{category && (
						<Badge variant="secondary" className="font-normal">
							{category.label}
						</Badge>
					)}
				</div>
				<div className="flex shrink-0 items-center gap-2">
					<span className="text-xs text-muted-foreground">
						{fileCount} {fileCount === 1 ? "file" : "files"}
						{document.createdAt && (
							<> · Uploaded {formatDate(document.createdAt)}</>
						)}
					</span>
					{editable && (
						<Button
							variant="ghost"
							size="icon-xs"
							aria-label="Delete document group"
							onClick={() => setIsDeleteOpen(true)}
						>
							<Trash2Icon className="text-destructive" />
						</Button>
					)}
				</div>
			</div>

			<AttachmentList files={document.files} />

			<DeleteDialog
				title="Delete document?"
				description="This will permanently remove all files in this document group. This action cannot be undone."
				isOpen={isDeleteOpen}
				onOpenChange={setIsDeleteOpen}
				onConfirm={() => remove.mutate(document.id)}
				isPending={remove.isPending}
			/>
		</div>
	);
}
