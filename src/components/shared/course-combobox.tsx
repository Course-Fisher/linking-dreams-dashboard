import { useQuery } from "@tanstack/react-query";
import { useState } from "react";
import { useDebouncedCallback } from "use-debounce";
import { Combobox } from "#/components/shared/combobox";
import {
	getCourseOptions,
	getCoursesPageOptions,
} from "#/features/admin/courses/queries";

interface CourseComboboxProps {
	value?: string;
	onChange: (courseId: string) => void;
	placeholder?: string;
	className?: string;
}

interface CourseOption {
	value: string;
	label: string;
}

export function CourseCombobox({
	value,
	onChange,
	placeholder = "Search course",
	className,
}: CourseComboboxProps) {
	const [search, setSearch] = useState("");
	const applySearch = useDebouncedCallback(setSearch, 300);

	const { data, isFetching } = useQuery(
		getCoursesPageOptions({ search: search || undefined, limit: 20 }),
	);

	const results: CourseOption[] = (data?.data ?? []).map((course) => ({
		value: String(course.id),
		label: course.title,
	}));

	const isMissing = !!value && !results.some((item) => item.value === value);
	const { data: selectedCourse } = useQuery({
		...getCourseOptions(value ?? ""),
		enabled: isMissing,
	});

	const items =
		isMissing && selectedCourse
			? [{ value: String(selectedCourse.id), label: selectedCourse.title }, ...results]
			: results;

	return (
		<Combobox
			items={items}
			value={value ?? ""}
			onSelect={(next) => {
				if (!next) setSearch("");
				onChange(next);
			}}
			onSearchChange={(query) => {
				const selected = items.find((item) => item.value === value);
				applySearch(selected && query === selected.label ? "" : query);
			}}
			placeholder={placeholder}
			emptyText="No courses found"
			isLoading={isFetching}
			className={className}
		/>
	);
}
