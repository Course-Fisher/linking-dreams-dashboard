import {
	FilePlus2Icon,
	PaperclipIcon,
	PencilIcon,
	PlusIcon,
	Trash2Icon,
} from "lucide-react";
import { useRef, useState } from "react";
import { DatePicker } from "#/components/shared/date-picker";
import { DeleteDialog } from "#/components/shared/dialog/delete-dialog";
import { Badge } from "#/components/ui/badge";
import { Button } from "#/components/ui/button";
import {
	Dialog,
	DialogContent,
	DialogDescription,
	DialogFooter,
	DialogHeader,
	DialogTitle,
} from "#/components/ui/dialog";
import {
	Empty,
	EmptyContent,
	EmptyDescription,
	EmptyHeader,
	EmptyMedia,
	EmptyTitle,
} from "#/components/ui/empty";
import {
	Field,
	FieldDescription,
	FieldError,
	FieldGroup,
	FieldLabel,
} from "#/components/ui/field";
import { Input } from "#/components/ui/input";
import {
	Item,
	ItemActions,
	ItemContent,
	ItemDescription,
	ItemGroup,
	ItemTitle,
} from "#/components/ui/item";
import {
	Select,
	SelectContent,
	SelectGroup,
	SelectItem,
	SelectTrigger,
	SelectValue,
} from "#/components/ui/select";
import { Spinner } from "#/components/ui/spinner";
import { Textarea } from "#/components/ui/textarea";
import {
	DOCUMENT_ACCEPT,
	DOCUMENT_ACCEPT_LABEL,
	isAcceptedDocumentFile,
	MAX_DOCUMENT_SIZE_MB,
} from "../constants";
import {
	useDeleteDocument,
	useUpdateDocument,
	useUploadDocument,
} from "../mutations";
import {
	findDocumentTypeSpec,
	type IDocumentField,
	type IDocumentTypeSpec,
	labelFor,
	missingDocumentFields,
} from "../onboarding-fields";
import type { DocumentType, IDocument } from "../types";

type Metadata = Record<string, string>;

function deriveEntryName(spec: IDocumentTypeSpec, metadata: Metadata) {
	const parts = spec.fields
		.filter(
			(field) =>
				field.required && (field.type === "text" || field.type === "select"),
		)
		.slice(0, 2)
		.map((field) => {
			const raw = (metadata[field.key] ?? "").trim();
			if (!raw) return "";
			return field.options ? labelFor(field.options, raw) : raw;
		})
		.filter(Boolean);

	return parts.join(", ") || spec.entryLabel;
}

function uniqueName(base: string, taken: string[]) {
	if (!taken.includes(base)) return base;
	let n = 2;
	while (taken.includes(`${base} (${n})`)) n++;
	return `${base} (${n})`;
}

function summarise(spec: IDocumentTypeSpec, metadata: Metadata) {
	return spec.fields
		.filter((field) => field.type !== "textarea")
		.map((field) => {
			const raw = (metadata[field.key] ?? "").trim();
			if (!raw) return "";
			return field.options ? labelFor(field.options, raw) : raw;
		})
		.filter(Boolean)
		.join(" · ");
}

