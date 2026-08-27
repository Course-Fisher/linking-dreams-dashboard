import { useStore } from "@tanstack/react-form";
import { useState } from "react";
import { useAppForm } from "#/components/form";
import { StudentPickerField } from "#/components/shared/student-picker-field";
import { stripHtml } from "#/components/tiptap";
import {
	announcementSchema,
	type ICreateAnnouncementPayload,
} from "#/features/shared/announcements/schema";
import type { IAnnouncement } from "#/features/shared/announcements/types";
import {
	FormStepper,
	type StepDef,
} from "#/features/shared/courses/components/stepper/form-stepper";
import {
	AudienceArt,
	MegaphoneArt,
} from "#/features/shared/courses/components/stepper/illustrations";
import {
	WHOLE_COURSE_VALUE as EVERYONE_VALUE,
	isSpecificStudentsScope,
	SPECIFIC_STUDENTS_VALUE,
} from "#/features/shared/sections/constants";
import { useTargetableStudents } from "#/features/shared/sections/hooks";

interface AnnouncementFormProps {
	initialValues?: IAnnouncement;
	onSubmit: (values: Omit<ICreateAnnouncementPayload, "lessonId">) => void;
	isPending: boolean;
	courseId: string;
	sectionId: string;
	onCancel?: () => void;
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

type AnnouncementValues = {
	title: string;
	content: string;
	isPublished: boolean;
	url: string;
	scope: string;
};

export function AnnouncementForm({
	initialValues,
	onSubmit,
	isPending,
	courseId,
	sectionId,
	onCancel,
}: AnnouncementFormProps) {
	const isEdit = !!initialValues;
	const students = useTargetableStudents({ courseId, sectionId });
	const [studentIds, setStudentIds] = useState<string[]>(
		() => initialValues?.recipientIds ?? [],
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
		validators: { onSubmit: announcementSchema },
		onSubmit: async ({ value }) => {
			onSubmit({
				title: value.title,
				content: value.content,
				url: value.url.trim(),
				isPublished: value.isPublished,
				studentIds: isSpecificStudentsScope(value.scope) ? studentIds : [],
			});
		},
	});

	const scopeValue = useStore(form.store, (s) => s.values.scope);
	const showAudience = isSpecificStudentsScope(scopeValue);

	function toggleStudent(id: string, checked: boolean) {
		setStudentIds((prev) =>
			checked ? [...prev, id] : prev.filter((s) => s !== id),
		);
	}

	const steps: StepDef<AnnouncementValues>[] = [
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
			key: "audience-choice",
			eyebrow: "Audience",
			title: "Who is this for?",
			description:
				"Send it to everyone in this lesson, or target specific (enrolled) students.",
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
		},
	];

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
				<FormStepper<AnnouncementValues>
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
