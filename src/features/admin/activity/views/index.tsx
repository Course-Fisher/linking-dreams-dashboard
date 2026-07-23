import { useQuery } from "@tanstack/react-query";
import { useState } from "react";
import { EmptyState } from "#/components/shared/empty-state";
import { ListCard } from "#/components/shared/list-card";
import { LoadingState } from "#/components/shared/loading-state";
import { SelectFilter } from "#/components/shared/select-filter";
import { TableShell } from "#/components/shared/table/table-shell";
import { Badge } from "#/components/ui/badge";
import { Button } from "#/components/ui/button";
import {
	Table,
	TableBody,
	TableCell,
	TableHead,
	TableHeader,
	TableRow,
} from "#/components/ui/table";
import { ACTION_VARIANT } from "#/features/admin/activity/constants";
import {
	getActivityFiltersOptions,
	getActivityOptions,
} from "#/features/admin/activity/queries";
import type { IActivityLog } from "#/features/admin/activity/types";
import { formatDateTime } from "#/lib/date";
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
	const [selected, setSelected] = useState<IActivityLog | null>(null);

	const { data: filters } = useQuery(getActivityFiltersOptions());
	const { data, isLoading, isFetching } = useQuery(
		getActivityOptions({
			page,
			actorId: actorId === ALL ? undefined : actorId,
			resource: resource === ALL ? undefined : resource,
			excludeSelf: excludeSelf || undefined,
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
				loading={<LoadingState text="Loading activity…" />}
				empty={
					<EmptyState title="No activity recorded yet, actions by members will appear here as they happen." />
				}
				footer={
					<div className="flex w-full items-center justify-between gap-2">
						<span className="text-xs text-muted-foreground tabular-nums">
							{data?.total ?? 0} {data?.total === 1 ? "entry" : "entries"}
						</span>
						<div className="flex items-center gap-2">
							<Button
								variant="outline"
								size="sm"
								disabled={page === 1 || isFetching}
								onClick={() => setPage((p) => Math.max(1, p - 1))}
							>
								Previous
							</Button>
							<Button
								variant="outline"
								size="sm"
								disabled={!data?.hasMore || isFetching}
								onClick={() => setPage((p) => p + 1)}
							>
								Next
							</Button>
						</div>
					</div>
				}
			>
				<TableShell>
					<Table>
						<TableHeader>
							<TableRow>
								<TableHead>Member</TableHead>
								<TableHead>Action</TableHead>
								<TableHead>Area</TableHead>
								<TableHead>Record</TableHead>
								<TableHead>When</TableHead>
							</TableRow>
						</TableHeader>
						<TableBody>
							{entries.map((entry) => (
								<TableRow
									key={entry.id}
									role="button"
									tabIndex={0}
									aria-label={`Inspect ${entry.action} on ${entry.resource}`}
									className="cursor-pointer focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-inset focus-visible:outline-none"
									onClick={() => setSelected(entry)}
									onKeyDown={(e) => {
										if (e.key === "Enter" || e.key === " ") {
											e.preventDefault();
											setSelected(entry);
										}
									}}
								>
									<TableCell>
										<div className="flex flex-col">
											<span className="font-medium">
												{entry.actorName ?? "Deleted user"}
											</span>
											<span className="text-xs text-muted-foreground">
												{entry.actorEmail ?? "-"}
											</span>
										</div>
									</TableCell>
									<TableCell>
										<Badge
											variant={ACTION_VARIANT[entry.action] ?? "neutral"}
											className="capitalize"
										>
											{entry.action}
										</Badge>
									</TableCell>
									<TableCell>{resourceLabel(entry.resource)}</TableCell>
									<TableCell className="text-muted-foreground tabular-nums">
										{entry.entityId ?? "-"}
									</TableCell>
									<TableCell>{formatDateTime(entry.createdAt)}</TableCell>
								</TableRow>
							))}
						</TableBody>
					</Table>
				</TableShell>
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