function EntryDialog({
	spec,
	entry,
	existingNames,
	open,
	onOpenChange,
}: {
	spec: IDocumentTypeSpec;
	entry?: IDocument;
	existingNames: string[];
	open: boolean;
	onOpenChange: (open: boolean) => void;
}) {
	const isEditing = !!entry;
	const fileInputRef = useRef<HTMLInputElement>(null);

	const [metadata, setMetadata] = useState<Metadata>(() => {
		const source = (entry?.metadata ?? {}) as Record<string, unknown>;
		return Object.fromEntries(
			spec.fields.map((field) => [field.key, String(source[field.key] ?? "")]),
		);
	});
	const [files, setFiles] = useState<File[]>([]);
	const [fileError, setFileError] = useState("");
	const [showErrors, setShowErrors] = useState(false);

	const close = () => onOpenChange(false);
	const create = useUploadDocument({
		successMessage: isEditing
			? "File attached"
			: `Added your ${spec.entryLabel}`,
	});
	const update = useUpdateDocument();
	const isPending = create.isPending || update.isPending;

	const attachedCount = (entry?.files.length ?? 0) + files.length;
	const missing = missingDocumentFields(spec.value, metadata, attachedCount);

	const set = (key: string, value: string) =>
		setMetadata((prev) => ({ ...prev, [key]: value }));

	const addFile = (picked: File | null) => {
		setFileError("");
		if (!picked) return;
		if (!isAcceptedDocumentFile(picked)) {
			setFileError("Only image, PDF, Word, Excel, or CSV files are allowed");
			return;
		}
		if (picked.size > MAX_DOCUMENT_SIZE_MB * 1024 * 1024) {
			setFileError(`The file must be smaller than ${MAX_DOCUMENT_SIZE_MB}MB`);
			return;
		}
		setFiles((prev) => [...prev, picked]);
	};

	const removeFile = (index: number) =>
		setFiles((prev) => prev.filter((_, i) => i !== index));

	const save = async () => {
		if (missing.length > 0) {
			setShowErrors(true);
			return;
		}

		const name = isEditing
			? entry.name
			: uniqueName(deriveEntryName(spec, metadata), existingNames);

		if (isEditing) {
			await update.mutateAsync({ id: entry.id, metadata });
		}

		for (const file of files) {
			await create.mutateAsync({
				file,
				name,
				documentType: spec.value as DocumentType,
				metadata,
			});
		}

		close();
	};

	const renderField = (field: IDocumentField) => {
		const id = `${spec.value}-${field.key}`;
		const value = metadata[field.key] ?? "";
		const isMissing = showErrors && field.required && !value.trim();

		return (
			<Field key={field.key} data-invalid={isMissing || undefined}>
				<FieldLabel htmlFor={id}>
					{field.label}
					{!field.required && (
						<span className="ml-1 font-normal text-muted-foreground">
							(optional)
						</span>
					)}
				</FieldLabel>
				{field.type === "select" ? (
					<Select value={value} onValueChange={(v) => set(field.key, v)}>
						<SelectTrigger id={id} aria-invalid={isMissing}>
							<SelectValue
								placeholder={`Select ${field.label.toLowerCase()}`}
							/>
						</SelectTrigger>
						<SelectContent>
							<SelectGroup>
								{(field.options ?? []).map((option) => (
									<SelectItem key={option.value} value={option.value}>
										{option.label}
									</SelectItem>
								))}
							</SelectGroup>
						</SelectContent>
					</Select>
				) : field.type === "textarea" ? (
					<Textarea
						id={id}
						rows={3}
						value={value}
						placeholder={field.placeholder}
						aria-invalid={isMissing}
						onChange={(e) => set(field.key, e.target.value)}
					/>
				) : field.type === "date" ? (
					<DatePicker
						id={id}
						value={value}
						onChange={(v) => set(field.key, v)}
						disableFuture={field.key.toLowerCase().includes("issue")}
						aria-invalid={isMissing}
						captionLayout="dropdown"
					/>
				) : (
					<Input
						id={id}
						type={field.type === "number" ? "number" : "text"}
						value={value}
						placeholder={field.placeholder}
						aria-invalid={isMissing}
						onChange={(e) => set(field.key, e.target.value)}
					/>
				)}
				{isMissing && (
					<FieldError errors={[{ message: `${field.label} is required` }]} />
				)}
			</Field>
		);
	};

	return (
		<Dialog open={open} onOpenChange={onOpenChange} modal={false}>
			<DialogContent className="sm:max-w-lg">
				<DialogHeader>
					<DialogTitle>
						{isEditing ? "Edit" : "Add"} {spec.entryLabel}
					</DialogTitle>
					<DialogDescription>
						{spec.allowsFileless
							? "Attaching a document is optional, but it speeds up review."
							: "Attach the file this entry refers to."}
					</DialogDescription>
				</DialogHeader>

				<FieldGroup>
					{spec.fields.map(renderField)}

					<Field>
						<FieldLabel>
							Attachments
							{spec.allowsFileless && (
								<span className="ml-1 font-normal text-muted-foreground">
									(optional)
								</span>
							)}
						</FieldLabel>
						<FieldDescription>
							A qualification can have more than one file, e.g. a marksheet and
							a certificate.
						</FieldDescription>

						{isEditing && entry.files.length > 0 && (
							<ul className="flex flex-col gap-1">
								{entry.files.map((existingFile, i) => (
									<li
										key={existingFile.id}
										className="flex items-center gap-2 text-sm text-muted-foreground"
									>
										<PaperclipIcon className="size-3.5 shrink-0" />
										<span className="truncate">Attached file {i + 1}</span>
									</li>
								))}
							</ul>
						)}

						{files.length > 0 && (
							<ul className="flex flex-col gap-1">
								{files.map((queuedFile, i) => (
									<li
										// biome-ignore lint/suspicious/noArrayIndexKey: queued files have no stable id until uploaded
										key={i}
										className="flex items-center gap-2 text-sm"
									>
										<PaperclipIcon className="size-3.5 shrink-0" />
										<span className="truncate">{queuedFile.name}</span>
										<Button
											type="button"
											variant="ghost"
											size="icon-sm"
											className="ml-auto shrink-0"
											aria-label={`Remove ${queuedFile.name}`}
											onClick={() => removeFile(i)}
										>
											<Trash2Icon className="size-3.5" />
										</Button>
									</li>
								))}
							</ul>
						)}

						<Button
							type="button"
							variant="outline"
							size="sm"
							onClick={() => fileInputRef.current?.click()}
						>
							<PaperclipIcon />
							Attach a file
						</Button>
						<FieldDescription>
							{DOCUMENT_ACCEPT_LABEL} · max {MAX_DOCUMENT_SIZE_MB}MB
						</FieldDescription>
						{fileError && <FieldError errors={[{ message: fileError }]} />}
						<input
							ref={fileInputRef}
							type="file"
							accept={DOCUMENT_ACCEPT}
							className="hidden"
							onChange={(e) => {
								addFile(e.target.files?.[0] ?? null);
								e.target.value = "";
							}}
						/>
					</Field>
				</FieldGroup>

				<DialogFooter>
					<Button
						type="button"
						variant="outline"
						onClick={close}
						disabled={isPending}
					>
						Cancel
					</Button>
					<Button type="button" onClick={save} disabled={isPending}>
						{isPending && <Spinner />}
						{isEditing ? "Save changes" : `Add ${spec.entryLabel}`}
					</Button>
				</DialogFooter>
			</DialogContent>
		</Dialog>
	);
}

