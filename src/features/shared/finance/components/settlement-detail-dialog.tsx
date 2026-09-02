import { useQuery } from "@tanstack/react-query";
import { useState } from "react";
import { ViewDialog } from "#/components/shared/dialog/view-dialog";
import { EmptyState } from "#/components/shared/empty-state";
import { LoadingState } from "#/components/shared/loading-state";
import { ServerDataTable } from "#/components/shared/table/server-data-table";
import { FinanceEmptyArt } from "#/features/admin/finance/components/finance-illustrations";
import {
	daybookColumns,
	statementColumns,
} from "#/features/shared/finance/components/daybook-columns";
import { getSettlementEntriesOptions } from "#/features/shared/finance/queries";
import type { ISettlement } from "#/features/shared/finance/types";
import { formatDateTime } from "#/lib/date";
import { formatMoney } from "#/lib/format";

export function SettlementDetailDialog({
	settlement,
	viewerRole,
	isOpen,
	onOpenChange,
}: {
	settlement: ISettlement;
	viewerRole: "admin" | "instructor";
	isOpen: boolean;
	onOpenChange: (open: boolean) => void;
}) {
	const [page, setPage] = useState(1);
	const { data, isLoading, isFetching } = useQuery({
		...getSettlementEntriesOptions(
			viewerRole,
			settlement.id,
			settlement.instructorId,
			page,
		),
		enabled: isOpen,
	});
	const entries = data?.data ?? [];

	return (
		<ViewDialog
			title={`Settlement #${settlement.id}`}
			description={`${formatMoney(settlement.amount)} released ${formatDateTime(
				settlement.createdAt,
			)}${settlement.releasedBy ? ` by ${settlement.releasedBy.name}` : ""}`}
			open={isOpen}
			onOpenChange={onOpenChange}
		>
			<div className="flex flex-col gap-4">
				{settlement.invoiceImage && (
					<a
						href={settlement.invoiceImage}
						target="_blank"
						rel="noopener noreferrer"
						className="flex flex-col gap-1.5"
					>
						<span className="text-xs text-muted-foreground">
							Receipt / invoice
						</span>
						<img
							src={settlement.invoiceImage}
							alt=""
							className="h-40 w-full rounded-lg border object-cover transition-opacity hover:opacity-90"
						/>
					</a>
				)}

				{isLoading ? (
					<LoadingState art={<FinanceEmptyArt />} text="Loading lines…" />
				) : entries.length === 0 ? (
					<EmptyState
						art={<FinanceEmptyArt />}
						title="No ledger lines found for this settlement."
					/>
				) : (
					<ServerDataTable
						columns={viewerRole === "admin" ? daybookColumns : statementColumns}
						data={entries}
						page={page}
						hasMore={data?.hasMore ?? false}
						onPageChange={setPage}
						isFetching={isFetching}
					/>
				)}
			</div>
		</ViewDialog>
	);
}
