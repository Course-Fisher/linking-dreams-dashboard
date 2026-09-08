import { AttachmentUpload } from "#/components/shared/attachment-upload";
import type { StorageScope } from "#/lib/storage";
import { DOCUMENT_ACCEPT, DOCUMENT_ACCEPT_HINT } from "#/lib/upload-file-types";

interface MultiFileUploadProps {
	files: string[];
	onChange: (files: string[]) => void;
	accept?: string;
	folder?: string;
	scope?: StorageScope;
}

export function MultiFileUpload({
	files,
	onChange,
	accept = DOCUMENT_ACCEPT,
	folder = "misc",
	scope = "public",
}: MultiFileUploadProps) {
	return (
		<div className="flex flex-col gap-3">
			{files.map((url, index) => (
				<AttachmentUpload
					// biome-ignore lint/suspicious/noArrayIndexKey: files are appended/removed by index, url can repeat
					key={index}
					value={url}
					onChange={(newUrl) => {
						const next = [...files];
						next[index] = newUrl;
						onChange(next);
					}}
					onRemove={() => onChange(files.filter((_, i) => i !== index))}
					accept={accept}
					folder={folder}
					scope={scope}
				/>
			))}
			<AttachmentUpload
				key={files.length}
				value={undefined}
				onChange={(url) => onChange([...files, url])}
				onRemove={() => {}}
				accept={accept}
				folder={folder}
				scope={scope}
				label="Add file"
			/>
			{accept === DOCUMENT_ACCEPT && (
				<p className="text-muted-foreground text-xs">
					{DOCUMENT_ACCEPT_HINT} · max 10MB each
				</p>
			)}
		</div>
	);
}
