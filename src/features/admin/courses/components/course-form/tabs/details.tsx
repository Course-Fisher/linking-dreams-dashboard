import { useQuery, useQueryClient } from "@tanstack/react-query";
import { z } from "zod";
import { useAppForm } from "#/components/form";
import { ListCard } from "#/components/shared/list-card";
import {
	FieldGroup,
	FieldLegend,
	FieldSeparator,
	FieldSet,
} from "#/components/ui/field";
import { coursesKeys } from "#/features/admin/courses/constants";
import { useUpdateCourse } from "#/features/admin/courses/mutations";
import type { ICourse } from "#/features/admin/courses/types";
import { getCategoriesOptions } from "#/features/shared/categories/queries";
import { useHasPermission } from "#/features/shared/organization/use-permission";

const LANGUAGES = [
	{ label: "English", value: "English" },
	{ label: "Nepali", value: "Nepali" },
] as const;

const schema = z.object({
	categoryId: z.union([z.number(), z.undefined()]),
	level: z.enum(["beginner", "intermediate", "advanced"]),
	type: z.enum(["online", "offline", "private"]),
	language: z.string(),
	startTime: z.string().nullable().optional(),
	endTime: z.string().nullable().optional(),
	startHour: z.string().nullable().optional(),
	endHour: z.string().nullable().optional(),
});

const FORM_ID = "course-details-form";

export function DetailsTab({ course }: { course: ICourse }) {
	const queryClient = useQueryClient();
	const { data: categories } = useQuery(getCategoriesOptions());
	const canUpdate = useHasPermission("courses", "update");
	const updateMutation = useUpdateCourse(() => {
		queryClient.invalidateQueries({ queryKey: coursesKeys.detail(course.id) });
	});

	const form = useAppForm({
		defaultValues: {
			categoryId: course.categoryId ?? course.category?.id ?? undefined,
			level: course.level ?? "beginner",
			type: course.type ?? "online",
			language: course.language ?? "English",
			startTime: course.startTime ?? null,
			endTime: course.endTime ?? null,
			startHour: course.startHour ?? null,
			endHour: course.endHour ?? null,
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
			title="Details"
			description="Category, level, course type, and language."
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
						<FieldLegend>Classification</FieldLegend>
						<FieldGroup>
							<form.AppField name="categoryId">
								{(field) => (
									<field.CategoryField
										label="Category"
										categories={categories}
									/>
								)}
							</form.AppField>

							<div className="grid gap-4 sm:grid-cols-2">
								<form.AppField name="level">
									{(field) => (
										<field.RadioGroupField
											label="Level"
											options={[
												{ label: "Beginner", value: "beginner" },
												{ label: "Intermediate", value: "intermediate" },
												{ label: "Advanced", value: "advanced" },
											]}
										/>
									)}
								</form.AppField>

								<form.AppField name="type">
									{(field) => (
										<field.RadioGroupField
											label="Course type"
											options={[
												{ label: "Online", value: "online" },
												{ label: "Offline", value: "offline" },
												{ label: "Private", value: "private" },
											]}
										/>
									)}
								</form.AppField>
							</div>
						</FieldGroup>
					</FieldSet>

					<FieldSeparator />

					<FieldSet>
						<FieldLegend>Language</FieldLegend>
						<FieldGroup>
							<form.AppField name="language">
								{(field) => (
									<field.SelectField
										label="Primary language"
										options={LANGUAGES.map((l) => ({
											label: l.label,
											value: l.value,
										}))}
									/>
								)}
							</form.AppField>
						</FieldGroup>
					</FieldSet>

					<FieldSeparator />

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
				</fieldset>
			</form>
		</ListCard>
	);
}
