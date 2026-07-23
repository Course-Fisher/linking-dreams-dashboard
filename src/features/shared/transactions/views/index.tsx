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
import { FinanceEmptyArt } from "#/features/admin/finance/components/finance-illustrations";
import { TransactionReviewDialog } from "#/features/shared/transactions/components/review-dialog";
import { getTransactionsOptions } from "#/features/shared/transactions/queries";
import type {
	ITransaction,
	ITransactionStatus,
} from "#/features/shared/transactions/types";
import { transactionStatusVariant } from "#/features/shared/transactions/utils";
import { formatDateTime } from "#/lib/date";
import { formatMoney } from "#/lib/format";

const STATUS_ITEMS = [
	{ value: "all", label: "All Status" },
	{ value: "pending", label: "Pending" },
	{ value: "completed", label: "Completed" },
	{ value: "failed", label: "Failed" },
	{ value: "refunded", label: "Refunded" },
];

export function TransactionsView() {
	const navigate = useNavigate();
	const { status } = useSearch({ strict: false }) as {
		status?: ITransactionStatus;
	};
	const [selected, setSelected] = useState<ITransaction | null>(null);

	const statusFilter = status ?? "all";

	const setStatusFilter = (value: string) => {
		navigate({
			to: "/admin/transactions",
			search: {
				status: value === "all" ? undefined : (value as ITransactionStatus),
			},
			replace: true,
		});
	};

	const { data, isLoading, isFetchingNextPage, hasNextPage, fetchNextPage } =
		useInfiniteQuery(getTransactionsOptions({ status }));

	const transactions = data?.pages.flatMap((page) => page.data) ?? [];

	return (
		<>
			<ListCard
				title="Transactions"
				description="Course purchases, including manual QR payments awaiting review"
				action={
					<SelectFilter
						value={statusFilter}
						onValueChange={setStatusFilter}
						placeholder="Filter by status"
						items={STATUS_ITEMS}
					/>
				}
				isLoading={isLoading}
				isEmpty={transactions.length === 0}
				loading={
					<LoadingState
						art={<FinanceEmptyArt />}
						text="Loading transactions…"
					/>
				}
				empty={
					<EmptyState
						art={<FinanceEmptyArt />}
						title="No transactions yet, they'll show up here once students check out."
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
							{transactions.map((transaction) => (
								<TableRow
									key={transaction.id}
									role="button"
									tabIndex={0}
									aria-label={`Review transaction for ${transaction.student.name}`}
									className="cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-inset"
									onClick={() => setSelected(transaction)}
									onKeyDown={(e) => {
										if (e.key === "Enter" || e.key === " ") {
											e.preventDefault();
											setSelected(transaction);
										}
									}}
								>
									<TableCell>
										<div className="flex flex-col">
											<span className="font-medium">
												{transaction.student.name}
											</span>
											<span className="text-xs text-muted-foreground">
												{transaction.student.email}
											</span>
										</div>
									</TableCell>
									<TableCell>{transaction.course.title}</TableCell>
									<TableCell className="text-right">
										{formatMoney(transaction.amount)}
									</TableCell>
									<TableCell>
										<Badge
											variant={transactionStatusVariant(transaction.status)}
											className="capitalize"
										>
											{transaction.status}
										</Badge>
										{transaction.paymentProofUrl &&
											transaction.status === "pending" && (
												<Badge variant="outline" className="ml-1.5">
													Proof submitted
												</Badge>
											)}
									</TableCell>
									<TableCell>{formatDateTime(transaction.createdAt)}</TableCell>
								</TableRow>
							))}
						</TableBody>
					</Table>
				</TableShell>
			</ListCard>

			{selected && (
				<TransactionReviewDialog
					key={selected.id}
					transaction={selected}
					isOpen={!!selected}
					onOpenChange={(open) => {
						if (!open) setSelected(null);
					}}
				/>
			)}
		</>
	);
}
