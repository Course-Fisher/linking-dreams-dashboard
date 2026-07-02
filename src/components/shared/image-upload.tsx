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
import { Button } from "#/components/ui/button";
import { Spinner } from "#/components/ui/spinner";
import { cn } from "#/lib/utils";

/** Aspect ratios for the preview / dropzone frame. */
const ASPECT = {
	video: "aspect-video",
	square: "aspect-square",
	wide: "aspect-[16/6]",
	auto: "",
} as const;

interface ImageUploadProps {
	value?: string;
	onChange: (url: string) => void;
	onRemove: () => void;
	folder?: string;
	accept?: string;
	label?: string;
	maxSizeMb?: number;
	/** Shape of the preview / drop area. Defaults to 16:9. */
	previewAspect?: keyof typeof ASPECT;
	/** Extra classes on the preview frame (e.g. `max-w-56` for avatars). */
	previewClassName?: string;
}

export function ImageUpload({
	value,
	onChange,
	onRemove,
	folder = "linking-dreams",
	accept = "image/*",
	label = "Upload image",
	maxSizeMb = 10,
	previewAspect = "video",
	previewClassName,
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
		!!value &&
		(/\.(jpeg|jpg|gif|png|webp|avif)$/i.test(value) ||
			value.includes("image/upload"));

	const openPicker = () => inputRef.current?.click();
	const frame = cn(
		"relative w-full overflow-hidden rounded-xl",
		ASPECT[previewAspect],
		previewClassName,
	);

	const fileInput = (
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
	);

	// ── Preview: an image is present (kept visible while replacing) ──
	if (isImage && !error) {
		return (
			<div className={cn("group border bg-muted", frame)}>
				<img src={value} alt="Preview" className="h-full w-full object-cover" />

				{isUploading ? (
					<div className="absolute inset-0 flex flex-col items-center justify-center gap-2 bg-background/70 backdrop-blur-xs">
						<Spinner className="size-6" />
						<div className="h-1.5 w-1/2 overflow-hidden rounded-full bg-muted">
							<div
								className="h-full rounded-full bg-primary transition-all"
								style={{ width: `${progress}%` }}
							/>
						</div>
						<span className="text-xs font-medium tabular-nums">{progress}%</span>
					</div>
				) : (
					<div className="absolute inset-0 flex items-center justify-center gap-2 bg-black/0 opacity-0 transition-all duration-200 group-hover:bg-black/50 group-hover:opacity-100">
						<Button
							type="button"
							size="sm"
							variant="secondary"
							onClick={openPicker}
						>
							<RefreshCwIcon /> Replace
						</Button>
						<Button
							type="button"
							size="sm"
							variant="secondary"
							onClick={() => {
								setError(null);
								onRemove();
							}}
						>
							<XIcon /> Remove
						</Button>
					</div>
				)}

				{fileInput}
			</div>
		);
	}

	// ── Dropzone: empty / uploading-first-time / error ──
	return (
		<button
			type="button"
			onClick={openPicker}
			onDragOver={(e) => {
				e.preventDefault();
				if (!isUploading) setIsDragging(true);
			}}
			onDragLeave={() => setIsDragging(false)}
			onDrop={(e) => {
				e.preventDefault();
				setIsDragging(false);
				const file = e.dataTransfer.files?.[0];
				if (file && !isUploading) onUpload(file);
			}}
			className={cn(
				"flex flex-col items-center justify-center gap-2 border-2 border-dashed p-6 text-center transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2",
				frame,
				error
					? "border-destructive/40 bg-destructive/5"
					: isDragging
						? "border-primary bg-primary/5"
						: "border-muted-foreground/25 hover:border-primary/40 hover:bg-muted/30",
			)}
		>
			<span
				className={cn(
					"flex size-11 items-center justify-center rounded-full",
					error
						? "bg-destructive/10 text-destructive"
						: "bg-muted text-muted-foreground",
				)}
			>
				{error ? (
					<TriangleAlertIcon className="size-5" />
				) : isUploading ? (
					<Spinner className="size-5" />
				) : value ? (
					<ImageIcon className="size-5" />
				) : (
					<UploadCloudIcon className="size-5 motion-safe:animate-[upload-arrow_2s_ease-in-out_infinite]" />
				)}
			</span>

			{error ? (
				<div className="flex flex-col gap-0.5" role="alert">
					<span className="text-sm font-medium text-destructive">
						Upload failed
					</span>
					<span className="text-xs text-muted-foreground">{error} · retry</span>
				</div>
			) : isUploading ? (
				<div className="flex w-full max-w-40 flex-col items-center gap-1.5">
					<span className="text-sm font-medium">Uploading…</span>
					<div className="h-1.5 w-full overflow-hidden rounded-full bg-muted">
						<div
							className="h-full rounded-full bg-primary transition-all"
							style={{ width: `${progress}%` }}
						/>
					</div>
					<span className="text-xs text-muted-foreground tabular-nums">
						{progress}%
					</span>
				</div>
			) : (
				<div className="flex flex-col gap-0.5">
					<span className="text-sm font-medium">{label}</span>
					<span className="text-xs text-muted-foreground">
						Drag &amp; drop or click to browse · max {maxSizeMb}MB
					</span>
				</div>
			)}

			{fileInput}
		</button>
	);
}
