import { useQuery } from "@tanstack/react-query";
import type { ColumnDef } from "@tanstack/react-table";
import { DateRangePicker } from "#/components/shared/date-range-picker";
import { EmptyState } from "#/components/shared/empty-state";
import { ListCard } from "#/components/shared/list-card";
import { LoadingState } from "#/components/shared/loading-state";
import { ServerDataTable } from "#/components/shared/table/server-data-table";
import { FinanceEmptyArt } from "#/features/admin/finance/components/finance-illustrations";
import { formatDate } from "#/lib/date";
import { getOfferResponsesOptions } from "../queries";
import type { IOfferResponse, IOfferResponsesParams } from "../types";

const columns: ColumnDef<IOfferResponse>[] = [
	{
		header: "Student",
		cell: ({ row }) => (
			<div className="flex flex-col">
				<span className="font-medium">
					{row.original.studentName ?? "Unknown student"}
				</span>
				<span className="text-muted-foreground text-xs">
					{[row.original.studentPhone, row.original.studentEmail]
						.filter(Boolean)
						.join(" · ")}
				</span>
			</div>
		),
	},
	{
		header: "Offer",
		cell: ({ row }) => (
			<div className="flex flex-col">
				<span>{row.original.moduleTitle}</span>
				<span className="text-muted-foreground text-xs">
					{row.original.courseTitle}
				</span>
			</div>
		),
	},
	{
		header: "Response",
		cell: ({ row }) =>
			row.original.choiceLabel ?? row.original.choiceId ?? "Accepted",
	},
	{
		header: "Date",
		cell: ({ row }) => formatDate(row.original.createdAt),
	},
];

interface OfferResponsesViewProps {
	filters: IOfferResponsesParams;
	onFiltersChange: (next: IOfferResponsesParams) => void;
	viewerRole?: "admin" | "instructor";
}

export function OfferResponsesView({
	filters,
	onFiltersChange,
	viewerRole = "admin",
}: OfferResponsesViewProps) {
	const page = filters.page ?? 1;
	const { data, isLoading, isFetching } = useQuery(
		getOfferResponsesOptions(viewerRole, {
			from: filters.from,
			to: filters.to,
			page,
		}),
	);

	const responses = data?.data ?? [];
	const hasRange = Boolean(filters.from || filters.to);

	return (
		<ListCard
			title="Offer responses"
			description={
				viewerRole === "admin"
					? "Every student who responded to an offer, across all courses."
					: "Every student who responded to an offer in your courses."
			}
			toolbar={
				<DateRangePicker
					from={filters.from}
					to={filters.to}
					onChange={(range) => onFiltersChange({ ...range, page: 1 })}
				/>
			}
		>
			{isLoading ? (
				<LoadingState art={<FinanceEmptyArt />} text="Loading responses…" />
			) : responses.length === 0 ? (
				<EmptyState
					art={<FinanceEmptyArt />}
					title={
						hasRange
							? "No offer responses in this date range."
							: "No student has responded to an offer yet."
					}
				/>
			) : (
				<ServerDataTable
					columns={columns}
					data={responses}
					page={page}
					hasMore={data?.hasMore ?? false}
					onPageChange={(next) => onFiltersChange({ ...filters, page: next })}
					isFetching={isFetching}
				/>
			)}
		</ListCard>
	);
}
