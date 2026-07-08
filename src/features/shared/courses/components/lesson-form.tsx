import { useAppForm } from "#/components/form";
import {
	type ICreateLessonPayload,
	lessonSchema,
} from "#/features/shared/lessons/schema";
import type { ILesson } from "#/features/shared/lessons/types";
import { FormStepper, type StepDef } from "./stepper/form-stepper";
import {
	LessonBasicsArt,
	LessonContentArt,
	VisibilityArt,
} from "./stepper/illustrations";

interface LessonFormProps {
	initialValues?: ILesson;
	onSubmit: (values: ICreateLessonPayload) => void;
	isPending: boolean;
	/** Dismiss the surrounding dialog/drawer from the first step's Cancel. */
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
			// Published state is toggled from the lesson's actions menu, not here.
			isPublished: initialValues?.isPublished ?? false,
		},
		validators: { onSubmit: lessonSchema },
		onSubmit: async ({ value }) => onSubmit(value),
	});

	const steps: StepDef<LessonValues>[] = [
		{
			key: "basics",
			eyebrow: "Basics",
			title: "What's this lesson?",
			description:
				"Give the lesson a title and choose whether it's a video or a written article.",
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
					<form.AppField name="type">
						{(field) => (
							<field.SelectField
								label="Lesson type"
								placeholder="Select type"
								options={[
									{ label: "Video", value: "video" },
									{ label: "Article", value: "article" },
								]}
							/>
						)}
					</form.AppField>
				</>
			),
		},
		{
			key: "content",
			eyebrow: "Content",
			title: "Write the lesson content",
			description: "Optional — the article body or supporting notes.",
			art: LessonContentArt,
			canAdvance: () => true,
			multiline: true,
			fullWidth: true,
			render: () => (
				<form.AppField name="content">
					{(field) => (
						<field.RichTextField label="Content" description="Optional" />
					)}
				</form.AppField>
			),
		},
		{
			key: "video",
			eyebrow: "Video",
			title: "Add a video link",
			description: "Optional — paste a hosted video URL for this lesson.",
			art: LessonContentArt,
			canAdvance: () => true,
			render: () => (
				<form.AppField name="videoUrl">
					{(field) => (
						<field.TextField
							label="Video URL"
							description="Optional"
							placeholder="https://..."
						/>
					)}
				</form.AppField>
			),
		},
		{
			key: "visibility",
			eyebrow: "Access",
			title: "Free preview access",
			description:
				"Offer this lesson as a free preview to attract learners, even before they enroll.",
			art: VisibilityArt,
			canAdvance: () => true,
			render: () => (
				<form.AppField name="isFreePreview">
					{(field) => (
						<field.SwitchField
							title="Free preview"
							description="Make this lesson available as a free preview"
						/>
					)}
				</form.AppField>
			),
		},
	];

	return (
		<form.Subscribe selector={(s) => s.values}>
			{(values) => (
				<FormStepper<LessonValues>
					steps={steps}
					values={values}
					eyebrow={isEdit ? "Edit lesson" : "New lesson"}
					submitLabel={isEdit ? "Save changes" : "Create lesson"}
					pendingLabel={isEdit ? "Saving…" : "Creating…"}
					isPending={isPending}
					onComplete={() => form.handleSubmit()}
					onCancel={() => onCancel?.()}
				/>
			)}
		</form.Subscribe>
	);
}
