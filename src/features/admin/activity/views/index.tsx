import { useQuery } from "@tanstack/react-query";
import { useNavigate, useSearch } from "@tanstack/react-router";
import type { SortingState } from "@tanstack/react-table";
import { useState } from "react";
import { EmptyState } from "#/components/shared/empty-state";
import { GenericEmptyArt } from "#/components/shared/empty-state-art";
import { ListCard } from "#/components/shared/list-card";
import { LoadingState } from "#/components/shared/loading-state";
import { ServerDataTable } from "#/components/shared/table/server-data-table";
import { getActivityOptions } from "#/features/admin/activity/queries";
import type { IActivityLog } from "#/features/admin/activity/types";
import { ActivityFilters } from "../components/activity-filters";
import { activityColumns } from "../components/columns";
import { ActivityDetailDialog } from "../components/detail-dialog";

export function AdminActivityView() {
	const search = useSearch({ from: "/_protected/admin/activity/" });
	const navigate = useNavigate();

	const [sorting, setSorting] = useState<SortingState>([
		{ id: "createdAt", desc: true },
	]);
	const [selected, setSelected] = useState<IActivityLog | null>(null);

	const sort = sorting[0];
	const { data, isLoading, isFetching } = useQuery(
		getActivityOptions({
			page: search.page,
			actorId: search.actorId || undefined,
			resource: search.resource || undefined,
			action: search.action || undefined,
			from: search.from ? `${search.from}T00:00:00.000Z` : undefined,
			to: search.to ? `${search.to}T23:59:59.999Z` : undefined,
			excludeSelf: search.excludeSelf || undefined,
			securityOnly: search.securityOnly || undefined,
			sortBy: sort?.id as "createdAt" | "action" | "resource" | undefined,
			sortOrder: sort ? (sort.desc ? "desc" : "asc") : undefined,
		}),
	);

	const entries = data?.data ?? [];

	const hasFilters =
		!!search.actorId ||
		!!search.resource ||
		!!search.action ||
		!!search.from ||
		!!search.to ||
		search.securityOnly;

	return (
		<>
			<ListCard
				title="Activity log"
				description={
					data
						? `${data.total} recorded action${data.total === 1 ? "" : "s"}, newest first.`
						: "Every change made by members of this organization, newest first."
				}
				isLoading={isLoading}
				isEmpty={!!hasFilters && entries.length === 0}
				loading={
					<LoadingState art={<GenericEmptyArt />} text="Loading activity…" />
				}
				empty={
					<EmptyState
						art={<GenericEmptyArt />}
						title="No activity recorded yet, actions by members will appear here as they happen."
					/>
				}
				meta={<ActivityFilters />}
			>
				<ServerDataTable
					columns={activityColumns}
					data={entries}
					page={search.page}
					hasMore={data?.hasMore ?? false}
					onPageChange={(page) => {
						navigate({
							search: (prev) => ({ ...prev, page }),
							replace: true,
						});
					}}
					isFetching={isFetching}
					sorting={sorting}
					onSortingChange={(updater) => {
						setSorting((prev) =>
							typeof updater === "function" ? updater(prev) : updater,
						);
					}}
					onRowClick={setSelected}
				/>
			</ListCard>

			{selected && (
				<ActivityDetailDialog
					key={selected.id}
					entry={selected}
					isOpen={!!selected}
					onOpenChange={(open) => {
						if (!open) setSelected(null);
					}}
				/>
			)}
		</>
	);
}
