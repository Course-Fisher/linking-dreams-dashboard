import { useQuery } from "@tanstack/react-query";
import { EmptyState } from "#/components/shared/empty-state";
import { ListCard } from "#/components/shared/list-card";
import { LoadingState } from "#/components/shared/loading-state";
import { ServerDataTable } from "#/components/shared/table/server-data-table";
import { FinanceEmptyArt } from "#/features/admin/finance/components/finance-illustrations";
import {
	FinanceFilters,
	type FinanceFilterValue,
} from "../components/finance-filters";
import { ledgerColumns } from "../components/ledger-columns";
import { getLedgerOptions } from "../queries";

export interface LedgerFilters extends FinanceFilterValue {
	page?: number;
}

interface LedgerViewProps {
	filters: LedgerFilters;
	onFiltersChange: (next: LedgerFilters) => void;
}

export function LedgerView({ filters, onFiltersChange }: LedgerViewProps) {
	const page = filters.page ?? 1;
	const { data, isLoading, isFetching } = useQuery(
		getLedgerOptions({
			from: filters.from,
			to: filters.to,
			instructorId: filters.instructorId,
			page,
		}),
	);

	const accounts = data?.data ?? [];
	const hasFilters = Boolean(
		filters.from || filters.to || filters.instructorId,
	);

	return (
		<ListCard
			title="Ledger"
			description="Instructor balances, opening to closing, over the selected period."
			isLoading={isLoading}
			loading={
				<LoadingState art={<FinanceEmptyArt />} text="Loading ledger…" />
			}
		>
			<ServerDataTable
				columns={ledgerColumns}
				emptyMessage={
					hasFilters ? undefined : (
						<EmptyState
							art={<FinanceEmptyArt />}
							title={
								hasFilters
									? "No accounts match these filters."
									: "No instructor accounts yet."
							}
						/>
					)
				}
				data={accounts}
				page={page}
				hasMore={data?.hasMore ?? false}
				onPageChange={(next) => onFiltersChange({ ...filters, page: next })}
				isFetching={isFetching}
				toolbar={
					<FinanceFilters
						value={filters}
						onChange={(next) =>
							onFiltersChange({ ...filters, ...next, page: 1 })
						}
					/>
				}
			/>
		</ListCard>
	);
}
