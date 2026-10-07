import { useQuery } from "@tanstack/react-query";
import { useNavigate, useSearch } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { DateRangePicker } from "#/components/shared/date-range-picker";
import { EmptyState } from "#/components/shared/empty-state";
import { ListCard } from "#/components/shared/list-card";
import { LoadingState } from "#/components/shared/loading-state";
import { SelectFilter } from "#/components/shared/select-filter";
import { ServerDataTable } from "#/components/shared/table/server-data-table";
import { refundColumns } from "#/features/shared/refunds/components/columns";
import { RefundEmptyArt } from "#/features/shared/refunds/components/refund-illustrations";
import { RefundReviewDialog } from "#/features/shared/refunds/components/review-dialog";
import {
	getRefundOptions,
	getRefundsPageOptions,
} from "#/features/shared/refunds/queries";
import type {
	IRefundRequest,
	IRefundStatus,
} from "#/features/shared/refunds/types";

const STATUS_ITEMS = [
	{ value: "all", label: "All Status" },
	{ value: "pending", label: "Pending" },
	{ value: "approved", label: "Approved" },
	{ value: "rejected", label: "Rejected" },
];

export function RefundsView({
	viewerRole,
}: {
	viewerRole: "admin" | "instructor";
}) {
	const navigate = useNavigate();
	const { status, refundId } = useSearch({ strict: false }) as {
		status?: IRefundStatus;
		refundId?: string;
	};
	const [page, setPage] = useState(1);
	const [range, setRange] = useState<{ from?: string; to?: string }>({});
	const [selected, setSelected] = useState<IRefundRequest | null>(null);

	const { data: linkedRefund } = useQuery({
		...getRefundOptions(viewerRole, refundId ?? ""),
		enabled: !!refundId,
	});
	useEffect(() => {
		if (linkedRefund) setSelected(linkedRefund);
	}, [linkedRefund]);

	const statusFilter = status ?? "all";

	const setStatusFilter = (value: string) => {
		navigate({
			to: "/admin/refunds",
			search: {
				status: value === "all" ? undefined : (value as IRefundStatus),
			},
			replace: true,
		});
		setPage(1);
	};

	const { data, isLoading, isFetching } = useQuery(
		getRefundsPageOptions(viewerRole, { status, page, ...range }),
	);

	const refunds = data?.data ?? [];

	return (
		<>
			<ListCard
				title="Refunds"
				description="Student refund requests to review"
				isLoading={isLoading}
				loading={
					<LoadingState art={<RefundEmptyArt />} text="Loading refunds…" />
				}
				toolbar={
					<>
						<SelectFilter
							value={statusFilter}
							onValueChange={setStatusFilter}
							placeholder="Filter by status"
							items={STATUS_ITEMS}
						/>
						<DateRangePicker
							from={range.from}
							to={range.to}
							onChange={(next) => {
								setRange(next);
								setPage(1);
							}}
						/>
					</>
				}
			>
				<ServerDataTable
					columns={refundColumns}
					data={refunds}
					page={page}
					hasMore={data?.hasMore ?? false}
					onPageChange={setPage}
					isFetching={isFetching}
					onRowClick={setSelected}
					emptyMessage={
						<EmptyState
							art={<RefundEmptyArt />}
							title="No refund requests, they'll show up here once students submit one."
						/>
					}
				/>
			</ListCard>

			{selected && (
				<RefundReviewDialog
					key={selected.id}
					viewerRole={viewerRole}
					refund={selected}
					isOpen={!!selected}
					onOpenChange={(open) => {
						if (!open) {
							setSelected(null);
							if (refundId) {
								navigate({
									to: "/admin/refunds",
									search: { status, refundId: undefined },
									replace: true,
								});
							}
						}
					}}
				/>
			)}
		</>
	);
}
