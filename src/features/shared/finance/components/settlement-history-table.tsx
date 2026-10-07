import { useQuery } from "@tanstack/react-query";
import type { ColumnDef } from "@tanstack/react-table";
import { ImageIcon } from "lucide-react";
import { useState } from "react";
import { DateRangePicker } from "#/components/shared/date-range-picker";
import { EmptyState } from "#/components/shared/empty-state";
import { LoadingState } from "#/components/shared/loading-state";
import { ServerDataTable } from "#/components/shared/table/server-data-table";
import {
	Tooltip,
	TooltipContent,
	TooltipTrigger,
} from "#/components/ui/tooltip";
import { FinanceEmptyArt } from "#/features/admin/finance/components/finance-illustrations";
import { SettlementDetailDialog } from "#/features/shared/finance/components/settlement-detail-dialog";
import { getSettlementsOptions } from "#/features/shared/finance/queries";
import type { ISettlement } from "#/features/shared/finance/types";
import { formatDateTime } from "#/lib/date";
import { formatMoney } from "#/lib/format";

const columns: ColumnDef<ISettlement>[] = [
	{
		id: "id",
		header: "Settlement",
		cell: ({ row }) => (
			<span className="flex items-center gap-1.5 font-medium">
				#{row.original.id}
				{row.original.invoiceImage && (
					<Tooltip>
						<TooltipTrigger asChild>
							<ImageIcon className="size-3.5 text-muted-foreground" />
						</TooltipTrigger>
						<TooltipContent>Has a receipt/invoice attached</TooltipContent>
					</Tooltip>
				)}
			</span>
		),
	},
	{
		id: "covered",
		header: "Covered",
		cell: ({ row }) => {
			const clawback = Number(row.original.clawback);
			return (
				<div className="flex flex-col">
					<span>
						{row.original.saleCount}{" "}
						{row.original.saleCount === 1 ? "sale" : "sales"} ·{" "}
						{formatMoney(row.original.sales)}
					</span>
					{clawback > 0 && (
						<span className="text-destructive text-xs">
							less {formatMoney(row.original.clawback)} refunded
						</span>
					)}
				</div>
			);
		},
	},
	{
		id: "amount",
		header: () => <div className="text-right">Paid</div>,
		cell: ({ row }) => (
			<div className="text-right font-medium tabular-nums">
				{formatMoney(row.original.amount)}
			</div>
		),
	},
	{
		id: "releasedBy",
		header: "Released by",
		cell: ({ row }) => <span>{row.original.releasedBy?.name ?? "-"}</span>,
	},
	{
		id: "createdAt",
		header: "Date",
		cell: ({ row }) => (
			<span className="whitespace-nowrap">
				{formatDateTime(row.original.createdAt)}
			</span>
		),
	},
];

export function SettlementHistoryTable({
	viewerRole,
	instructorId,
}: {
	viewerRole: "admin" | "instructor";
	instructorId?: string;
}) {
	const [page, setPage] = useState(1);
	const [range, setRange] = useState<{ from?: string; to?: string }>({});
	const [selected, setSelected] = useState<ISettlement | null>(null);
	const { data, isLoading, isFetching } = useQuery(
		getSettlementsOptions(viewerRole, instructorId, page, range),
	);
	const settlements = data?.data ?? [];
	const hasRange = Boolean(range.from || range.to);

	const rangePicker = (
		<DateRangePicker
			from={range.from}
			to={range.to}
			onChange={(next) => {
				setRange(next);
				setPage(1);
			}}
		/>
	);

	if (isLoading) {
		return (
			<LoadingState art={<FinanceEmptyArt />} text="Loading settlements…" />
		);
	}

	if (settlements.length === 0) {
		return (
			<div className="flex flex-col gap-3">
				{hasRange && rangePicker}
				<EmptyState
					art={<FinanceEmptyArt />}
					title={
						hasRange
							? "No settlements in this date range."
							: "No settlements yet, released ones will show up here."
					}
				/>
			</div>
		);
	}

	return (
		<>
			<div className="mb-3">{rangePicker}</div>
			<ServerDataTable
				columns={columns}
				data={settlements}
				page={page}
				hasMore={data?.hasMore ?? false}
				onPageChange={setPage}
				isFetching={isFetching}
				onRowClick={setSelected}
			/>
			{selected && (
				<SettlementDetailDialog
					key={selected.id}
					settlement={selected}
					viewerRole={viewerRole}
					isOpen={!!selected}
					onOpenChange={(open) => !open && setSelected(null)}
				/>
			)}
		</>
	);
}
