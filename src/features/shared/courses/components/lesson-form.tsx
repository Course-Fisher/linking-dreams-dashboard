import { useAppForm } from "#/components/form";
import {
	type ICreateLessonPayload,
	lessonSchema,
} from "#/features/shared/lessons/schema";
import type { ILesson } from "#/features/shared/lessons/types";
import { FormPanel } from "./stepper/form-panel";
import { LessonBasicsArt } from "./stepper/illustrations";

interface LessonFormProps {
	initialValues?: ILesson;
	onSubmit: (values: ICreateLessonPayload) => void;
	isPending: boolean;
	onCancel?: () => void;
}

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
		onSubmit: async ({ value }) => onSubmit(value),
	});

	return (
		<form.Subscribe selector={(s) => s.values.title}>
			{(title) => (
				<FormPanel
					art={LessonBasicsArt}
					eyebrow={isEdit ? "Edit lesson" : "New lesson"}
					title={isEdit ? "Edit this lesson" : "Add a lesson"}
					description="Give the lesson a title, and a video link if you have one."
					submitLabel={isEdit ? "Save" : "Create"}
					pendingLabel={isEdit ? "Saving…" : "Creating…"}
					isPending={isPending}
					canSubmit={title.trim().length > 0}
					onSubmit={() => form.handleSubmit()}
					onCancel={onCancel}
				>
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

					<form.AppField name="videoUrl">
						{(field) => (
							<field.TextField
								label="Video URL"
								description="Optional, paste a hosted video URL for this lesson."
								placeholder="https://..."
							/>
						)}
					</form.AppField>
				</FormPanel>
			)}
		</form.Subscribe>
	);
}
