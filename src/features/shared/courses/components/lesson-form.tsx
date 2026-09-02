import { useAppForm } from "#/components/form";
import {
	type ICreateLessonPayload,
	lessonSchema,
} from "#/features/shared/lessons/schema";
import type { ILesson } from "#/features/shared/lessons/types";
import { FormStepper, type StepDef } from "./stepper/form-stepper";
import { LessonBasicsArt, LessonContentArt } from "./stepper/illustrations";

interface LessonFormProps {
	initialValues?: ILesson;
	onSubmit: (values: ICreateLessonPayload) => void;
	isPending: boolean;
	onCancel?: () => void;
}

type LessonValues = ICreateLessonPayload;

export function LessonForm({
	initialValues,
	onSubmit,
	isPending,
	onCancel,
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
		onSubmit: async ({ value }) =>
			onSubmit({
				...value,
				isFreePreview: value.videoUrl.trim().length > 0,
			}),
	});

	const steps: StepDef<LessonValues>[] = [
		{
			key: "basics",
			eyebrow: "Basics",
			title: "What's this lesson?",
			description: "Give the lesson a title.",
			art: LessonBasicsArt,
			canAdvance: (v) => v.title.trim().length > 0,
			render: () => (
				<>
					<form.AppField name="title">
						{(field) => (
							<field.TextField
								label="Title"
								placeholder="e.g. Setting up your environment"
								autoFocus
							/>
						)}
					</form.AppField>
					<form.AppField name="description">
						{(field) => (
							<field.TextareaField
								label="Description"
								description="Optional, a short summary of this lesson."
								placeholder="What does this lesson cover?"
								rows={5}
							/>
						)}
					</form.AppField>
				</>
			),
		},
		{
			key: "video",
			eyebrow: "Video",
			title: "Add a video link",
			description: "Optional, paste a hosted video URL for this lesson.",
			art: LessonContentArt,
			canAdvance: () => true,
			render: () => (
				<>
					<form.AppField name="videoUrl">
						{(field) => (
							<field.TextField
								label="Video URL"
								description="Optional"
								placeholder="https://..."
							/>
						)}
					</form.AppField>
					<form.AppField name="isPublished">
						{(field) => (
							<field.SwitchField
								title="Published"
								description="Published lessons are visible to enrolled students."
							/>
						)}
					</form.AppField>
				</>
			),
		},
	];

	return (
		<form.Subscribe selector={(s) => s.values}>
			{(values) => (
				<FormStepper<LessonValues>
					steps={steps}
					values={values}
					eyebrow={isEdit ? "Edit" : "Create"}
					submitLabel={isEdit ? "Save" : "Create"}
					pendingLabel={isEdit ? "Saving…" : "Creating…"}
					isPending={isPending}
					onComplete={() => form.handleSubmit()}
					onCancel={() => onCancel?.()}
				/>
			)}
		</form.Subscribe>
	);
}
