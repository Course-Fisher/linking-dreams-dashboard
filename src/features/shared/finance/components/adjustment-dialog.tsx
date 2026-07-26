import { useState } from "react";
import { Button } from "#/components/ui/button";
import {
	Dialog,
	DialogContent,
	DialogDescription,
	DialogFooter,
	DialogHeader,
	DialogTitle,
} from "#/components/ui/dialog";
import { Field, FieldError, FieldLabel } from "#/components/ui/field";
import { Input } from "#/components/ui/input";
import {
	Select,
	SelectContent,
	SelectItem,
	SelectTrigger,
	SelectValue,
} from "#/components/ui/select";
import { Spinner } from "#/components/ui/spinner";
import { Textarea } from "#/components/ui/textarea";
import { useCreateAdjustment } from "#/features/shared/finance/mutations";

const DIRECTIONS = [
	{
		value: "credit",
		label: "Credit, increase what we owe them",
		hint: "Use for an underpayment, an agreed bonus, or a sale booked at the wrong split.",
	},
	{
		value: "debit",
		label: "Debit, decrease what we owe them",
		hint: "Use to recover an overpayment or an off-platform settlement.",
	},
] as const;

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
	const [direction, setDirection] = useState<"credit" | "debit">("credit");
	const [amount, setAmount] = useState("");
	const [note, setNote] = useState("");
	const [errors, setErrors] = useState<{ amount?: string; note?: string }>({});

	const createAdjustment = useCreateAdjustment({
		onSuccess: () => {
			onOpenChange(false);
			setAmount("");
			setNote("");
			setDirection("credit");
			setErrors({});
		},
	});

	const handleSubmit = (event: React.FormEvent) => {
		event.preventDefault();

		const next: typeof errors = {};
		if (!amount || Number(amount) <= 0) {
			next.amount = "Enter an amount greater than zero";
		}
		if (note.trim().length < 3) {
			next.note = "Give a reason, this is permanent and audited";
		}
		setErrors(next);
		if (Object.keys(next).length > 0) return;

		createAdjustment.mutate({
			instructorId,
			direction,
			amount: Number(amount),
			note: note.trim(),
		});
	};

	const selected = DIRECTIONS.find((option) => option.value === direction);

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

				<form
					id="adjustment-form"
					className="flex flex-col gap-4"
					onSubmit={handleSubmit}
				>
					<Field>
						<FieldLabel htmlFor="adjustment-direction">Direction</FieldLabel>
						<Select
							value={direction}
							onValueChange={(value) =>
								setDirection(value as "credit" | "debit")
							}
							disabled={createAdjustment.isPending}
						>
							<SelectTrigger id="adjustment-direction" className="w-full">
								<SelectValue />
							</SelectTrigger>
							<SelectContent>
								{DIRECTIONS.map((option) => (
									<SelectItem key={option.value} value={option.value}>
										{option.label}
									</SelectItem>
								))}
							</SelectContent>
						</Select>
						{selected && (
							<p className="text-muted-foreground text-xs">{selected.hint}</p>
						)}
					</Field>

					<Field data-invalid={!!errors.amount}>
						<FieldLabel htmlFor="adjustment-amount">Amount</FieldLabel>
						<Input
							id="adjustment-amount"
							type="number"
							min="0"
							step="0.01"
							inputMode="decimal"
							value={amount}
							disabled={createAdjustment.isPending}
							placeholder="0.00"
							onChange={(event) => setAmount(event.target.value)}
						/>
						{errors.amount && (
							<FieldError errors={[{ message: errors.amount }]} />
						)}
					</Field>

					<Field data-invalid={!!errors.note}>
						<FieldLabel htmlFor="adjustment-note">Reason</FieldLabel>
						<Textarea
							id="adjustment-note"
							rows={3}
							value={note}
							disabled={createAdjustment.isPending}
							placeholder="e.g. Recovering the duplicate payout from settlement #48"
							onChange={(event) => setNote(event.target.value)}
						/>
						{errors.note && <FieldError errors={[{ message: errors.note }]} />}
					</Field>
				</form>

				<DialogFooter>
					<Button
						variant="outline"
						onClick={() => onOpenChange(false)}
						disabled={createAdjustment.isPending}
					>
						Cancel
					</Button>
					<Button
						type="submit"
						form="adjustment-form"
						disabled={createAdjustment.isPending}
					>
						{createAdjustment.isPending && <Spinner />}
						Book adjustment
					</Button>
				</DialogFooter>
			</DialogContent>
		</Dialog>
	);
}
