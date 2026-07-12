import { useAppForm } from "#/components/form";
import {
	type ICreateSectionPayload,
	sectionSchema,
} from "#/features/shared/sections/schema";
import type { ISection } from "#/features/shared/sections/types";
import { FormStepper, type StepDef } from "./stepper/form-stepper";
import {
	LessonContentArt,
	SectionAccessArt,
	SectionDetailsArt,
} from "./stepper/illustrations";

interface SectionFormProps {
	initialValues?: ISection;
	onSubmit: (values: ICreateSectionPayload) => void;
	isPending: boolean;
	/** Dismiss the surrounding dialog/drawer from the first step's Cancel. */
	onCancel?: () => void;
	/** Parent course is free — sections can't be individually priced. */
	courseIsFree?: boolean;
	/** Parent course is published — pricing is locked. */
	courseIsPublished?: boolean;
}

type SectionValues = ICreateSectionPayload;

export function SectionForm({
	initialValues,
	onSubmit,
	isPending,
	onCancel,
	courseIsFree = false,
	courseIsPublished = false,
}: SectionFormProps) {
	const isEdit = !!initialValues;
	// A free course's sections are always free with no individual price, so the
	// pricing step is dropped entirely. Once published, pricing is locked.
	const priceLocked = courseIsPublished;

	const form = useAppForm({
		defaultValues: {
			title: initialValues?.title ?? "",
			description: initialValues?.description ?? "",
			// Published state is toggled from the section's actions menu, not here.
			isPublished: initialValues?.isPublished ?? false,
			price: courseIsFree ? null : (initialValues?.price ?? null),
		},
		validators: { onSubmit: sectionSchema },
		onSubmit: async ({ value }) => onSubmit(value),
	});

	const steps: StepDef<SectionValues>[] = [
		{
			key: "title",
			eyebrow: "Details",
			title: "Name this section",
			description: "Group related lessons under a clear heading.",
			art: SectionDetailsArt,
			canAdvance: (v) => v.title.trim().length > 0,
			render: () => (
				<form.AppField name="title">
					{(field) => (
						<field.TextField
							label="Title"
							placeholder="e.g. Getting started"
							autoFocus
						/>
					)}
				</form.AppField>
			),
		},
		{
			key: "description",
			eyebrow: "Details",
			title: "Describe this section",
			description:
				"A short description helps students know what this part covers.",
			art: LessonContentArt,
			canAdvance: () => true,
			multiline: true,
			fullWidth: true,
			render: () => (
				<form.AppField name="description">
					{(field) => (
						<field.RichTextField
							label="Description"
							description="Optional — leave blank to skip."
						/>
					)}
				</form.AppField>
			),
		},
	];

	// Only paid courses expose the "sell this section on its own" step.
	if (!courseIsFree) {
		steps.push({
			key: "access",
			eyebrow: "Access",
			title: "Sell this section on its own?",
			description:
				"Set an individual price to let students buy just this section, separate from the whole course. Leave blank to keep it whole-course only.",
			art: SectionAccessArt,
			canAdvance: () => true,
			render: () => (
				<form.AppField name="price">
					{(field) => (
						<field.NumberField
							label="Individual price"
							description={
								priceLocked
									? "Locked — pricing can't change once the course is published."
									: "Optional — leave blank for whole-course only."
							}
							min={0}
							prefix="$"
							disabled={priceLocked}
						/>
					)}
				</form.AppField>
			),
		});
	}

	return (
		<form.Subscribe selector={(s) => s.values}>
			{(values) => (
				<FormStepper<SectionValues>
					steps={steps}
					values={values}
					eyebrow={isEdit ? "Edit section" : "New section"}
					submitLabel={isEdit ? "Save" : "Create section"}
					submitIcon={null}
					pendingLabel={isEdit ? "Saving…" : "Creating…"}
					isPending={isPending}
					onComplete={() => form.handleSubmit()}
					onCancel={() => onCancel?.()}
				/>
			)}
		</form.Subscribe>
	);
}
