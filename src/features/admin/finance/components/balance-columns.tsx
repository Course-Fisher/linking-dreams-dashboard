import type { ColumnDef } from "@tanstack/react-table";
import { useState } from "react";
import { DeleteDialog } from "#/components/shared/dialog/delete-dialog";
import { Button } from "#/components/ui/button";
import { useReleasePayment } from "#/features/shared/finance/mutations";
import type { IInstructorBalance } from "#/features/shared/finance/types";
import { useHasPermission } from "#/features/shared/organization/use-permission";
import { formatMoney } from "#/lib/format";

function ReleasePaymentCell({ balance }: { balance: IInstructorBalance }) {
	const [isOpen, setIsOpen] = useState(false);
	const releasePayment = useReleasePayment({
		onSuccess: () => setIsOpen(false),
	});
	const canUpdate = useHasPermission("finance", "update");
	const canRelease = canUpdate && Number(balance.balanceDue) > 0;

	if (!canUpdate) return null;

	return (
		<>
			<Button
				size="sm"
				variant="outline"
				disabled={!canRelease}
				onClick={() => setIsOpen(true)}
			>
				Release Payment
			</Button>
			{isOpen && (
				<DeleteDialog
					isOpen={isOpen}
					onOpenChange={setIsOpen}
					isPending={releasePayment.isPending}
					title="Release payment?"
					description={`This releases the full balance due (${formatMoney(
						balance.balanceDue,
					)}) to ${balance.name}. This cannot be undone.`}
					confirmLabel="Release"
					confirmVariant="default"
					onConfirm={() => releasePayment.mutate(balance.instructorId)}
				/>
			)}
		</>
	);
}

export const balanceColumns: ColumnDef<IInstructorBalance>[] = [
	{
		id: "name",
		accessorFn: (balance) => balance.name,
		header: "Instructor",
		cell: ({ row }) => (
			<div className="flex flex-col">
				<span className="font-medium">{row.original.name}</span>
				<span className="text-xs text-muted-foreground">
					{row.original.email}
				</span>
			</div>
		),
	},
	{
		id: "totalEarned",
		header: "Earned",
		cell: ({ row }) => formatMoney(row.original.totalEarned),
	},
	{
		id: "totalSettled",
		header: "Settled",
		cell: ({ row }) => formatMoney(row.original.totalSettled),
	},
	{
		id: "balanceDue",
		header: "Balance Due",
		cell: ({ row }) => (
			<span className="font-medium">
				{formatMoney(row.original.balanceDue)}
			</span>
		),
	},
];

export function getFinanceColumns(
	onViewHistory: (balance: IInstructorBalance) => void,
): ColumnDef<IInstructorBalance>[] {
	return [
		...balanceColumns,
		{
			id: "actions",
			header: () => <span className="sr-only">Actions</span>,
			cell: ({ row }) => (
				<div className="flex justify-end gap-2">
					<Button
						size="sm"
						variant="ghost"
						onClick={() => onViewHistory(row.original)}
					>
						History
					</Button>
					<ReleasePaymentCell balance={row.original} />
				</div>
			),
		},
	];
}
