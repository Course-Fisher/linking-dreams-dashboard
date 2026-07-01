import { useInfiniteQuery } from "@tanstack/react-query";
import { useState } from "react";
import { featureGlyphs } from "#/components/shared/empty-state-art";
import { LoadingState } from "#/components/shared/loading-state";
import { SelectFilter } from "#/components/shared/select-filter";
import { Badge } from "#/components/ui/badge";
import { Button } from "#/components/ui/button";
import {
	Card,
	CardAction,
	CardContent,
	CardDescription,
	CardFooter,
	CardHeader,
	CardTitle,
} from "#/components/ui/card";
import { Spinner } from "#/components/ui/spinner";
import {
	Table,
	TableBody,
	TableCell,
	TableHead,
	TableHeader,
	TableRow,
} from "#/components/ui/table";
import { RefundReviewDialog } from "#/features/shared/refunds/components/review-dialog";
import { getRefundsOptions } from "#/features/shared/refunds/queries";
import type {
	IRefundRequest,
	IRefundStatus,
} from "#/features/shared/refunds/types";
import {
	formatDateTime,
	formatMoney,
	refundStatusVariant,
} from "#/features/shared/refunds/utils";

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
	const [statusFilter, setStatusFilter] = useState<string>("");
	const [selected, setSelected] = useState<IRefundRequest | null>(null);

	const status =
		statusFilter && statusFilter !== "all"
			? (statusFilter as IRefundStatus)
			: undefined;

	const { data, isLoading, isFetchingNextPage, hasNextPage, fetchNextPage } =
		useInfiniteQuery(getRefundsOptions(viewerRole, { status }));

	const refunds = data?.pages.flatMap((page) => page.data) ?? [];

	return (
		<>
			<div className="py-4">
				<Card>
					<CardHeader>
						<CardTitle>Refunds</CardTitle>
						<CardDescription>Student refund requests to review</CardDescription>
						<CardAction>
							<SelectFilter
								value={statusFilter}
								onValueChange={setStatusFilter}
								placeholder="Filter by status"
								items={STATUS_ITEMS}
							/>
						</CardAction>
					</CardHeader>
					<CardContent>
						{isLoading ? (
							<LoadingState
								className="min-h-[200px]"
								glyph={featureGlyphs.refund}
								label="Loading refunds"
							/>
						) : refunds.length === 0 ? (
							<div className="rounded-lg border border-dashed py-12 text-center text-muted-foreground">
								No refund requests found.
							</div>
						) : (
							<div className="overflow-x-auto rounded-md border">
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
												className="cursor-pointer"
												onClick={() => setSelected(refund)}
											>
												<TableCell>
													<div className="flex flex-col">
														<span className="font-medium">
															{refund.student.name}
														</span>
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
												<TableCell>
													{formatDateTime(refund.createdAt)}
												</TableCell>
											</TableRow>
										))}
									</TableBody>
								</Table>
							</div>
						)}
					</CardContent>

					{hasNextPage && (
						<CardFooter>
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
						</CardFooter>
					)}
				</Card>
			</div>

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
