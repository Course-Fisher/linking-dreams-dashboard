import { useQuery } from "@tanstack/react-query";
import { useNavigate, useSearch } from "@tanstack/react-router";
import { Combobox } from "#/components/shared/combobox";
import { SelectFilter } from "#/components/shared/select-filter";
import { ENROLLMENT_STATUS_ITEMS } from "../constants";
import { getEnrollmentCourseOptions } from "../queries";

const ALL = "all";

export function EnrollmentFilters() {
	const search = useSearch({ from: "/_protected/admin/enrollments/" });
	const navigate = useNavigate();

	const { data: courseOptions = [], isLoading } = useQuery(
		getEnrollmentCourseOptions(),
	);

	const update = (patch: Partial<typeof search>) => {
		navigate({
			to: "/admin/enrollments",
			search: { ...search, ...patch, page: 1 },
			replace: true,
		});
	};

	return (
		<>
			<Combobox
				items={courseOptions}
				value={search.courseId ?? ""}
				onSelect={(value) => update({ courseId: value })}
				placeholder="Select a course"
				emptyText="No courses found"
				isLoading={isLoading}
				className="w-full sm:w-64"
			/>
			<SelectFilter
				value={search.status ?? ALL}
				onValueChange={(value) =>
					update({
						status: value === ALL ? undefined : (value as typeof search.status),
					})
				}
				placeholder="Filter by status"
				className="w-full sm:w-40"
				items={ENROLLMENT_STATUS_ITEMS}
			/>
		</>
	);
}
