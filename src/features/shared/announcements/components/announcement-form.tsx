import { useQuery } from "@tanstack/react-query";
import { useState } from "react";
import { useAppForm } from "#/components/form";
import { Checkbox } from "#/components/ui/checkbox";
import { FieldGroup, FieldLabel } from "#/components/ui/field";
import { getCourseStudentsOptions } from "#/features/instructor/courses/queries";
import {
	announcementSchema,
	type ICreateAnnouncementPayload,
} from "#/features/instructor/courses/schema";
import type { IAnnouncement } from "#/features/instructor/courses/types";

interface AnnouncementFormProps {
	initialValues?: IAnnouncement;
	onSubmit: (values: ICreateAnnouncementPayload) => void;
	isPending: boolean;
	/** When provided, shows a student checklist to target specific students
	 * instead of every enrolled student. */
	courseId?: string;
}

export function AnnouncementForm({
	initialValues,
	onSubmit,
	isPending,
	courseId,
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

	return (
		<div className="flex flex-col gap-6">
			<form
				id="announcement-form"
				onSubmit={(e) => {
					e.preventDefault();
					e.stopPropagation();
					form.handleSubmit();
				}}
			>
				<FieldGroup>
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

					<form.AppField name="isPublished">
						{(field) => (
							<field.SwitchField
								title="Published"
								description="Draft or Published"
							/>
						)}
					</form.AppField>

					{courseId && students.length > 0 && (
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
					)}
				</FieldGroup>
			</form>

			<form.AppForm>
				<div className="flex justify-end gap-3">
					<form.SubmitButton formId="announcement-form" isPending={isPending}>
						{isEdit ? "Save" : "Create"}
					</form.SubmitButton>
				</div>
			</form.AppForm>
		</div>
	);
}
