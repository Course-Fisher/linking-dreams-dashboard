import { createFormHook } from "@tanstack/react-form";

import { fieldContext, formContext } from "./contexts";
import {
	AttachmentImageField,
	CategoryField,
	CheckboxField,
	ComboboxField,
	DateTimeField,
	FileField,
	NumberField,
	RadioGroupField,
	RichTextField,
	SelectField,
	StringListField,
	SwitchField,
	TextField,
	TextareaField,
} from "./fields";
import { SubmitButton } from "./submit-button";

/**
 * App-wide TanStack Form abstraction.
 *
 * Usage:
 *   const form = useAppForm({ defaultValues, validators: { onSubmit: schema }, onSubmit })
 *   <form.AppField name="title">{(f) => <f.TextField label="Title" />}</form.AppField>
 *   <form.AppForm><form.SubmitButton>Save</form.SubmitButton></form.AppForm>
 */
export const { useAppForm, withForm } = createFormHook({
	fieldContext,
	formContext,
	fieldComponents: {
		TextField,
		NumberField,
		TextareaField,
		RichTextField,
		DateTimeField,
		SelectField,
		RadioGroupField,
		ComboboxField,
		CategoryField,
		SwitchField,
		CheckboxField,
		AttachmentImageField,
		FileField,
		StringListField,
	},
	formComponents: {
		SubmitButton,
	},
});

export { useFieldContext, useFormContext } from "./contexts";
