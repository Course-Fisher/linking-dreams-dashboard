import { useQuery } from "@tanstack/react-query";
import { useNavigate, useSearch } from "@tanstack/react-router";
import type { SortingState } from "@tanstack/react-table";
import { useEffect, useState } from "react";
import { Combobox } from "#/components/shared/combobox";
import { EmptyState } from "#/components/shared/empty-state";
import { InstructorCombobox } from "#/components/shared/instructor-combobox";
import { ListCard } from "#/components/shared/list-card";
import { LoadingState } from "#/components/shared/loading-state";
import { SelectFilter } from "#/components/shared/select-filter";
import { ServerDataTable } from "#/components/shared/table/server-data-table";
import { Input } from "#/components/ui/input";
import { getCategoriesOptions } from "#/features/shared/categories/queries";
import { useHasPermission } from "#/features/shared/organization/use-permission";
import { getTransactionColumns } from "#/features/shared/transactions/components/columns";
import { TransactionEditDialog } from "#/features/shared/transactions/components/edit-dialog";
import { TransactionReviewDialog } from "#/features/shared/transactions/components/review-dialog";
import { TransactionsEmptyArt } from "#/features/shared/transactions/components/transaction-illustrations";
import {
	getTransactionCourseOptions,
	getTransactionInstructorOptions,
	getTransactionOptions,
	getTransactionsOptions,
} from "#/features/shared/transactions/queries";
import type {
	ITransaction,
	ITransactionPurchaseType,
	ITransactionStatus,
	TransactionSortBy,
} from "#/features/shared/transactions/types";

const ALL = "all";

const STATUS_ITEMS = [
	{ value: ALL, label: "All Status" },
	{ value: "pending", label: "Pending" },
	{ value: "completed", label: "Completed" },
	{ value: "failed", label: "Failed" },
	{ value: "refunded", label: "Refunded" },
];

const PURCHASE_TYPE_ITEMS = [
	{ value: ALL, label: "All Types" },
	{ value: "full", label: "Full" },
	{ value: "partial", label: "Partial" },
];

const DEFAULT_SORTING: SortingState = [{ id: "createdAt", desc: true }];

