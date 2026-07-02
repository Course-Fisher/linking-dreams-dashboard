import { useQuery, useQueryClient } from "@tanstack/react-query";
import { FileTextIcon } from "lucide-react";
import { z } from "zod";
import { useAppForm } from "#/components/form";
import { TabCard } from "#/components/shared/tab-card";
import { CardContent, CardFooter } from "#/components/ui/card";
import { FieldGroup } from "#/components/ui/field";
import { coursesKeys } from "#/features/admin/courses/constants";
import { useUpdateCourse } from "#/features/admin/courses/mutations";
import type { ICourse } from "#/features/admin/courses/types";
import { getCategoriesOptions } from "#/features/shared/categories/queries";

const schema = z.object({
	title: z.string().min(1, "Title is required"),
	description: z.string(),
	categoryId: z.union([z.number(), z.undefined()]),
	level: z.enum(["beginner", "intermediate", "advanced"]),
	type: z.enum(["online", "offline", "private"]),
});

const FORM_ID = "course-basics-form";

export function BasicInfoTab({ course }: { course: ICourse }) {
	const queryClient = useQueryClient();
	const { data: categories } = useQuery(getCategoriesOptions());
	const updateMutation = useUpdateCourse(() => {
		queryClient.invalidateQueries({ queryKey: coursesKeys.detail(course.id) });
	});

	const form = useAppForm({
		defaultValues: {
			title: course.title ?? "",
			description: course.description ?? "",
			categoryId: course.categoryId ?? course.category?.id ?? undefined,
			level: course.level ?? "beginner",
			type: course.type ?? "online",
		},
		validators: { onSubmit: schema },
		onSubmit: async ({ value }) => {
			updateMutation.mutate({ id: course.id, data: value });
		},
	});

	return (
		<TabCard
			icon={<FileTextIcon className="size-5" />}
			title="Basic Information"
			description="Title, description, category, and level."
		>
			<form
				className="flex min-h-0 flex-1 flex-col"
				id={FORM_ID}
				onSubmit={(e) => {
					e.preventDefault();
					e.stopPropagation();
					form.handleSubmit();
				}}
			>
				<CardContent className="min-h-0 flex-1 overflow-y-auto pt-5">
					<FieldGroup>
						<form.AppField name="title">
							{(field) => (
								<field.TextField label="Title" placeholder="Course title" />
							)}
						</form.AppField>

						<form.AppField name="description">
							{(field) => (
								<field.TextareaField
									label="Description"
									placeholder="Course description"
									rows={5}
								/>
							)}
						</form.AppField>

						<div className="grid gap-4 sm:grid-cols-2">
							<form.AppField name="categoryId">
								{(field) => (
									<field.CategoryField
										label="Category"
										categories={categories}
									/>
								)}
							</form.AppField>

							<form.AppField name="level">
								{(field) => (
									<field.SelectField
										label="Level"
										placeholder="Select a level"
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
									<field.SelectField
										label="Course type"
										placeholder="Select a type"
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
				</CardContent>

				<CardFooter className="shrink-0 justify-end">
					<form.AppForm>
						<form.SubmitButton
							formId={FORM_ID}
							isPending={updateMutation.isPending}
						>
							Save
						</form.SubmitButton>
					</form.AppForm>
				</CardFooter>
			</form>
		</TabCard>
	);
}
