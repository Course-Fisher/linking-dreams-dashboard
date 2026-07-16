import { useQuery, useQueryClient } from "@tanstack/react-query";
import { SlidersHorizontalIcon } from "lucide-react";
import { z } from "zod";
import { useAppForm } from "#/components/form";
import { ListCard } from "#/components/shared/list-card";
import { FieldGroup } from "#/components/ui/field";
import { coursesKeys } from "#/features/instructor/courses/constants";
import { useUpdateCourse } from "#/features/instructor/courses/mutations";
import type { ICourse } from "#/features/instructor/courses/types";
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
	captions: z.string(),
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
			captions: course.captions?.join(", ") ?? "",
			discountEndsAt: course.discountEndsAt ?? null,
			hasCertificate: course.hasCertificate ?? false,
		},
		validators: { onSubmit: schema },
		onSubmit: async ({ value }) => {
			const captions = value.captions
				? value.captions.split(",").map((c) => c.trim()).filter(Boolean)
				: [];
			updateMutation.mutate({
				id: course.id,
				data: { ...value, captions },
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
			>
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

					<div className="grid gap-4 sm:grid-cols-2">
						<form.AppField name="language">
							{(field) => (
								<field.SelectField
									label="Language"
									options={LANGUAGES.map((l) => ({
										label: l.label,
										value: l.value,
									}))}
								/>
							)}
						</form.AppField>

						<form.AppField name="hasCertificate">
							{(field) => (
								<field.SwitchField
									title="Certificate of completion"
									description="Students receive a certificate upon finishing the course"
								/>
							)}
						</form.AppField>
					</div>

					<form.AppField name="captions">
						{(field) => (
							<field.TextField
								label="Captions / Subtitles"
								placeholder="English, Spanish, Hindi… (comma separated)"
							/>
						)}
					</form.AppField>

					<form.AppField name="discountEndsAt">
						{(field) => (
							<field.TextField
								label="Discount ends at"
								type="datetime-local"
							/>
						)}
					</form.AppField>
				</FieldGroup>
			</form>
		</ListCard>
	);
}
