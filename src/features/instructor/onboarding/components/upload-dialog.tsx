import { useQueryClient } from "@tanstack/react-query";
import {
	CheckIcon,
	FileTextIcon,
	TriangleAlertIcon,
	UploadIcon,
	XIcon,
} from "lucide-react";
import { useRef, useState } from "react";
import { z } from "zod";
import { useAppForm } from "#/components/form";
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
import { FieldError, FieldLabel } from "#/components/ui/field";
import { Spinner } from "#/components/ui/spinner";
import { DocumentUploadArt } from "#/features/instructor/onboarding/components/onboarding-illustrations";
import {
	DOCUMENT_ACCEPT,
	DOCUMENT_ACCEPT_LABEL,
	DOCUMENT_TYPE_CATEGORIES,
	instructorDocumentsKeys,
	isAcceptedDocumentFile,
	MAX_DOCUMENT_SIZE_MB,
} from "../constants";
import { uploadDocument } from "../services";
import type { DocumentType } from "../types";

const MAX_FILES = 4;
const MAX_SIZE_MB = MAX_DOCUMENT_SIZE_MB;

const DOCUMENT_TYPE_OPTIONS = DOCUMENT_TYPE_CATEGORIES.map((category) => ({
	value: category.value,
	label: category.label,
}));

const uploadDetailsSchema = z.object({
	documentType: z.string().min(1, "Select a category"),
	name: z.string().min(1, "Give the document a name"),
});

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

function attachmentState(status: UploadStatus) {
	if (status === "uploading") return "uploading" as const;
	if (status === "error") return "error" as const;
	return "done" as const;
}

export function UploadDocumentDialog() {
	const queryClient = useQueryClient();
	const inputRef = useRef<HTMLInputElement>(null);

	const [open, setOpen] = useState(false);
	const [items, setItems] = useState<PendingFile[]>([]);
	const [isDragging, setIsDragging] = useState(false);
	const [filesError, setFilesError] = useState("");
	const [isUploading, setIsUploading] = useState(false);

	const form = useAppForm({
		defaultValues: { documentType: "", name: "" },
		validators: { onSubmit: uploadDetailsSchema },
		onSubmit: async ({ value }) => {
			if (isUploading) return;

			const pending = items.filter(
				(i) => i.status === "idle" || i.status === "error",
			);
			if (pending.length === 0) {
				setFilesError("Add at least one file");
				return;
			}

			setIsUploading(true);
			let hadError = false;

			for (const item of pending) {
				setStatus(item.id, "uploading");
				try {
					await uploadDocument({
						file: item.file,
						name: value.name.trim(),
						documentType: value.documentType as DocumentType,
					});
					setStatus(item.id, "done");
				} catch {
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
		},
	});

	const addFiles = (fileList: FileList | null) => {
		if (!fileList?.length) return;
		setFilesError("");

		const remaining = MAX_FILES - items.length;
		if (remaining <= 0) {
			setFilesError(`You can attach up to ${MAX_FILES} files`);
			return;
		}

		const accepted: PendingFile[] = [];
		for (const file of Array.from(fileList)) {
			if (accepted.length >= remaining) break;
			if (!isAcceptedDocumentFile(file)) {
				setFilesError("Only image, PDF, Word, Excel, or CSV files are allowed");
				continue;
			}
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
		setFilesError("");
		setIsUploading(false);
		form.reset();
	};

	const setStatus = (id: string, status: UploadStatus) =>
		setItems((prev) => prev.map((i) => (i.id === id ? { ...i, status } : i)));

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
				<Button type="button" size="sm">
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

				<div className="flex flex-col gap-4">
					<form.AppField name="documentType">
						{(field) => (
							<field.SelectField
								label="Category"
								placeholder="Select a category…"
								options={DOCUMENT_TYPE_OPTIONS}
								disabled={isUploading}
							/>
						)}
					</form.AppField>

					<form.AppField name="name">
						{(field) => (
							<field.TextField
								label="Document name"
								placeholder="e.g. Bachelor's Degree Certificate"
								disabled={isUploading}
							/>
						)}
					</form.AppField>

					<div className="flex flex-col gap-2.5">
						<FieldLabel>
							Files{" "}
							<span className="font-normal text-muted-foreground">
								({items.length}/{MAX_FILES})
							</span>
						</FieldLabel>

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
								<div className="hidden lg:block">
									<DocumentUploadArt />
								</div>
								<div>
									<p className="text-sm font-medium">
										Drag &amp; drop or click to browse
									</p>
									<p className="mt-0.5 text-xs text-muted-foreground">
										{DOCUMENT_ACCEPT_LABEL} · max {MAX_SIZE_MB}MB each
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
							accept={DOCUMENT_ACCEPT}
							className="hidden"
							disabled={isUploading}
							onChange={(e) => {
								addFiles(e.target.files);
								e.target.value = "";
							}}
						/>
					</div>
				</div>

				<DialogFooter>
					<Button
						type="button"
						variant="outline"
						onClick={() => setOpen(false)}
						disabled={isUploading}
					>
						Cancel
					</Button>
					<Button
						type="button"
						disabled={isUploading || items.length === 0}
						onClick={() => form.handleSubmit()}
					>
						{isUploading ? <Spinner /> : <UploadIcon />}
						{isUploading ? "Uploading…" : "Upload"}
					</Button>
				</DialogFooter>
			</DialogContent>
		</Dialog>
	);
}
