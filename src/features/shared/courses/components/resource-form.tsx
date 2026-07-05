import { useState } from "react";
import { z } from "zod";
import { useAppForm } from "#/components/form";
import { AttachmentImageUpload } from "#/components/shared/attachment-image-upload";
import { FieldGroup, FieldLabel } from "#/components/ui/field";
import {
	type ICreateResourcePayload,
	RESOURCE_TYPES,
} from "#/features/instructor/courses/schema";
import type {
	IResource,
	ResourceType,
} from "#/features/instructor/courses/types";

// Local form-values schema — a superset of the API payload (resourceSchema)
// with a few extra transient fields (body/dueAt/maxScore) that get folded
// into `metadata` on submit rather than sent to the backend as-is.
const resourceFormSchema = z.object({
	title: z.string().min(1, "Title is required"),
	type: z.enum(RESOURCE_TYPES),
	url: z.string(),
	description: z.string(),
	isFree: z.boolean(),
	body: z.string(),
	dueAt: z.string(),
	maxScore: z.number(),
});

interface ResourceFormProps {
	initialValues?: IResource;
	onSubmit: (values: ICreateResourcePayload) => void;
	isPending: boolean;
}

const FORM_ID = "resource-form";

const TYPE_OPTIONS: { label: string; value: ResourceType }[] = [
	{ label: "Link", value: "link" },
	{ label: "Text", value: "text" },
	{ label: "Image", value: "image" },
	{ label: "Video", value: "video" },
	{ label: "PDF / Document", value: "pdf" },
	{ label: "Assignment", value: "assignment" },
];

const ACCEPT_BY_TYPE: Partial<Record<ResourceType, string>> = {
	image: "image/*",
	video: "video/*",
	pdf: "application/pdf",
};

function MultiFileUpload({
	files,
	onChange,
	accept,
}: {
	files: string[];
	onChange: (files: string[]) => void;
	accept?: string;
}) {
	return (
		<div className="flex flex-col gap-3">
			{files.map((url, index) => (
				<AttachmentImageUpload
					// biome-ignore lint/suspicious/noArrayIndexKey: files are appended/removed by index, url can repeat
					key={index}
					value={url}
					onChange={(newUrl) => {
						const next = [...files];
						next[index] = newUrl;
						onChange(next);
					}}
					onRemove={() => onChange(files.filter((_, i) => i !== index))}
					accept={accept}
					folder="linking-dreams/resources"
				/>
			))}
			<AttachmentImageUpload
				key={files.length}
				value={undefined}
				onChange={(url) => onChange([...files, url])}
				onRemove={() => {}}
				accept={accept}
				folder="linking-dreams/resources"
				label="Add file"
			/>
		</div>
	);
}

export function ResourceForm({
	initialValues,
	onSubmit,
	isPending,
}: ResourceFormProps) {
	const isEdit = !!initialValues;
	const metadata = initialValues?.metadata ?? {};

	const [files, setFiles] = useState<string[]>(
		() => initialValues?.files?.map((f) => f.url) ?? [],
	);

	const form = useAppForm({
		defaultValues: {
			title: initialValues?.title ?? "",
			type: initialValues?.type ?? "link",
			url: initialValues?.url ?? "",
			description: initialValues?.description ?? "",
			isFree: initialValues?.isFree ?? false,
			body: typeof metadata.body === "string" ? metadata.body : "",
			dueAt: typeof metadata.dueAt === "string" ? metadata.dueAt : "",
			maxScore: typeof metadata.maxScore === "number" ? metadata.maxScore : 0,
		},
		validators: { onSubmit: resourceFormSchema },
		onSubmit: async ({ value }) => {
			const { body, dueAt, maxScore, ...rest } = value;
			const nextMetadata: Record<string, unknown> = {};
			if (rest.type === "text") nextMetadata.body = body;
			if (rest.type === "assignment") {
				if (dueAt) nextMetadata.dueAt = dueAt;
				if (maxScore > 0) nextMetadata.maxScore = maxScore;
			}

			onSubmit({
				...rest,
				metadata: nextMetadata,
				files: files.length > 0 ? files.map((url) => ({ url })) : undefined,
			});
		},
	});

	return (
		<div className="flex flex-col gap-6">
			<form
				id={FORM_ID}
				onSubmit={(e) => {
					e.preventDefault();
					e.stopPropagation();
					form.handleSubmit();
				}}
			>
				<FieldGroup>
					<form.AppField name="title">
						{(field) => (
							<field.TextField label="Title" placeholder="Resource title" />
						)}
					</form.AppField>

					<form.AppField name="type">
						{(field) => (
							<field.SelectField
								label="Type"
								placeholder="Select type"
								options={TYPE_OPTIONS}
							/>
						)}
					</form.AppField>

					<form.AppField name="description">
						{(field) => (
							<field.TextareaField
								label="Description"
								placeholder="Optional description"
							/>
						)}
					</form.AppField>

					<form.Subscribe selector={(state) => state.values.type}>
						{(type) => {
							if (type === "link") {
								return (
									<form.AppField name="url">
										{(field) => (
											<field.TextField label="URL" placeholder="https://..." />
										)}
									</form.AppField>
								);
							}
							if (type === "text") {
								return (
									<form.AppField name="body">
										{(field) => (
											<field.TextareaField
												label="Content"
												placeholder="Write the text content shown to students"
												rows={6}
											/>
										)}
									</form.AppField>
								);
							}
							if (type === "assignment") {
								return (
									<>
										<form.AppField name="dueAt">
											{(field) => (
												<field.TextField
													type="datetime-local"
													label="Due date"
												/>
											)}
										</form.AppField>
										<form.AppField name="maxScore">
											{(field) => (
												<field.NumberField
													label="Max score"
													placeholder="100"
													min={0}
												/>
											)}
										</form.AppField>
										<FieldLabel>Attachment (optional)</FieldLabel>
										<MultiFileUpload files={files} onChange={setFiles} />
									</>
								);
							}
							return (
								<>
									<FieldLabel>Files</FieldLabel>
									<MultiFileUpload
										files={files}
										onChange={setFiles}
										accept={ACCEPT_BY_TYPE[type]}
									/>
								</>
							);
						}}
					</form.Subscribe>

					<form.AppField name="isFree">
						{(field) => (
							<field.SwitchField
								title="Free Resource"
								description="Visible to students without enrollment"
							/>
						)}
					</form.AppField>
				</FieldGroup>
			</form>

			<div className="flex justify-end gap-3">
				<form.AppForm>
					<form.SubmitButton formId={FORM_ID} isPending={isPending}>
						{isEdit ? "Save" : "Create"}
					</form.SubmitButton>
				</form.AppForm>
			</div>
		</div>
	);
}
