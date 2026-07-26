import { useQuery } from "@tanstack/react-query";
import { DownloadIcon } from "lucide-react";
import { useState } from "react";
import { EmptyState } from "#/components/shared/empty-state";
import { ListCard } from "#/components/shared/list-card";
import { LoadingState } from "#/components/shared/loading-state";
import { SelectFilter } from "#/components/shared/select-filter";
import { ServerDataTable } from "#/components/shared/table/server-data-table";
import { Button } from "#/components/ui/button";
import { Spinner } from "#/components/ui/spinner";
import { FinanceEmptyArt } from "#/features/admin/finance/components/finance-illustrations";
import {
	daybookColumns,
	statementColumns,
} from "../components/daybook-columns";
import { DaybookSummary } from "../components/daybook-summary";
import {
	FinanceFilters,
	type FinanceFilterValue,
} from "../components/finance-filters";
import { DAYBOOK_TYPE_ITEMS } from "../constants";
import { getDaybookOptions, getDaybookSummaryOptions } from "../queries";
import { downloadDaybookCsv } from "../services";
import type { IDaybookEntryType } from "../types";

export interface DaybookFilters extends FinanceFilterValue {
	type?: IDaybookEntryType;
	page?: number;
}

interface DaybookViewProps {
	filters: DaybookFilters;
	onFiltersChange: (next: DaybookFilters) => void;
	viewerRole?: "admin" | "instructor";
}

export function DaybookView({
	filters,
	onFiltersChange,
	viewerRole = "admin",
}: DaybookViewProps) {
	const isAdmin = viewerRole === "admin";
	const page = filters.page ?? 1;
	const [isExporting, setIsExporting] = useState(false);

	const params = {
		from: filters.from,
		to: filters.to,
		instructorId: isAdmin ? filters.instructorId : undefined,
		type: filters.type,
	};

	const { data, isLoading, isFetching } = useQuery(
		getDaybookOptions({ ...params, page }, viewerRole),
	);
	const { data: summary, isLoading: isSummaryLoading } = useQuery(
		getDaybookSummaryOptions(params, viewerRole),
	);

	const entries = data?.data ?? [];
	const hasFilters = Boolean(
		filters.from || filters.to || filters.instructorId || filters.type,
	);

	const applyFilters = (next: DaybookFilters) =>
		onFiltersChange({ ...next, page: 1 });

	const handleExport = async () => {
		setIsExporting(true);
		try {
			await downloadDaybookCsv(params, viewerRole);
		} finally {
			setIsExporting(false);
		}
	};

	return (
		<ListCard
			title={isAdmin ? "Daybook" : "Statement"}
			description={
				isAdmin
					? "Every sale, refund, payout and adjustment in date order."
					: "Every movement on your account, with your running balance."
			}
			action={
				<Button
					variant="outline"
					size="sm"
					onClick={handleExport}
					disabled={isExporting || entries.length === 0}
				>
					{isExporting ? <Spinner /> : <DownloadIcon />}
					Export CSV
				</Button>
			}
		>
			<div className="flex flex-col gap-4">
				<DaybookSummary
					summary={summary}
					isLoading={isSummaryLoading}
					viewerRole={viewerRole}
				/>

				{isLoading ? (
					<LoadingState art={<FinanceEmptyArt />} text="Loading entries…" />
				) : entries.length === 0 ? (
					<EmptyState
						art={<FinanceEmptyArt />}
						title={
							hasFilters
								? "No entries match these filters."
								: "No money has moved yet, sales, refunds and payouts will appear here."
						}
					/>
				) : (
					<ServerDataTable
						columns={isAdmin ? daybookColumns : statementColumns}
						data={entries}
						page={page}
						hasMore={data?.hasMore ?? false}
						onPageChange={(next) => onFiltersChange({ ...filters, page: next })}
						isFetching={isFetching}
						toolbar={
							<FinanceFilters
								value={filters}
								onChange={(next) => applyFilters({ ...filters, ...next })}
								showInstructorPicker={isAdmin}
							>
								<SelectFilter
									value={filters.type ?? "all"}
									onValueChange={(value) =>
										applyFilters({
											...filters,
											type:
												value === "all"
													? undefined
													: (value as IDaybookEntryType),
										})
									}
									placeholder="Entry type"
									items={DAYBOOK_TYPE_ITEMS}
									className="w-full sm:w-40"
								/>
							</FinanceFilters>
						}
					/>
				)}
			</div>
		</ListCard>
	);
}
