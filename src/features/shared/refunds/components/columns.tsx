import type { ColumnDef } from "@tanstack/react-table";
import { Badge } from "#/components/ui/badge";
import type { IRefundRequest } from "#/features/shared/refunds/types";
import { refundStatusVariant } from "#/features/shared/refunds/utils";
import { formatDateTime } from "#/lib/date";
import { formatMoney } from "#/lib/format";

export const refundColumns: ColumnDef<IRefundRequest>[] = [
	{
		id: "student",
		header: "Student",
		cell: ({ row }) => (
			<div className="flex flex-col">
				<span className="font-medium">{row.original.student.name}</span>
				<span className="text-xs text-muted-foreground">
					{row.original.student.email}
				</span>
			</div>
		),
	},
	{
		id: "course",
		header: "Course",
		cell: ({ row }) =>
			row.original.transaction.course?.title ??
			row.original.transaction.courseTitle ??
			"-",
	},
	{
		id: "amount",
		header: () => <div className="text-right">Amount</div>,
		cell: ({ row }) => (
			<div className="text-right">
				{formatMoney(row.original.transaction.amount)}
			</div>
		),
	},
	{
		id: "status",
		header: "Status",
		cell: ({ row }) => (
			<Badge
				variant={refundStatusVariant(row.original.status)}
				className="capitalize"
			>
				{row.original.status}
			</Badge>
		),
	},
	{
		id: "createdAt",
		header: "Requested",
		cell: ({ row }) => formatDateTime(row.original.createdAt),
	},
];
