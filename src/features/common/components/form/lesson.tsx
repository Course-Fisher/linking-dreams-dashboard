import { useForm } from "@tanstack/react-form";
import { Button } from "#/components/ui/button";
import {
	Field,
	FieldError,
	FieldGroup,
	FieldLabel,
} from "#/components/ui/field";
import { Input } from "#/components/ui/input";
import {
	Select,
	SelectContent,
	SelectItem,
	SelectTrigger,
	SelectValue,
} from "#/components/ui/select";
import { Spinner } from "#/components/ui/spinner";
import { Switch } from "#/components/ui/switch";
import { Textarea } from "#/components/ui/textarea";
import {
	type ICreateLessonPayload,
	lessonSchema,
} from "#/features/common/schemas/lesson";
import type { ILesson } from "../../types";

interface LessonFormProps {
	initialValues?: ILesson;
	onSubmit: (values: ICreateLessonPayload) => void;
	isPending: boolean;
}

export function LessonForm({
	initialValues,
	onSubmit,
	isPending,
}: LessonFormProps) {
	const isEdit = !!initialValues;

	const form = useForm({
		defaultValues: {
			title: initialValues?.title || "",
			description: initialValues?.description || "",
			type: initialValues?.type || "video",
			content: initialValues?.content || "",
			videoUrl: initialValues?.videoUrl || "",
			videoDuration: initialValues?.videoDuration || 0,
			order: initialValues?.order || 1,
			isFreePreview: initialValues?.isFreePreview || false,
			isPublished: initialValues?.isPublished || false,
		},
		validators: {
			// biome-ignore lint/suspicious/noExplicitAny: TanStack Form type mismatch with Zod
			onSubmit: lessonSchema as any,
		},
		onSubmit: async ({ value }) => {
			onSubmit(value);
		},
	});

	return (
		<div className="space-y-6">
			<form
				id="lesson-form"
				onSubmit={(e) => {
					e.preventDefault();
					e.stopPropagation();
					form.handleSubmit();
				}}
				className="max-w-2xl"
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
										placeholder="Lesson title"
									/>
									{isInvalid && <FieldError errors={field.state.meta.errors} />}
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
										placeholder="Lesson description"
										aria-invalid={isInvalid}
									/>
									{isInvalid && <FieldError errors={field.state.meta.errors} />}
								</Field>
							);
						}}
					</form.Field>

					<form.Field name="type">
						{(field) => {
							const isInvalid =
								field.state.meta.isTouched && !field.state.meta.isValid;
							return (
								<Field data-invalid={isInvalid}>
									<FieldLabel htmlFor={field.name}>Lesson Type</FieldLabel>
									<Select
										value={field.state.value}
										// biome-ignore lint/suspicious/noExplicitAny: form field value cast
										onValueChange={(value: any) => field.handleChange(value)}
									>
										<SelectTrigger id={field.name} aria-invalid={isInvalid}>
											<SelectValue placeholder="Select type" />
										</SelectTrigger>
										<SelectContent>
											<SelectItem value="video">Video</SelectItem>
											<SelectItem value="text">Text Content</SelectItem>
											<SelectItem value="quiz">Quiz</SelectItem>
										</SelectContent>
									</Select>
									{isInvalid && <FieldError errors={field.state.meta.errors} />}
								</Field>
							);
						}}
					</form.Field>

					<form.Subscribe selector={(state) => state.values.type}>
						{(type) => (
							<>
								{type === "video" && (
									<div className="grid grid-cols-2 gap-4">
										<form.Field name="videoUrl">
											{(field) => {
												const isInvalid =
													field.state.meta.isTouched &&
													!field.state.meta.isValid;
												return (
													<Field data-invalid={isInvalid}>
														<FieldLabel htmlFor={field.name}>
															Video URL
														</FieldLabel>
														<Input
															id={field.name}
															name={field.name}
															value={field.state.value}
															onBlur={field.handleBlur}
															onChange={(e) =>
																field.handleChange(e.target.value)
															}
															placeholder="https://..."
															aria-invalid={isInvalid}
														/>
														{isInvalid && (
															<FieldError errors={field.state.meta.errors} />
														)}
													</Field>
												);
											}}
										</form.Field>
										<form.Field name="videoDuration">
											{(field) => {
												const isInvalid =
													field.state.meta.isTouched &&
													!field.state.meta.isValid;
												return (
													<Field data-invalid={isInvalid}>
														<FieldLabel htmlFor={field.name}>
															Duration (seconds)
														</FieldLabel>
														<Input
															id={field.name}
															name={field.name}
															type="number"
															value={field.state.value}
															onBlur={field.handleBlur}
															onChange={(e) =>
																field.handleChange(
																	parseInt(e.target.value, 10) || 0,
																)
															}
															aria-invalid={isInvalid}
														/>
														{isInvalid && (
															<FieldError errors={field.state.meta.errors} />
														)}
													</Field>
												);
											}}
										</form.Field>
									</div>
								)}

								{type === "text" && (
									<form.Field name="content">
										{(field) => {
											const isInvalid =
												field.state.meta.isTouched && !field.state.meta.isValid;
											return (
												<Field data-invalid={isInvalid}>
													<FieldLabel htmlFor={field.name}>Content</FieldLabel>
													<Textarea
														id={field.name}
														name={field.name}
														value={field.state.value}
														onBlur={field.handleBlur}
														onChange={(e) => field.handleChange(e.target.value)}
														placeholder="Lesson content text or markdown..."
														rows={6}
														aria-invalid={isInvalid}
													/>
													{isInvalid && (
														<FieldError errors={field.state.meta.errors} />
													)}
												</Field>
											);
										}}
									</form.Field>
								)}
							</>
						)}
					</form.Subscribe>

					<div className="grid grid-cols-2 gap-4">
						<form.Field name="order">
							{(field) => {
								const isInvalid =
									field.state.meta.isTouched && !field.state.meta.isValid;
								return (
									<Field data-invalid={isInvalid}>
										<FieldLabel htmlFor={field.name}>Order</FieldLabel>
										<Input
											id={field.name}
											name={field.name}
											type="number"
											value={field.state.value}
											onBlur={field.handleBlur}
											onChange={(e) =>
												field.handleChange(parseInt(e.target.value, 10) || 1)
											}
											aria-invalid={isInvalid}
										/>
										{isInvalid && (
											<FieldError errors={field.state.meta.errors} />
										)}
									</Field>
								);
							}}
						</form.Field>
						<div className="flex items-center gap-4 pt-8">
							<form.Field name="isFreePreview">
								{(field) => {
									const isInvalid =
										field.state.meta.isTouched && !field.state.meta.isValid;
									return (
										<Field orientation="horizontal" data-invalid={isInvalid}>
											<Switch
												id={field.name}
												name={field.name}
												checked={field.state.value}
												onCheckedChange={field.handleChange}
												aria-invalid={isInvalid}
											/>
											<FieldLabel htmlFor={field.name}>Free Preview</FieldLabel>
											{isInvalid && (
												<FieldError errors={field.state.meta.errors} />
											)}
										</Field>
									);
								}}
							</form.Field>
							<form.Field name="isPublished">
								{(field) => {
									const isInvalid =
										field.state.meta.isTouched && !field.state.meta.isValid;
									return (
										<Field orientation="horizontal" data-invalid={isInvalid}>
											<Switch
												id={field.name}
												name={field.name}
												checked={field.state.value}
												onCheckedChange={field.handleChange}
												aria-invalid={isInvalid}
											/>
											<FieldLabel htmlFor={field.name}>Published</FieldLabel>
											{isInvalid && (
												<FieldError errors={field.state.meta.errors} />
											)}
										</Field>
									);
								}}
							</form.Field>
						</div>
					</div>
				</FieldGroup>
			</form>

			<form.Subscribe
				selector={(state) => [state.isSubmitting, state.canSubmit]}
			>
				{([isSubmitting, canSubmit]) => (
					<Field orientation="horizontal">
						<Button
							type="button"
							variant="outline"
							onClick={() => form.reset()}
							disabled={isSubmitting || isPending}
						>
							Reset
						</Button>

						<Button
							type="submit"
							form="lesson-form"
							disabled={isSubmitting || isPending || !canSubmit}
						>
							{(isSubmitting || isPending) && <Spinner />}
							{isEdit ? "Save" : "Create"}
						</Button>
					</Field>
				)}
			</form.Subscribe>
		</div>
	);
}
