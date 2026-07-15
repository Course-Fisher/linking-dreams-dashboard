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
import {
	toSectionIdPayload,
	WHOLE_COURSE_VALUE,
} from "#/features/shared/sections/constants";
import { useSectionFieldOptions } from "#/features/shared/sections/hooks";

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
	sectionId: string;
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
	const sectionOptions = useSectionFieldOptions(courseId ?? "");

	const showAudience = !!courseId && !!enableStudentTargeting;

	const { data: studentsData } = useQuery({
		...getCourseStudentsOptions(courseId ?? ""),
		enabled: showAudience,
	});
	const students = studentsData?.data ?? [];

	const form = useAppForm({
		defaultValues: {
			title: initialValues?.title ?? "",
			content: initialValues?.content ?? "",
			// Published state is toggled from the announcement's actions menu, not here.
			isPublished: initialValues?.isPublished ?? true,
			sectionId: initialValues?.sectionId
				? String(initialValues.sectionId)
				: (defaultSectionId ?? WHOLE_COURSE_VALUE),
		},
		validators: { onSubmit: announcementSchema },
		onSubmit: async ({ value }) => {
			onSubmit({
				title: value.title,
				content: value.content,
				isPublished: value.isPublished,
				studentIds: studentIds.length > 0 ? studentIds : undefined,
				...(courseId ? { sectionId: toSectionIdPayload(value.sectionId) } : {}),
			});
		},
	});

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
				"Keep it course-wide, or scope it to a specific section so only that part of the curriculum shows it.",
			art: VisibilityArt,
			canAdvance: () => true,
			render: () => (
				<form.AppField name="sectionId">
					{(field) => (
						<field.SelectField
							label="Section"
							placeholder="Whole course"
							options={sectionOptions}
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
