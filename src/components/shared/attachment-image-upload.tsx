import axios from "axios";
import { ImageIcon, RefreshCwIcon, TriangleAlertIcon, XIcon } from "lucide-react";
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

interface AttachmentImageUploadProps {
	value?: string;
	onChange: (url: string) => void;
	onRemove: () => void;
	folder?: string;
	accept?: string;
	label?: string;
	maxSizeMb?: number;
	className?: string;
}

/** Same Cloudinary upload flow as `ImageUpload`, presented as a shadcn `Attachment`. */
export function AttachmentImageUpload({
	value,
	onChange,
	onRemove,
	folder = "linking-dreams",
	accept = "image/*",
	label = "Upload image",
	maxSizeMb = 10,
	className,
}: AttachmentImageUploadProps) {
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

	const openPicker = () => inputRef.current?.click();
	const state = error ? "error" : isUploading ? "uploading" : value ? "done" : "idle";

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

			<AttachmentMedia variant={value && !error ? "image" : "icon"}>
				{isUploading ? (
					<Spinner />
				) : error ? (
					<TriangleAlertIcon />
				) : value ? (
					<img src={value} alt="" />
				) : (
					<ImageIcon />
				)}
			</AttachmentMedia>

			<AttachmentContent>
				<AttachmentTitle>{value ? "Image" : label}</AttachmentTitle>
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
					<AttachmentAction onClick={openPicker} aria-label="Replace image">
						<RefreshCwIcon />
					</AttachmentAction>
					<AttachmentAction
						onClick={() => {
							setError(null);
							onRemove();
						}}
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
					const file = e.target.files?.[0];
					if (file) onUpload(file);
					e.target.value = "";
				}}
			/>
		</Attachment>
	);
}
