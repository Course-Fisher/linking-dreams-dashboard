import { useQueryClient } from "@tanstack/react-query";
import { z } from "zod";
import { useAppForm } from "#/components/form";
import { ListCard } from "#/components/shared/list-card";
import { FieldGroup, FieldLegend, FieldSet } from "#/components/ui/field";
import { coursesKeys } from "#/features/admin/courses/constants";
import { useUpdateCourse } from "#/features/admin/courses/mutations";
import type { ICourse } from "#/features/admin/courses/types";
import {
	COURSE_DURATION_UNIT_OPTIONS,
	COURSE_DURATION_UNITS,
} from "#/features/shared/courses/constants";
import { useHasPermission } from "#/features/shared/organization/use-permission";

const schema = z.object({
	startTime: z.string().nullable(),
	endTime: z.string().nullable(),
	startHour: z.string().nullable(),
	endHour: z.string().nullable(),
	durationValue: z.number().int().min(1).nullable(),
	durationUnit: z.enum(COURSE_DURATION_UNITS).nullable(),
	enrollmentOpen: z.boolean(),
});

const FORM_ID = "course-timings-form";

export function TimingsTab({ course }: { course: ICourse }) {
	const queryClient = useQueryClient();
	const canUpdate = useHasPermission("courses", "update");
	const updateMutation = useUpdateCourse(() => {
		queryClient.invalidateQueries({ queryKey: coursesKeys.detail(course.id) });
	});

	const form = useAppForm({
		defaultValues: {
			startTime: course.startTime ?? null,
			endTime: course.endTime ?? null,
			startHour: course.startHour ?? null,
			endHour: course.endHour ?? null,
			durationValue: course.durationValue ?? null,
			durationUnit: course.durationUnit ?? null,
			enrollmentOpen: course.enrollmentOpen ?? true,
		},
		validators: { onSubmit: schema },
		onSubmit: async ({ value }) => {
			updateMutation.mutate({
				id: course.id,
				data: value,
			});
		},
	});

	return (
		<ListCard
			title="Schedule"
			description="How long the course runs, its class dates and daily time range."
			footer={
				canUpdate && (
					<div className="flex w-full justify-end">
						<form.AppForm>
							<form.SubmitButton
								formId={FORM_ID}
								isPending={updateMutation.isPending}
							>
								Save
							</form.SubmitButton>
						</form.AppForm>
					</div>
				)
			}
		>
			<form
				id={FORM_ID}
				onSubmit={(e) => {
					e.preventDefault();
					e.stopPropagation();
					form.handleSubmit();
				}}
				className="flex flex-col gap-6"
			>
				<fieldset disabled={!canUpdate} className="contents">
					<FieldSet>
						<FieldLegend>Enrollment</FieldLegend>
						<FieldGroup>
							<form.AppField name="enrollmentOpen">
								{(field) => (
									<field.SwitchField
										title="Enrollment open"
										description="New students can enroll. Turn off to stop new enrollments; enrolled students keep their access."
									/>
								)}
							</form.AppField>
						</FieldGroup>
					</FieldSet>

					<FieldSet>
						<FieldLegend>Class schedule</FieldLegend>
						<FieldGroup>
							<div className="grid gap-4 sm:grid-cols-2">
								<form.AppField name="startTime">
									{(field) => (
										<field.DateTimeField
											label="Class starts"
											placeholder="No start date"
										/>
									)}
								</form.AppField>

								<form.AppField name="endTime">
									{(field) => (
										<field.DateTimeField
											label="Class ends"
											placeholder="No end date"
										/>
									)}
								</form.AppField>
							</div>

							<div className="grid gap-4 sm:grid-cols-2">
								<form.AppField name="startHour">
									{(field) => (
										<field.TextField
											label="Daily start"
											type="time"
											placeholder="09:00"
										/>
									)}
								</form.AppField>

								<form.AppField name="endHour">
									{(field) => (
										<field.TextField
											label="Daily end"
											type="time"
											placeholder="10:00"
										/>
									)}
								</form.AppField>
							</div>
						</FieldGroup>
					</FieldSet>

					<FieldSet>
						<FieldLegend>Course duration</FieldLegend>
						<FieldGroup>
							<div className="grid gap-4 sm:grid-cols-2">
								<form.AppField name="durationValue">
									{(field) => (
										<field.NumberField
											label="Length"
											min={1}
											placeholder="e.g. 3"
											description="Shown next to the class window on the course page."
										/>
									)}
								</form.AppField>

								<form.AppField name="durationUnit">
									{(field) => (
										<field.SelectField
											label="Unit"
											placeholder="Select a unit"
											options={[...COURSE_DURATION_UNIT_OPTIONS]}
										/>
									)}
								</form.AppField>
							</div>
						</FieldGroup>
					</FieldSet>
				</fieldset>
			</form>
		</ListCard>
	);
}
