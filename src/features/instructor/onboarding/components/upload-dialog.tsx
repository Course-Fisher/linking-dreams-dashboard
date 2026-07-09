import { useQueryClient } from "@tanstack/react-query";
import {
	CheckIcon,
	FileTextIcon,
	TriangleAlertIcon,
	UploadIcon,
	XIcon,
} from "lucide-react";
import { useRef, useState } from "react";
import {
	Attachment,
	AttachmentAction,
	AttachmentActions,
	AttachmentContent,
	AttachmentDescription,
	AttachmentGroup,
	AttachmentMedia,
	AttachmentTitle,
} from "#/components/ui/attachment";
import { Button } from "#/components/ui/button";
import {
	Dialog,
	DialogContent,
	DialogDescription,
	DialogFooter,
	DialogHeader,
	DialogTitle,
	DialogTrigger,
} from "#/components/ui/dialog";
import { Field, FieldError, FieldLabel } from "#/components/ui/field";
import { Input } from "#/components/ui/input";
import {
	Select,
	SelectContent,
	SelectItem,
	SelectTrigger,
	SelectValue,
} from "#/components/ui/select";
import { Spinner } from "#/components/ui/spinner";
import { DocumentUploadArt } from "#/features/instructor/onboarding/components/onboarding-illustrations";
import {
	DOCUMENT_TYPE_CATEGORIES,
	instructorDocumentsKeys,
} from "../constants";
import { uploadDocument } from "../services";
import type { DocumentType } from "../types";

const ACCEPT = ".pdf,.doc,.docx,.jpg,.jpeg,.png";
const MAX_FILES = 4;
const MAX_SIZE_MB = 10;

type UploadStatus = "idle" | "uploading" | "done" | "error";

interface PendingFile {
	id: string;
	file: File;
	preview?: string;
	status: UploadStatus;
}

