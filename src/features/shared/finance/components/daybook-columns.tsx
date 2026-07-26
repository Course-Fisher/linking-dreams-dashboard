import type { ColumnDef } from "@tanstack/react-table";
import { Badge } from "#/components/ui/badge";
import {
	Tooltip,
	TooltipContent,
	TooltipTrigger,
} from "#/components/ui/tooltip";
import { DAYBOOK_ENTRY_TYPES } from "#/features/shared/finance/constants";
import type { IDaybookEntry } from "#/features/shared/finance/types";
import { formatDateTime } from "#/lib/date";
import { formatMoney } from "#/lib/format";

const dateColumn: ColumnDef<IDaybookEntry> = {
	id: "occurredAt",
	header: "Date",
	cell: ({ row }) => (
		<span className="whitespace-nowrap">
			{formatDateTime(row.original.occurredAt)}
		</span>
	),
};

const typeColumn: ColumnDef<IDaybookEntry> = {
	id: "type",
	header: "Type",
	cell: ({ row }) => {
		const meta = DAYBOOK_ENTRY_TYPES[row.original.type];
		const Icon = meta.icon;
		return (
			<Badge variant={meta.variant} className="gap-1">
				<Icon className="size-3" />
				{meta.label}
			</Badge>
		);
	},
};

const particularsColumn: ColumnDef<IDaybookEntry> = {
	id: "particulars",
	header: "Particulars",
	cell: ({ row }) => {
		const { courseTitle, moduleTitle, studentName, type, note, settlementId } =
			row.original;

		if (!courseTitle) {
			return (
				<div className="flex flex-col">
					<span className="text-muted-foreground">
						{type === "payout"
							? `Settlement #${settlementId ?? "-"} released`
							: "Manual adjustment"}
					</span>
					{note && (
						<span className="text-muted-foreground text-xs">{note}</span>
					)}
				</div>
			);
		}

		return (
			<div className="flex flex-col">
				<span className="font-medium">{courseTitle}</span>
				<span className="text-muted-foreground text-xs">
					{[moduleTitle, studentName].filter(Boolean).join(" · ") || "-"}
				</span>
			</div>
		);
	},
};

const instructorColumn: ColumnDef<IDaybookEntry> = {
	id: "instructorName",
	header: "Instructor",
	cell: ({ row }) => row.original.instructorName,
};

const grossColumn: ColumnDef<IDaybookEntry> = {
	id: "grossAmount",
	header: () => <div className="text-right">Gross</div>,
	cell: ({ row }) => {
		const { type, grossAmount, splitPercentage } = row.original;
		if (type === "payout" || type === "adjustment") {
			return <div className="text-right text-muted-foreground">-</div>;
		}
		return (
			<div className="flex flex-col items-end">
				<span className="tabular-nums">{formatMoney(grossAmount)}</span>
				<span className="text-muted-foreground text-xs">
					{Number(splitPercentage).toFixed(0)}% split
				</span>
			</div>
		);
	},
};

const amountColumn: ColumnDef<IDaybookEntry> = {
	id: "amount",
	header: () => <div className="text-right">Instructor share</div>,
	cell: ({ row }) => {
		const isCredit = row.original.direction === "credit";
		return (
			<div
				className={`text-right font-medium tabular-nums ${
					isCredit ? "text-success" : "text-destructive"
				}`}
			>
				{isCredit ? "+" : "−"}
				{formatMoney(row.original.amount)}
			</div>
		);
	},
};

const balanceColumn: ColumnDef<IDaybookEntry> = {
	id: "runningBalance",
	header: () => <div className="text-right">Balance</div>,
	cell: ({ row }) => {
		const balance = row.original.runningBalance;
		if (balance === null) {
			return <div className="text-right text-muted-foreground">-</div>;
		}
		return (
			<div className="text-right font-medium tabular-nums">
				{formatMoney(balance)}
			</div>
		);
	},
};

const statusColumn: ColumnDef<IDaybookEntry> = {
	id: "isSettled",
	header: "Status",
	cell: ({ row }) => {
		const { type, isSettled, settlementId } = row.original;
		if (type === "payout") {
			return <Badge variant="secondary">Released</Badge>;
		}
		if (!isSettled) {
			return <Badge variant="warning">Outstanding</Badge>;
		}
		return (
			<Tooltip>
				<TooltipTrigger asChild>
					<Badge variant="secondary">Settled</Badge>
				</TooltipTrigger>
				<TooltipContent>Paid out in settlement #{settlementId}</TooltipContent>
			</Tooltip>
		);
	},
};

export const daybookColumns: ColumnDef<IDaybookEntry>[] = [
	dateColumn,
	typeColumn,
	particularsColumn,
	instructorColumn,
	grossColumn,
	amountColumn,
	statusColumn,
];

export const statementColumns: ColumnDef<IDaybookEntry>[] = [
	dateColumn,
	typeColumn,
	particularsColumn,
	grossColumn,
	amountColumn,
	balanceColumn,
	statusColumn,
];
