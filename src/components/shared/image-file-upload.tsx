import { ImageIcon, RefreshCwIcon, XIcon } from "lucide-react";
import { useEffect, useRef, useState } from "react";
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

interface ImageFileUploadProps {
	value: File | null;
	existingUrl?: string | null;
	onSelect: (file: File | null) => void;
	accept?: string;
	label?: string;
	maxSizeMb?: number;
	className?: string;
}

export function ImageFileUpload({
	value,
	existingUrl,
	onSelect,
	accept = "image/*",
	label = "Upload image",
	maxSizeMb = 10,
	className,
}: ImageFileUploadProps) {
	const inputRef = useRef<HTMLInputElement>(null);
	const [isDragging, setIsDragging] = useState(false);
	const [previewUrl, setPreviewUrl] = useState<string | null>(null);

	useEffect(() => {
		if (!value) {
			setPreviewUrl(null);
			return;
		}
		const url = URL.createObjectURL(value);
		setPreviewUrl(url);
		return () => URL.revokeObjectURL(url);
	}, [value]);

	const shownImage = previewUrl ?? existingUrl ?? null;
	const hasImage = !!shownImage;

	function handleFile(file: File | undefined) {
		if (!file) return;
		if (file.size > maxSizeMb * 1024 * 1024) {
			toast.error(`File must be smaller than ${maxSizeMb}MB`);
			return;
		}
		onSelect(file);
	}

	const openPicker = () => inputRef.current?.click();

	return (
		<Attachment
			state={hasImage ? "done" : "idle"}
			onDragOver={(e) => {
				e.preventDefault();
				if (!hasImage) setIsDragging(true);
			}}
			onDragLeave={() => setIsDragging(false)}
			onDrop={(e) => {
				e.preventDefault();
				setIsDragging(false);
				handleFile(e.dataTransfer.files?.[0]);
			}}
			className={`w-full ${isDragging ? "border-primary bg-primary/5" : ""} ${className ?? ""}`}
		>
			{!hasImage && <AttachmentTrigger onClick={openPicker} aria-label={label} />}

			<AttachmentMedia variant={hasImage ? "image" : "icon"}>
				{shownImage ? <img src={shownImage} alt="" /> : <ImageIcon />}
			</AttachmentMedia>

			<AttachmentContent>
				<AttachmentTitle>
					{value ? value.name : hasImage ? "Current image" : label}
				</AttachmentTitle>
				<AttachmentDescription>
					{hasImage
						? "Click replace to change"
						: `Drag & drop or click to browse · max ${maxSizeMb}MB`}
				</AttachmentDescription>
			</AttachmentContent>

			{hasImage && (
				<AttachmentActions>
					<AttachmentAction onClick={openPicker} aria-label="Replace image">
						<RefreshCwIcon />
					</AttachmentAction>
					<AttachmentAction
						onClick={() => onSelect(null)}
						aria-label="Remove image"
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
					handleFile(e.target.files?.[0]);
					e.target.value = "";
				}}
			/>
		</Attachment>
	);
}
