import { useForm } from "@tanstack/react-form";
import { useQuery } from "@tanstack/react-query";
import { useNavigate } from "@tanstack/react-router";
import { useState } from "react";
import { z } from "zod";
import { FormSelectField } from "#/components/shared/form-select-field";
import { Stepper } from "#/components/shared/stepper";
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
import { Input } from "#/components/ui/input";
import { SelectItem } from "#/components/ui/select";
import { Spinner } from "#/components/ui/spinner";
import { getCategoriesOptions } from "#/features/instructor/categories/queries";
import { useCreateCourse } from "#/features/instructor/courses/mutations";

const STEPS = [
	{ title: "Working title", description: "What will you teach?" },
	{ title: "Category", description: "Help students find your course" },
];

const titleStepSchema = z.object({
	title: z.string().min(1, "Title is required"),
});

export function CourseCreatePage() {
	const navigate = useNavigate();
	const [step, setStep] = useState(0);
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
			categoryId: undefined as number | undefined,
			level: "beginner" as string,
		},
		onSubmit: async ({ value }) => {
			createMutation.mutate({
				title: value.title,
				categoryId: value.categoryId,
				level: value.level as "beginner" | "intermediate" | "advanced",
			});
		},
	});

	function goToStep2() {
		const titleResult = titleStepSchema.safeParse({
			title: form.getFieldValue("title"),
		});
		if (!titleResult.success) {
			form.setFieldMeta("title", (meta) => ({ ...meta, isTouched: true }));
			return;
		}
		setStep(1);
	}

	return (
		<Card className="max-w-2xl">
			<CardHeader>
				<CardTitle>Create Course</CardTitle>
				<CardDescription>
					Let's start with the basics. You can add full details after creation.
				</CardDescription>
				<Stepper steps={STEPS} currentStep={step} />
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
						{step === 0 && (
							<form.Field
								name="title"
								validators={{ onChange: titleStepSchema.shape.title }}
							>
								{(field) => {
									const isInvalid =
										field.state.meta.isTouched && !field.state.meta.isValid;
									return (
										<Field data-invalid={isInvalid}>
											<FieldLabel htmlFor={field.name}>
												How about a working title?
											</FieldLabel>
											<Input
												id={field.name}
												name={field.name}
												value={field.state.value}
												onBlur={field.handleBlur}
												onChange={(e) => field.handleChange(e.target.value)}
												aria-invalid={isInvalid}
												placeholder="e.g. Beginner's guide to React"
												autoFocus
											/>
											{isInvalid && (
												<FieldError errors={field.state.meta.errors} />
											)}
										</Field>
									);
								}}
							</form.Field>
						)}

						{step === 1 && (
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
											<SelectItem value="intermediate">Intermediate</SelectItem>
											<SelectItem value="advanced">Advanced</SelectItem>
										</FormSelectField>
									)}
								</form.Field>
							</div>
						)}
					</FieldGroup>
				</form>
			</CardContent>
			<CardFooter className="justify-between">
				<Button
					variant="outline"
					onClick={() =>
						step === 0
							? navigate({ to: "/instructor/courses" })
							: setStep(0)
					}
				>
					{step === 0 ? "Cancel" : "Back"}
				</Button>
				{step === 0 ? (
					<Button type="button" onClick={goToStep2}>
						Continue
					</Button>
				) : (
					<Button
						type="submit"
						form="create-course-form"
						disabled={createMutation.isPending}
					>
						{createMutation.isPending && <Spinner />}
						Create Course
					</Button>
				)}
			</CardFooter>
		</Card>
	);
}
