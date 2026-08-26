import { useAppForm } from "#/components/form";
import {
	type ICreateSectionPayload,
	sectionSchema,
} from "#/features/shared/sections/schema";
import type { ISection } from "#/features/shared/sections/types";
import { FormPanel } from "./stepper/form-panel";
import { SectionDetailsArt } from "./stepper/illustrations";

interface SectionFormProps {
	initialValues?: ISection;
	onSubmit: (values: ICreateSectionPayload) => void;
	isPending: boolean;
	onCancel?: () => void;
	courseIsFree?: boolean;
	courseIsPublished?: boolean;
}

export function SectionForm({
	initialValues,
	onSubmit,
	isPending,
	onCancel,
	courseIsFree = false,
	courseIsPublished = false,
}: SectionFormProps) {
	const isEdit = !!initialValues;
	const priceLocked = courseIsPublished;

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

	return (
		<form.Subscribe selector={(s) => s.values.title}>
			{(title) => (
				<FormPanel
					art={SectionDetailsArt}
					eyebrow={isEdit ? "Edit section" : "New section"}
					title={isEdit ? "Edit this section" : "Add a section"}
					description="Group related lessons under a clear heading."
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

					{!courseIsFree && (
						<form.AppField name="price">
							{(field) => (
								<field.NumberField
									label="Individual price"
									description={
										priceLocked
											? "Locked, pricing can't change once the course is published."
											: "Optional, set a price to let students buy just this section. Leave blank for whole-course only."
									}
									min={0}
									disabled={priceLocked}
								/>
							)}
						</form.AppField>
					)}
				</FormPanel>
			)}
		</form.Subscribe>
	);
}
