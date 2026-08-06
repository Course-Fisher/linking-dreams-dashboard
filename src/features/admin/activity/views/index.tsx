import { useQuery } from "@tanstack/react-query";
import type { SortingState } from "@tanstack/react-table";
import { useState } from "react";
import { DateRangePicker } from "#/components/shared/date-range-picker";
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

function actionLabel(action: string): string {
	const spaced = action.replace(/_/g, " ");
	return spaced.charAt(0).toUpperCase() + spaced.slice(1);
}

export function AdminActivityView() {
	const [actorId, setActorId] = useState(ALL);
	const [resource, setResource] = useState(ALL);
	const [action, setAction] = useState(ALL);
	const [range, setRange] = useState<{ from?: string; to?: string }>({});
	const [excludeSelf, setExcludeSelf] = useState(true);
	const [securityOnly, setSecurityOnly] = useState(false);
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
			action: action === ALL ? undefined : action,
			from: range.from ? `${range.from}T00:00:00.000Z` : undefined,
			to: range.to ? `${range.to}T23:59:59.999Z` : undefined,
			excludeSelf: excludeSelf || undefined,
			securityOnly: securityOnly || undefined,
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

	const actionItems = [
		{ value: ALL, label: "All actions" },
		...(filters?.actions ?? []).map((item) => ({
			value: item,
			label: actionLabel(item),
		})),
	];

	const filtered =
		<T,>(set: (value: T) => void) =>
		(value: T) => {
			set(value);
			setPage(1);
		};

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
					toolbar={
						<>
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
							<Button
								variant={securityOnly ? "destructive" : "outline"}
								size="sm"
								onClick={() => {
									setSecurityOnly((v) => !v);
									setPage(1);
								}}
							>
								Security
							</Button>
							<SelectFilter
								value={actorId}
								onValueChange={filtered(setActorId)}
								placeholder="Member"
								items={actorItems}
							/>
							<SelectFilter
								value={resource}
								onValueChange={filtered(setResource)}
								placeholder="Area"
								items={resourceItems}
							/>
							<SelectFilter
								value={action}
								onValueChange={filtered(setAction)}
								placeholder="Action"
								items={actionItems}
							/>
							<DateRangePicker
								from={range.from}
								to={range.to}
								onChange={filtered(setRange)}
							/>
						</>
					}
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
