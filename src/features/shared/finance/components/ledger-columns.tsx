import type { ColumnDef } from "@tanstack/react-table";
import { Badge } from "#/components/ui/badge";
import type { ILedgerAccount } from "#/features/shared/finance/types";
import { formatMoney } from "#/lib/format";

export const ledgerColumns: ColumnDef<ILedgerAccount>[] = [
	{
		id: "name",
		header: "Account",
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
		id: "openingBalance",
		header: () => <div className="text-right">Opening balance</div>,
		cell: ({ row }) => (
			<div className="text-right tabular-nums text-muted-foreground">
				{formatMoney(row.original.openingBalance)}
			</div>
		),
	},
	{
		id: "credits",
		header: () => <div className="text-right">Credit</div>,
		cell: ({ row }) => (
			<div className="text-right font-medium tabular-nums text-success">
				{Number(row.original.credits) > 0 && "+"}
				{formatMoney(row.original.credits)}
			</div>
		),
	},
	{
		id: "debits",
		header: () => <div className="text-right">Debit</div>,
		cell: ({ row }) => (
			<div className="text-right font-medium tabular-nums text-destructive">
				{Number(row.original.debits) > 0 && "−"}
				{formatMoney(row.original.debits)}
			</div>
		),
	},
	{
		id: "closingBalance",
		header: () => <div className="text-right">Closing balance</div>,
		cell: ({ row }) => {
			const due = Number(row.original.closingBalance) > 0;
			return (
				<div className="flex items-center justify-end gap-2">
					<span className="text-right font-bold tabular-nums">
						{formatMoney(row.original.closingBalance)}
					</span>
					<Badge variant={due ? "warning" : "secondary"}>
						{due ? "Due" : "Settled"}
					</Badge>
				</div>
			);
		},
	},
];
