import { useQuery } from "@tanstack/react-query";
import { EmptyState } from "#/components/shared/empty-state";
import { ListCard } from "#/components/shared/list-card";
import { LoadingState } from "#/components/shared/loading-state";
import { SelectFilter } from "#/components/shared/select-filter";
import { ServerDataTable } from "#/components/shared/table/server-data-table";
import { FinanceEmptyArt } from "#/features/admin/finance/components/finance-illustrations";
import { daybookColumns } from "../components/daybook-columns";
import {
	FinanceFilters,
	type FinanceFilterValue,
} from "../components/finance-filters";
import { getDaybookOptions } from "../queries";
import type { IDaybookEntryType } from "../types";

const TYPE_ITEMS = [
	{ value: "all", label: "All entries" },
	{ value: "sale", label: "Sales" },
	{ value: "refund", label: "Refunds" },
	{ value: "payout", label: "Payouts" },
];

export interface DaybookFilters extends FinanceFilterValue {
	type?: IDaybookEntryType;
	page?: number;
}

interface DaybookViewProps {
	filters: DaybookFilters;
	onFiltersChange: (next: DaybookFilters) => void;
}

export function DaybookView({ filters, onFiltersChange }: DaybookViewProps) {
	const page = filters.page ?? 1;
	const { data, isLoading, isFetching } = useQuery(
		getDaybookOptions({
			from: filters.from,
			to: filters.to,
			instructorId: filters.instructorId,
			type: filters.type,
			page,
		}),
	);

	const entries = data?.data ?? [];
	const hasFilters = Boolean(
		filters.from || filters.to || filters.instructorId || filters.type,
	);

	const applyFilters = (next: DaybookFilters) =>
		onFiltersChange({ ...next, page: 1 });

	return (
		<ListCard
			title="Daybook"
			description="Every sale, refund and payout in date order."
			isLoading={isLoading}
			isEmpty={entries.length === 0}
			loading={
				<LoadingState art={<FinanceEmptyArt />} text="Loading daybook…" />
			}
			empty={
				<EmptyState
					art={<FinanceEmptyArt />}
					title={
						hasFilters
							? "No entries match these filters."
							: "No money has moved yet, sales, refunds and payouts will appear here."
					}
				/>
			}
		>
			<ServerDataTable
				columns={daybookColumns}
				data={entries}
				page={page}
				hasMore={data?.hasMore ?? false}
				onPageChange={(next) => onFiltersChange({ ...filters, page: next })}
				isFetching={isFetching}
				toolbar={
					<FinanceFilters
						value={filters}
						onChange={(next) => applyFilters({ ...filters, ...next })}
					>
						<SelectFilter
							value={filters.type ?? "all"}
							onValueChange={(value) =>
								applyFilters({
									...filters,
									type:
										value === "all" ? undefined : (value as IDaybookEntryType),
								})
							}
							placeholder="Entry type"
							items={TYPE_ITEMS}
							className="w-full sm:w-40"
						/>
					</FinanceFilters>
				}
			/>
		</ListCard>
	);
}
