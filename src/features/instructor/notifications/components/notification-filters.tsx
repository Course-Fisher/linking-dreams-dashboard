import { useQuery } from "@tanstack/react-query";
import { useNavigate, useSearch } from "@tanstack/react-router";
import { SelectFilter } from "#/components/shared/select-filter";
import { getNotificationFiltersOptions } from "#/features/shared/notifications/queries";
import { ALL, READ_ITEMS } from "../constants";
import type { IInstructorNotificationsSearch } from "../schema";

export function NotificationFilters() {
	const search = useSearch({ from: "/_protected/instructor/notifications/" });
	const navigate = useNavigate({ from: "/instructor/notifications/" });

	const { data: filterOptions } = useQuery(getNotificationFiltersOptions());

	const update = (patch: Partial<IInstructorNotificationsSearch>) => {
		navigate({
			search: (prev) => ({ ...prev, ...patch, page: 1 }),
			replace: true,
		});
	};

	const categoryItems = [
		{ value: ALL, label: "All categories" },
		...(filterOptions?.categories ?? []),
	];
	const typeLabels = new Map(
		(filterOptions?.types ?? []).map((t) => [t.value, t.label]),
	);
	const typesInScope =
		search.category === ALL
			? (filterOptions?.types.map((t) => t.value) ?? [])
			: (filterOptions?.categories.find((c) => c.value === search.category)
					?.types ?? []);
	const typeItems = [
		{ value: ALL, label: "All types" },
		...typesInScope.map((value) => ({
			value,
			label: typeLabels.get(value) ?? value,
		})),
	];

	return (
		<>
			<SelectFilter
				value={search.category}
				onValueChange={(value) => update({ category: value, type: ALL })}
				placeholder="Category"
				items={categoryItems}
			/>
			<SelectFilter
				value={search.type}
				onValueChange={(value) => update({ type: value })}
				placeholder="Type"
				items={typeItems}
			/>
			<SelectFilter
				value={search.read}
				onValueChange={(value) =>
					update({ read: value as IInstructorNotificationsSearch["read"] })
				}
				placeholder="Status"
				items={READ_ITEMS}
			/>
		</>
	);
}
