import { useQuery, useQueryClient } from "@tanstack/react-query";
import { z } from "zod";
import { useAppForm } from "#/components/form";
import { Card, CardContent, CardHeader, CardTitle } from "#/components/ui/card";
import { FieldGroup } from "#/components/ui/field";
import { ScrollArea } from "#/components/ui/scroll-area";
import { getCategoriesOptions } from "#/features/admin/categories/queries";
import { coursesKeys } from "#/features/admin/courses/constants";
import { useUpdateCourse } from "#/features/admin/courses/mutations";
import type { ICourse } from "#/features/admin/courses/types";

const schema = z.object({
	title: z.string().min(1, "Title is required"),
	description: z.string(),
	categoryId: z.union([z.number(), z.undefined()]),
	level: z.enum(["beginner", "intermediate", "advanced"]),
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
		},
		validators: { onSubmit: schema },
		onSubmit: async ({ value }) => {
			updateMutation.mutate({ id: course.id, data: value });
		},
	});

	return (
		<Card className="min-h-0 flex-1">
			<CardHeader>
				<CardTitle>Basic Information</CardTitle>
			</CardHeader>
			<CardContent className="flex min-h-0 flex-1 flex-col overflow-hidden p-0">
				<ScrollArea className="min-h-0 flex-1 px-6">
					<form
						id={FORM_ID}
						onSubmit={(e) => {
							e.preventDefault();
							e.stopPropagation();
							form.handleSubmit();
						}}
						className="pb-2"
					>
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
							</div>
						</FieldGroup>
					</form>
				</ScrollArea>
				<div className="flex justify-end border-t px-6 py-4">
					<form.AppForm>
						<form.SubmitButton
							formId={FORM_ID}
							isPending={updateMutation.isPending}
						>
							Save
						</form.SubmitButton>
					</form.AppForm>
				</div>
			</CardContent>
		</Card>
	);
}
