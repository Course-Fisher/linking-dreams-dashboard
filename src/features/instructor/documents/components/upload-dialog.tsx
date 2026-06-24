import { UploadIcon } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import { Dropzone } from "#/components/shared/dropzone";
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
import { Field, FieldLabel } from "#/components/ui/field";
import { Input } from "#/components/ui/input";
import { Spinner } from "#/components/ui/spinner";
import { useUploadDocument } from "../mutations";

export function UploadDocumentDialog() {
	const [open, setOpen] = useState(false);
	const [file, setFile] = useState<File | null>(null);
	const [title, setTitle] = useState("");

	const reset = () => {
		setFile(null);
		setTitle("");
	};

	const upload = useUploadDocument({
		onSuccess: () => {
			setOpen(false);
			reset();
		},
	});

	const handleSelect = (selected: File | null) => {
		setFile(selected);
		if (selected && !title) {
			setTitle(selected.name.replace(/\.[^.]+$/, ""));
		}
	};

	const handleUpload = () => {
		if (!file) {
			toast.error("Select a file first");
			return;
		}
		if (!title.trim()) {
			toast.error("Enter a title");
			return;
		}
		upload.mutate({ file, name: title.trim() });
	};

	return (
		<Dialog
			open={open}
			onOpenChange={(next) => {
				setOpen(next);
				if (!next) reset();
			}}
		>
			<DialogTrigger asChild>
				<Button size="sm">
					<UploadIcon />
					Upload Document
				</Button>
			</DialogTrigger>
			<DialogContent className="sm:max-w-lg">
				<DialogHeader>
					<DialogTitle>Upload Document</DialogTitle>
					<DialogDescription>
						Add a verification document such as your citizenship or a degree
						certificate.
					</DialogDescription>
				</DialogHeader>

				<div className="flex flex-col gap-4">
					<Field>
						<FieldLabel htmlFor="document-title">Title</FieldLabel>
						<Input
							id="document-title"
							value={title}
							onChange={(e) => setTitle(e.target.value)}
							placeholder="e.g. Citizenship Certificate"
						/>
					</Field>
					<Dropzone
						file={file}
						onSelect={handleSelect}
						disabled={upload.isPending}
					/>
				</div>

				<DialogFooter>
					<Button
						variant="outline"
						onClick={() => setOpen(false)}
						disabled={upload.isPending}
					>
						Cancel
					</Button>
					<Button onClick={handleUpload} disabled={upload.isPending}>
						{upload.isPending ? <Spinner /> : <UploadIcon />}
						Upload
					</Button>
				</DialogFooter>
			</DialogContent>
		</Dialog>
	);
}
