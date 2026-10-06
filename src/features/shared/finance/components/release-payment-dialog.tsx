import { useQuery } from "@tanstack/react-query";
import { useState } from "react";
import { AttachmentUpload } from "#/components/shared/attachment-upload";
import { DeleteDialog } from "#/components/shared/dialog/delete-dialog";
import { Input } from "#/components/ui/input";
import { Label } from "#/components/ui/label";
import { useReleasePayment } from "#/features/shared/finance/mutations";
import { getPayoutPreviewOptions } from "#/features/shared/finance/queries";
import { PayoutBreakdown } from "./payout-breakdown";

export function ReleasePaymentDialog({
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
	const { data: preview, isLoading } = useQuery({
		...getPayoutPreviewOptions("admin", instructorId),
		enabled: isOpen,
	});
	const [invoiceImage, setInvoiceImage] = useState("");
	const [amountInput, setAmountInput] = useState("");

	const release = useReleasePayment({
		onSuccess: () => {
			setInvoiceImage("");
			setAmountInput("");
			onOpenChange(false);
		},
	});

	const payable = Number(preview?.payable ?? 0);
	const amount = amountInput.trim() === "" ? payable : Number(amountInput);
	const isAmountValid =
		Number.isFinite(amount) && amount > 0 && amount <= payable + 0.005;
	const isPartial = isAmountValid && amount < payable - 0.005;

	return (
		<DeleteDialog
			isOpen={isOpen}
			onOpenChange={onOpenChange}
			isPending={release.isPending}
			title={`Release payment to ${instructorName}?`}
			description="This records a settlement against their ledger. Release the full balance or any part of it. It cannot be undone."
			confirmLabel={
				!preview?.canRelease
					? "Nothing to release"
					: isPartial
						? "Release part payment"
						: "Release payment"
			}
			confirmVariant="default"
			confirmDisabled={isLoading || !preview?.canRelease || !isAmountValid}
			onConfirm={() =>
				release.mutate({
					instructorId,
					invoiceImage,
					amount: isPartial ? Math.round(amount * 100) / 100 : undefined,
				})
			}
		>
			<div className="flex flex-col gap-4">
				<PayoutBreakdown preview={preview} isLoading={isLoading} />
				{preview?.canRelease && (
					<div className="flex flex-col gap-1.5">
						<Label htmlFor="release-amount">Amount to release</Label>
						<Input
							id="release-amount"
							type="number"
							inputMode="decimal"
							min={0}
							step="0.01"
							max={payable}
							placeholder={payable.toFixed(2)}
							value={amountInput}
							onChange={(event) => setAmountInput(event.target.value)}
							aria-invalid={!isAmountValid}
						/>
						<span className="text-muted-foreground text-xs">
							{isAmountValid
								? isPartial
									? `${(payable - amount).toFixed(2)} stays due after this release.`
									: "Leave empty to release the full balance."
								: `Enter an amount up to ${payable.toFixed(2)}.`}
						</span>
					</div>
				)}
				<div className="flex flex-col gap-1.5">
					<span className="text-sm text-muted-foreground">
						Receipt / invoice (optional)
					</span>
					<AttachmentUpload
						value={invoiceImage}
						onChange={setInvoiceImage}
						onRemove={() => setInvoiceImage("")}
						folder="linking-dreams/settlements/invoices"
						label="Upload receipt"
					/>
				</div>
			</div>
		</DeleteDialog>
	);
}
