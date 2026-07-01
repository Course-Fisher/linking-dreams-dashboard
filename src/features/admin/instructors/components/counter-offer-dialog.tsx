import { z } from "zod";
import { useAppForm } from "#/components/form";
import { DeleteDialog } from "#/components/shared/dialog/delete-dialog";
import { FieldGroup } from "#/components/ui/field";

const offerSchema = z.object({
	percentage: z.number().min(0).max(100),
});

interface CounterOfferDialogProps {
	isOpen: boolean;
	onOpenChange: (open: boolean) => void;
	isPending: boolean;
	title: string;
	description: string;
	onConfirm: (percentage: number) => void;
}

export function CounterOfferDialog({
	isOpen,
	onOpenChange,
	isPending,
	title,
	description,
	onConfirm,
}: CounterOfferDialogProps) {
	const form = useAppForm({
		defaultValues: { percentage: 0 },
		validators: { onSubmit: offerSchema },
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
			title={title}
			description={description}
			confirmLabel="Submit"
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
