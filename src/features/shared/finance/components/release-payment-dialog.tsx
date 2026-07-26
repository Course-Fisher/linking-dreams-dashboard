import { useQuery } from "@tanstack/react-query";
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

	const release = useReleasePayment({
		onSuccess: () => onOpenChange(false),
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
			onConfirm={() => release.mutate(instructorId)}
		>
			<PayoutBreakdown preview={preview} isLoading={isLoading} />
		</DeleteDialog>
	);
}
