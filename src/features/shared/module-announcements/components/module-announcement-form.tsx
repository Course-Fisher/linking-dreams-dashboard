import { useStore } from "@tanstack/react-form";
import { useState } from "react";
import { useAppForm } from "#/components/form";
import { Checkbox } from "#/components/ui/checkbox";
import { FieldLabel } from "#/components/ui/field";
import {
	FormStepper,
	type StepDef,
} from "#/features/shared/courses/components/stepper/form-stepper";
import {
	AudienceArt,
	LessonContentArt,
	MegaphoneArt,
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
}: ModuleAnnouncementFormProps) {
	const isEdit = !!initialValues;
	const students = useTargetableStudents({ courseId });
	const [studentIds, setStudentIds] = useState<string[]>(
		() => initialValues?.recipientIds ?? [],
	);

	const form = useAppForm({
		defaultValues: {
			title: initialValues?.title ?? "",
			content: initialValues?.content ?? "",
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

	const steps: StepDef<ModuleAnnouncementValues>[] = [
		{
			key: "title",
			eyebrow: "Message",
			title: "What do you want to say?",
			description: "Give your announcement a clear, short title.",
			art: MegaphoneArt,
			canAdvance: (v) => v.title.trim().length > 0,
			render: () => (
				<form.AppField name="title">
					{(field) => (
						<field.TextField
							label="Title"
							placeholder="Announcement title"
							autoFocus
						/>
					)}
				</form.AppField>
			),
		},
		{
			key: "content",
			eyebrow: "Content",
			title: "Write the message",
			description: "This is the content your students will see.",
			art: LessonContentArt,
			canAdvance: (v) =>
				v.content.trim().length > 0 &&
				(v.url.trim() === "" || /^https?:\/\/\S+$/.test(v.url.trim())),
			multiline: true,
			fullWidth: true,
			render: () => (
				<>
					<form.AppField name="content">
						{(field) => (
							<field.RichTextField
								label="Content"
								description="Write your message here…"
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
				<div className="flex flex-col gap-2">
					<FieldLabel>Target students</FieldLabel>
					<div className="flex max-h-40 flex-col gap-1.5 overflow-y-auto rounded-md border p-2">
						{students.map((student) => (
							<label
								key={student.id}
								htmlFor={`module-announcement-student-${student.id}`}
								className="flex items-center gap-2 text-sm"
							>
								<Checkbox
									id={`module-announcement-student-${student.id}`}
									checked={studentIds.includes(student.id)}
									onCheckedChange={(checked) =>
										toggleStudent(student.id, checked === true)
									}
								/>
								{student.name}
							</label>
						))}
					</div>
				</div>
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
