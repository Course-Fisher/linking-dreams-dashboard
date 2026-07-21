import type { ColumnDef } from "@tanstack/react-table";
import { Badge } from "#/components/ui/badge";
import type {
	IDaybookEntry,
	IDaybookEntryType,
} from "#/features/shared/finance/types";
import { formatDateTime } from "#/lib/date";
import { formatMoney } from "#/lib/format";

const TYPE_LABELS: Record<IDaybookEntryType, string> = {
	sale: "Sale",
	refund: "Refund",
	payout: "Payout",
};

const TYPE_VARIANTS: Record<
	IDaybookEntryType,
	"default" | "secondary" | "destructive"
> = {
	sale: "default",
	refund: "destructive",
	payout: "secondary",
};

export const daybookColumns: ColumnDef<IDaybookEntry>[] = [
	{
		id: "occurredAt",
		header: "Date",
		cell: ({ row }) => (
			<span className="whitespace-nowrap">
				{formatDateTime(row.original.occurredAt)}
			</span>
		),
	},
	{
		id: "type",
		header: "Type",
		cell: ({ row }) => (
			<Badge variant={TYPE_VARIANTS[row.original.type]}>
				{TYPE_LABELS[row.original.type]}
			</Badge>
		),
	},
	{
		id: "particulars",
		header: "Particulars",
		cell: ({ row }) => {
			const { courseTitle, studentName, type } = row.original;
			if (!courseTitle) {
				return (
					<span className="text-muted-foreground">
						{type === "payout" ? "Settlement released" : "-"}
					</span>
				);
			}
			return (
				<div className="flex flex-col">
					<span className="font-medium">{courseTitle}</span>
					{studentName && (
						<span className="text-xs text-muted-foreground">{studentName}</span>
					)}
				</div>
			);
		},
	},
	{
		id: "instructorName",
		header: "Instructor",
		cell: ({ row }) => row.original.instructorName,
	},
	{
		id: "grossAmount",
		header: () => <div className="text-right">Gross</div>,
		cell: ({ row }) => (
			<div className="text-right tabular-nums">
				{formatMoney(row.original.grossAmount)}
			</div>
		),
	},
	{
		id: "instructorAmount",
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
					{formatMoney(row.original.instructorAmount)}
				</div>
			);
		},
	},
];
