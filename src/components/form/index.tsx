import { createFormHook } from "@tanstack/react-form";

import { fieldContext, formContext } from "./contexts";
import {
	AttachmentImageField,
	CategoryField,
	CheckboxField,
	ComboboxField,
	FileField,
	NumberField,
	RadioGroupField,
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
		RadioGroupField,
		ComboboxField,
		CategoryField,
		SwitchField,
		CheckboxField,
		AttachmentImageField,
		FileField,
	},
	formComponents: {
		SubmitButton,
	},
});

export { useFieldContext, useFormContext } from "./contexts";
