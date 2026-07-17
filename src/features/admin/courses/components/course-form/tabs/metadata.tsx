import { useQuery, useQueryClient } from "@tanstack/react-query";
import { SlidersHorizontalIcon } from "lucide-react";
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

const LANGUAGES = [
	{ label: "English", value: "English" },
	{ label: "Nepali", value: "Nepali" },
] as const;

const schema = z.object({
	categoryId: z.union([z.number(), z.undefined()]),
	level: z.enum(["beginner", "intermediate", "advanced"]),
	type: z.enum(["online", "offline", "private"]),
	language: z.string(),
	captions: z.array(z.string()),
	discountEndsAt: z.string().nullable(),
	hasCertificate: z.boolean(),
});

const FORM_ID = "course-metadata-form";

export function MetadataTab({ course }: { course: ICourse }) {
	const queryClient = useQueryClient();
	const { data: categories } = useQuery(getCategoriesOptions());
	const updateMutation = useUpdateCourse(() => {
		queryClient.invalidateQueries({ queryKey: coursesKeys.detail(course.id) });
	});

	const form = useAppForm({
		defaultValues: {
			categoryId: course.categoryId ?? course.category?.id ?? undefined,
			level: course.level ?? "beginner",
			type: course.type ?? "online",
			language: course.language ?? "English",
			captions: course.captions ?? [],
			discountEndsAt: course.discountEndsAt ?? null,
			hasCertificate: course.hasCertificate ?? false,
		},
		validators: { onSubmit: schema },
		onSubmit: async ({ value }) => {
			const captions = value.captions.map((c) => c.trim()).filter(Boolean);
			updateMutation.mutate({
				id: course.id,
				data: {
					...value,
					captions,
					// Normalize the cleared calendar ("") back to null.
					discountEndsAt: value.discountEndsAt || null,
				},
			});
		},
	});

	return (
		<ListCard
			icon={<SlidersHorizontalIcon className="size-5" />}
			title="Metadata"
			description="Category, level, course type, language, and more."
			footer={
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
				{/* ── Classification ── */}
				<FieldSet>
					<FieldLegend>Classification</FieldLegend>
					<FieldGroup>
						<form.AppField name="categoryId">
							{(field) => (
								<field.CategoryField label="Category" categories={categories} />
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

				{/* ── Language & accessibility ── */}
				<FieldSet>
					<FieldLegend>Language &amp; accessibility</FieldLegend>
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

						<form.AppField name="captions">
							{(field) => (
								<field.StringListField
									label="Captions / subtitles"
									placeholder="e.g. English"
									addLabel="Add caption language"
									description="Languages that subtitles are available in."
								/>
							)}
						</form.AppField>
					</FieldGroup>
				</FieldSet>

				<FieldSeparator />

				{/* ── Perks & promotion ── */}
				<FieldSet>
					<FieldLegend>Perks &amp; promotion</FieldLegend>
					<FieldGroup>
						<form.AppField name="hasCertificate">
							{(field) => (
								<field.SwitchField
									title="Certificate of completion"
									description="Students receive a certificate upon finishing the course."
								/>
							)}
						</form.AppField>

						<form.AppField name="discountEndsAt">
							{(field) => (
								<field.DateTimeField
									label="Discount ends at"
									placeholder="No deadline"
									description="When the promotional price expires. Leave empty for no deadline."
								/>
							)}
						</form.AppField>
					</FieldGroup>
				</FieldSet>
			</form>
		</ListCard>
	);
}
