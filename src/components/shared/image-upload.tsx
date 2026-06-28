import axios from "axios";
import { ImageIcon, UploadCloudIcon, XIcon } from "lucide-react";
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

interface ImageUploadProps {
	value?: string;
	onChange: (url: string) => void;
	onRemove: () => void;
	folder?: string;
	accept?: string;
	label?: string;
}

export function ImageUpload({
	value,
	onChange,
	onRemove,
	folder = "linking-dreams",
	accept = "image/*",
	label = "Upload image",
}: ImageUploadProps) {
	const inputRef = useRef<HTMLInputElement>(null);
	const [isUploading, setIsUploading] = useState(false);
	const [progress, setProgress] = useState(0);

	const cloudName = import.meta.env.VITE_CLOUDINARY_CLOUD_NAME;
	const uploadPreset = import.meta.env.VITE_CLOUDINARY_UPLOAD_PRESET;

	const onUpload = useCallback(
		async (file: File) => {
			if (!cloudName || !uploadPreset || cloudName === "your_cloud_name") {
				toast.error("Cloudinary is not configured. Please check your .env file.");
				return;
			}
			try {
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
			} catch (error: unknown) {
				const msg =
					(error as { response?: { data?: { error?: { message?: string } } } })
						?.response?.data?.error?.message ?? "Failed to upload image";
				toast.error(msg);
			} finally {
				setIsUploading(false);
				setProgress(0);
			}
		},
		[cloudName, uploadPreset, folder, onChange],
	);

	const isImage =
		value &&
		(value.match(/\.(jpeg|jpg|gif|png|webp)$/i) ||
			value.includes("image/upload"));

	const state = value ? "done" : isUploading ? "uploading" : "idle";

	return (
		<Attachment state={state} className="w-full">
			<AttachmentMedia variant={isImage ? "image" : "icon"}>
				{value && isImage ? (
					<img src={value} alt="Upload preview" />
				) : value ? (
					<ImageIcon />
				) : isUploading ? (
					<Spinner className="size-4" />
				) : (
					<UploadCloudIcon />
				)}
			</AttachmentMedia>

			<AttachmentContent>
				{value ? (
					<AttachmentTitle>Uploaded</AttachmentTitle>
				) : isUploading ? (
					<>
						<AttachmentTitle>Uploading…</AttachmentTitle>
						<AttachmentDescription>{progress}%</AttachmentDescription>
					</>
				) : (
					<>
						<AttachmentTitle>{label}</AttachmentTitle>
						<AttachmentDescription>Click to browse</AttachmentDescription>
					</>
				)}
			</AttachmentContent>

			{!value && !isUploading && (
				<AttachmentTrigger onClick={() => inputRef.current?.click()} />
			)}

			{value && (
				<AttachmentActions>
					<AttachmentAction onClick={onRemove} aria-label="Remove image">
						<XIcon />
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
