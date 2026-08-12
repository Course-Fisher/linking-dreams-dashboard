import { useQuery } from "@tanstack/react-query";
import { useState } from "react";
import { AttachmentUpload } from "#/components/shared/attachment-upload";
import { DeleteDialog } from "#/components/shared/dialog/delete-dialog";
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

	const release = useReleasePayment({
		onSuccess: () => {
			setInvoiceImage("");
			onOpenChange(false);
		},
	});

	return (
		<DeleteDialog
			isOpen={isOpen}
			onOpenChange={onOpenChange}
			isPending={release.isPending}
			title={`Release payment to ${instructorName}?`}
			description="This records a settlement against their ledger and clears every outstanding entry. It cannot be undone."
			confirmLabel={
				preview?.canRelease ? "Release payment" : "Nothing to release"
			}
			confirmVariant="default"
			confirmDisabled={isLoading || !preview?.canRelease}
			onConfirm={() => release.mutate({ instructorId, invoiceImage })}
		>
			<div className="flex flex-col gap-4">
				<PayoutBreakdown preview={preview} isLoading={isLoading} />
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
