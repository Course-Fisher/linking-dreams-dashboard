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
	MegaphoneArt,
	VisibilityArt,
} from "#/features/shared/courses/components/stepper/illustrations";

interface AnnouncementFormProps {
	initialValues?: IAnnouncement;
	onSubmit: (values: ICreateAnnouncementPayload) => void;
	isPending: boolean;
	/** When provided, shows a student checklist to target specific students
	 * instead of every enrolled student. */
	courseId?: string;
	/** Dismiss the surrounding dialog from the first step's Cancel. */
	onCancel?: () => void;
}

type AnnouncementValues = {
	title: string;
	content: string;
	isPublished: boolean;
};

export function AnnouncementForm({
	initialValues,
	onSubmit,
	isPending,
	courseId,
	onCancel,
}: AnnouncementFormProps) {
	const isEdit = !!initialValues;
	const [studentIds, setStudentIds] = useState<string[]>([]);

	const { data: studentsData } = useQuery({
		...getCourseStudentsOptions(courseId ?? ""),
		enabled: !!courseId,
	});
	const students = studentsData?.data ?? [];

	const form = useAppForm({
		defaultValues: {
			title: initialValues?.title ?? "",
			content: initialValues?.content ?? "",
			isPublished: initialValues?.isPublished ?? true,
		},
		validators: { onSubmit: announcementSchema },
		onSubmit: async ({ value }) => {
			onSubmit({
				...value,
				studentIds: studentIds.length > 0 ? studentIds : undefined,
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
			key: "message",
			eyebrow: "Message",
			title: "What do you want to say?",
			description:
				"Give your announcement a clear title and write the message your students will see.",
			art: MegaphoneArt,
			canAdvance: (v) => v.title.trim().length > 0,
			multiline: true,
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
								label="Content"
								placeholder="Write your message here..."
								rows={6}
							/>
						)}
					</form.AppField>
				</>
			),
		},
	];

	if (courseId) {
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

	steps.push({
		key: "publish",
		eyebrow: "Visibility",
		title: "Ready to publish?",
		description:
			"Published announcements are visible to students. Keep it a draft to finish later.",
		art: VisibilityArt,
		canAdvance: () => true,
		render: () => (
			<form.AppField name="isPublished">
				{(field) => (
					<field.SwitchField
						title="Published"
						description="Draft or Published"
					/>
				)}
			</form.AppField>
		),
	});

	return (
		<form.Subscribe selector={(s) => s.values}>
			{(values) => (
				<FormStepper<AnnouncementValues>
					steps={steps}
					values={values}
					eyebrow={isEdit ? "Edit announcement" : "New announcement"}
					submitLabel={isEdit ? "Save changes" : "Create announcement"}
					pendingLabel={isEdit ? "Saving…" : "Creating…"}
					isPending={isPending}
					onComplete={() => form.handleSubmit()}
					onCancel={() => onCancel?.()}
				/>
			)}
		</form.Subscribe>
	);
}