function formatSize(bytes: number) {
	if (bytes < 1024) return `${bytes} B`;
	if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(0)} KB`;
	return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

/** Maps our per-file status onto the shadcn Attachment `state` variant. */
function attachmentState(status: UploadStatus) {
	if (status === "uploading") return "uploading" as const;
	if (status === "error") return "error" as const;
	return "done" as const;
}

export function UploadDocumentDialog() {
	const queryClient = useQueryClient();
	const inputRef = useRef<HTMLInputElement>(null);

	const [open, setOpen] = useState(false);
	const [documentType, setDocumentType] = useState<DocumentType | "">("");
	const [name, setName] = useState("");
	const [items, setItems] = useState<PendingFile[]>([]);
	const [isDragging, setIsDragging] = useState(false);
	const [typeError, setTypeError] = useState("");
	const [nameError, setNameError] = useState("");
	const [filesError, setFilesError] = useState("");
	const [isUploading, setIsUploading] = useState(false);

	const addFiles = (fileList: FileList | null) => {
		if (!fileList?.length) return;
		setFilesError("");

		const remaining = MAX_FILES - items.length;
		if (remaining <= 0) {
			setFilesError(`You can attach up to ${MAX_FILES} files`);
			return;
		}

		// Build the new items (and their object URLs) outside the state updater so
		// the updater stays pure — a StrictMode double-invoke won't leak URLs.
		const accepted: PendingFile[] = [];
		for (const file of Array.from(fileList)) {
			if (accepted.length >= remaining) break;
			if (file.size > MAX_SIZE_MB * 1024 * 1024) {
				setFilesError(`Each file must be smaller than ${MAX_SIZE_MB}MB`);
				continue;
			}
			accepted.push({
				id: crypto.randomUUID(),
				file,
				preview: file.type.startsWith("image/")
					? URL.createObjectURL(file)
					: undefined,
				status: "idle",
			});
		}

		if (accepted.length > 0) setItems((prev) => [...prev, ...accepted]);
	};

	const removeItem = (id: string) => {
		const target = items.find((i) => i.id === id);
		if (target?.preview) URL.revokeObjectURL(target.preview);
		setItems((prev) => prev.filter((i) => i.id !== id));
	};

	const reset = () => {
		for (const i of items) if (i.preview) URL.revokeObjectURL(i.preview);
		setItems([]);
		setDocumentType("");
		setName("");
		setTypeError("");
		setNameError("");
		setFilesError("");
		setIsUploading(false);
	};

	const setStatus = (id: string, status: UploadStatus) =>
		setItems((prev) => prev.map((i) => (i.id === id ? { ...i, status } : i)));

	const handleSubmit = async (e: React.FormEvent) => {
		e.preventDefault();
		if (isUploading) return;

		let valid = true;
		if (!documentType) {
			setTypeError("Select a category");
			valid = false;
		}
		if (!name.trim()) {
			setNameError("Give the document a name");
			valid = false;
		}
		const pending = items.filter(
			(i) => i.status === "idle" || i.status === "error",
		);
		if (pending.length === 0) {
			setFilesError("Add at least one file");
			valid = false;
		}
		if (!valid || !documentType) return;

		setIsUploading(true);
		let hadError = false;

		for (const item of pending) {
			setStatus(item.id, "uploading");
			try {
				await uploadDocument({
					file: item.file,
					name: name.trim(),
					documentType,
				});
				setStatus(item.id, "done");
			} catch {
				// api-client interceptor surfaces the backend error toast.
				setStatus(item.id, "error");
				hadError = true;
			}
		}

		await queryClient.invalidateQueries({
			queryKey: instructorDocumentsKeys.all,
		});
		setIsUploading(false);

		if (!hadError) {
			setOpen(false);
			reset();
		}
	};

	const canAddMore = items.length < MAX_FILES;

	return (
		<Dialog
			open={open}
			onOpenChange={(next) => {
				if (isUploading) return;
				setOpen(next);
				if (!next) reset();
			}}
			modal={false}
		>
			<DialogTrigger asChild>
				<Button size="sm">
					<UploadIcon />
					Upload
				</Button>
			</DialogTrigger>
			<DialogContent className="sm:max-w-lg">
				<DialogHeader>
					<DialogTitle>Upload Document</DialogTitle>
					<DialogDescription>
						Pick a category, name the document, and attach up to {MAX_FILES}{" "}
						files that belong together.
					</DialogDescription>
				</DialogHeader>

				<form
					id="upload-document-form"
					className="flex flex-col gap-4"
					onSubmit={handleSubmit}
				>
					<Field data-invalid={!!typeError}>
						<FieldLabel htmlFor="document-category">Category</FieldLabel>
						<Select
							value={documentType}
							onValueChange={(v) => {
								setDocumentType(v as DocumentType);
								setTypeError("");
							}}
							disabled={isUploading}
						>
							<SelectTrigger id="document-category" className="w-full">
								<SelectValue placeholder="Select a category…" />
							</SelectTrigger>
							<SelectContent>
								{DOCUMENT_TYPE_CATEGORIES.map((category) => {
									const Icon = category.icon;
									return (
										<SelectItem key={category.value} value={category.value}>
											<Icon className="text-muted-foreground" />
											{category.label}
										</SelectItem>
									);
								})}
							</SelectContent>
						</Select>
						{typeError && <FieldError errors={[{ message: typeError }]} />}
					</Field>

					<Field data-invalid={!!nameError}>
						<FieldLabel htmlFor="document-name">Document name</FieldLabel>
						<Input
							id="document-name"
							value={name}
							disabled={isUploading}
							placeholder="e.g. Bachelor's Degree Certificate"
							onChange={(e) => {
								setName(e.target.value);
								if (e.target.value.trim()) setNameError("");
							}}
						/>
						{nameError && <FieldError errors={[{ message: nameError }]} />}
					</Field>

					<div className="flex flex-col gap-2.5">
						<FieldLabel>
							Files{" "}
							<span className="font-normal text-muted-foreground">
								({items.length}/{MAX_FILES})
							</span>
						</FieldLabel>

						{/* Animated dropzone */}
						{canAddMore && (
							<button
								type="button"
								disabled={isUploading}
								onDragOver={(e) => {
									e.preventDefault();
									if (!isUploading) setIsDragging(true);
								}}
								onDragLeave={() => setIsDragging(false)}
								onDrop={(e) => {
									e.preventDefault();
									setIsDragging(false);
									if (!isUploading) addFiles(e.dataTransfer.files);
								}}
								onClick={() => inputRef.current?.click()}
								className={`flex w-full flex-col items-center justify-center gap-2 rounded-xl border-2 border-dashed p-6 text-center transition-colors ${
									isDragging
										? "border-primary bg-primary/5"
										: "border-muted-foreground/20 hover:border-primary/40 hover:bg-muted/20"
								} ${isUploading ? "pointer-events-none opacity-50" : ""}`}
							>
								<DocumentUploadArt />
								<div>
									<p className="text-sm font-medium">
										Drag &amp; drop or click to browse
									</p>
									<p className="mt-0.5 text-xs text-muted-foreground">
										PDF, DOC, or image · max {MAX_SIZE_MB}MB each
									</p>
								</div>
							</button>
						)}

						{filesError && <FieldError errors={[{ message: filesError }]} />}

						{items.length > 0 && (
							<AttachmentGroup className="flex-col">
								{items.map((item) => (
									<Attachment
										key={item.id}
										state={attachmentState(item.status)}
										className="w-full"
									>
										<AttachmentMedia variant={item.preview ? "image" : "icon"}>
											{item.status === "uploading" ? (
												<Spinner />
											) : item.status === "done" ? (
												<CheckIcon className="text-primary" />
											) : item.status === "error" ? (
												<TriangleAlertIcon />
											) : item.preview ? (
												<img src={item.preview} alt={item.file.name} />
											) : (
												<FileTextIcon />
											)}
										</AttachmentMedia>
										<AttachmentContent>
											<AttachmentTitle>{item.file.name}</AttachmentTitle>
											<AttachmentDescription>
												{item.status === "uploading"
													? "Uploading…"
													: item.status === "done"
														? "Uploaded"
														: item.status === "error"
															? "Upload failed · retry"
															: formatSize(item.file.size)}
											</AttachmentDescription>
											{item.status === "uploading" && (
												<div className="mt-1.5 h-1 w-full overflow-hidden rounded-full bg-muted">
													<div className="h-full w-1/3 rounded-full bg-primary motion-safe:animate-[upload-bar_1.1s_ease-in-out_infinite]" />
												</div>
											)}
										</AttachmentContent>
										{item.status !== "uploading" && item.status !== "done" && (
											<AttachmentActions>
												<AttachmentAction
													type="button"
													onClick={() => removeItem(item.id)}
													disabled={isUploading}
													aria-label={`Remove ${item.file.name}`}
												>
													<XIcon className="text-destructive" />
												</AttachmentAction>
											</AttachmentActions>
										)}
									</Attachment>
								))}
							</AttachmentGroup>
						)}

						<input
							ref={inputRef}
							type="file"
							multiple
							accept={ACCEPT}
							className="hidden"
							disabled={isUploading}
							onChange={(e) => {
								addFiles(e.target.files);
								e.target.value = "";
							}}
						/>
					</div>
				</form>

				<DialogFooter>
					<Button
						variant="outline"
						onClick={() => setOpen(false)}
						disabled={isUploading}
					>
						Cancel
					</Button>
					<Button
						type="submit"
						form="upload-document-form"
						disabled={isUploading || items.length === 0}
					>
						{isUploading ? <Spinner /> : <UploadIcon />}
						{isUploading ? "Uploading…" : "Upload"}
					</Button>
				</DialogFooter>
			</DialogContent>
		</Dialog>
	);
}
