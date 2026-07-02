import { useInfiniteQuery } from "@tanstack/react-query";
import { EmptyState } from "#/components/shared/empty-state";
import { StudentsEmptyArt } from "#/components/shared/empty-state-art";
import { ErrorState } from "#/components/shared/error-state";
import { ListCard } from "#/components/shared/list-card";
import { LoadingState } from "#/components/shared/loading-state";
import { Button } from "#/components/ui/button";
import { ItemGroup } from "#/components/ui/item";
import { Spinner } from "#/components/ui/spinner";
import { StudentItem } from "#/features/admin/students/components/item";
import { getInstructorStudentsOptions } from "#/features/instructor/students/queries";

const InstructorStudentsView = () => {
	const {
		data,
		isLoading,
		isError,
		error,
		refetch,
		isFetchingNextPage,
		hasNextPage,
		fetchNextPage,
	} = useInfiniteQuery(getInstructorStudentsOptions());

	const students = data?.pages.flatMap((page) => page.data) ?? [];

	return (
		<ListCard
			title="My Students"
			description="View and manage students enrolled in your courses."
			isLoading={isLoading}
			isEmpty={!isError && students.length === 0}
			loading={
				<LoadingState art={<StudentsEmptyArt />} text="Loading students…" />
			}
			empty={
				<EmptyState
					art={<StudentsEmptyArt />}
					title="No students found"
					description="Students will appear here once they enroll in your courses."
				/>
			}
			footer={
				hasNextPage && (
					<div className="flex w-full justify-center">
						<Button
							variant="outline"
							onClick={() => fetchNextPage()}
							disabled={isFetchingNextPage}
						>
							{isFetchingNextPage ? <Spinner className="mr-2" /> : null}
							Load More
						</Button>
					</div>
				)
			}
		>
			{isError ? (
				<ErrorState error={error as Error} reset={() => refetch()} />
			) : (
				<ItemGroup>
					{students.map((student) => (
						<StudentItem
							key={student.id}
							student={student}
							basePath="instructor"
						/>
					))}
				</ItemGroup>
			)}
		</ListCard>
	);
};

export default InstructorStudentsView;