export function TransactionsView() {
	const navigate = useNavigate();
	const { status, transactionId } = useSearch({ strict: false }) as {
		status?: ITransactionStatus;
		transactionId?: string;
	};
	const [courseId, setCourseId] = useState("");
	const [categoryId, setCategoryId] = useState("");
	const [instructorId, setInstructorId] = useState("");
	const [purchaseType, setPurchaseType] = useState(ALL);
	const [from, setFrom] = useState("");
	const [to, setTo] = useState("");
	const [page, setPage] = useState(1);
	const [sorting, setSorting] = useState<SortingState>(DEFAULT_SORTING);
	const [selected, setSelected] = useState<ITransaction | null>(null);
	const [editTransaction, setEditTransaction] = useState<ITransaction | null>(
		null,
	);

	const { data: linkedTransaction } = useQuery({
		...getTransactionOptions(transactionId ?? ""),
		enabled: !!transactionId,
	});
	useEffect(() => {
		if (linkedTransaction) setSelected(linkedTransaction);
	}, [linkedTransaction]);

	const statusFilter = status ?? ALL;

	const setStatusFilter = (value: string) => {
		navigate({
			to: "/admin/transactions",
			search: {
				status: value === ALL ? undefined : (value as ITransactionStatus),
			},
			replace: true,
		});
		setPage(1);
	};

	const { data: courseOptions = [], isLoading: courseOptionsLoading } =
		useQuery(getTransactionCourseOptions());
	const canSearchInstructors = useHasPermission("instructors", "read");
	const { data: instructorOptions = [], isLoading: instructorOptionsLoading } =
		useQuery({
			...getTransactionInstructorOptions(),
			enabled: !canSearchInstructors,
		});
	const { data: categories = [] } = useQuery(getCategoriesOptions());
	const categoryOptions = categories.map((category) => ({
		label: category.title,
		value: String(category.id),
	}));

	const sort = sorting[0];

	const { data, isLoading, isFetching } = useQuery(
		getTransactionsOptions({
			status,
			courseId: courseId || undefined,
			categoryId: categoryId || undefined,
			instructorId: instructorId || undefined,
			from: from || undefined,
			to: to || undefined,
			purchaseType:
				purchaseType === ALL
					? undefined
					: (purchaseType as ITransactionPurchaseType),
			sortBy: sort?.id as TransactionSortBy | undefined,
			sortOrder: sort ? (sort.desc ? "desc" : "asc") : undefined,
			page,
		}),
	);

	const transactions = data?.data ?? [];

	const resetPage = () => setPage(1);

	return (
		<>
			<ListCard
				title="Transactions"
				description="Course purchases, including manual QR payments awaiting review"
				isLoading={isLoading}
				loading={
					<LoadingState
						art={<TransactionsEmptyArt />}
						text="Loading transactions…"
					/>
				}
				toolbar={
					<>
						<Combobox
							items={courseOptions}
							value={courseId}
							onSelect={(value) => {
								setCourseId(value);
								resetPage();
							}}
							placeholder="Filter by course"
							emptyText="No courses found"
							isLoading={courseOptionsLoading}
							className="w-full sm:w-48"
						/>
						<Combobox
							items={categoryOptions}
							value={categoryId}
							onSelect={(value) => {
								setCategoryId(value);
								resetPage();
							}}
							placeholder="Filter by category"
							emptyText="No categories found"
							className="w-full sm:w-48"
						/>
						{canSearchInstructors ? (
							<InstructorCombobox
								value={instructorId}
								onChange={(value) => {
									setInstructorId(value);
									resetPage();
								}}
								placeholder="Filter by instructor"
								className="w-full sm:w-48"
							/>
						) : (
							<Combobox
								items={instructorOptions}
								value={instructorId}
								onSelect={(value) => {
									setInstructorId(value);
									resetPage();
								}}
								placeholder="Filter by instructor"
								emptyText="No instructors found"
								isLoading={instructorOptionsLoading}
								className="w-full sm:w-48"
							/>
						)}
						<Input
							type="date"
							aria-label="From date"
							value={from}
							max={to || undefined}
							onChange={(e) => {
								setFrom(e.target.value);
								resetPage();
							}}
							className="w-full sm:w-40"
						/>
						<Input
							type="date"
							aria-label="To date"
							value={to}
							min={from || undefined}
							onChange={(e) => {
								setTo(e.target.value);
								resetPage();
							}}
							className="w-full sm:w-40"
						/>
						<SelectFilter
							value={purchaseType}
							onValueChange={(value) => {
								setPurchaseType(value);
								resetPage();
							}}
							placeholder="Filter by type"
							className="w-full sm:w-36"
							items={PURCHASE_TYPE_ITEMS}
						/>
						<SelectFilter
							value={statusFilter}
							onValueChange={setStatusFilter}
							placeholder="Filter by status"
							className="w-full sm:w-40"
							items={STATUS_ITEMS}
						/>
					</>
				}
			>
				<ServerDataTable
					columns={getTransactionColumns({ onEdit: setEditTransaction })}
					data={transactions}
					page={page}
					hasMore={data?.hasMore ?? false}
					onPageChange={setPage}
					isFetching={isFetching}
					sorting={sorting}
					onSortingChange={(updater) => {
						setSorting((prev) =>
							typeof updater === "function" ? updater(prev) : updater,
						);
						resetPage();
					}}
					onRowClick={setSelected}
					emptyMessage={
						<EmptyState
							art={<TransactionsEmptyArt />}
							title="No transactions yet, they'll show up here once students check out."
						/>
					}
				/>
			</ListCard>

			{selected && (
				<TransactionReviewDialog
					key={selected.id}
					transaction={selected}
					isOpen={!!selected}
					onOpenChange={(open) => {
						if (!open) {
							setSelected(null);
							if (transactionId) {
								navigate({
									to: "/admin/transactions",
									search: { status, transactionId: undefined },
									replace: true,
								});
							}
						}
					}}
				/>
			)}

			{editTransaction && (
				<TransactionEditDialog
					key={editTransaction.id}
					transaction={editTransaction}
					isOpen={!!editTransaction}
					onOpenChange={(open) => {
						if (!open) setEditTransaction(null);
					}}
				/>
			)}
		</>
	);
}
