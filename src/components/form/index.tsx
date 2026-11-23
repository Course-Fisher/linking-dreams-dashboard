import { createFormHook } from "@tanstack/react-form";

import { fieldContext, formContext } from "./contexts";
import {
	AttachmentImageField,
	CategoryField,
	CheckboxField,
	ComboboxField,
	CourseMultiField,
	DateField,
	DateTimeField,
	FileField,
	ImageFileField,
	MultiSelectField,
	NumberField,
	RadioGroupField,
	RichTextField,
	SelectField,
	StringListField,
	SwitchField,
	TextField,
	TextareaField,
	YesNoField,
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
		DateField,
		DateTimeField,
		SelectField,
		RadioGroupField,
		MultiSelectField,
		YesNoField,
		ComboboxField,
		CourseMultiField,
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
