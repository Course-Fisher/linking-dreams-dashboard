import { z } from "zod";
import { useAppForm } from "#/components/form";
import { DeleteDialog } from "#/components/shared/dialog/delete-dialog";
import { FieldGroup } from "#/components/ui/field";

const splitSchema = z.object({ percentage: z.number().min(0).max(100) });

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
	const form = useAppForm({
		defaultValues: { percentage: Number(currentPercentage ?? 0) },
		validators: { onSubmit: splitSchema },
		onSubmit: ({ value }) => onConfirm(value.percentage),
	});

	return (
		<DeleteDialog
			isOpen={isOpen}
			onOpenChange={(open) => {
				if (!open) form.reset();
				onOpenChange(open);
			}}
			isPending={isPending}
			title={
				currentPercentage === null ? "Set revenue split" : "Edit revenue split"
			}
			description="The percentage of every enrollment on this course the instructor keeps, as agreed outside the app."
			confirmLabel="Save"
			confirmVariant="default"
			onConfirm={() => form.handleSubmit()}
		>
			<FieldGroup>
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
			</FieldGroup>
		</DeleteDialog>
	);
}
