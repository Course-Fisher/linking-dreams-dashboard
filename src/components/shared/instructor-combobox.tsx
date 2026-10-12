import { useQuery } from "@tanstack/react-query";
import { useState } from "react";
import { useDebouncedCallback } from "use-debounce";
import { Combobox } from "#/components/shared/combobox";
import { getAdminOnboardingProfilesPageOptions } from "#/features/admin/instructors/queries";

interface InstructorComboboxProps {
	value?: string;
	onChange: (instructorId: string) => void;
	selectedLabel?: string | null;
	placeholder?: string;
	className?: string;
}

interface InstructorOption {
	value: string;
	label: string;
	description: string;
	image: null;
}

export function InstructorCombobox({
	value,
	onChange,
	selectedLabel,
	placeholder = "Search instructor",
	className,
}: InstructorComboboxProps) {
	const [search, setSearch] = useState("");
	const [picked, setPicked] = useState<InstructorOption | null>(null);
	const applySearch = useDebouncedCallback(setSearch, 300);

	const { data, isFetching } = useQuery(
		getAdminOnboardingProfilesPageOptions(
			{ status: "approved", search: search || undefined, limit: 20 },
			1,
		),
	);

	const results: InstructorOption[] = (data?.data ?? []).map((profile) => ({
		value: profile.userId,
		label: profile.user.name,
		description: profile.user.email,
		image: null,
	}));

	const current =
		value && !results.some((item) => item.value === value)
			? picked?.value === value
				? picked
				: selectedLabel
					? { value, label: selectedLabel, description: "", image: null }
					: null
			: null;

	const items = current ? [current, ...results] : results;

	return (
		<Combobox
			items={items}
			value={value ?? ""}
			onSelect={(next) => {
				setPicked(items.find((item) => item.value === next) ?? null);
				if (!next) setSearch("");
				onChange(next);
			}}
			onSearchChange={(query) => {
				const selected = items.find((item) => item.value === value);
				applySearch(selected && query === selected.label ? "" : query);
			}}
			placeholder={placeholder}
			emptyText="No instructors found"
			isLoading={isFetching}
			className={className}
		/>
	);
}
