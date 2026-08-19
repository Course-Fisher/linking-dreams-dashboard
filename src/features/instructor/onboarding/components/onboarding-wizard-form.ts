import { useAppForm } from "#/components/form";
import {
	type InstructorOnboardingFormSchema,
	instructorOnboardingFormSchema,
} from "../schema";

export function useOnboardingWizardForm({
	defaultValues,
	onSubmit,
}: {
	defaultValues: InstructorOnboardingFormSchema;
	onSubmit: (value: InstructorOnboardingFormSchema) => Promise<void>;
}) {
	return useAppForm({
		defaultValues,
		validators: { onSubmit: instructorOnboardingFormSchema },
		onSubmit: async ({ value }) => {
			await onSubmit(value);
		},
	});
}

export type OnboardingWizardForm = ReturnType<typeof useOnboardingWizardForm>;
