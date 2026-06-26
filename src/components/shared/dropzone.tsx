import { FileIcon, UploadCloudIcon, XIcon } from "lucide-react";
import { useCallback, useRef, useState } from "react";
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

interface DropzoneProps {
	file: File | null;
	onSelect: (file: File | null) => void;
	accept?: string;
	maxSizeMb?: number;
	disabled?: boolean;
}

function formatSize(bytes: number) {
	if (bytes < 1024) return `${bytes} B`;
	if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(0)} KB`;
	return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

export function Dropzone({
	file,
	onSelect,
	accept = ".pdf,.doc,.docx,.jpg,.jpeg,.png",
	maxSizeMb = 10,
	disabled,
}: DropzoneProps) {
	const inputRef = useRef<HTMLInputElement>(null);
	const [isDragging, setIsDragging] = useState(false);

	const handleFiles = useCallback(
		(files: FileList | null) => {
			const selected = files?.[0];
			if (!selected) return;
			if (selected.size > maxSizeMb * 1024 * 1024) {
				toast.error(`File must be smaller than ${maxSizeMb}MB`);
				return;
			}
			onSelect(selected);
		},
		[maxSizeMb, onSelect],
	);

	return (
		<Attachment
			state={file ? "done" : "idle"}
			className={cn(
				"w-full",
				!file && isDragging && "border-primary bg-primary/5",
				disabled && "pointer-events-none opacity-50",
			)}
			onDragOver={(e) => {
				e.preventDefault();
				if (!disabled && !file) setIsDragging(true);
			}}
			onDragLeave={() => setIsDragging(false)}
			onDrop={(e) => {
				e.preventDefault();
				setIsDragging(false);
				if (!disabled) handleFiles(e.dataTransfer.files);
			}}
		>
			<AttachmentMedia>
				{file ? <FileIcon /> : <UploadCloudIcon />}
			</AttachmentMedia>

			<AttachmentContent>
				{file ? (
					<>
						<AttachmentTitle>{file.name}</AttachmentTitle>
						<AttachmentDescription>{formatSize(file.size)}</AttachmentDescription>
					</>
				) : (
					<>
						<AttachmentTitle>Drag & drop or click to browse</AttachmentTitle>
						<AttachmentDescription>
							PDF, DOC, or image · max {maxSizeMb}MB
						</AttachmentDescription>
					</>
				)}
			</AttachmentContent>

			{!file && (
				<AttachmentTrigger
					onClick={() => inputRef.current?.click()}
					disabled={disabled}
				/>
			)}

			{file && (
				<AttachmentActions>
					<AttachmentAction
						onClick={() => onSelect(null)}
						disabled={disabled}
						aria-label="Remove file"
					>
						<XIcon />
					</AttachmentAction>
				</AttachmentActions>
			)}

			<input
				ref={inputRef}
				type="file"
				className="hidden"
				accept={accept}
				disabled={disabled}
				onChange={(e) => {
					handleFiles(e.target.files);
					e.target.value = "";
				}}
			/>
		</Attachment>
	);
}