export function DocumentEntryList({
	documentType,
	documents,
	addLabel,
	emptyHint,
}: {
	documentType: DocumentType;
	documents: IDocument[];
	addLabel: string;
	emptyHint: string;
}) {
	const spec = findDocumentTypeSpec(documentType);
	const [adding, setAdding] = useState(false);
	const [editing, setEditing] = useState<IDocument | null>(null);
	const [pendingDelete, setPendingDelete] = useState<IDocument | null>(null);
	const remove = useDeleteDocument({
		onSuccess: () => setPendingDelete(null),
	});

	if (!spec) return null;

	const entries = documents.filter((d) => d.documentType === documentType);

	return (
		<div className="flex flex-col gap-3">
			{entries.length === 0 ? (
				<Empty className="border border-dashed">
					<EmptyHeader>
						<EmptyMedia variant="icon">
							<FilePlus2Icon />
						</EmptyMedia>
						<EmptyTitle>No {spec.entryLabel}s yet</EmptyTitle>
						<EmptyDescription>{emptyHint}</EmptyDescription>
					</EmptyHeader>
					<EmptyContent>
						<Button
							type="button"
							variant="outline"
							size="sm"
							onClick={() => setAdding(true)}
						>
							<PlusIcon />
							{addLabel}
						</Button>
					</EmptyContent>
				</Empty>
			) : (
				<>
					<ItemGroup className="gap-2">
						{entries.map((entry) => {
							const metadata = (entry.metadata ?? {}) as Metadata;
							const gaps = missingDocumentFields(
								documentType,
								metadata,
								entry.files.length,
							);
							return (
								<Item key={entry.id} variant="outline" role="listitem">
									<ItemContent>
										<ItemTitle>{entry.name}</ItemTitle>
										<ItemDescription>
											{summarise(spec, metadata) || "-"}
										</ItemDescription>
										{(entry.files.length > 0 || gaps.length > 0) && (
											<div className="mt-1.5 flex flex-wrap items-center gap-1.5">
												{entry.files.length > 0 && (
													<Badge variant="secondary">
														<PaperclipIcon />
														{entry.files.length}
													</Badge>
												)}
												{gaps.length > 0 && (
													<Badge variant="destructive">
														Missing {gaps.join(", ").toLowerCase()}
													</Badge>
												)}
											</div>
										)}
									</ItemContent>
									<ItemActions>
										<Button
											type="button"
											variant="ghost"
											size="icon"
											aria-label={`Edit ${entry.name}`}
											onClick={() => setEditing(entry)}
										>
											<PencilIcon />
										</Button>
										<Button
											type="button"
											variant="ghost"
											size="icon"
											aria-label={`Remove ${entry.name}`}
											onClick={() => setPendingDelete(entry)}
										>
											<Trash2Icon className="text-destructive" />
										</Button>
									</ItemActions>
								</Item>
							);
						})}
					</ItemGroup>

					<div>
						<Button
							type="button"
							variant="outline"
							size="sm"
							onClick={() => setAdding(true)}
						>
							<PlusIcon />
							{addLabel}
						</Button>
					</div>
				</>
			)}

			{pendingDelete && (
				<DeleteDialog
					isOpen
					onOpenChange={(next) => !next && setPendingDelete(null)}
					isPending={remove.isPending}
					title={`Remove this ${spec.entryLabel}?`}
					description={
						pendingDelete.files.length > 0
							? `“${pendingDelete.name}” and its ${pendingDelete.files.length} uploaded file${pendingDelete.files.length === 1 ? "" : "s"} will be deleted. This cannot be undone.`
							: `“${pendingDelete.name}” will be deleted. This cannot be undone.`
					}
					confirmLabel="Remove"
					onConfirm={() => remove.mutate(pendingDelete.id)}
				/>
			)}

			{adding && (
				<EntryDialog
					spec={spec}
					existingNames={documents.map((d) => d.name)}
					open
					onOpenChange={setAdding}
				/>
			)}
			{editing && (
				<EntryDialog
					key={editing.id}
					spec={spec}
					entry={editing}
					existingNames={documents.map((d) => d.name)}
					open
					onOpenChange={(next) => !next && setEditing(null)}
				/>
			)}
		</div>
	);
}
