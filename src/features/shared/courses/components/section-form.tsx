import { useAppForm } from "#/components/form";
import { FieldGroup } from "#/components/ui/field";
import {
	type ICreateSectionPayload,
	sectionSchema,
} from "#/features/shared/sections/schema";
import type { ISection } from "#/features/shared/sections/types";

interface SectionFormProps {
	initialValues?: ISection;
	onSubmit: (values: ICreateSectionPayload) => void;
	isPending: boolean;
}

const FORM_ID = "section-form";

export function SectionForm({
	initialValues,
	onSubmit,
	isPending,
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
							<field.TextField label="Title" placeholder="Section title" />
						)}
					</form.AppField>

					<form.AppField name="description">
						{(field) => (
							<field.TextareaField
								label="Description"
								placeholder="Section description"
							/>
						)}
					</form.AppField>

					<form.AppField name="price">
						{(field) => (
							<field.NumberField
								label="Individual price"
								description="Set to let students buy just this section. Leave blank to keep it whole-course only."
								min={0}
								prefix="$"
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
