import { useQuery } from "@tanstack/react-query";
import { useNavigate, useSearch } from "@tanstack/react-router";
import type { SortingState } from "@tanstack/react-table";
import { EmptyState } from "#/components/shared/empty-state";
import { StudentsEmptyArt } from "#/components/shared/empty-state-art";
import { ErrorState } from "#/components/shared/error-state";
import { ListCard } from "#/components/shared/list-card";
import { LoadingState } from "#/components/shared/loading-state";
import { SearchInput } from "#/components/shared/search-input";
import { ServerDataTable } from "#/components/shared/table/server-data-table";
import { instructorStudentColumns } from "#/features/instructor/students/components/columns";
import { getInstructorStudentsPageOptions } from "#/features/instructor/students/queries";
import type { IStudentsListSearch } from "#/features/instructor/students/schema";
import type { StudentSortField } from "#/features/instructor/students/services";

const InstructorStudentsView = () => {
	const navigate = useNavigate({ from: "/instructor/students/" });
	const { search, page, sortBy, sortOrder } = useSearch({
		from: "/_protected/instructor/students/",
	});

	const sorting: SortingState = [{ id: sortBy, desc: sortOrder === "desc" }];

	const { data, isLoading, isError, refetch, isFetching } = useQuery(
		getInstructorStudentsPageOptions(
			{
				...(search ? { search } : {}),
				sortBy: sortBy as StudentSortField,
				sortOrder,
			},
			page,
		),
	);

	const students = data?.data ?? [];

	return (
		<ListCard
			title="My Students"
			description="View and manage students enrolled in your courses."
			isLoading={isLoading}
			loading={
				<LoadingState art={<StudentsEmptyArt />} text="Loading students…" />
			}
		>
			{isError ? (
				<ErrorState
					text="We couldn't load students. Please try again."
					reset={() => refetch()}
				/>
			) : (
				<ServerDataTable
					columns={instructorStudentColumns}
					data={students}
					page={page}
					hasMore={data?.hasMore ?? false}
					onPageChange={(next) =>
						navigate({
							search: (prev) => ({ ...prev, page: next }),
							replace: true,
						})
					}
					isFetching={isFetching}
					sorting={sorting}
					onSortingChange={(updater) => {
						const next =
							typeof updater === "function" ? updater(sorting) : updater;
						const first = next[0];
						if (!first) return;
						navigate({
							search: (prev) => ({
								...prev,
								sortBy: first.id as IStudentsListSearch["sortBy"],
								sortOrder: first.desc ? "desc" : "asc",
								page: 1,
							}),
							replace: true,
						});
					}}
					emptyMessage={
						<EmptyState
							art={<StudentsEmptyArt />}
							title="No students found, they'll appear here once they enroll."
						/>
					}
					toolbar={
						<SearchInput
							placeholder="Search students..."
							defaultValue={search}
							onSearch={(value) =>
								navigate({
									search: (prev) => ({ ...prev, search: value, page: 1 }),
									replace: true,
								})
							}
							className="w-full sm:w-64"
						/>
					}
				/>
			)}
		</ListCard>
	);
};

export default InstructorStudentsView;
