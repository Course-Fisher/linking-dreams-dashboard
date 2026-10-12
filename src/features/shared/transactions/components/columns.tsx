import type { ColumnDef } from "@tanstack/react-table";
import { PencilIcon } from "lucide-react";
import { Badge } from "#/components/ui/badge";
import { Button } from "#/components/ui/button";
import {
	Tooltip,
	TooltipContent,
	TooltipTrigger,
} from "#/components/ui/tooltip";
import type { ITransaction } from "#/features/shared/transactions/types";
import { transactionStatusVariant } from "#/features/shared/transactions/utils";
import { formatDateTime } from "#/lib/date";
import { formatMoney } from "#/lib/format";

interface TransactionColumnActions {
	onEdit?: (transaction: ITransaction) => void;
}

export function getTransactionColumns(
	actions?: TransactionColumnActions,
): ColumnDef<ITransaction>[] {
	const columns: ColumnDef<ITransaction>[] = [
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
			id: "coupon",
			header: "Coupon",
			enableSorting: false,
			cell: ({ row }) => {
				const percent = Number(row.original.discountPercent ?? 0);
				if (!row.original.couponCode && percent <= 0) {
					return <span className="text-muted-foreground">-</span>;
				}
				return (
					<div className="flex flex-col">
						<span className="font-medium">
							{row.original.couponCode ?? "Discount"}
						</span>
						{percent > 0 && (
							<span className="text-muted-foreground text-xs">
								{percent}% off ({formatMoney(row.original.discountAmount)})
							</span>
						)}
					</div>
				);
			},
		},
		{
			id: "amount",
			accessorKey: "amount",
			header: () => <div className="justify-end">Amount</div>,
			enableSorting: false,
			cell: ({ row }) => (
				<div className="text-right">{formatMoney(row.original.amount)}</div>
			),
		},
		{
			id: "status",
			accessorKey: "status",
			header: "Status",
			enableSorting: false,
			cell: ({ row }) => (
				<>
					<Badge
						variant={transactionStatusVariant(row.original.status)}
						className="capitalize"
					>
						{row.original.status}
					</Badge>
					{row.original.paymentProofUrl &&
						row.original.status === "pending" && (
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
			header: "Requested",
			enableSorting: false,
			cell: ({ row }) => (
				<span className="text-sm text-muted-foreground">
					{formatDateTime(row.original.createdAt)}
				</span>
			),
		},
	];

	if (actions?.onEdit) {
		columns.push({
			id: "actions",
			header: () => <span className="sr-only">Actions</span>,
			cell: ({ row }) => (
				<div className="flex justify-end gap-1">
					<Tooltip>
						<TooltipTrigger asChild>
							<Button
								variant="ghost"
								size="icon-sm"
								aria-label={`Edit transaction #${row.original.id}`}
								onClick={(e) => {
									e.stopPropagation();
									actions.onEdit?.(row.original);
								}}
							>
								<PencilIcon className="size-4" />
							</Button>
						</TooltipTrigger>
						<TooltipContent>Edit transaction</TooltipContent>
					</Tooltip>
				</div>
			),
		});
	}

	return columns;
}
