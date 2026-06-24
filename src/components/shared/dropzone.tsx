import { FileIcon, UploadCloudIcon, XIcon } from "lucide-react";
import { useCallback, useRef, useState } from "react";
import { toast } from "sonner";
import { Button } from "#/components/ui/button";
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

	if (file) {
		return (
			<div className="flex items-center gap-3 rounded-lg border bg-muted/40 p-3">
				<div className="flex size-10 shrink-0 items-center justify-center rounded-md bg-background">
					<FileIcon className="size-5 text-muted-foreground" />
				</div>
				<div className="flex min-w-0 flex-1 flex-col">
					<span className="truncate text-sm font-medium">{file.name}</span>
					<span className="text-xs text-muted-foreground">
						{formatSize(file.size)}
					</span>
				</div>
				<Button
					type="button"
					variant="ghost"
					size="icon-sm"
					onClick={() => onSelect(null)}
					disabled={disabled}
				>
					<XIcon />
				</Button>
			</div>
		);
	}

	return (
		<button
			type="button"
			onClick={() => inputRef.current?.click()}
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
			disabled={disabled}
			className={cn(
				"flex w-full flex-col items-center justify-center gap-2 rounded-lg border-2 border-dashed p-6 text-center transition-colors",
				"hover:bg-muted/50 disabled:pointer-events-none disabled:opacity-50",
				isDragging ? "border-primary bg-primary/5" : "border-border",
			)}
		>
			<UploadCloudIcon className="size-8 text-muted-foreground" />
			<div className="flex flex-col gap-0.5">
				<span className="text-sm font-medium">
					Drag &amp; drop or click to browse
				</span>
				<span className="text-xs text-muted-foreground">
					PDF, DOC, or image · max {maxSizeMb}MB
				</span>
			</div>
			<input
				ref={inputRef}
				type="file"
				className="hidden"
				accept={accept}
				disabled={disabled}
				onChange={(e) => handleFiles(e.target.files)}
			/>
		</button>
	);
}
