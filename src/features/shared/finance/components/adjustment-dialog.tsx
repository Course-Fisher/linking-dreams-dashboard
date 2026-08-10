import { z } from "zod";
import { useAppForm } from "#/components/form";
import { Button } from "#/components/ui/button";
import {
	Dialog,
	DialogContent,
	DialogDescription,
	DialogFooter,
	DialogHeader,
	DialogTitle,
} from "#/components/ui/dialog";
import { Spinner } from "#/components/ui/spinner";
import { useCreateAdjustment } from "#/features/shared/finance/mutations";

const DIRECTIONS: {
	value: "credit" | "debit";
	label: string;
	description: string;
}[] = [
	{
		value: "credit",
		label: "Credit, increase what we owe them",
		description:
			"Use for an underpayment, an agreed bonus, or a sale booked at the wrong split.",
	},
	{
		value: "debit",
		label: "Debit, decrease what we owe them",
		description: "Use to recover an overpayment or an off-platform settlement.",
	},
];

const adjustmentSchema = z
	.object({
		direction: z.enum(["credit", "debit"]),
		amount: z.number().nullable(),
		note: z.string(),
	})
	.refine((v) => v.amount !== null && v.amount > 0, {
		message: "Enter an amount greater than zero",
		path: ["amount"],
	})
	.refine((v) => v.note.trim().length >= 3, {
		message: "Give a reason, this is permanent and audited",
		path: ["note"],
	});

export function AdjustmentDialog({
	instructorId,
	instructorName,
	isOpen,
	onOpenChange,
}: {
	instructorId: string;
	instructorName: string;
	isOpen: boolean;
	onOpenChange: (open: boolean) => void;
}) {
	const createAdjustment = useCreateAdjustment({
		onSuccess: () => {
			onOpenChange(false);
			form.reset();
		},
	});

	const form = useAppForm({
		defaultValues: {
			direction: "credit" as "credit" | "debit",
			amount: null as number | null,
			note: "",
		},
		validators: { onSubmit: adjustmentSchema },
		onSubmit: async ({ value }) => {
			createAdjustment.mutate({
				instructorId,
				direction: value.direction,
				amount: value.amount ?? 0,
				note: value.note.trim(),
			});
		},
	});

	return (
		<Dialog open={isOpen} onOpenChange={onOpenChange}>
			<DialogContent className="sm:max-w-md">
				<DialogHeader>
					<DialogTitle>Adjust {instructorName}'s balance</DialogTitle>
					<DialogDescription>
						Appends a correction to the ledger. It cannot be edited or removed
						later, it can only be offset by another adjustment.
					</DialogDescription>
				</DialogHeader>

				<div className="flex flex-col gap-4">
					<form.AppField name="direction">
						{(field) => (
							<field.RadioGroupField label="Direction" options={DIRECTIONS} />
						)}
					</form.AppField>

					<form.AppField name="amount">
						{(field) => (
							<field.NumberField
								label="Amount"
								min={0}
								step={0.01}
								placeholder="0.00"
								prefix="NPR"
							/>
						)}
					</form.AppField>

					<form.AppField name="note">
						{(field) => (
							<field.TextareaField
								label="Reason"
								rows={3}
								placeholder="e.g. Recovering the duplicate payout from settlement #48"
							/>
						)}
					</form.AppField>
				</div>

				<DialogFooter>
					<Button
						variant="outline"
						onClick={() => onOpenChange(false)}
						disabled={createAdjustment.isPending}
					>
						Cancel
					</Button>
					<Button
						disabled={createAdjustment.isPending}
						onClick={() => form.handleSubmit()}
					>
						{createAdjustment.isPending && <Spinner />}
						Book adjustment
					</Button>
				</DialogFooter>
			</DialogContent>
		</Dialog>
	);
}
