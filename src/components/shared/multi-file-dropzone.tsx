import { FileIcon, UploadCloudIcon, XIcon } from "lucide-react";
import { useRef, useState } from "react";
import { toast } from "sonner";
import {
	Attachment,
	AttachmentAction,
	AttachmentActions,
	AttachmentContent,
	AttachmentDescription,
	AttachmentMedia,
	AttachmentTitle,
	AttachmentTrigger,
} from "#/components/ui/attachment";
import { cn } from "#/lib/utils";

interface MultiFileDropzoneProps {
	files: File[];
	onFilesChange: (files: File[]) => void;
	accept?: string;
	maxSizeMb?: number;
	maxFiles?: number;
	disabled?: boolean;
}

function formatSize(bytes: number) {
	if (bytes < 1024) return `${bytes} B`;
	if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(0)} KB`;
	return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

export function MultiFileDropzone({
	files,
	onFilesChange,
	accept = ".pdf,.doc,.docx,.jpg,.jpeg,.png",
	maxSizeMb = 10,
	maxFiles = 10,
	disabled,
}: MultiFileDropzoneProps) {
	const inputRef = useRef<HTMLInputElement>(null);
	const [isDragging, setIsDragging] = useState(false);

	function handleFiles(list: FileList | null) {
		if (!list?.length) return;
		const room = maxFiles - files.length;
		if (room <= 0) {
			toast.error(`You can attach up to ${maxFiles} files`);
			return;
		}
		const accepted: File[] = [];
		for (const file of Array.from(list).slice(0, room)) {
			if (file.size > maxSizeMb * 1024 * 1024) {
				toast.error(`${file.name} is larger than ${maxSizeMb}MB`);
				continue;
			}
			accepted.push(file);
		}
		if (accepted.length) onFilesChange([...files, ...accepted]);
	}

	const atLimit = files.length >= maxFiles;

	return (
		<div className="flex flex-col gap-2">
			{files.map((file, index) => (
				<Attachment
					key={`${file.name}-${file.size}-${index}`}
					state="done"
					className="w-full"
				>
					<AttachmentMedia>
						<FileIcon />
					</AttachmentMedia>
					<AttachmentContent>
						<AttachmentTitle>{file.name}</AttachmentTitle>
						<AttachmentDescription>
							{formatSize(file.size)}
						</AttachmentDescription>
					</AttachmentContent>
					<AttachmentActions>
						<AttachmentAction
							onClick={() =>
								onFilesChange(files.filter((_, i) => i !== index))
							}
							disabled={disabled}
							aria-label={`Remove ${file.name}`}
						>
							<XIcon />
						</AttachmentAction>
					</AttachmentActions>
				</Attachment>
			))}

			{!atLimit && (
				<Attachment
					state="idle"
					className={cn(
						"w-full",
						isDragging && "border-primary bg-primary/5",
						disabled && "pointer-events-none opacity-50",
					)}
					onDragOver={(e) => {
						e.preventDefault();
						if (!disabled) setIsDragging(true);
					}}
					onDragLeave={() => setIsDragging(false)}
					onDrop={(e) => {
						e.preventDefault();
						setIsDragging(false);
						if (!disabled) handleFiles(e.dataTransfer.files);
					}}
				>
					<AttachmentMedia>
						<UploadCloudIcon />
					</AttachmentMedia>
					<AttachmentContent>
						<AttachmentTitle>Drag & drop or click to browse</AttachmentTitle>
						<AttachmentDescription>
							PDF, DOC, or image · max {maxSizeMb}MB each
						</AttachmentDescription>
					</AttachmentContent>
					<AttachmentTrigger
						onClick={() => inputRef.current?.click()}
						disabled={disabled}
					/>
					<input
						ref={inputRef}
						type="file"
						multiple
						className="hidden"
						accept={accept}
						disabled={disabled}
						onChange={(e) => {
							handleFiles(e.target.files);
							e.target.value = "";
						}}
					/>
				</Attachment>
			)}
		</div>
	);
}
