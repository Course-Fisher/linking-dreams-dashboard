import { useAppForm } from "#/components/form";
import {
	type ICreateSectionPayload,
	sectionSchema,
} from "#/features/shared/sections/schema";
import type { ISection } from "#/features/shared/sections/types";
import { FormStepper, type StepDef } from "./stepper/form-stepper";
import { SectionDetailsArt } from "./stepper/illustrations";

interface SectionFormProps {
	initialValues?: ISection;
	onSubmit: (values: ICreateSectionPayload) => void;
	isPending: boolean;
	onCancel?: () => void;
	courseIsFree?: boolean;
	courseIsPublished?: boolean;
}

type SectionValues = ICreateSectionPayload;

export function SectionForm({
	initialValues,
	onSubmit,
	isPending,
	onCancel,
	courseIsFree = false,
}: SectionFormProps) {
	const isEdit = !!initialValues;

	const form = useAppForm({
		defaultValues: {
			title: initialValues?.title ?? "",
			description: initialValues?.description ?? "",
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
								description="Optional, a short summary of what this section covers."
								placeholder="What will students take away from this section?"
								rows={5}
							/>
						)}
					</form.AppField>
					<form.AppField name="isPublished">
						{(field) => (
							<field.SwitchField
								title="Published"
								description="Published sections are visible to enrolled students."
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
				<FormStepper<SectionValues>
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
