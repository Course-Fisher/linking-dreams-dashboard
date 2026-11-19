import { useNavigate, useSearch } from "@tanstack/react-router";
import { CourseCombobox } from "#/components/shared/course-combobox";
import { SelectFilter } from "#/components/shared/select-filter";
import { ENROLLMENT_STATUS_ITEMS, ENROLLMENT_TRIAL_ITEMS } from "../constants";

const ALL = "all";

export function EnrollmentFilters() {
	const search = useSearch({ from: "/_protected/admin/enrollments/" });
	const navigate = useNavigate();

	const update = (patch: Partial<typeof search>) => {
		navigate({
			to: "/admin/enrollments",
			search: { ...search, ...patch, page: 1 },
			replace: true,
		});
	};

	return (
		<>
			<CourseCombobox
				value={search.courseId ?? ""}
				onChange={(value) => update({ courseId: value || undefined })}
				placeholder="All courses"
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
			<SelectFilter
				value={search.trial ?? ALL}
				onValueChange={(value) =>
					update({
						trial: value === ALL ? undefined : (value as typeof search.trial),
					})
				}
				placeholder="Free trial"
				className="w-full sm:w-44"
				items={ENROLLMENT_TRIAL_ITEMS}
			/>
		</>
	);
}
