import { Link } from "@tanstack/react-router";
import type { ColumnDef } from "@tanstack/react-table";
import { MoreHorizontalIcon } from "lucide-react";
import { useState } from "react";
import { Badge } from "#/components/ui/badge";
import { Button } from "#/components/ui/button";
import {
	DropdownMenu,
	DropdownMenuContent,
	DropdownMenuItem,
	DropdownMenuTrigger,
} from "#/components/ui/dropdown-menu";
import { AdjustmentDialog } from "#/features/shared/finance/components/adjustment-dialog";
import { ReleasePaymentDialog } from "#/features/shared/finance/components/release-payment-dialog";
import type { IInstructorBalance } from "#/features/shared/finance/types";
import { useHasPermission } from "#/features/shared/organization/use-permission";
import { formatMoney } from "#/lib/format";

function BalanceActionsCell({
	balance,
	onViewHistory,
}: {
	balance: IInstructorBalance;
	onViewHistory: (balance: IInstructorBalance) => void;
}) {
	const [releaseOpen, setReleaseOpen] = useState(false);
	const [adjustOpen, setAdjustOpen] = useState(false);
	const canUpdate = useHasPermission("finance", "update");

	return (
		<div className="flex justify-end gap-2">
			<Button size="sm" variant="ghost" asChild>
				<Link
					to="/admin/finance/earnings"
					search={{ instructorId: balance.instructorId }}
				>
					Transactions
				</Link>
			</Button>
			<Button size="sm" variant="ghost" asChild>
				<Link
					to="/admin/finance/balance-history"
					search={{ instructorId: balance.instructorId }}
				>
					Balance
				</Link>
			</Button>
			<Button size="sm" variant="ghost" onClick={() => onViewHistory(balance)}>
				History
			</Button>

			{canUpdate && (
				<>
					<Button
						size="sm"
						variant="outline"
						disabled={Number(balance.balanceDue) <= 0}
						onClick={() => setReleaseOpen(true)}
					>
						Release
					</Button>

					<DropdownMenu>
						<DropdownMenuTrigger asChild>
							<Button size="icon-sm" variant="ghost" aria-label="More actions">
								<MoreHorizontalIcon />
							</Button>
						</DropdownMenuTrigger>
						<DropdownMenuContent align="end">
							<DropdownMenuItem onSelect={() => setAdjustOpen(true)}>
								Book adjustment…
							</DropdownMenuItem>
						</DropdownMenuContent>
					</DropdownMenu>

					{releaseOpen && (
						<ReleasePaymentDialog
							instructorId={balance.instructorId}
							instructorName={balance.name}
							isOpen={releaseOpen}
							onOpenChange={setReleaseOpen}
						/>
					)}
					{adjustOpen && (
						<AdjustmentDialog
							instructorId={balance.instructorId}
							instructorName={balance.name}
							isOpen={adjustOpen}
							onOpenChange={setAdjustOpen}
						/>
					)}
				</>
			)}
		</div>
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
				<span className="text-muted-foreground text-xs">
					{row.original.email}
				</span>
			</div>
		),
	},
	{
		id: "grossSales",
		header: () => <div className="text-right">Total sales</div>,
		cell: ({ row }) => (
			<div className="flex flex-col items-end">
				<span className="tabular-nums">
					{formatMoney(row.original.grossSales ?? "0")}
				</span>
				<span className="text-muted-foreground text-xs">
					{row.original.salesCount ?? 0} transactions · platform{" "}
					{formatMoney(row.original.platformShare ?? "0")}
				</span>
			</div>
		),
	},
	{
		id: "netEarned",
		header: () => <div className="text-right">Teacher share</div>,
		cell: ({ row }) => {
			const refunded = Number(row.original.totalRefunded);
			return (
				<div className="flex flex-col items-end">
					<span className="tabular-nums">
						{formatMoney(row.original.netEarned)}
					</span>
					{refunded > 0 && (
						<span className="text-destructive text-xs">
							less {formatMoney(refunded)} refunded
						</span>
					)}
				</div>
			);
		},
	},
	{
		id: "totalSettled",
		header: () => <div className="text-right">Paid out</div>,
		cell: ({ row }) => (
			<div className="text-right tabular-nums">
				{formatMoney(row.original.totalSettled)}
			</div>
		),
	},
	{
		id: "balanceDue",
		header: () => <div className="text-right">Balance due</div>,
		cell: ({ row }) => {
			const due = Number(row.original.balanceDue);
			return (
				<div className="flex items-center justify-end gap-2">
					<span className="font-medium tabular-nums">
						{formatMoney(row.original.balanceDue)}
					</span>
					{due < 0 ? (
						<Badge variant="destructive">Overpaid</Badge>
					) : due > 0 ? (
						<Badge variant="warning">Due</Badge>
					) : (
						<Badge variant="secondary">Settled</Badge>
					)}
				</div>
			);
		},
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
				<BalanceActionsCell
					balance={row.original}
					onViewHistory={onViewHistory}
				/>
			),
		},
	];
}
