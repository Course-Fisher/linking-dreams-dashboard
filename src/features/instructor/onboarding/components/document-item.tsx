import { format } from "date-fns";
import { DownloadIcon, FileTextIcon, Trash2Icon } from "lucide-react";
import { useState } from "react";
import { DeleteDialog } from "#/components/shared/dialog/delete-dialog";
import {
	Attachment,
	AttachmentAction,
	AttachmentActions,
	AttachmentContent,
	AttachmentDescription,
	AttachmentMedia,
	AttachmentTitle,
} from "#/components/ui/attachment";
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

	const fileCount = document.files.length;

	return (
		<>
			<Attachment state="done">
				<AttachmentMedia>
					<FileTextIcon />
				</AttachmentMedia>
				<AttachmentContent>
					<AttachmentTitle>{document.name}</AttachmentTitle>
					<AttachmentDescription>
						{fileCount} {fileCount === 1 ? "file" : "files"}
						{document.createdAt && (
							<>
								{" "}
								· Uploaded {format(new Date(document.createdAt), "MMM d, yyyy")}
							</>
						)}
					</AttachmentDescription>
				</AttachmentContent>
				<AttachmentActions>
					{document.files.map((file, i) => (
						<AttachmentAction
							key={file.id}
							asChild
							aria-label={`Download file ${i + 1}`}
						>
							<a
								href={file.downloadUrl}
								target="_blank"
								rel="noopener noreferrer"
							>
								<DownloadIcon />
							</a>
						</AttachmentAction>
					))}
					{editable && (
						<AttachmentAction
							aria-label="Delete document group"
							onClick={() => setIsDeleteOpen(true)}
						>
							<Trash2Icon className="text-destructive" />
						</AttachmentAction>
					)}
				</AttachmentActions>
			</Attachment>

			<DeleteDialog
				title="Delete document?"
				description="This will permanently remove all files in this document group. This action cannot be undone."
				isOpen={isDeleteOpen}
				onOpenChange={setIsDeleteOpen}
				onConfirm={() => remove.mutate(document.id)}
				isPending={remove.isPending}
			/>
		</>
	);
}
