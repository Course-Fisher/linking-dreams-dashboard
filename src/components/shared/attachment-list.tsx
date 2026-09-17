import {
	DownloadIcon,
	FileIcon,
	FileSpreadsheetIcon,
	FileTextIcon,
} from "lucide-react";
import {
	Attachment,
	AttachmentAction,
	AttachmentActions,
	AttachmentContent,
	AttachmentDescription,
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
	downloadUrl?: string;
}

const SHEET_EXTENSIONS = /\.(xlsx?|csv)(\?|$)/i;
const DOC_EXTENSIONS = /\.(pdf|docx?|txt)(\?|$)/i;

function fileIcon(url: string) {
	if (SHEET_EXTENSIONS.test(url)) return FileSpreadsheetIcon;
	if (DOC_EXTENSIONS.test(url)) return FileTextIcon;
	return FileIcon;
}

function fileKind(url: string) {
	if (isImageUrl(url)) return "Image";
	if (/\.pdf(\?|$)/i.test(url)) return "PDF";
	if (SHEET_EXTENSIONS.test(url)) return "Spreadsheet";
	if (DOC_EXTENSIONS.test(url)) return "Document";
	return "File";
}

function fileMeta(url: string) {
	const name = fileNameFromUrl(url);
	const ext = name?.match(/\.([a-z0-9]+)$/i)?.[1]?.toUpperCase();
	const kind = fileKind(url);
	if (!ext || ext.toLowerCase() === kind.toLowerCase()) return kind;
	return `${ext} · ${kind}`;
}

export function AttachmentList({
	files,
	size = "sm",
}: {
	files?: IAttachedFile[];
	size?: "default" | "sm" | "xs";
}) {
	if (!files?.length) return null;

	const tiles = files.map((file) => {
		const url = file.downloadUrl ?? file.url;
		return {
			id: file.id ?? url,
			url,
			name: file.name ?? fileNameFromUrl(url) ?? "Attachment",
			meta: fileMeta(url),
			isImage: isImageUrl(url),
			Icon: fileIcon(url),
		};
	});
	const imageTiles = tiles.filter((tile) => tile.isImage);
	const documentTiles = tiles.filter((tile) => !tile.isImage);

	return (
		<>
			{documentTiles.length > 0 && (
				<div className="flex flex-col gap-3">
					{documentTiles.map((tile) => (
						<Attachment key={tile.id} size={size} className="w-full">
							<AttachmentMedia>
								<tile.Icon />
							</AttachmentMedia>
							<AttachmentContent>
								<AttachmentTitle>{tile.name}</AttachmentTitle>
								<AttachmentDescription>{tile.meta}</AttachmentDescription>
							</AttachmentContent>
							<AttachmentActions>
								<AttachmentAction
									asChild
									aria-label={`Download ${tile.name}`}
								>
									<a
										href={tile.url}
										target="_blank"
										rel="noreferrer"
									>
										<DownloadIcon />
									</a>
								</AttachmentAction>
							</AttachmentActions>
							<AttachmentTrigger asChild>
								<a
									href={tile.url}
									target="_blank"
									rel="noreferrer"
									aria-label={`Open ${tile.name}`}
								>
									<span className="sr-only">Open {tile.name}</span>
								</a>
							</AttachmentTrigger>
						</Attachment>
					))}
				</div>
			)}

			{imageTiles.length > 0 && (
				<AttachmentGroup>
					{imageTiles.map((tile) => (
						<Attachment
							key={tile.id}
							orientation="vertical"
							size={size}
							className="w-full"
						>
							<AttachmentMedia variant="image">
								<img src={tile.url} alt="" />
							</AttachmentMedia>
							<AttachmentContent>
								<AttachmentTitle>{tile.name}</AttachmentTitle>
								<AttachmentDescription>{tile.meta}</AttachmentDescription>
							</AttachmentContent>
							<AttachmentActions>
								<AttachmentAction
									asChild
									aria-label={`Download ${tile.name}`}
								>
									<a
										href={tile.url}
										target="_blank"
										rel="noreferrer"
									>
										<DownloadIcon />
									</a>
								</AttachmentAction>
							</AttachmentActions>
							<AttachmentTrigger asChild>
								<a
									href={tile.url}
									target="_blank"
									rel="noreferrer"
									aria-label={`Open ${tile.name}`}
								>
									<span className="sr-only">Open {tile.name}</span>
								</a>
							</AttachmentTrigger>
						</Attachment>
					))}
				</AttachmentGroup>
			)}
		</>
	);
}