import { useQuery } from "@tanstack/react-query";
import type { SortingState } from "@tanstack/react-table";
import { useState } from "react";
import { EmptyState } from "#/components/shared/empty-state";
import { StudentsEmptyArt } from "#/components/shared/empty-state-art";
import { ErrorState } from "#/components/shared/error-state";
import { ListCard } from "#/components/shared/list-card";
import { LoadingState } from "#/components/shared/loading-state";
import { SearchInput } from "#/components/shared/search-input";
import { ServerDataTable } from "#/components/shared/table/server-data-table";
import { instructorStudentColumns } from "#/features/instructor/students/components/columns";
import { getInstructorStudentsPageOptions } from "#/features/instructor/students/queries";
import type { StudentSortField } from "#/features/instructor/students/services";

const InstructorStudentsView = () => {
	const [search, setSearch] = useState("");
	const [page, setPage] = useState(1);
	const [sorting, setSorting] = useState<SortingState>([
		{ id: "createdAt", desc: true },
	]);

	const sort = sorting[0];
	const { data, isLoading, isError, refetch, isFetching } = useQuery(
		getInstructorStudentsPageOptions(
			{
				...(search ? { search } : {}),
				sortBy: sort?.id as StudentSortField | undefined,
				sortOrder: sort ? (sort.desc ? "desc" : "asc") : undefined,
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
			isEmpty={!isError && !search && students.length === 0}
			loading={
				<LoadingState art={<StudentsEmptyArt />} text="Loading students…" />
			}
			empty={
				<EmptyState
					art={<StudentsEmptyArt />}
					title="No students found, they'll appear here once they enroll."
				/>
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
					onPageChange={setPage}
					isFetching={isFetching}
					sorting={sorting}
					onSortingChange={(updater) => {
						setSorting((prev) =>
							typeof updater === "function" ? updater(prev) : updater,
						);
						setPage(1);
					}}
					toolbar={
						<SearchInput
							placeholder="Search students..."
							onSearch={(value) => {
								setSearch(value);
								setPage(1);
							}}
							className="w-full sm:w-64"
						/>
					}
				/>
			)}
		</ListCard>
	);
};

export default InstructorStudentsView;
