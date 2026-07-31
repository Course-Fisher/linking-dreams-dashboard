import {
	FileIcon,
	FileSpreadsheetIcon,
	FileTextIcon,
	ImageIcon,
} from "lucide-react";
import {
	Attachment,
	AttachmentContent,
	AttachmentGroup,
	AttachmentMedia,
	AttachmentTitle,
	AttachmentTrigger,
} from "#/components/ui/attachment";
import type { IForumFile } from "../types";

const IMAGE_EXTENSIONS = /\.(png|jpe?g|gif|webp|avif|svg)$/i;
const SHEET_EXTENSIONS = /\.(xlsx?|csv)$/i;
const DOC_EXTENSIONS = /\.(pdf|docx?|txt)$/i;

function fileIcon(name: string) {
	if (SHEET_EXTENSIONS.test(name)) return FileSpreadsheetIcon;
	if (DOC_EXTENSIONS.test(name)) return FileTextIcon;
	if (IMAGE_EXTENSIONS.test(name)) return ImageIcon;
	return FileIcon;
}

export function AttachmentList({
	files,
	size = "sm",
}: {
	files?: IForumFile[];
	size?: "default" | "sm" | "xs";
}) {
	if (!files?.length) return null;

	return (
		<AttachmentGroup>
			{files.map((file) => {
				const name = file.name ?? "Attachment";
				const isImage =
					IMAGE_EXTENSIONS.test(name) || IMAGE_EXTENSIONS.test(file.url);
				const Icon = fileIcon(name);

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
