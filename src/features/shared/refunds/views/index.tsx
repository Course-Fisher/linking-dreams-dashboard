import { useInfiniteQuery } from "@tanstack/react-query";
import { useNavigate, useSearch } from "@tanstack/react-router";
import { useState } from "react";
import { EmptyState } from "#/components/shared/empty-state";
import { ListCard } from "#/components/shared/list-card";
import { LoadingState } from "#/components/shared/loading-state";
import { SelectFilter } from "#/components/shared/select-filter";
import { TableShell } from "#/components/shared/table/table-shell";
import { Badge } from "#/components/ui/badge";
import { Button } from "#/components/ui/button";
import { Spinner } from "#/components/ui/spinner";
import {
	Table,
	TableBody,
	TableCell,
	TableHead,
	TableHeader,
	TableRow,
} from "#/components/ui/table";
import { RefundEmptyArt } from "#/features/shared/refunds/components/refund-illustrations";
import { RefundReviewDialog } from "#/features/shared/refunds/components/review-dialog";
import { getRefundsOptions } from "#/features/shared/refunds/queries";
import type {
	IRefundRequest,
	IRefundStatus,
} from "#/features/shared/refunds/types";
import { refundStatusVariant } from "#/features/shared/refunds/utils";
import { formatDateTime } from "#/lib/date";
import { formatMoney } from "#/lib/format";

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
	const { status } = useSearch({ strict: false }) as { status?: IRefundStatus };
	const [selected, setSelected] = useState<IRefundRequest | null>(null);

	const statusFilter = status ?? "all";

	const setStatusFilter = (value: string) => {
		navigate({
			to: "/admin/refunds",
			search: {
				status: value === "all" ? undefined : (value as IRefundStatus),
			},
			replace: true,
		});
	};

	const { data, isLoading, isFetchingNextPage, hasNextPage, fetchNextPage } =
		useInfiniteQuery(getRefundsOptions(viewerRole, { status }));

	const refunds = data?.pages.flatMap((page) => page.data) ?? [];

	return (
		<>
			<ListCard
				title="Refunds"
				description="Student refund requests to review"
				action={
					<SelectFilter
						value={statusFilter}
						onValueChange={setStatusFilter}
						placeholder="Filter by status"
						items={STATUS_ITEMS}
					/>
				}
				isLoading={isLoading}
				isEmpty={refunds.length === 0}
				loading={
					<LoadingState art={<RefundEmptyArt />} text="Loading refunds…" />
				}
				empty={
					<EmptyState
						art={<RefundEmptyArt />}
						title="No refund requests, they'll show up here once students submit one."
					/>
				}
				footer={
					hasNextPage && (
						<div className="flex w-full justify-center">
							<Button
								variant="outline"
								onClick={() => fetchNextPage()}
								disabled={isFetchingNextPage}
							>
								{isFetchingNextPage ? <Spinner className="mr-2" /> : null}
								Load More
							</Button>
						</div>
					)
				}
			>
				<TableShell>
					<Table>
						<TableHeader>
							<TableRow>
								<TableHead>Student</TableHead>
								<TableHead>Course</TableHead>
								<TableHead className="text-right">Amount</TableHead>
								<TableHead>Status</TableHead>
								<TableHead>Requested</TableHead>
							</TableRow>
						</TableHeader>
						<TableBody>
							{refunds.map((refund) => (
								<TableRow
									key={refund.id}
									role="button"
									tabIndex={0}
									aria-label={`Review refund for ${refund.student.name}`}
									className="cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-inset"
									onClick={() => setSelected(refund)}
									onKeyDown={(e) => {
										if (e.key === "Enter" || e.key === " ") {
											e.preventDefault();
											setSelected(refund);
										}
									}}
								>
									<TableCell>
										<div className="flex flex-col">
											<span className="font-medium">{refund.student.name}</span>
											<span className="text-xs text-muted-foreground">
												{refund.student.email}
											</span>
										</div>
									</TableCell>
									<TableCell>
										{refund.transaction.course?.title ??
											refund.transaction.courseTitle ??
											"-"}
									</TableCell>
									<TableCell className="text-right">
										{formatMoney(refund.transaction.amount)}
									</TableCell>
									<TableCell>
										<Badge
											variant={refundStatusVariant(refund.status)}
											className="capitalize"
										>
											{refund.status}
										</Badge>
									</TableCell>
									<TableCell>{formatDateTime(refund.createdAt)}</TableCell>
								</TableRow>
							))}
						</TableBody>
					</Table>
				</TableShell>
			</ListCard>

			{selected && (
				<RefundReviewDialog
					key={selected.id}
					viewerRole={viewerRole}
					refund={selected}
					isOpen={!!selected}
					onOpenChange={(open) => {
						if (!open) setSelected(null);
					}}
				/>
			)}
		</>
	);
}
