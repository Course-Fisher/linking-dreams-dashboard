import { useForm } from "@tanstack/react-form";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useNavigate } from "@tanstack/react-router";
import { LinkIcon } from "lucide-react";
import { z } from "zod";
import { FormSelectField } from "#/components/shared/form-select-field";
import { ImageUpload } from "#/components/shared/image-upload";
import { RichTextEditor } from "#/components/tiptap";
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
	FieldContent,
	FieldDescription,
	FieldError,
	FieldGroup,
	FieldLabel,
	FieldSeparator,
	FieldTitle,
} from "#/components/ui/field";
import { Input } from "#/components/ui/input";
import {
	InputGroup,
	InputGroupAddon,
	InputGroupInput,
	InputGroupText,
} from "#/components/ui/input-group";
import { SelectItem } from "#/components/ui/select";
import { Spinner } from "#/components/ui/spinner";
import { Switch } from "#/components/ui/switch";
import { getCategoriesOptions } from "#/features/instructor/categories/queries";
import { coursesKeys } from "#/features/instructor/courses/constants";
import {
	useCreateCourse,
	useUpdateCourse,
} from "#/features/instructor/courses/mutations";
import type { ICourse } from "#/features/instructor/courses/types";

const formSchema = z.object({
	title: z.string().min(1, "Title is required"),
	description: z.string(),
	categoryId: z.number().optional(),
	level: z.enum(["beginner", "intermediate", "advanced"]),
	thumbnail: z.string().optional(),
	promotionalVideo: z.string().optional(),
	isFree: z.boolean(),
	price: z.coerce.number().min(0),
	discountedPrice: z.coerce.number().min(0),
});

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

	const form = useForm({
		defaultValues: {
			title: course?.title ?? "",
			description: course?.description ?? "",
			categoryId: course?.categoryId ?? undefined,
			level: (course?.level ?? "beginner") as string,
			thumbnail: course?.thumbnail ?? "",
			promotionalVideo: course?.promotionalVideo ?? "",
			isFree: course?.isFree ?? false,
			price: course?.price ?? 0,
			discountedPrice: course?.discountedPrice ?? 0,
		},
		validators: {
			// biome-ignore lint/suspicious/noExplicitAny: TanStack Form type mismatch with Zod
			onSubmit: formSchema as any,
		},
		onSubmit: async ({ value }) => {
			const payload = {
				title: value.title,
				description: value.description,
				categoryId: value.categoryId ?? null,
				level: value.level as "beginner" | "intermediate" | "advanced",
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
					<CardTitle>Create Course</CardTitle>
					<CardDescription>
						Set up your course details before adding content.
					</CardDescription>
				</CardHeader>
			)}
			<form
				onSubmit={(e) => {
					e.preventDefault();
					e.stopPropagation();
					form.handleSubmit();
				}}
			>
				<CardContent>
					<FieldGroup>
						<p className="text-xs font-semibold uppercase tracking-widest text-muted-foreground">
							Basic Information
						</p>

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
											placeholder={
												isEdit
													? "Course title"
													: "e.g. Beginner's guide to React"
											}
											autoFocus={!isEdit}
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
										<RichTextEditor
											value={field.state.value ?? ""}
											onChange={field.handleChange}
											onBlur={field.handleBlur}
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
										<SelectItem value="intermediate">Intermediate</SelectItem>
										<SelectItem value="advanced">Advanced</SelectItem>
									</FormSelectField>
								)}
							</form.Field>
						</div>

						<FieldSeparator />

						<p className="text-xs font-semibold uppercase tracking-widest text-muted-foreground">
							Media
						</p>

						<form.Field name="thumbnail">
							{(field) => {
								const isInvalid =
									field.state.meta.isTouched && !field.state.meta.isValid;
								return (
									<Field data-invalid={isInvalid}>
										<FieldLabel htmlFor={field.name}>
											Course Thumbnail
										</FieldLabel>
										<ImageUpload
											value={field.state.value}
											onChange={field.handleChange}
											onRemove={() => field.handleChange("")}
											folder="courses"
										/>
										{isInvalid && (
											<FieldError errors={field.state.meta.errors} />
										)}
									</Field>
								);
							}}
						</form.Field>

						<form.Field name="promotionalVideo">
							{(field) => {
								const isInvalid =
									field.state.meta.isTouched && !field.state.meta.isValid;
								return (
									<Field data-invalid={isInvalid}>
										<FieldLabel htmlFor={field.name}>
											Promotional Video URL
										</FieldLabel>
										<InputGroup>
											<InputGroupAddon>
												<InputGroupText>
													<LinkIcon />
												</InputGroupText>
											</InputGroupAddon>
											<InputGroupInput
												id={field.name}
												name={field.name}
												value={field.state.value}
												onBlur={field.handleBlur}
												onChange={(e) => field.handleChange(e.target.value)}
												placeholder="https://"
												aria-invalid={isInvalid}
											/>
										</InputGroup>
										{isInvalid && (
											<FieldError errors={field.state.meta.errors} />
										)}
									</Field>
								);
							}}
						</form.Field>

						<FieldSeparator />

						<p className="text-xs font-semibold uppercase tracking-widest text-muted-foreground">
							Pricing
						</p>

						<form.Field name="isFree">
							{(field) => {
								const isInvalid =
									field.state.meta.isTouched && !field.state.meta.isValid;
								return (
									<FieldLabel htmlFor={field.name}>
										<Field orientation="horizontal" data-invalid={isInvalid}>
											<FieldContent>
												<FieldTitle>Free Course</FieldTitle>
												<FieldDescription>
													Students can enroll without payment
												</FieldDescription>
											</FieldContent>
											<Switch
												id={field.name}
												name={field.name}
												checked={field.state.value}
												onCheckedChange={field.handleChange}
												aria-invalid={isInvalid}
											/>
										</Field>
										{isInvalid && (
											<FieldError errors={field.state.meta.errors} />
										)}
									</FieldLabel>
								);
							}}
						</form.Field>

						<form.Subscribe selector={(state) => [state.values.isFree]}>
							{([isFree]) =>
								!isFree && (
									<div className="grid grid-cols-2 gap-4">
										<form.Field name="price">
											{(field) => {
												const isInvalid =
													field.state.meta.isTouched &&
													!field.state.meta.isValid;
												return (
													<Field data-invalid={isInvalid}>
														<FieldLabel htmlFor={field.name}>Price</FieldLabel>
														<InputGroup>
															<InputGroupAddon>
																<InputGroupText>$</InputGroupText>
															</InputGroupAddon>
															<InputGroupInput
																id={field.name}
																name={field.name}
																type="number"
																value={field.state.value}
																onBlur={field.handleBlur}
																onChange={(e) =>
																	field.handleChange(
																		parseFloat(e.target.value) || 0,
																	)
																}
																aria-invalid={isInvalid}
															/>
														</InputGroup>
														{isInvalid && (
															<FieldError errors={field.state.meta.errors} />
														)}
													</Field>
												);
											}}
										</form.Field>

										<form.Field name="discountedPrice">
											{(field) => {
												const isInvalid =
													field.state.meta.isTouched &&
													!field.state.meta.isValid;
												return (
													<Field data-invalid={isInvalid}>
														<FieldLabel htmlFor={field.name}>
															Discounted Price
														</FieldLabel>
														<InputGroup>
															<InputGroupAddon>
																<InputGroupText>$</InputGroupText>
															</InputGroupAddon>
															<InputGroupInput
																id={field.name}
																name={field.name}
																type="number"
																value={field.state.value}
																onBlur={field.handleBlur}
																onChange={(e) =>
																	field.handleChange(
																		parseFloat(e.target.value) || 0,
																	)
																}
																aria-invalid={isInvalid}
															/>
														</InputGroup>
														{isInvalid && (
															<FieldError errors={field.state.meta.errors} />
														)}
													</Field>
												);
											}}
										</form.Field>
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
					<Button type="submit" disabled={isPending}>
						{isPending && <Spinner />}
						{isEdit ? "Save Changes" : "Create Course"}
					</Button>
				</CardFooter>
			</form>
		</Card>
	);
}
