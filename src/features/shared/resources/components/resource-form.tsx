import { useStore } from "@tanstack/react-form";
import { useState } from "react";
import { z } from "zod";
import { useAppForm } from "#/components/form";
import { MultiFileUpload } from "#/components/shared/multi-file-upload";
import { StudentPickerField } from "#/components/shared/student-picker-field";
import { stripHtml } from "#/components/tiptap";
import { FieldLabel } from "#/components/ui/field";
import {
	type ICreateResourcePayload,
	RESOURCE_TYPES,
} from "#/features/shared/resources/schema";
import type {
	IResource,
	ResourceType,
} from "#/features/shared/resources/types";
import {
	WHOLE_COURSE_VALUE as EVERYONE_VALUE,
	isSpecificStudentsScope,
	SPECIFIC_STUDENTS_VALUE,
} from "#/features/shared/sections/constants";
import { useTargetableStudents } from "#/features/shared/sections/hooks";
import { DOCUMENT_ACCEPT, IMAGE_ACCEPT } from "#/lib/upload-file-types";
import { FormPanel } from "../../courses/components/stepper/form-panel";
import { ResourceArt } from "../../courses/components/stepper/illustrations";

const resourceFormSchema = z.object({
	title: z.string().min(1, "Title is required"),
	type: z.enum(RESOURCE_TYPES),
	url: z.string(),
	isFree: z.boolean(),
	body: z.string(),
	scope: z.string(),
});

interface ResourceFormProps {
	initialValues?: IResource;
	onSubmit: (values: Omit<ICreateResourcePayload, "lessonId">) => void;
	isPending: boolean;
	onCancel?: () => void;
	courseId: string;
	sectionId: string;
}

const AUDIENCE_OPTIONS = [
	{
		value: EVERYONE_VALUE,
		label: "Everyone in this lesson",
		description: "All students who can access this lesson",
	},
	{
		value: SPECIFIC_STUDENTS_VALUE,
		label: "Specific students",
		description: "Pick individual enrolled students",
	},
];

const TYPE_OPTIONS: { label: string; value: ResourceType }[] = [
	{ label: "Link", value: "link" },
	{ label: "Text", value: "text" },
	{ label: "Image", value: "image" },
	{ label: "Video", value: "video" },
	{ label: "Document (PDF, Word, Excel)", value: "pdf" },
];

const ACCEPT_BY_TYPE: Partial<Record<ResourceType, string>> = {
	image: IMAGE_ACCEPT,
	pdf: DOCUMENT_ACCEPT,
};

export function ResourceForm({
	initialValues,
	onSubmit,
	isPending,
	onCancel,
	courseId,
	sectionId,
}: ResourceFormProps) {
	const isEdit = !!initialValues;
	const metadata = initialValues?.metadata ?? {};
	const students = useTargetableStudents({ courseId, sectionId });

	const [files, setFiles] = useState<string[]>(
		() => initialValues?.files?.map((f) => f.url) ?? [],
	);
	const [studentIds, setStudentIds] = useState<string[]>(
		() => initialValues?.recipientIds ?? [],
	);

	const form = useAppForm({
		defaultValues: {
			title: initialValues?.title ?? "",
			type: initialValues?.type ?? "link",
			url: initialValues?.url ?? "",
			isFree: initialValues?.isFree ?? false,
			body: stripHtml(typeof metadata.body === "string" ? metadata.body : ""),
			scope: initialValues?.recipientIds?.length
				? SPECIFIC_STUDENTS_VALUE
				: EVERYONE_VALUE,
		},
		validators: { onSubmit: resourceFormSchema },
		onSubmit: async ({ value }) => {
			const { body, scope, ...rest } = value;
			const nextMetadata: Record<string, unknown> = {};
			if (rest.type === "text") nextMetadata.body = body;

			onSubmit({
				...rest,
				metadata: nextMetadata,
				files: files.length > 0 ? files.map((url) => ({ url })) : undefined,
				studentIds: isSpecificStudentsScope(scope) ? studentIds : [],
			});
		},
	});

	const scopeValue = useStore(form.store, (s) => s.values.scope);
	const showStudentPicker = isSpecificStudentsScope(scopeValue);

	function toggleStudent(id: string, checked: boolean) {
		setStudentIds((prev) =>
			checked ? [...prev, id] : prev.filter((s) => s !== id),
		);
	}

	return (
		<form.Subscribe selector={(s) => [s.values.title, s.values.type] as const}>
			{([title, type]) => (
				<FormPanel
					art={ResourceArt}
					eyebrow={isEdit ? "Edit resource" : "New resource"}
					title={isEdit ? "Edit this resource" : "Add a resource"}
					description="Give it a title, add the content, and choose who can see it."
					submitLabel={isEdit ? "Save" : "Create"}
					pendingLabel={isEdit ? "Saving…" : "Creating…"}
					isPending={isPending}
					canSubmit={
						title.trim().length > 0 &&
						(!showStudentPicker || studentIds.length > 0)
					}
					blockedReason={
						showStudentPicker && studentIds.length === 0
							? "Pick at least one student, or change the audience to everyone."
							: null
					}
					onSubmit={() => form.handleSubmit()}
					onCancel={onCancel}
				>
					<form.AppField name="title">
						{(field) => (
							<field.TextField
								label="Title"
								placeholder="Resource title"
								autoFocus
							/>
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

					{(type === "link" || type === "video") && (
						<form.AppField name="url">
							{(field) => (
								<field.TextField
									label={type === "video" ? "Video URL" : "URL"}
									placeholder={
										type === "video"
											? "https://www.youtube.com/watch?v=..."
											: "https://..."
									}
									description={
										type === "video"
											? "Paste a link from YouTube, Vimeo or any video host."
											: undefined
									}
								/>
							)}
						</form.AppField>
					)}

					{type === "text" && (
						<form.AppField name="body">
							{(field) => (
								<field.TextareaField
									label="Content"
									placeholder="Write the material students will read."
									rows={10}
								/>
							)}
						</form.AppField>
					)}

					{type !== "link" && type !== "video" && type !== "text" && (
						<div className="flex flex-col gap-2">
							<FieldLabel>Files</FieldLabel>
							<MultiFileUpload
								files={files}
								onChange={setFiles}
								accept={ACCEPT_BY_TYPE[type]}
								folder="linking-dreams/resources"
							/>
						</div>
					)}

					<form.AppField name="isFree">
						{(field) => (
							<field.SwitchField
								title="Free resource"
								description="Visible to students without enrollment"
							/>
						)}
					</form.AppField>

					<form.AppField name="scope">
						{(field) => (
							<field.RadioGroupField
								label="Audience"
								options={AUDIENCE_OPTIONS}
							/>
						)}
					</form.AppField>

					{showStudentPicker && (
						<StudentPickerField
							students={students}
							value={studentIds}
							onToggle={toggleStudent}
							onReplace={setStudentIds}
						/>
					)}
				</FormPanel>
			)}
		</form.Subscribe>
	);
}
