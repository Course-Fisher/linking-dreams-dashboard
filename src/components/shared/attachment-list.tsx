import { FileIcon, FileSpreadsheetIcon, FileTextIcon } from "lucide-react";
import {
	Attachment,
	AttachmentContent,
	AttachmentGroup,
	AttachmentMedia,
	AttachmentTitle,
	AttachmentTrigger,
} from "#/components/ui/attachment";
import { fileNameFromUrl, isImageUrl } from "#/lib/upload-file-types";

export interface IAttachedFile {
	id?: string;
	url: string;
	name?: string | null;
}

const SHEET_EXTENSIONS = /\.(xlsx?|csv)(\?|$)/i;
const DOC_EXTENSIONS = /\.(pdf|docx?|txt)(\?|$)/i;

function fileIcon(url: string) {
	if (SHEET_EXTENSIONS.test(url)) return FileSpreadsheetIcon;
	if (DOC_EXTENSIONS.test(url)) return FileTextIcon;
	return FileIcon;
}

export function AttachmentList({
	files,
	size = "sm",
}: {
	files?: IAttachedFile[];
	size?: "default" | "sm" | "xs";
}) {
	if (!files?.length) return null;

	return (
		<AttachmentGroup>
			{files.map((file) => {
				const name = file.name ?? fileNameFromUrl(file.url) ?? "Attachment";
				const isImage = isImageUrl(file.url);
				const Icon = fileIcon(file.url);

				return (
					<Attachment key={file.id ?? file.url} size={size}>
						<AttachmentMedia variant={isImage ? "image" : "icon"}>
							{isImage ? <img src={file.url} alt="" /> : <Icon />}
						</AttachmentMedia>
						<AttachmentContent>
							<AttachmentTitle>{name}</AttachmentTitle>
						</AttachmentContent>
						<AttachmentTrigger asChild>
							<a href={file.url} target="_blank" rel="noreferrer">
								<span className="sr-only">Open {name}</span>
							</a>
						</AttachmentTrigger>
					</Attachment>
				);
			})}
		</AttachmentGroup>
	);
}
