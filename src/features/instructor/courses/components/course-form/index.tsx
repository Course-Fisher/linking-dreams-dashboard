import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useNavigate } from "@tanstack/react-router";
import { GraduationCapIcon } from "lucide-react";
import { z } from "zod";
import { useAppForm } from "#/components/form";
import { Button } from "#/components/ui/button";
import {
	Card,
	CardContent,
	CardDescription,
	CardFooter,
	CardHeader,
	CardTitle,
} from "#/components/ui/card";
import { FieldGroup } from "#/components/ui/field";
import { coursesKeys } from "#/features/instructor/courses/constants";
import { useCreateCourse } from "#/features/instructor/courses/mutations";
import { getCategoriesOptions } from "#/features/shared/categories/queries";

const schema = z.object({
	title: z.string().min(1, "Title is required"),
	description: z.string(),
	categoryId: z.union([z.number(), z.undefined()]),
});

const FORM_ID = "course-form";

interface CourseFormProps {
	onSuccess?: () => void;
}

export function CourseForm({ onSuccess }: CourseFormProps) {
	const navigate = useNavigate();
	const queryClient = useQueryClient();
	const { data: categories } = useQuery(getCategoriesOptions());

	const createMutation = useCreateCourse((created) => {
		queryClient.invalidateQueries({ queryKey: coursesKeys.lists() });
		navigate({
			to: "/instructor/courses/$courseId/edit",
			params: { courseId: created.id },
		});
		onSuccess?.();
	});

	const form = useAppForm({
		defaultValues: {
			title: "",
			description: "",
			categoryId: undefined as number | undefined,
		},
		validators: { onSubmit: schema },
		onSubmit: async ({ value }) => {
			createMutation.mutate({
				title: value.title,
				description: value.description,
				categoryId: value.categoryId ?? null,
				level: "beginner",
				thumbnail: null,
				promotionalVideo: null,
				isFree: false,
				price: 0,
				discountedPrice: 0,
				isPublished: false,
			});
		},
	});

	return (
		<Card className="size-full">
			<CardHeader>
				<div className="flex items-center gap-3">
					<div className="flex size-10 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary">
						<GraduationCapIcon className="size-5" />
					</div>
					<div className="flex flex-col gap-0.5">
						<CardTitle>Create a new course</CardTitle>
						<CardDescription>
							Just a title and description to get started — category, pricing,
							media, and curriculum can all be added after.
						</CardDescription>
					</div>
				</div>
			</CardHeader>
			<form
				id={FORM_ID}
				onSubmit={(e) => {
					e.preventDefault();
					e.stopPropagation();
					form.handleSubmit();
				}}
			>
				<CardContent className="pb-2">
					<FieldGroup>
						<form.AppField name="categoryId">
							{(field) => (
								<field.CategoryField label="Category" categories={categories} />
							)}
						</form.AppField>

						<form.AppField name="title">
							{(field) => (
								<field.TextField
									label="Title"
									placeholder="e.g. Beginner's guide to React"
									autoFocus
								/>
							)}
						</form.AppField>

						<form.AppField name="description">
							{(field) => <field.RichTextField label="Description" />}
						</form.AppField>
					</FieldGroup>
				</CardContent>

				<CardFooter className="justify-between">
					<Button
						variant="outline"
						type="button"
						onClick={() => navigate({ to: "/instructor/courses" })}
					>
						Cancel
					</Button>
					<form.AppForm>
						<form.SubmitButton
							formId={FORM_ID}
							isPending={createMutation.isPending}
						>
							Create Course
						</form.SubmitButton>
					</form.AppForm>
				</CardFooter>
			</form>
		</Card>
	);
}
