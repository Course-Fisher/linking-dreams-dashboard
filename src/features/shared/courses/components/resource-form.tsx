import { useAppForm } from "#/components/form";
import { FieldGroup } from "#/components/ui/field";
import {
	type ICreateResourcePayload,
	resourceSchema,
} from "#/features/shared/resources/schema";
import type { IResource } from "#/features/shared/resources/types";

interface ResourceFormProps {
	initialValues?: IResource;
	onSubmit: (values: ICreateResourcePayload) => void;
	isPending: boolean;
}

const FORM_ID = "resource-form";

export function ResourceForm({
	initialValues,
	onSubmit,
	isPending,
}: ResourceFormProps) {
	const isEdit = !!initialValues;

	const form = useAppForm({
		defaultValues: {
			title: initialValues?.title ?? "",
			url: initialValues?.url ?? "",
			description: initialValues?.description ?? "",
			isFree: initialValues?.isFree ?? false,
		},
		validators: { onSubmit: resourceSchema },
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
							<field.TextField label="Title" placeholder="Resource title" />
						)}
					</form.AppField>

					<form.AppField name="description">
						{(field) => (
							<field.TextareaField
								label="Description"
								placeholder="Optional description"
							/>
						)}
					</form.AppField>

					<form.AppField name="url">
						{(field) => (
							<field.TextField label="URL" placeholder="https://..." />
						)}
					</form.AppField>

					<form.AppField name="isFree">
						{(field) => (
							<field.SwitchField
								title="Free Resource"
								description="Visible to students without enrollment"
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
