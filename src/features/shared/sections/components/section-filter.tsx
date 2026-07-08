import { SelectFilter } from "#/components/shared/select-filter";
import { ALL_SECTIONS_VALUE } from "../constants";
import { useSectionOptions } from "../hooks";

interface SectionFilterProps {
	courseId: string;
	value: string;
	onValueChange: (value: string) => void;
	className?: string;
}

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
