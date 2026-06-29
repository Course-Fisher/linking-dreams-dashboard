import axios from "axios";
import {
	ImageIcon,
	RefreshCwIcon,
	TriangleAlertIcon,
	UploadCloudIcon,
	XIcon,
} from "lucide-react";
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
import { Spinner } from "#/components/ui/spinner";
import { cn } from "#/lib/utils";

interface ImageUploadProps {
	value?: string;
	onChange: (url: string) => void;
	onRemove: () => void;
	folder?: string;
	accept?: string;
	label?: string;
	maxSizeMb?: number;
}

export function ImageUpload({
	value,
	onChange,
	onRemove,
	folder = "linking-dreams",
	accept = "image/*",
	label = "Upload image",
	maxSizeMb = 10,
}: ImageUploadProps) {
	const inputRef = useRef<HTMLInputElement>(null);
	const [isUploading, setIsUploading] = useState(false);
	const [isDragging, setIsDragging] = useState(false);
	const [error, setError] = useState<string | null>(null);
	const [progress, setProgress] = useState(0);

	const cloudName = import.meta.env.VITE_CLOUDINARY_CLOUD_NAME;
	const uploadPreset = import.meta.env.VITE_CLOUDINARY_UPLOAD_PRESET;

	const onUpload = useCallback(
		async (file: File) => {
			if (!cloudName || !uploadPreset || cloudName === "your_cloud_name") {
				const msg = "Cloudinary is not configured. Please check your .env file.";
				setError(msg);
				toast.error(msg);
				return;
			}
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
				const formData = new FormData();
				formData.append("file", file);
				formData.append("upload_preset", uploadPreset);
				formData.append("folder", folder);
				const response = await axios.post(
					`https://api.cloudinary.com/v1_1/${cloudName}/upload`,
					formData,
					{
						onUploadProgress: (e) => {
							setProgress(Math.round((e.loaded * 100) / (e.total || 1)));
						},
					},
				);
				onChange(response.data.secure_url);
				toast.success("Upload successful");
			} catch (err: unknown) {
				const msg =
					(err as { response?: { data?: { error?: { message?: string } } } })
						?.response?.data?.error?.message ?? "Failed to upload image";
				setError(msg);
				toast.error(msg);
			} finally {
				setIsUploading(false);
				setProgress(0);
			}
		},
		[cloudName, uploadPreset, folder, onChange, maxSizeMb],
	);

	const isImage =
		value &&
		(value.match(/\.(jpeg|jpg|gif|png|webp|avif)$/i) ||
			value.includes("image/upload"));

	const state = error
		? "error"
		: isUploading
			? "uploading"
			: value
				? "done"
				: "idle";

	const openPicker = () => inputRef.current?.click();

	return (
		<Attachment
			state={state}
			className={cn(
				"w-full",
				!value && !isUploading && isDragging && "border-primary bg-primary/5",
			)}
			onDragOver={(e) => {
				e.preventDefault();
				if (!value && !isUploading) setIsDragging(true);
			}}
			onDragLeave={() => setIsDragging(false)}
			onDrop={(e) => {
				e.preventDefault();
				setIsDragging(false);
				const file = e.dataTransfer.files?.[0];
				if (file && !value && !isUploading) onUpload(file);
			}}
		>
			<AttachmentMedia variant={isImage ? "image" : "icon"}>
				{value && isImage ? (
					<img src={value} alt="Upload preview" />
				) : error ? (
					<TriangleAlertIcon />
				) : isUploading ? (
					<Spinner className="size-4" />
				) : value ? (
					<ImageIcon />
				) : (
					<UploadCloudIcon />
				)}
			</AttachmentMedia>

			<AttachmentContent>
				{error ? (
					<>
						<AttachmentTitle>Upload failed</AttachmentTitle>
						<AttachmentDescription>{error}</AttachmentDescription>
					</>
				) : isUploading ? (
					<>
						<AttachmentTitle>Uploading…</AttachmentTitle>
						<AttachmentDescription>{progress}%</AttachmentDescription>
					</>
				) : value ? (
					<>
						<AttachmentTitle>Image ready</AttachmentTitle>
						<AttachmentDescription>
							Click actions to change
						</AttachmentDescription>
					</>
				) : (
					<>
						<AttachmentTitle>{label}</AttachmentTitle>
						<AttachmentDescription>
							Drag & drop or click to browse
						</AttachmentDescription>
					</>
				)}
			</AttachmentContent>

			{!value && !isUploading && <AttachmentTrigger onClick={openPicker} />}

			{(value || error) && !isUploading && (
				<AttachmentActions>
					<AttachmentAction onClick={openPicker} aria-label="Replace image">
						<RefreshCwIcon />
					</AttachmentAction>
					{value && (
						<AttachmentAction
							onClick={() => {
								setError(null);
								onRemove();
							}}
							aria-label="Remove image"
						>
							<XIcon />
						</AttachmentAction>
					)}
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
