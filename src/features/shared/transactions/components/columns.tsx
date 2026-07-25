import type { ColumnDef } from "@tanstack/react-table";
import { DataTableColumnHeader } from "#/components/shared/table/column-header";
import { Badge } from "#/components/ui/badge";
import type { ITransaction } from "#/features/shared/transactions/types";
import { transactionStatusVariant } from "#/features/shared/transactions/utils";
import { formatDateTime } from "#/lib/date";
import { formatMoney } from "#/lib/format";

export const transactionColumns: ColumnDef<ITransaction>[] = [
	{
		id: "student",
		header: "Student",
		enableSorting: false,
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
		enableSorting: false,
		cell: ({ row }) => row.original.course.title,
	},
	{
		id: "purchaseType",
		header: "Type",
		enableSorting: false,
		cell: ({ row }) =>
			row.original.purchaseType ? (
				<Badge variant="outline" className="capitalize">
					{row.original.purchaseType}
				</Badge>
			) : (
				<span className="text-muted-foreground">-</span>
			),
	},
	{
		id: "amount",
		accessorKey: "amount",
		header: ({ column }) => (
			<DataTableColumnHeader
				column={column}
				title="Amount"
				className="justify-end"
			/>
		),
		cell: ({ row }) => (
			<div className="text-right">{formatMoney(row.original.amount)}</div>
		),
	},
	{
		id: "status",
		accessorKey: "status",
		header: ({ column }) => (
			<DataTableColumnHeader column={column} title="Status" />
		),
		cell: ({ row }) => (
			<>
				<Badge
					variant={transactionStatusVariant(row.original.status)}
					className="capitalize"
				>
					{row.original.status}
				</Badge>
				{row.original.paymentProofUrl && row.original.status === "pending" && (
					<Badge variant="outline" className="ml-1.5">
						Proof submitted
					</Badge>
				)}
			</>
		),
	},
	{
		id: "createdAt",
		accessorKey: "createdAt",
		header: ({ column }) => (
			<DataTableColumnHeader column={column} title="Requested" />
		),
		cell: ({ row }) => (
			<span className="text-sm text-muted-foreground">
				{formatDateTime(row.original.createdAt)}
			</span>
		),
	},
];
