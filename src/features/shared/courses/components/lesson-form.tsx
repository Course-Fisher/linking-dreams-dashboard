import { useAppForm } from "#/components/form";
import { FieldGroup } from "#/components/ui/field";
import {
	type ICreateLessonPayload,
	lessonSchema,
} from "#/features/shared/lessons/schema";
import type { ILesson } from "#/features/shared/lessons/types";

interface LessonFormProps {
	initialValues?: ILesson;
	onSubmit: (values: ICreateLessonPayload) => void;
	isPending: boolean;
}

const FORM_ID = "lesson-form";

export function LessonForm({
	initialValues,
	onSubmit,
	isPending,
}: LessonFormProps) {
	const isEdit = !!initialValues;

	const form = useAppForm({
		defaultValues: {
			title: initialValues?.title ?? "",
			description: initialValues?.description ?? "",
			type: initialValues?.type ?? "video",
			content: initialValues?.content ?? "",
			videoUrl: initialValues?.videoUrl ?? "",
			isFreePreview: initialValues?.isFreePreview ?? false,
			isPublished: initialValues?.isPublished ?? false,
		},
		validators: { onSubmit: lessonSchema },
		onSubmit: async ({ value }) => onSubmit(value),
	});

	return (
		<div className="flex flex-col gap-6">
			<form
				id={FORM_ID}
				onSubmit={(e) => {
					e.preventDefault();
					e.stopPropagation();
					form.handleSubmit();
				}}
			>
				<FieldGroup>
					<form.AppField name="title">
						{(field) => (
							<field.TextField label="Title" placeholder="Lesson title" />
						)}
					</form.AppField>

					<form.AppField name="type">
						{(field) => (
							<field.SelectField
								label="Lesson Type"
								placeholder="Select type"
								options={[
									{ label: "Video", value: "video" },
									{ label: "Article", value: "article" },
								]}
							/>
						)}
					</form.AppField>

					<form.Subscribe selector={(state) => state.values.type}>
						{(type) =>
							type === "video" ? (
								<form.AppField name="videoUrl">
									{(field) => (
										<field.TextField
											label="Video URL"
											placeholder="https://..."
										/>
									)}
								</form.AppField>
							) : (
								<form.AppField name="content">
									{(field) => <field.RichTextField label="Content" />}
								</form.AppField>
							)
						}
					</form.Subscribe>

					<FieldGroup className="gap-3">
						<form.AppField name="isFreePreview">
							{(field) => (
								<field.SwitchField
									title="Free Preview"
									description="Make this lesson available as a free preview"
								/>
							)}
						</form.AppField>

						<form.AppField name="isPublished">
							{(field) => (
								<field.SwitchField
									title="Published"
									description="Draft or Published"
								/>
							)}
						</form.AppField>
					</FieldGroup>
				</FieldGroup>
			</form>

			<div className="flex justify-end gap-3">
				<form.AppForm>
					<form.SubmitButton formId={FORM_ID} isPending={isPending}>
						{isEdit ? "Save" : "Create"}
					</form.SubmitButton>
				</form.AppForm>
			</div>
		</div>
	);
}
