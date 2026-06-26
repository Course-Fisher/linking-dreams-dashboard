import { UploadIcon } from "lucide-react";
import { useState } from "react";
import * as z from "zod";
import { useAppForm } from "#/components/form";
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
import { FieldGroup } from "#/components/ui/field";
import { useUploadDocument } from "../mutations";

const uploadDocumentSchema = z.object({
	title: z.string().trim().min(1, "Enter a title"),
	file: z
		.instanceof(File)
		.nullable()
		.refine((file): file is File => file !== null, "Select a file first"),
});

export function UploadDocumentDialog() {
	const [open, setOpen] = useState(false);

	const upload = useUploadDocument();

	const form = useAppForm({
		defaultValues: {
			title: "",
			file: null as File | null,
		},
		validators: {
			onSubmit: uploadDocumentSchema,
		},
		onSubmit: async ({ value }) => {
			if (!value.file) return;
			upload.mutate(
				{ file: value.file, name: value.title.trim() },
				{
					onSuccess: () => {
						setOpen(false);
						form.reset();
					},
				},
			);
		},
	});

	return (
		<Dialog
			open={open}
			onOpenChange={(next) => {
				setOpen(next);
				if (!next) form.reset();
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

				<form
					id="upload-document-form"
					onSubmit={(e) => {
						e.preventDefault();
						e.stopPropagation();
						form.handleSubmit();
					}}
				>
					<FieldGroup>
						<form.AppField name="title">
							{(field) => (
								<field.TextField
									label="Title"
									placeholder="e.g. Citizenship Certificate"
								/>
							)}
						</form.AppField>

						<form.AppField
							name="file"
							listeners={{
								onChange: ({ value }) => {
									if (value && !form.getFieldValue("title")) {
										form.setFieldValue(
											"title",
											value.name.replace(/\.[^.]+$/, ""),
										);
									}
								},
							}}
						>
							{(field) => (
								<field.FileField label="File" disabled={upload.isPending} />
							)}
						</form.AppField>
					</FieldGroup>
				</form>

				<DialogFooter>
					<Button
						variant="outline"
						onClick={() => setOpen(false)}
						disabled={upload.isPending}
					>
						Cancel
					</Button>
					<form.AppForm>
						<form.SubmitButton
							formId="upload-document-form"
							isPending={upload.isPending}
						>
							<UploadIcon />
							Upload
						</form.SubmitButton>
					</form.AppForm>
				</DialogFooter>
			</DialogContent>
		</Dialog>
	);
}
