import { createFormHook } from "@tanstack/react-form";

import { fieldContext, formContext } from "./contexts";
import {
	AttachmentImageField,
	CategoryField,
	CheckboxField,
	ComboboxField,
	DateTimeField,
	FileField,
	ImageFileField,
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
		ImageFileField,
		StringListField,
	},
	formComponents: {
		SubmitButton,
	},
});

export { useFieldContext, useFormContext } from "./contexts";
