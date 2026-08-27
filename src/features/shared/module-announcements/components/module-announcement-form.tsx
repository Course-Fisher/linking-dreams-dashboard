import { useStore } from "@tanstack/react-form";
import { useState } from "react";
import { useAppForm } from "#/components/form";
import { MultiFileUpload } from "#/components/shared/multi-file-upload";
import { StudentPickerField } from "#/components/shared/student-picker-field";
import { stripHtml } from "#/components/tiptap";
import {
	FormStepper,
	type StepDef,
} from "#/features/shared/courses/components/stepper/form-stepper";
import {
	AudienceArt,
	MegaphoneArt,
	ResourceArt,
} from "#/features/shared/courses/components/stepper/illustrations";
import {
	type ICreateModuleAnnouncementPayload,
	moduleAnnouncementSchema,
} from "#/features/shared/module-announcements/schema";
import type { IModuleAnnouncement } from "#/features/shared/module-announcements/types";
import {
	WHOLE_COURSE_VALUE as EVERYONE_VALUE,
	isSpecificStudentsScope,
	SPECIFIC_STUDENTS_VALUE,
} from "#/features/shared/sections/constants";
import { useTargetableStudents } from "#/features/shared/sections/hooks";

interface ModuleAnnouncementFormProps {
	initialValues?: IModuleAnnouncement;
	onSubmit: (
		values: Omit<ICreateModuleAnnouncementPayload, "moduleId">,
	) => void;
	isPending: boolean;
	courseId: string;
	onCancel?: () => void;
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

type ModuleAnnouncementValues = {
	title: string;
	content: string;
	isPublished: boolean;
	url: string;
	scope: string;
};

export function ModuleAnnouncementForm({
	initialValues,
	onSubmit,
	isPending,
	courseId,
	onCancel,
	presetStudentId,
}: ModuleAnnouncementFormProps) {
	const isEdit = !!initialValues;
	const students = useTargetableStudents({ courseId });
	const [studentIds, setStudentIds] = useState<string[]>(
		() => initialValues?.recipientIds ?? [],
	);
	const [files, setFiles] = useState<string[]>(
		() => initialValues?.files?.map((f) => f.url) ?? [],
	);

	const form = useAppForm({
		defaultValues: {
			title: initialValues?.title ?? "",
			content: stripHtml(initialValues?.content ?? ""),
			url: initialValues?.url ?? "",
			isPublished: initialValues?.isPublished ?? true,
			scope: initialValues?.recipientIds?.length
				? SPECIFIC_STUDENTS_VALUE
				: EVERYONE_VALUE,
		},
		validators: { onSubmit: moduleAnnouncementSchema },
		onSubmit: async ({ value }) => {
			onSubmit({
				title: value.title,
				content: value.content,
				url: value.url.trim(),
				isPublished: value.isPublished,
				studentIds: presetStudentId
					? [presetStudentId]
					: isSpecificStudentsScope(value.scope)
						? studentIds
						: [],
				files: files.map((url) => ({ url })),
			});
		},
	});

	const scopeValue = useStore(form.store, (s) => s.values.scope);
	const showAudience = !presetStudentId && isSpecificStudentsScope(scopeValue);

	function toggleStudent(id: string, checked: boolean) {
		setStudentIds((prev) =>
			checked ? [...prev, id] : prev.filter((s) => s !== id),
		);
	}

	const steps: StepDef<ModuleAnnouncementValues>[] = [
		{
			key: "message",
			eyebrow: "Message",
			title: "What do you want to say?",
			description:
				"Give it a clear title, the message, and a link if there is one.",
			art: MegaphoneArt,
			multiline: true,
			fullWidth: true,
			canAdvance: (v) =>
				v.title.trim().length > 0 &&
				v.content.trim().length > 0 &&
				(v.url.trim() === "" || /^https?:\/\/\S+$/.test(v.url.trim())),
			render: () => (
				<>
					<form.AppField name="title">
						{(field) => (
							<field.TextField
								label="Title"
								placeholder="Announcement title"
								autoFocus
							/>
						)}
					</form.AppField>
					<form.AppField name="content">
						{(field) => (
							<field.TextareaField
								label="Message"
								placeholder="Write the announcement…"
								rows={8}
							/>
						)}
					</form.AppField>
					<form.AppField name="url">
						{(field) => (
							<field.TextField
								label="Link (optional)"
								placeholder="https://..."
								description="Attach a link students can open, slides, a meeting, a form."
							/>
						)}
					</form.AppField>
				</>
			),
		},
		{
			key: "files",
			eyebrow: "Files",
			title: "Attach files (optional)",
			description:
				"The handout, slide deck or sheet this announcement is about.",
			art: ResourceArt,
			canAdvance: () => true,
			render: () => (
				<MultiFileUpload
					files={files}
					onChange={setFiles}
					folder="linking-dreams/module-announcements"
				/>
			),
		},
	];

	if (!presetStudentId) {
		steps.push({
			key: "audience-choice",
			eyebrow: "Audience",
			title: "Who is this for?",
			description:
				"Send it to everyone in this live class, or target specific (enrolled) students.",
			art: AudienceArt,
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

	if (showAudience) {
		steps.push({
			key: "audience",
			eyebrow: "Audience",
			title: "Which students?",
			description: "Pick the students who should see and be notified of this.",
			art: AudienceArt,
			canAdvance: () => studentIds.length > 0,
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
				<FormStepper<ModuleAnnouncementValues>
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
