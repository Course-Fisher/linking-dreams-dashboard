import { useForm } from "@tanstack/react-form";
import { useQuery } from "@tanstack/react-query";
import { useNavigate } from "@tanstack/react-router";
import { z } from "zod";

import { Button } from "#/components/ui/button";
import {
	Card,
	CardContent,
	CardDescription,
	CardFooter,
	CardHeader,
	CardTitle,
} from "#/components/ui/card";
import {
	Field,
	FieldError,
	FieldGroup,
	FieldLabel,
} from "#/components/ui/field";
import { FormSelectField } from "#/components/shared/form-select-field";
import { Input } from "#/components/ui/input";
import { SelectItem } from "#/components/ui/select";
import { Spinner } from "#/components/ui/spinner";
import { Textarea } from "#/components/ui/textarea";
import { getCategoriesOptions } from "#/features/shared/categories/api";
import { useCreateCourse } from "#/features/shared/courses/api";

const createCourseSchema = z.object({
	title: z.string().min(1, "Title is required"),
	description: z.string().optional(),
	categoryId: z.number().optional(),
	level: z.enum(["beginner", "intermediate", "advanced"]).optional(),
});

export function CourseCreatePage() {
	const navigate = useNavigate();
	const { data: categories } = useQuery(getCategoriesOptions());
	const createMutation = useCreateCourse((course) => {
		navigate({
			to: "/instructor/courses/$courseId/edit",
			params: { courseId: course.id },
		});
	});

	const form = useForm({
		defaultValues: {
			title: "",
			description: "",
			categoryId: undefined as number | undefined,
			level: "beginner" as string,
		},
		validators: {
			onSubmit: createCourseSchema,
		},
		onSubmit: async ({ value }) => {
			createMutation.mutate(value);
		},
	});

	return (
		<Card className="max-w-2xl">
			<CardHeader>
				<CardTitle>Create Course</CardTitle>
				<CardDescription>
					Fill in the basic information to create your course. You can add more
					details after creation.
				</CardDescription>
			</CardHeader>
			<CardContent>
				<form
					id="create-course-form"
					onSubmit={(e) => {
						e.preventDefault();
						e.stopPropagation();
						form.handleSubmit();
					}}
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
									<FormSelectField
										field={field}
										label="Category"
										placeholder="Select a category"
										onValueChange={(val) =>
											field.handleChange(val ? Number(val) : undefined)
										}
									>
										{(categories ?? []).map((category) => (
											<SelectItem
												key={category.id}
												value={category.id.toString()}
											>
												{category.title}
											</SelectItem>
										))}
									</FormSelectField>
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
										<SelectItem value="intermediate">
											Intermediate
										</SelectItem>
										<SelectItem value="advanced">Advanced</SelectItem>
									</FormSelectField>
								)}
							</form.Field>
						</div>
					</FieldGroup>
				</form>
			</CardContent>
			<CardFooter className="justify-between">
				<Button
					variant="outline"
					onClick={() => navigate({ to: "/instructor/courses" })}
				>
					Cancel
				</Button>
				<Button
					type="submit"
					form="create-course-form"
					disabled={createMutation.isPending}
				>
					{createMutation.isPending && <Spinner />}
					Create Course
				</Button>
			</CardFooter>
		</Card>
	);
}
