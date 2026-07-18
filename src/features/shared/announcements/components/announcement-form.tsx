import { useStore } from "@tanstack/react-form";
import { useState } from "react";
import { useAppForm } from "#/components/form";
import { Checkbox } from "#/components/ui/checkbox";
import { FieldLabel } from "#/components/ui/field";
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
	LessonContentArt,
	MegaphoneArt,
	VisibilityArt,
} from "#/features/shared/courses/components/stepper/illustrations";
import { useLessonFieldOptions } from "#/features/shared/lessons/hooks";
import {
	buildScopeOptions,
	isSpecificStudentsScope,
	SCOPE_PREFIX,
	SPECIFIC_STUDENTS_VALUE,
	toScopePayload,
	WHOLE_COURSE_VALUE,
} from "#/features/shared/sections/constants";
import {
	useSectionOptions,
	useTargetableStudents,
} from "#/features/shared/sections/hooks";

interface AnnouncementFormProps {
	initialValues?: IAnnouncement;
	onSubmit: (values: ICreateAnnouncementPayload) => void;
	isPending: boolean;
	/** The course this announcement belongs to. Enables the "Section" step so it
	 * can be course-wide or scoped to a section. */
	courseId?: string;
	/** When true (and a courseId is set), the scope picker offers a "Specific
	 * students…" option that reveals a multi-student checklist. Targeting
	 * students sets both the visibility and the notify audience. */
	enableStudentTargeting?: boolean;
	/** Dismiss the surrounding dialog from the first step's Cancel. */
	onCancel?: () => void;
	/** Preselected section for new announcements, e.g. when created from a
	 * section's detail view. Falls back to "whole course" when omitted. */
	defaultSectionId?: string;
	/**
	 * Section detail view: the section scope is already implied by the endpoint,
	 * so instead of the full scope picker, show a simple audience choice —
	 * "Everyone in this section" vs "Specific students" (from the course's
	 * enrolled students). Requires `courseId` for the student list.
	 */
	sectionScoped?: boolean;
	/**
	 * The section this announcement is being created in, when the form is opened
	 * from a section's detail view. Enrollment can be partial, so this narrows
	 * the "Specific students" picker to the students enrolled in *this* section
	 * rather than everyone on the course.
	 */
	sectionId?: string;
}

const SECTION_AUDIENCE_OPTIONS = [
	{ value: WHOLE_COURSE_VALUE, label: "Everyone in this section" },
	{ value: SPECIFIC_STUDENTS_VALUE, label: "Specific students" },
];

type AnnouncementValues = {
	title: string;
	content: string;
	isPublished: boolean;
	scope: string;
};

export function AnnouncementForm({
	initialValues,
	onSubmit,
	isPending,
	courseId,
	enableStudentTargeting,
	onCancel,
	defaultSectionId,
	sectionScoped = false,
	sectionId,
}: AnnouncementFormProps) {
	const isEdit = !!initialValues;
	const { options: sectionOptions } = useSectionOptions(courseId ?? "");
	const lessonOptions = useLessonFieldOptions(courseId ?? "");

	const students = useTargetableStudents({ courseId, sectionId });
	// Prefill the checklist from the row's currently-targeted students (or the
	// legacy single `studentId`) when editing.
	const [studentIds, setStudentIds] = useState<string[]>(
		() =>
			initialValues?.recipientIds ??
			(initialValues?.studentId ? [initialValues.studentId] : []),
	);

	const scopeOptions = buildScopeOptions({
		sections: sectionOptions,
		lessons: lessonOptions,
		includeStudents: !!enableStudentTargeting && students.length > 0,
	});

	const form = useAppForm({
		defaultValues: {
			title: initialValues?.title ?? "",
			content: initialValues?.content ?? "",
			// Published state is toggled from the announcement's actions menu, not here.
			isPublished: initialValues?.isPublished ?? true,
			scope:
				initialValues?.recipientIds?.length || initialValues?.studentId
					? SPECIFIC_STUDENTS_VALUE
					: sectionScoped
						? WHOLE_COURSE_VALUE
						: initialValues?.lessonId
							? `${SCOPE_PREFIX.lesson}${initialValues.lessonId}`
							: initialValues?.sectionId
								? `${SCOPE_PREFIX.section}${initialValues.sectionId}`
								: defaultSectionId
									? `${SCOPE_PREFIX.section}${defaultSectionId}`
									: WHOLE_COURSE_VALUE,
		},
		validators: { onSubmit: announcementSchema },
		onSubmit: async ({ value }) => {
			// Targeting specific students sends `studentIds` (both visibility and
			// notify); any other scope sends at most one single-scope field.
			const scopePayload =
				courseId && isSpecificStudentsScope(value.scope)
					? { studentIds: studentIds.length > 0 ? studentIds : undefined }
					: courseId
						? toScopePayload(value.scope)
						: {};
			onSubmit({
				title: value.title,
				content: value.content,
				isPublished: value.isPublished,
				...scopePayload,
			});
		},
	});

	const scopeValue = useStore(form.store, (s) => s.values.scope);
	const showAudience = !!courseId && isSpecificStudentsScope(scopeValue);

	function toggleStudent(id: string, checked: boolean) {
		setStudentIds((prev) =>
			checked ? [...prev, id] : prev.filter((s) => s !== id),
		);
	}

	const steps: StepDef<AnnouncementValues>[] = [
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
			canAdvance: (v) => v.content.trim().length > 0,
			multiline: true,
			fullWidth: true,
			render: () => (
				<form.AppField name="content">
					{(field) => (
						<field.RichTextField
							label="Content"
							description="Write your message here…"
						/>
					)}
				</form.AppField>
			),
		},
	];

	if (sectionScoped) {
		steps.push({
			key: "audience-choice",
			eyebrow: "Audience",
			title: "Who is this for?",
			description:
				"Send it to everyone in this section, or target specific students.",
			art: AudienceArt,
			canAdvance: () => true,
			render: () => (
				<form.AppField name="scope">
					{(field) => (
						<field.SelectField
							label="Audience"
							options={SECTION_AUDIENCE_OPTIONS}
						/>
					)}
				</form.AppField>
			),
		});
	}

	if (courseId && !sectionScoped) {
		steps.push({
			key: "section",
			eyebrow: "Scope",
			title: "Where does this belong?",
			description:
				"Keep it course-wide, or scope it to a specific section, lesson, or set of students. Targeting students makes it privately visible to only them.",
			art: VisibilityArt,
			canAdvance: () => true,
			render: () => (
				<form.AppField name="scope">
					{(field) => (
						<field.SelectField
							label="Scope"
							placeholder="Whole course"
							options={scopeOptions}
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
				<div className="flex flex-col gap-2">
					<FieldLabel>Target students</FieldLabel>
					<div className="flex max-h-40 flex-col gap-1.5 overflow-y-auto rounded-md border p-2">
						{students.map((student) => (
							<label
								key={student.id}
								htmlFor={`announcement-student-${student.id}`}
								className="flex items-center gap-2 text-sm"
							>
								<Checkbox
									id={`announcement-student-${student.id}`}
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
