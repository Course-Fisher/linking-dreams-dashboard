import { useQueries, useQuery } from "@tanstack/react-query";
import { useState } from "react";
import { useDebouncedCallback } from "use-debounce";
import {
	Combobox,
	ComboboxChip,
	ComboboxChips,
	ComboboxChipsInput,
	ComboboxContent,
	ComboboxEmpty,
	ComboboxItem,
	ComboboxList,
	ComboboxValue,
	useComboboxAnchor,
} from "#/components/ui/combobox";
import { Spinner } from "#/components/ui/spinner";
import {
	getCourseOptions,
	getCoursesPageOptions,
} from "#/features/admin/courses/queries";

interface CourseMultiComboboxProps {
	value: string[];
	onChange: (courseIds: string[]) => void;
	placeholder?: string;
}

interface CourseOption {
	value: string;
	label: string;
}

export function CourseMultiCombobox({
	value,
	onChange,
	placeholder = "Search courses",
}: CourseMultiComboboxProps) {
	const anchor = useComboboxAnchor();
	const [search, setSearch] = useState("");
	const [known, setKnown] = useState<Record<string, string>>({});
	const applySearch = useDebouncedCallback(setSearch, 300);

	const { data, isFetching } = useQuery(
		getCoursesPageOptions({ search: search || undefined, limit: 20 }),
	);
	const results: CourseOption[] = (data?.data ?? []).map((course) => ({
		value: String(course.id),
		label: course.title,
	}));

	const titleOf = (id: string) =>
		known[id] ?? results.find((item) => item.value === id)?.label;
	const missing = value.filter((id) => !titleOf(id));
	const fetched = useQueries({
		queries: missing.map((id) => getCourseOptions(id)),
	});
	const fetchedTitles = Object.fromEntries(
		fetched.flatMap((query, index) =>
			query.data ? [[missing[index], query.data.title]] : [],
		),
	);

	const selected: CourseOption[] = value.map((id) => ({
		value: id,
		label: titleOf(id) ?? fetchedTitles[id] ?? `Course ${id}`,
	}));
	const selectedIds = new Set(value);
	const items = [
		...selected,
		...results.filter((item) => !selectedIds.has(item.value)),
	];

	return (
		<Combobox
			multiple
			items={items}
			value={selected}
			onValueChange={(next: CourseOption[]) => {
				setKnown((current) => ({
					...current,
					...Object.fromEntries(next.map((item) => [item.value, item.label])),
				}));
				onChange(next.map((item) => item.value));
			}}
			itemToStringLabel={(item: CourseOption) => item.label}
			isItemEqualToValue={(a: CourseOption, b: CourseOption) =>
				a.value === b.value
			}
			filter={null}
			onInputValueChange={(query: string) => applySearch(query)}
			autoHighlight
		>
			<ComboboxChips ref={anchor} className="w-full">
				<ComboboxValue>
					{(chips: CourseOption[]) => (
						<>
							{chips.map((chip) => (
								<ComboboxChip key={chip.value}>{chip.label}</ComboboxChip>
							))}
							<ComboboxChipsInput placeholder={chips.length ? "" : placeholder} />
						</>
					)}
				</ComboboxValue>
			</ComboboxChips>
			<ComboboxContent anchor={anchor}>
				<ComboboxList>
					{(item: CourseOption) => (
						<ComboboxItem key={item.value} value={item}>
							<span className="min-w-0 flex-1 truncate">{item.label}</span>
						</ComboboxItem>
					)}
				</ComboboxList>
				{isFetching ? (
					<div className="flex items-center justify-center py-4">
						<Spinner className="size-4" />
					</div>
				) : (
					<ComboboxEmpty>No courses found</ComboboxEmpty>
				)}
			</ComboboxContent>
		</Combobox>
	);
}
