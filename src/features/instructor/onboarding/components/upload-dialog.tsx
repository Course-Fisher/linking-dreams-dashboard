import { PlusIcon, UploadIcon } from "lucide-react";
import { useState } from "react";
import { Dropzone } from "#/components/shared/dropzone";
import { Button } from "#/components/ui/button";
import {
	Combobox,
	ComboboxContent,
	ComboboxEmpty,
	ComboboxInput,
	ComboboxItem,
	ComboboxList,
} from "#/components/ui/combobox";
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
import { Spinner } from "#/components/ui/spinner";
import { useUploadDocument } from "../mutations";

const DOCUMENT_TYPES = [
	{ label: "Citizenship Certificate", value: "Citizenship Certificate" },
	{ label: "National ID Card", value: "National ID Card" },
	{ label: "Passport", value: "Passport" },
	{ label: "Academic Degree", value: "Academic Degree" },
	{ label: "Teaching License", value: "Teaching License" },
	{ label: "Academic Transcript", value: "Academic Transcript" },
	{ label: "Work Experience Letter", value: "Work Experience Letter" },
	{ label: "Other", value: "Other" },
];

export function UploadDocumentDialog() {
	const [open, setOpen] = useState(false);
	const [title, setTitle] = useState<string>("");
	const [files, setFiles] = useState<(File | null)[]>([null]);
	const [titleError, setTitleError] = useState("");
	const [filesError, setFilesError] = useState("");

	const upload = useUploadDocument();

	const updateFile = (i: number, file: File | null) => {
		setFiles((prev) => prev.map((f, j) => (j === i ? file : f)));
		if (file) setFilesError("");
	};

	const reset = () => {
		setTitle("");
		setFiles([null]);
		setTitleError("");
		setFilesError("");
	};

	const handleSubmit = async (e: React.FormEvent) => {
		e.preventDefault();

		let valid = true;
		if (!title.trim()) {
			setTitleError("Select a document type");
			valid = false;
		}
		const validFiles = files.filter((f): f is File => f !== null);
		if (validFiles.length === 0) {
			setFilesError("Select at least one file");
			valid = false;
		}
		if (!valid) return;

		for (const file of validFiles) {
			await upload.mutateAsync({ file, name: title });
		}
		setOpen(false);
		reset();
	};

	return (
		<Dialog
			open={open}
			onOpenChange={(next) => {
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
						Add a verification document. You can attach up to 4 files under one
						document type.
					</DialogDescription>
				</DialogHeader>

				<form
					id="upload-document-form"
					className="flex flex-col gap-4"
					onSubmit={handleSubmit}
				>
					<Field data-invalid={!!titleError}>
						<FieldLabel>Document Type</FieldLabel>
						<Combobox
							value={title}
							onValueChange={(v) => {
								setTitle(v ?? "");
								if (v) setTitleError("");
							}}
							filter={(itemValue: string, query: string) =>
								itemValue.toLowerCase().includes(query.toLowerCase())
							}
						>
							<ComboboxInput
								className="w-full"
								placeholder="Select or type a document type…"
								showClear={!!title}
								disabled={upload.isPending}
							/>
							<ComboboxContent>
								<ComboboxList>
									{DOCUMENT_TYPES.map((t) => (
										<ComboboxItem key={t.value} value={t.value}>
											{t.label}
										</ComboboxItem>
									))}
									<ComboboxEmpty>No matching type</ComboboxEmpty>
								</ComboboxList>
							</ComboboxContent>
						</Combobox>
						{titleError && <FieldError errors={[{ message: titleError }]} />}
					</Field>

					<div className="flex flex-col gap-2">
						<FieldLabel>
							Files{" "}
							<span className="text-muted-foreground font-normal">
								({files.length}/4)
							</span>
						</FieldLabel>

						{files.map((file, i) => (
							<Dropzone
								key={`${file?.name ?? i}`}
								file={file}
								onSelect={(f) => updateFile(i, f)}
								disabled={upload.isPending}
							/>
						))}

						{filesError && <FieldError errors={[{ message: filesError }]} />}

						{files.length < 4 && (
							<Button
								type="button"
								variant="outline"
								size="sm"
								className="self-start"
								onClick={() => setFiles((prev) => [...prev, null])}
								disabled={upload.isPending}
							>
								<PlusIcon />
								Add file
							</Button>
						)}
					</div>
				</form>

				<DialogFooter>
					<Button
						variant="outline"
						onClick={() => setOpen(false)}
						disabled={upload.isPending}
					>
						Cancel
					</Button>
					<Button
						type="submit"
						form="upload-document-form"
						disabled={upload.isPending}
					>
						{upload.isPending ? <Spinner /> : <UploadIcon />}
						Upload
					</Button>
				</DialogFooter>
			</DialogContent>
		</Dialog>
	);
}
