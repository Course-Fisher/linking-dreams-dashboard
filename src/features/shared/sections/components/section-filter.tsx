import { SelectFilter } from "#/components/shared/select-filter";
import { ALL_SECTIONS_VALUE } from "../constants";
import { useSectionOptions } from "../hooks";

interface SectionFilterProps {
	courseId: string;
	/** Current filter value: the section id as a string, or "all". */
	value: string;
	onValueChange: (value: string) => void;
	className?: string;
}

/**
 * A "Filter by section" control (All + one entry per section) shared by every
 * course-content list. Emits the section id as a string, or "all" for no
 * filter — pair with `toSectionFilterParam` to derive the `?sectionId=` param.
 */
export function SectionFilter({
	courseId,
	value,
	onValueChange,
	className,
}: SectionFilterProps) {
	const { options, isLoading } = useSectionOptions(courseId);

	if (!isLoading && options.length === 0) return null;

	return (
		<SelectFilter
			value={value}
			onValueChange={onValueChange}
			placeholder="Filter by section"
			className={className}
			items={[
				{ value: ALL_SECTIONS_VALUE, label: "All sections" },
				...options,
			]}
		/>
	);
}
