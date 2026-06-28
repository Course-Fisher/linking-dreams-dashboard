import { useForm } from "@tanstack/react-form";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { z } from "zod";
import { CategoryCombobox } from "#/components/shared/category-combobox";
import { FormSelectField } from "#/components/shared/form-select-field";
import { Button } from "#/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "#/components/ui/card";
import {
	Field,
	FieldError,
	FieldGroup,
	FieldLabel,
} from "#/components/ui/field";
import { Input } from "#/components/ui/input";
import { ScrollArea } from "#/components/ui/scroll-area";
import { SelectItem } from "#/components/ui/select";
import { Spinner } from "#/components/ui/spinner";
import { Textarea } from "#/components/ui/textarea";
import { getCategoriesOptions } from "#/features/admin/categories/queries";
import { coursesKeys } from "#/features/admin/courses/constants";
import { useUpdateCourse } from "#/features/admin/courses/mutations";
import type { ICourse } from "#/features/admin/courses/types";

const schema = z.object({
	title: z.string().min(1, "Title is required"),
	description: z.string().optional(),
	categoryId: z.number().optional(),
	level: z.enum(["beginner", "intermediate", "advanced"]),
});

export function BasicInfoTab({ course }: { course: ICourse }) {
	const queryClient = useQueryClient();
	const { data: categories } = useQuery(getCategoriesOptions());
	const updateMutation = useUpdateCourse(() => {
		queryClient.invalidateQueries({ queryKey: coursesKeys.detail(course.id) });
	});

	const form = useForm({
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
			<CardContent className="min-h-0 flex-1 flex flex-col overflow-hidden p-0">
				<ScrollArea className="min-h-0 flex-1 px-4">
					<form
						onSubmit={(e) => {
							e.preventDefault();
							e.stopPropagation();
							form.handleSubmit();
						}}
						className="flex flex-col gap-4"
					>
						<FieldGroup>
							<form.Field name="title">
								{(field) => {
									const isInvalid =
										field.state.meta.isTouched && !field.state.meta.isValid;
									return (
										<Field data-invalid={isInvalid}>
											<FieldLabel htmlFor={field.name}>Title</FieldLabel>
											<Input
												id={field.name}
												name={field.name}
												value={field.state.value}
												onBlur={field.handleBlur}
												onChange={(e) => field.handleChange(e.target.value)}
												aria-invalid={isInvalid}
												placeholder="Course title"
											/>
											{isInvalid && (
												<FieldError errors={field.state.meta.errors} />
											)}
										</Field>
									);
								}}
							</form.Field>

							<form.Field name="description">
								{(field) => {
									const isInvalid =
										field.state.meta.isTouched && !field.state.meta.isValid;
									return (
										<Field data-invalid={isInvalid}>
											<FieldLabel htmlFor={field.name}>Description</FieldLabel>
											<Textarea
												id={field.name}
												name={field.name}
												value={field.state.value}
												onBlur={field.handleBlur}
												onChange={(e) => field.handleChange(e.target.value)}
												placeholder="Course description"
												aria-invalid={isInvalid}
											/>
											{isInvalid && (
												<FieldError errors={field.state.meta.errors} />
											)}
										</Field>
									);
								}}
							</form.Field>

							<div className="grid grid-cols-2 gap-4">
								<form.Field name="categoryId">
									{(field) => (
										<Field>
											<FieldLabel>Category</FieldLabel>
											<CategoryCombobox
												value={field.state.value}
												onChange={field.handleChange}
												categories={categories}
											/>
										</Field>
									)}
								</form.Field>

								<form.Field name="level">
									{(field) => (
										<FormSelectField
											field={field}
											label="Level"
											placeholder="Select a level"
										>
											<SelectItem value="beginner">Beginner</SelectItem>
											<SelectItem value="intermediate">Intermediate</SelectItem>
											<SelectItem value="advanced">Advanced</SelectItem>
										</FormSelectField>
									)}
								</form.Field>
							</div>
						</FieldGroup>

						<Button type="submit" disabled={updateMutation.isPending}>
							{updateMutation.isPending && <Spinner />}
							Save
						</Button>
					</form>
				</ScrollArea>
			</CardContent>
		</Card>
	);
}
