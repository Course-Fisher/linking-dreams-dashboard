import { useNavigate, useSearch } from "@tanstack/react-router";
import { SearchInput } from "#/components/shared/search-input";
import { SelectFilter } from "#/components/shared/select-filter";
import {
	ALL,
	PLACEMENT_ITEMS,
	SCREEN_ITEMS,
	STATUS_ITEMS,
	TYPE_ITEMS,
} from "#/features/shared/advertisements/constants";
import type { IAdvertisementsSearch } from "#/features/shared/advertisements/schema";

export function AdvertisementFilters() {
	const search = useSearch({ from: "/_protected/admin/advertisements/" });
	const navigate = useNavigate({ from: "/admin/advertisements/" });

	const update = (patch: Partial<IAdvertisementsSearch>) => {
		navigate({
			search: (prev) => ({ ...prev, ...patch, page: 1 }),
			replace: true,
		});
	};

	return (
		<>
			<SearchInput
				placeholder="Search advertisements..."
				defaultValue={search.search}
				onSearch={(value) => update({ search: value })}
				className="w-full sm:w-56"
			/>
			<SelectFilter
				value={search.type}
				onValueChange={(type) => update({ type })}
				className="w-full sm:w-36"
				items={TYPE_ITEMS}
			/>
			<SelectFilter
				value={search.placement}
				onValueChange={(placement) => update({ placement })}
				className="w-full sm:w-40"
				items={PLACEMENT_ITEMS}
			/>
			<SelectFilter
				value={search.screen}
				onValueChange={(screen) => update({ screen })}
				className="w-full sm:w-40"
				items={SCREEN_ITEMS}
			/>
			<SelectFilter
				value={search.status}
				onValueChange={(status) => update({ status })}
				className="w-full sm:w-40"
				items={STATUS_ITEMS}
			/>
		</>
	);
}

export function isAdvertisementsFiltered(search: IAdvertisementsSearch) {
	return (
		!!search.search ||
		search.type !== ALL ||
		search.placement !== ALL ||
		search.screen !== ALL ||
		search.status !== ALL
	);
}
