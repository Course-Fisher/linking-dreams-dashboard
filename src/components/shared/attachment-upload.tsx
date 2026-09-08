import {
	FileIcon,
	FileSpreadsheetIcon,
	FileTextIcon,
	ImageIcon,
	RefreshCwIcon,
	TriangleAlertIcon,
	XIcon,
} from "lucide-react";
import { useRef, useState } from "react";
import { toast } from "sonner";
import { type StorageScope, uploadToStorage } from "#/lib/storage";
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
import { Spinner } from "#/components/ui/spinner";
import {
	fileNameFromUrl,
	IMAGE_ACCEPT,
	isImageUrl,
} from "#/lib/upload-file-types";

interface AttachmentUploadProps {
	value?: string;
	onChange: (url: string) => void;
	onRemove: () => void;
	folder?: string;
	scope?: StorageScope;
	accept?: string;
	label?: string;
	maxSizeMb?: number;
	className?: string;
}

const SHEET_EXTENSIONS = /\.(xlsx?|csv)(\?|$)/i;
const DOC_EXTENSIONS = /\.(pdf|docx?|txt)(\?|$)/i;

function fileIcon(url: string) {
	if (SHEET_EXTENSIONS.test(url)) return FileSpreadsheetIcon;
	if (DOC_EXTENSIONS.test(url)) return FileTextIcon;
	return FileIcon;
}

export function AttachmentUpload({
	value,
	onChange,
	onRemove,
	folder = "misc",
	scope = "public",
	accept = IMAGE_ACCEPT,
	label = "Upload image",
	maxSizeMb = 10,
	className,
}: AttachmentUploadProps) {
	const inputRef = useRef<HTMLInputElement>(null);
	const [isUploading, setIsUploading] = useState(false);
	const [isDragging, setIsDragging] = useState(false);
	const [error, setError] = useState<string | null>(null);
	const [progress, setProgress] = useState(0);

	async function onUpload(file: File) {
		if (file.size > maxSizeMb * 1024 * 1024) {
			const msg = `File must be smaller than ${maxSizeMb}MB`;
			setError(msg);
			toast.error(msg);
			return;
		}
		try {
			setError(null);
			setIsUploading(true);
			setProgress(0);
			const url = await uploadToStorage(file, {
				scope,
				folder,
				onProgress: setProgress,
			});
			onChange(url);
			toast.success("Upload successful");
		} catch (err: unknown) {
			const msg =
				(err as { response?: { data?: { message?: string } } })?.response?.data
					?.message ?? "Failed to upload file";
			setError(msg);
			toast.error(msg);
		} finally {
			setIsUploading(false);
			setProgress(0);
		}
	}

	const openPicker = () => inputRef.current?.click();
	const state = error
		? "error"
		: isUploading
			? "uploading"
			: value
				? "done"
				: "idle";

	const isImage = !!value && isImageUrl(value);
	const Icon = value ? fileIcon(value) : ImageIcon;
	const title = value
		? isImage
			? "Image"
			: (fileNameFromUrl(value) ?? "File")
		: label;
	const noun = isImage ? "image" : "file";

	return (
		<Attachment
			state={state}
			onDragOver={(e) => {
				e.preventDefault();
				if (!isUploading && !value) setIsDragging(true);
			}}
			onDragLeave={() => setIsDragging(false)}
			onDrop={(e) => {
				e.preventDefault();
				setIsDragging(false);
				const file = e.dataTransfer.files?.[0];
				if (file && !isUploading) onUpload(file);
			}}
			className={`w-full ${isDragging ? "border-primary bg-primary/5" : ""} ${className ?? ""}`}
		>
			{!value && <AttachmentTrigger onClick={openPicker} aria-label={label} />}

			<AttachmentMedia variant={isImage && !error ? "image" : "icon"}>
				{isUploading ? (
					<Spinner />
				) : error ? (
					<TriangleAlertIcon />
				) : isImage ? (
					<img src={value} alt="" />
				) : (
					<Icon />
				)}
			</AttachmentMedia>

			<AttachmentContent>
				<AttachmentTitle>{title}</AttachmentTitle>
				<AttachmentDescription>
					{error
						? `${error} · retry`
						: isUploading
							? `Uploading… ${progress}%`
							: value
								? "Click replace to change"
								: `Drag & drop or click to browse · max ${maxSizeMb}MB`}
				</AttachmentDescription>
			</AttachmentContent>

			{value && !isUploading && (
				<AttachmentActions>
					<AttachmentAction onClick={openPicker} aria-label={`Replace ${noun}`}>
						<RefreshCwIcon />
					</AttachmentAction>
					<AttachmentAction
						onClick={() => {
							setError(null);
							onRemove();
						}}
						aria-label={`Remove ${noun}`}
					>
						<XIcon className="text-destructive" />
					</AttachmentAction>
				</AttachmentActions>
			)}

			<input
				ref={inputRef}
				type="file"
				className="hidden"
				accept={accept}
				onChange={(e) => {
					const file = e.target.files?.[0];
					if (file) onUpload(file);
					e.target.value = "";
				}}
			/>
		</Attachment>
	);
}
