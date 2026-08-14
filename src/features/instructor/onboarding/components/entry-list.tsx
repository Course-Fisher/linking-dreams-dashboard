import {
	FilePlus2Icon,
	PaperclipIcon,
	PencilIcon,
	PlusIcon,
	Trash2Icon,
} from "lucide-react";
import { useRef, useState } from "react";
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
	const [file, setFile] = useState<File | null>(null);
	const [fileError, setFileError] = useState("");
	const [showErrors, setShowErrors] = useState(false);

	const close = () => onOpenChange(false);
	const create = useUploadDocument({
		onSuccess: close,
		successMessage: `Added your ${spec.entryLabel}`,
	});
	const update = useUpdateDocument({ onSuccess: close });
	const isPending = create.isPending || update.isPending;

	const attachedCount = (entry?.files.length ?? 0) + (file ? 1 : 0);
	const missing = missingDocumentFields(spec.value, metadata, attachedCount);

	const set = (key: string, value: string) =>
		setMetadata((prev) => ({ ...prev, [key]: value }));

	const pickFile = (picked: File | null) => {
		setFileError("");
		if (!picked) return setFile(null);
		if (!isAcceptedDocumentFile(picked)) {
			setFileError("Only image, PDF, Word, Excel, or CSV files are allowed");
			return;
		}
		if (picked.size > MAX_DOCUMENT_SIZE_MB * 1024 * 1024) {
			setFileError(`The file must be smaller than ${MAX_DOCUMENT_SIZE_MB}MB`);
			return;
		}
		setFile(picked);
	};

	const save = () => {
		if (missing.length > 0) {
			setShowErrors(true);
			return;
		}
		if (isEditing) {
			update.mutate({ id: entry.id, metadata });
			return;
		}
		create.mutate({
			file: file ?? undefined,
			name: uniqueName(deriveEntryName(spec, metadata), existingNames),
			documentType: spec.value as DocumentType,
			metadata,
		});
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
				) : (
					<Input
						id={id}
						type={
							field.type === "date"
								? "date"
								: field.type === "number"
									? "number"
									: "text"
						}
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

					{isEditing ? (
						<FieldDescription>
							{entry.files.length > 0
								? `${entry.files.length} file${entry.files.length === 1 ? "" : "s"} attached. Manage them from your documents list.`
								: "No files attached. You can add them from your documents list."}
						</FieldDescription>
					) : (
						<Field>
							<FieldLabel>
								Attachment
								{spec.allowsFileless && (
									<span className="ml-1 font-normal text-muted-foreground">
										(optional)
									</span>
								)}
							</FieldLabel>
							<div className="flex items-center gap-2">
								<Button
									type="button"
									variant="outline"
									size="sm"
									onClick={() => fileInputRef.current?.click()}
								>
									<PaperclipIcon />
									{file ? "Replace file" : "Attach a file"}
								</Button>
								{file && (
									<span className="truncate text-sm text-muted-foreground">
										{file.name}
									</span>
								)}
							</div>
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
									pickFile(e.target.files?.[0] ?? null);
									e.target.value = "";
								}}
							/>
						</Field>
					)}
				</FieldGroup>

				<DialogFooter>
					<Button variant="outline" onClick={close} disabled={isPending}>
						Cancel
					</Button>
					<Button onClick={save} disabled={isPending}>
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
						<Button variant="outline" size="sm" onClick={() => setAdding(true)}>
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
											variant="ghost"
											size="icon"
											aria-label={`Edit ${entry.name}`}
											onClick={() => setEditing(entry)}
										>
											<PencilIcon />
										</Button>
										<Button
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
						<Button variant="outline" size="sm" onClick={() => setAdding(true)}>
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
