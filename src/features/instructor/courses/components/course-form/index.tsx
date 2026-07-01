import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useNavigate } from "@tanstack/react-router";
import { GraduationCapIcon, LinkIcon } from "lucide-react";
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
import { FieldGroup, FieldSeparator } from "#/components/ui/field";
import { coursesKeys } from "#/features/instructor/courses/constants";
import {
	useCreateCourse,
	useUpdateCourse,
} from "#/features/instructor/courses/mutations";
import { getCategoriesOptions } from "#/features/instructor/courses/queries";
import type { ICourse } from "#/features/instructor/courses/types";

const schema = z.object({
	title: z.string().min(1, "Title is required"),
	description: z.string(),
	categoryId: z.union([z.number(), z.undefined()]),
	level: z.enum(["beginner", "intermediate", "advanced"]),
	thumbnail: z.string(),
	promotionalVideo: z.string(),
	isFree: z.boolean(),
	price: z.number().min(0),
	discountedPrice: z.number().min(0),
});

const FORM_ID = "course-form";

function SectionLabel({ children }: { children: React.ReactNode }) {
	return (
		<p className="text-xs font-semibold uppercase tracking-widest text-muted-foreground">
			{children}
		</p>
	);
}

interface CourseFormProps {
	course?: ICourse;
	onSuccess?: () => void;
}

export function CourseForm({ course, onSuccess }: CourseFormProps) {
	const navigate = useNavigate();
	const queryClient = useQueryClient();
	const { data: categories } = useQuery(getCategoriesOptions());
	const isEdit = !!course;

	const createMutation = useCreateCourse((created) => {
		queryClient.invalidateQueries({ queryKey: coursesKeys.lists() });
		navigate({
			to: "/instructor/courses/$courseId/edit",
			params: { courseId: created.id },
		});
		onSuccess?.();
	});

	const updateMutation = useUpdateCourse(() => {
		if (course) {
			queryClient.invalidateQueries({
				queryKey: coursesKeys.detail(course.id),
			});
		}
		onSuccess?.();
	});

	const isPending = isEdit
		? updateMutation.isPending
		: createMutation.isPending;

	const form = useAppForm({
		defaultValues: {
			title: course?.title ?? "",
			description: course?.description ?? "",
			categoryId: course?.categoryId ?? course?.category?.id ?? undefined,
			level: course?.level ?? "beginner",
			thumbnail: course?.thumbnail ?? "",
			promotionalVideo: course?.promotionalVideo ?? "",
			isFree: course?.isFree ?? false,
			price: course?.price ?? 0,
			discountedPrice: course?.discountedPrice ?? 0,
		},
		validators: { onSubmit: schema },
		onSubmit: async ({ value }) => {
			const payload = {
				title: value.title,
				description: value.description,
				categoryId: value.categoryId ?? null,
				level: value.level,
				thumbnail: value.thumbnail || null,
				promotionalVideo: value.promotionalVideo || null,
				isFree: value.isFree,
				price: value.isFree ? null : value.price,
				discountedPrice: value.isFree ? null : value.discountedPrice,
			};

			if (isEdit) {
				updateMutation.mutate({ id: course.id, data: payload });
			} else {
				createMutation.mutate({ ...payload, isPublished: false });
			}
		},
	});

	return (
		<Card className={isEdit ? undefined : "w-full"}>
			{!isEdit && (
				<CardHeader>
					<div className="flex items-center gap-3">
						<div className="flex size-10 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary">
							<GraduationCapIcon className="size-5" />
						</div>
						<div className="flex flex-col gap-0.5">
							<CardTitle>Create a new course</CardTitle>
							<CardDescription>
								Start with the essentials — you can add curriculum, resources,
								and more after this step.
							</CardDescription>
						</div>
					</div>
				</CardHeader>
			)}
			<form
				id={FORM_ID}
				onSubmit={(e) => {
					e.preventDefault();
					e.stopPropagation();
					form.handleSubmit();
				}}
			>
				<CardContent>
					<FieldGroup>
						<SectionLabel>Basic Information</SectionLabel>

						<form.AppField name="title">
							{(field) => (
								<field.TextField
									label="Title"
									placeholder={
										isEdit ? "Course title" : "e.g. Beginner's guide to React"
									}
									autoFocus={!isEdit}
								/>
							)}
						</form.AppField>

						<form.AppField name="description">
							{(field) => <field.RichTextField label="Description" />}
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

						<FieldSeparator />
						<SectionLabel>Media</SectionLabel>

						<form.AppField name="thumbnail">
							{(field) => (
								<field.ImageField
									label="Course Thumbnail"
									folder="courses"
									uploadLabel="Upload thumbnail"
								/>
							)}
						</form.AppField>

						<form.AppField name="promotionalVideo">
							{(field) => (
								<field.TextField
									label="Promotional Video URL"
									placeholder="https://"
									prefix={<LinkIcon />}
								/>
							)}
						</form.AppField>

						<FieldSeparator />
						<SectionLabel>Pricing</SectionLabel>

						<form.AppField name="isFree">
							{(field) => (
								<field.SwitchField
									title="Free Course"
									description="Students can enroll without payment"
								/>
							)}
						</form.AppField>

						<form.Subscribe selector={(state) => state.values.isFree}>
							{(isFree) =>
								!isFree && (
									<div className="grid gap-4 sm:grid-cols-2">
										<form.AppField name="price">
											{(field) => (
												<field.NumberField label="Price" min={0} prefix="$" />
											)}
										</form.AppField>

										<form.AppField name="discountedPrice">
											{(field) => (
												<field.NumberField
													label="Discounted Price"
													min={0}
													prefix="$"
												/>
											)}
										</form.AppField>
									</div>
								)
							}
						</form.Subscribe>
					</FieldGroup>
				</CardContent>

				<CardFooter className={!isEdit ? "justify-between" : "justify-end"}>
					{!isEdit && (
						<Button
							variant="outline"
							type="button"
							onClick={() => navigate({ to: "/instructor/courses" })}
						>
							Cancel
						</Button>
					)}
					<form.AppForm>
						<form.SubmitButton formId={FORM_ID} isPending={isPending}>
							{isEdit ? "Save Changes" : "Create Course"}
						</form.SubmitButton>
					</form.AppForm>
				</CardFooter>
			</form>
		</Card>
	);
}
