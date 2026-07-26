import { z } from "zod";
import { useAppForm } from "#/components/form";
import { FormDialog } from "#/components/shared/dialog/form-dialog";
import {
	FormStepper,
	type StepDef,
} from "#/features/shared/courses/components/stepper/form-stepper";
import { RevenueSplitArt } from "#/features/shared/courses/components/stepper/illustrations";

const splitSchema = z.object({ percentage: z.number().min(0).max(100) });
type SplitValues = z.infer<typeof splitSchema>;

export function SetSplitDialog({
	isOpen,
	onOpenChange,
	isPending,
	currentPercentage,
	onConfirm,
}: {
	isOpen: boolean;
	onOpenChange: (open: boolean) => void;
	isPending: boolean;
	currentPercentage: string | null;
	onConfirm: (percentage: number) => void;
}) {
	const isEdit = currentPercentage !== null;

	const form = useAppForm({
		defaultValues: { percentage: Number(currentPercentage ?? 0) },
		validators: { onSubmit: splitSchema },
		onSubmit: ({ value }) => onConfirm(value.percentage),
	});

	const steps: StepDef<SplitValues>[] = [
		{
			key: "percentage",
			eyebrow: "Revenue split",
			title: isEdit ? "Edit the agreed split" : "Set the agreed split",
			description:
				"The percentage of every enrollment on this course the instructor keeps, as agreed outside the app.",
			art: RevenueSplitArt,
			canAdvance: () => true,
			render: () => (
				<form.AppField name="percentage">
					{(field) => (
						<field.NumberField
							label="Split percentage"
							suffix="%"
							min={0}
							max={100}
						/>
					)}
				</form.AppField>
			),
		},
	];

	return (
		<FormDialog
			title={isEdit ? "Edit revenue split" : "Set revenue split"}
			description="The percentage of every enrollment on this course the instructor keeps."
			open={isOpen}
			onOpenChange={(open) => {
				if (!open) form.reset();
				onOpenChange(open);
			}}
		>
			<form.Subscribe selector={(s) => s.values}>
				{(values) => (
					<FormStepper<SplitValues>
						steps={steps}
						values={values}
						eyebrow={isEdit ? "Edit" : "Create"}
						submitLabel="Save"
						pendingLabel="Saving…"
						isPending={isPending}
						onComplete={() => form.handleSubmit()}
						onCancel={() => onOpenChange(false)}
					/>
				)}
			</form.Subscribe>
		</FormDialog>
	);
}
