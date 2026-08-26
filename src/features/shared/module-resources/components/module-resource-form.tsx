import { useStore } from "@tanstack/react-form";
import { useState } from "react";
import { z } from "zod";
import { useAppForm } from "#/components/form";
import { MultiFileUpload } from "#/components/shared/multi-file-upload";
import { StudentPickerField } from "#/components/shared/student-picker-field";
import { stripHtml } from "#/components/tiptap";
import { FieldLabel } from "#/components/ui/field";
import {
	FormStepper,
	type StepDef,
} from "#/features/shared/courses/components/stepper/form-stepper";
import {
	AudienceArt,
	LessonContentArt,
	ResourceArt,
	VisibilityArt,
} from "#/features/shared/courses/components/stepper/illustrations";
import {
	type ICreateModuleResourcePayload,
	RESOURCE_TYPES,
} from "#/features/shared/module-resources/schema";
import type { IModuleResource } from "#/features/shared/module-resources/types";
import type { ResourceType } from "#/features/shared/resources/types";
import {
	WHOLE_COURSE_VALUE as EVERYONE_VALUE,
	isSpecificStudentsScope,
	SPECIFIC_STUDENTS_VALUE,
} from "#/features/shared/sections/constants";
import { useTargetableStudents } from "#/features/shared/sections/hooks";
import { DOCUMENT_ACCEPT, IMAGE_ACCEPT } from "#/lib/upload-file-types";

const moduleResourceFormSchema = z.object({
	title: z.string().min(1, "Title is required"),
	type: z.enum(RESOURCE_TYPES),
	url: z.string(),
	body: z.string(),
	scope: z.string(),
});

type ModuleResourceValues = z.infer<typeof moduleResourceFormSchema>;

interface ModuleResourceFormProps {
	initialValues?: IModuleResource;
	onSubmit: (values: Omit<ICreateModuleResourcePayload, "moduleId">) => void;
	isPending: boolean;
	onCancel?: () => void;
	courseId: string;
	presetStudentId?: string;
}

const AUDIENCE_OPTIONS = [
	{
		value: EVERYONE_VALUE,
		label: "Everyone in this class",
		description: "All students who can access this live class",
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

export function ModuleResourceForm({
	initialValues,
	onSubmit,
	isPending,
	onCancel,
	courseId,
	presetStudentId,
}: ModuleResourceFormProps) {
	const isEdit = !!initialValues;
	const metadata = initialValues?.metadata ?? {};
	const students = useTargetableStudents({ courseId });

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
			body: stripHtml(typeof metadata.body === "string" ? metadata.body : ""),
			scope: initialValues?.recipientIds?.length
				? SPECIFIC_STUDENTS_VALUE
				: EVERYONE_VALUE,
		},
		validators: { onSubmit: moduleResourceFormSchema },
		onSubmit: async ({ value }) => {
			const { body, scope, ...rest } = value;
			const nextMetadata: Record<string, unknown> = {};
			if (rest.type === "text") nextMetadata.body = body;

			onSubmit({
				...rest,
				metadata: nextMetadata,
				files: files.length > 0 ? files.map((url) => ({ url })) : undefined,
				studentIds: presetStudentId
					? [presetStudentId]
					: isSpecificStudentsScope(scope)
						? studentIds
						: [],
			});
		},
	});

	const scopeValue = useStore(form.store, (s) => s.values.scope);
	const showStudentPicker =
		!presetStudentId && isSpecificStudentsScope(scopeValue);

	function toggleStudent(id: string, checked: boolean) {
		setStudentIds((prev) =>
			checked ? [...prev, id] : prev.filter((s) => s !== id),
		);
	}

	const steps: StepDef<ModuleResourceValues>[] = [
		{
			key: "details",
			eyebrow: "Details",
			title: "What are you adding?",
			description: "Give the resource a title and pick its type.",
			art: ResourceArt,
			canAdvance: (v) => v.title.trim().length > 0,
			render: () => (
				<>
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
				</>
			),
		},
		{
			key: "content",
			eyebrow: "Content",
			title: "Add the content",
			description:
				"Attach files, paste a link, or write the material, depending on the type you chose.",
			art: LessonContentArt,
			multiline: true,
			fullWidth: true,
			canAdvance: () => true,
			render: () => (
				<form.Subscribe selector={(state) => state.values.type}>
					{(type) => {
						if (type === "link" || type === "video") {
							const isVideo = type === "video";
							return (
								<form.AppField name="url">
									{(field) => (
										<field.TextField
											label={isVideo ? "Video URL" : "URL"}
											placeholder={
												isVideo
													? "https://www.youtube.com/watch?v=..."
													: "https://..."
											}
											description={
												isVideo
													? "Paste a link from YouTube, Vimeo or any video host."
													: undefined
											}
										/>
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
											placeholder="Write the material students will read."
											rows={10}
										/>
									)}
								</form.AppField>
							);
						}
						return (
							<>
								<FieldLabel>Files</FieldLabel>
								<MultiFileUpload
									files={files}
									onChange={setFiles}
									accept={ACCEPT_BY_TYPE[type]}
									folder="linking-dreams/module-resources"
								/>
							</>
						);
					}}
				</form.Subscribe>
			),
		},
	];

	if (!presetStudentId) {
		steps.push({
			key: "access",
			eyebrow: "Audience",
			title: "Who can see this?",
			description: "Share with everyone in the module, or pick students.",
			art: VisibilityArt,
			canAdvance: () => true,
			render: () => (
				<form.AppField name="scope">
					{(field) => (
						<field.RadioGroupField
							label="Audience"
							options={AUDIENCE_OPTIONS}
						/>
					)}
				</form.AppField>
			),
		});
	}

	if (showStudentPicker) {
		steps.push({
			key: "audience",
			eyebrow: "Audience",
			title: "Which students?",
			description: "Pick the students who should get this resource.",
			art: AudienceArt,
			canAdvance: (_v) => studentIds.length > 0,
			render: () => (
				<StudentPickerField
					students={students}
					value={studentIds}
					onToggle={toggleStudent}
					onReplace={setStudentIds}
				/>
			),
		});
	}

	return (
		<form.Subscribe selector={(s) => s.values}>
			{(values) => (
				<FormStepper<ModuleResourceValues>
					steps={steps}
					values={values}
					eyebrow={isEdit ? "Edit" : "Create"}
					submitLabel={isEdit ? "Save" : "Create"}
					pendingLabel={isEdit ? "Saving…" : "Creating…"}
					isPending={isPending}
					onComplete={() => form.handleSubmit()}
					onCancel={() => onCancel?.()}
				/>
			)}
		</form.Subscribe>
	);
}
