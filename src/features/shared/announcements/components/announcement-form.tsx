import { useStore } from "@tanstack/react-form";
import { useQuery } from "@tanstack/react-query";
import { useState } from "react";
import { useAppForm } from "#/components/form";
import { Checkbox } from "#/components/ui/checkbox";
import { FieldLabel } from "#/components/ui/field";
import { getCourseStudentsOptions } from "#/features/instructor/courses/queries";
import {
	announcementSchema,
	type ICreateAnnouncementPayload,
} from "#/features/instructor/courses/schema";
import type { IAnnouncement } from "#/features/instructor/courses/types";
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
	SCOPE_PREFIX,
	toScopePayload,
	WHOLE_COURSE_VALUE,
} from "#/features/shared/sections/constants";
import { useSectionOptions } from "#/features/shared/sections/hooks";

interface AnnouncementFormProps {
	initialValues?: IAnnouncement;
	onSubmit: (values: ICreateAnnouncementPayload) => void;
	isPending: boolean;
	/** The course this announcement belongs to. Enables the "Section" step so it
	 * can be course-wide or scoped to a section. */
	courseId?: string;
	/** When true (and a courseId is set), shows a student checklist to target
	 * specific students instead of every enrolled student. */
	enableStudentTargeting?: boolean;
	/** Dismiss the surrounding dialog from the first step's Cancel. */
	onCancel?: () => void;
	/** Preselected section for new announcements, e.g. when created from a
	 * section's detail view. Falls back to "whole course" when omitted. */
	defaultSectionId?: string;
}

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
}: AnnouncementFormProps) {
	const isEdit = !!initialValues;
	const [studentIds, setStudentIds] = useState<string[]>([]);
	const { options: sectionOptions } = useSectionOptions(courseId ?? "");
	const lessonOptions = useLessonFieldOptions(courseId ?? "");

	const { data: studentsData } = useQuery({
		...getCourseStudentsOptions(courseId ?? ""),
		enabled: !!courseId,
	});
	const students = studentsData?.data ?? [];
	const scopeOptions = buildScopeOptions({
		sections: sectionOptions,
		lessons: lessonOptions,
		students: students.map((s) => ({ value: s.id, label: s.name })),
	});

	const form = useAppForm({
		defaultValues: {
			title: initialValues?.title ?? "",
			content: initialValues?.content ?? "",
			// Published state is toggled from the announcement's actions menu, not here.
			isPublished: initialValues?.isPublished ?? true,
			scope: initialValues?.studentId
				? `${SCOPE_PREFIX.student}${initialValues.studentId}`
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
			const scopePayload = courseId ? toScopePayload(value.scope) : {};
			onSubmit({
				title: value.title,
				content: value.content,
				isPublished: value.isPublished,
				// A student-scoped announcement is implicitly private to (and only
				// notifies) that one student — the multi-select checklist doesn't apply.
				studentIds: scopePayload.studentId
					? undefined
					: studentIds.length > 0
						? studentIds
						: undefined,
				...scopePayload,
			});
		},
	});

	const scopeValue = useStore(form.store, (s) => s.values.scope);
	const isStudentScoped =
		!!courseId && scopeValue.startsWith(SCOPE_PREFIX.student);
	const showAudience =
		!!courseId && !!enableStudentTargeting && !isStudentScoped;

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

	if (courseId) {
		steps.push({
			key: "section",
			eyebrow: "Scope",
			title: "Where does this belong?",
			description:
				"Keep it course-wide, or scope it to a specific section, lesson, or student. A student scope makes it privately visible to only that student.",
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
			title: "Who should see this?",
			description:
				"Target specific students, or leave everyone unselected to reach all enrolled students.",
			art: AudienceArt,
			canAdvance: () => true,
			render: () => (
				<div className="flex flex-col gap-2">
					<FieldLabel>
						Target students (optional — leave empty for all enrolled)
					</FieldLabel>
					<div className="flex max-h-40 flex-col gap-1.5 overflow-y-auto rounded-md border p-2">
						{students.map((student) => (
							<label
								key={student.id}
								htmlFor={`student-${student.id}`}
								className="flex items-center gap-2 text-sm"
							>
								<Checkbox
									id={`student-${student.id}`}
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
