import { AttachmentImageUpload } from "#/components/shared/attachment-image-upload";

interface MultiFileUploadProps {
	files: string[];
	onChange: (files: string[]) => void;
	accept?: string;
	folder?: string;
}

export function MultiFileUpload({
	files,
	onChange,
	accept,
	folder = "linking-dreams",
}: MultiFileUploadProps) {
	return (
		<div className="flex flex-col gap-3">
			{files.map((url, index) => (
				<AttachmentImageUpload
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
				/>
			))}
			<AttachmentImageUpload
				key={files.length}
				value={undefined}
				onChange={(url) => onChange([...files, url])}
				onRemove={() => {}}
				accept={accept}
				folder={folder}
				label="Add file"
			/>
		</div>
	);
}
