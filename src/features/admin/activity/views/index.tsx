import { useQuery } from "@tanstack/react-query";
import type { SortingState } from "@tanstack/react-table";
import { useState } from "react";
import { EmptyState } from "#/components/shared/empty-state";
import { GenericEmptyArt } from "#/components/shared/empty-state-art";
import { ListCard } from "#/components/shared/list-card";
import { LoadingState } from "#/components/shared/loading-state";
import { SelectFilter } from "#/components/shared/select-filter";
import { ServerDataTable } from "#/components/shared/table/server-data-table";
import { Button } from "#/components/ui/button";
import {
	getActivityFiltersOptions,
	getActivityOptions,
} from "#/features/admin/activity/queries";
import type { IActivityLog } from "#/features/admin/activity/types";
import { activityColumns } from "../components/columns";
import { ActivityDetailDialog } from "../components/detail-dialog";

const ALL = "all";

function resourceLabel(resource: string): string {
	if (resource === "ac") return "Access control";
	return resource.charAt(0).toUpperCase() + resource.slice(1);
}

export function AdminActivityView() {
	const [actorId, setActorId] = useState(ALL);
	const [resource, setResource] = useState(ALL);
	const [excludeSelf, setExcludeSelf] = useState(true);
	const [page, setPage] = useState(1);
	const [sorting, setSorting] = useState<SortingState>([
		{ id: "createdAt", desc: true },
	]);
	const [selected, setSelected] = useState<IActivityLog | null>(null);

	const { data: filters } = useQuery(getActivityFiltersOptions());
	const sort = sorting[0];
	const { data, isLoading, isFetching } = useQuery(
		getActivityOptions({
			page,
			actorId: actorId === ALL ? undefined : actorId,
			resource: resource === ALL ? undefined : resource,
			excludeSelf: excludeSelf || undefined,
			sortBy: sort?.id as "createdAt" | "action" | "resource" | undefined,
			sortOrder: sort ? (sort.desc ? "desc" : "asc") : undefined,
		}),
	);

	const entries = data?.data ?? [];

	const actorItems = [
		{ value: ALL, label: "All members" },
		...(filters?.actors ?? []).map((actor) => ({
			value: actor.actorId ?? "",
			label: actor.actorName ?? actor.actorEmail ?? "Deleted user",
		})),
	];

	const resourceItems = [
		{ value: ALL, label: "All areas" },
		...(filters?.resources ?? []).map((item) => ({
			value: item,
			label: resourceLabel(item),
		})),
	];

	return (
		<>
			<ListCard
				title="Activity log"
				description="Every change made by members of this organization, newest first."
				action={
					<div className="flex flex-wrap items-center gap-2">
						<Button
							variant={excludeSelf ? "default" : "outline"}
							size="sm"
							onClick={() => {
								setExcludeSelf((v) => !v);
								setPage(1);
							}}
						>
							{excludeSelf ? "Others only" : "Everyone"}
						</Button>
						<SelectFilter
							value={actorId}
							onValueChange={(value) => {
								setActorId(value);
								setPage(1);
							}}
							placeholder="Member"
							items={actorItems}
						/>
						<SelectFilter
							value={resource}
							onValueChange={(value) => {
								setResource(value);
								setPage(1);
							}}
							placeholder="Area"
							items={resourceItems}
						/>
					</div>
				}
				isLoading={isLoading}
				isEmpty={entries.length === 0}
				loading={
					<LoadingState art={<GenericEmptyArt />} text="Loading activity…" />
				}
				empty={
					<EmptyState
						art={<GenericEmptyArt />}
						title="No activity recorded yet, actions by members will appear here as they happen."
					/>
				}
			>
				<ServerDataTable
					columns={activityColumns}
					data={entries}
					page={page}
					hasMore={data?.hasMore ?? false}
					onPageChange={setPage}
					isFetching={isFetching}
					sorting={sorting}
					onSortingChange={(updater) => {
						setSorting((prev) =>
							typeof updater === "function" ? updater(prev) : updater,
						);
						setPage(1);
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
