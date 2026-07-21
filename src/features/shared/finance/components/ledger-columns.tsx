import type { ColumnDef } from "@tanstack/react-table";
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
		header: () => <div className="text-right">Opening</div>,
		cell: ({ row }) => (
			<div className="text-right tabular-nums text-muted-foreground">
				{formatMoney(row.original.openingBalance)}
			</div>
		),
	},
	{
		id: "credits",
		header: () => <div className="text-right">Earned</div>,
		cell: ({ row }) => (
			<div className="text-right tabular-nums">
				{formatMoney(row.original.credits)}
			</div>
		),
	},
	{
		id: "debits",
		header: () => <div className="text-right">Paid out</div>,
		cell: ({ row }) => (
			<div className="text-right tabular-nums">
				{formatMoney(row.original.debits)}
			</div>
		),
	},
	{
		id: "closingBalance",
		header: () => <div className="text-right">Closing</div>,
		cell: ({ row }) => (
			<div className="text-right font-medium tabular-nums">
				{formatMoney(row.original.closingBalance)}
			</div>
		),
	},
];
