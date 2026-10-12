import { useQuery } from "@tanstack/react-query";
import { DateRangePicker } from "#/components/shared/date-range-picker";
import { InstructorCombobox } from "#/components/shared/instructor-combobox";
import { SelectFilter } from "#/components/shared/select-filter";
import { useHasPermission } from "#/features/shared/organization/use-permission";
import { getInstructorBalancesOptions } from "../queries";

export interface FinanceFilterValue {
	from?: string;
	to?: string;
	instructorId?: string;
}

interface FinanceFiltersProps {
	value: FinanceFilterValue;
	onChange: (next: FinanceFilterValue) => void;
	children?: React.ReactNode;
	showInstructorPicker?: boolean;
	instructorName?: string | null;
}

const ALL_INSTRUCTORS = "all";

export function FinanceFilters({
	value,
	onChange,
	children,
	showInstructorPicker = true,
	instructorName,
}: FinanceFiltersProps) {
	const canSearchInstructors = useHasPermission("instructors", "read");
	const { data } = useQuery({
		...getInstructorBalancesOptions(),
		enabled: showInstructorPicker && !canSearchInstructors,
	});

	const instructorItems = [
		{ value: ALL_INSTRUCTORS, label: "All instructors" },
		...(data?.data ?? []).map((balance) => ({
			value: balance.instructorId,
			label: balance.name,
		})),
	];

	return (
		<div className="flex flex-col gap-2 sm:flex-row sm:flex-wrap sm:items-center">
			<DateRangePicker
				from={value.from}
				to={value.to}
				onChange={(range) => onChange({ ...value, ...range })}
			/>
			{showInstructorPicker && canSearchInstructors && (
				<InstructorCombobox
					value={value.instructorId ?? ""}
					selectedLabel={instructorName}
					onChange={(next) =>
						onChange({ ...value, instructorId: next || undefined })
					}
					placeholder="All instructors"
					className="w-full sm:w-56"
				/>
			)}
			{showInstructorPicker && !canSearchInstructors && (
				<SelectFilter
					value={value.instructorId ?? ALL_INSTRUCTORS}
					onValueChange={(next) =>
						onChange({
							...value,
							instructorId: next === ALL_INSTRUCTORS ? undefined : next,
						})
					}
					placeholder="Instructor"
					items={instructorItems}
					className="w-full sm:w-52"
				/>
			)}
			{children}
		</div>
	);
}
