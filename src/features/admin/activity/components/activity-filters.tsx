import { useQuery } from "@tanstack/react-query";
import { useNavigate, useSearch } from "@tanstack/react-router";
import { DateRangePicker } from "#/components/shared/date-range-picker";
import { SelectFilter } from "#/components/shared/select-filter";
import { ToggleGroup, ToggleGroupItem } from "#/components/ui/toggle-group";
import { getActivityFiltersOptions } from "#/features/admin/activity/queries";

const ALL = "all";

function resourceLabel(resource: string): string {
	if (resource === "ac") return "Access control";
	return resource.charAt(0).toUpperCase() + resource.slice(1);
}

function actionLabel(action: string): string {
	const spaced = action.replace(/_/g, " ");
	return spaced.charAt(0).toUpperCase() + spaced.slice(1);
}

export function ActivityFilters() {
	const search = useSearch({ from: "/_protected/admin/activity/" });
	const navigate = useNavigate();

	const { data: filters } = useQuery(getActivityFiltersOptions());

	const update = (patch: Record<string, string | boolean>) => {
		navigate({
			search: (prev) => ({ ...prev, ...patch, page: 1 }),
			replace: true,
		});
	};

	const selectedActorId = search.actorId || ALL;
	const selectedResource = search.resource || ALL;
	const selectedAction = search.action || ALL;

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

	return (
		<div className="flex flex-wrap items-center gap-2">
			<ToggleGroup
				type="multiple"
				variant="outline"
				size="sm"
				value={[
					...(search.excludeSelf ? ["others"] : []),
					...(search.securityOnly ? ["security"] : []),
				]}
				onValueChange={(value) => {
					update({
						excludeSelf: value.includes("others"),
						securityOnly: value.includes("security"),
					});
				}}
			>
				<ToggleGroupItem value="others">Others only</ToggleGroupItem>
				<ToggleGroupItem value="security">Security</ToggleGroupItem>
			</ToggleGroup>
			<SelectFilter
				value={selectedActorId}
				onValueChange={(value) =>
					update({ actorId: value === ALL ? "" : value })
				}
				placeholder="Member"
				className="w-full sm:w-44"
				items={actorItems}
			/>
			<SelectFilter
				value={selectedResource}
				onValueChange={(value) =>
					update({ resource: value === ALL ? "" : value })
				}
				placeholder="Area"
				className="w-full sm:w-36"
				items={resourceItems}
			/>
			<SelectFilter
				value={selectedAction}
				onValueChange={(value) =>
					update({ action: value === ALL ? "" : value })
				}
				placeholder="Action"
				className="w-full sm:w-36"
				items={actionItems}
			/>
			<DateRangePicker
				from={search.from || undefined}
				to={search.to || undefined}
				onChange={(range) =>
					update({ from: range.from ?? "", to: range.to ?? "" })
				}
				className="w-full sm:w-auto"
			/>
		</div>
	);
}
