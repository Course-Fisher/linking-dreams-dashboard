import { createFormHook } from "@tanstack/react-form";

import { fieldContext, formContext } from "./contexts";
import {
	AttachmentImageField,
	CategoryField,
	CheckboxField,
	ComboboxField,
	FileField,
	ImageField,
	NumberField,
	RichTextField,
	SelectField,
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
		SelectField,
		ComboboxField,
		CategoryField,
		SwitchField,
		CheckboxField,
		ImageField,
		AttachmentImageField,
		FileField,
	},
	formComponents: {
		SubmitButton,
	},
});

export { useFieldContext, useFormContext } from "./contexts";
