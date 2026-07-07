import { useAppForm } from "#/components/form";
import {
	type ICreateSectionPayload,
	sectionSchema,
} from "#/features/shared/sections/schema";
import type { ISection } from "#/features/shared/sections/types";
import { FormStepper, type StepDef } from "./stepper/form-stepper";
import {
	SectionAccessArt,
	SectionDetailsArt,
	VisibilityArt,
} from "./stepper/illustrations";

interface SectionFormProps {
	initialValues?: ISection;
	onSubmit: (values: ICreateSectionPayload) => void;
	isPending: boolean;
	/** Dismiss the surrounding dialog/drawer from the first step's Cancel. */
	onCancel?: () => void;
}

type SectionValues = ICreateSectionPayload;

export function SectionForm({
	initialValues,
	onSubmit,
	isPending,
	onCancel,
}: SectionFormProps) {
	const isEdit = !!initialValues;

	const form = useAppForm({
		defaultValues: {
			title: initialValues?.title ?? "",
			description: initialValues?.description ?? "",
			isPublished: initialValues?.isPublished ?? false,
			price: initialValues?.price ?? null,
		},
		validators: { onSubmit: sectionSchema },
		onSubmit: async ({ value }) => onSubmit(value),
	});

	const steps: StepDef<SectionValues>[] = [
		{
			key: "details",
			eyebrow: "Details",
			title: "Name this section",
			description:
				"Group related lessons under a clear heading. A short description helps students know what this part covers.",
			art: SectionDetailsArt,
			canAdvance: (v) => v.title.trim().length > 0,
			multiline: true,
			render: () => (
				<>
					<form.AppField name="title">
						{(field) => (
							<field.TextField
								label="Title"
								placeholder="e.g. Getting started"
								autoFocus
							/>
						)}
					</form.AppField>
					<form.AppField name="description">
						{(field) => (
							<field.TextareaField
								label="Description"
								placeholder="What this section covers (optional)"
							/>
						)}
					</form.AppField>
				</>
			),
		},
		{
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
							description="Optional — leave blank for whole-course only."
							min={0}
							prefix="$"
						/>
					)}
				</form.AppField>
			),
		},
		{
			key: "visibility",
			eyebrow: "Visibility",
			title: "Ready to publish?",
			description:
				"Published sections are visible to enrolled students. Keep it a draft while you're still adding lessons.",
			art: VisibilityArt,
			canAdvance: () => true,
			render: () => (
				<form.AppField name="isPublished">
					{(field) => (
						<field.SwitchField
							title="Published"
							description="Draft or Published"
						/>
					)}
				</form.AppField>
			),
		},
	];

	return (
		<form.Subscribe selector={(s) => s.values}>
			{(values) => (
				<FormStepper<SectionValues>
					steps={steps}
					values={values}
					eyebrow={isEdit ? "Edit section" : "New section"}
					submitLabel={isEdit ? "Save changes" : "Create section"}
					pendingLabel={isEdit ? "Saving…" : "Creating…"}
					isPending={isPending}
					onComplete={() => form.handleSubmit()}
					onCancel={() => onCancel?.()}
				/>
			)}
		</form.Subscribe>
	);
}
